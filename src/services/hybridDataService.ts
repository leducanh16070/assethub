import api from './api';
import { checkBackendHealth } from './healthService';

export interface SyncQueueItem {
  id: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  resource: string;
  data: any;
  timestamp: number;
}

class HybridDataService {
  private syncQueue: SyncQueueItem[] = [];
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private syncInProgress: boolean = false;

  constructor() {
    this.loadQueueFromStorage();
    this.setupNetworkListeners();
    this.startPeriodicSync();
  }

  private loadQueueFromStorage() {
    try {
      const stored = localStorage.getItem('sync_queue');
      if (stored) {
        this.syncQueue = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse sync queue from localStorage', e);
      this.syncQueue = [];
    }
  }

  private saveQueueToStorage() {
    try {
      localStorage.setItem('sync_queue', JSON.stringify(this.syncQueue));
    } catch (e) {
      console.error('Failed to save sync queue to localStorage', e);
    }
  }

  private setupNetworkListeners() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.processSyncQueue();
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
      });
    }
  }

  private startPeriodicSync() {
    setInterval(() => {
      if (this.isOnline && this.syncQueue.length > 0) {
        this.processSyncQueue();
      }
    }, 15000); // Poll and retry sync every 15 seconds
  }

  public async processSyncQueue() {
    if (this.syncInProgress || !this.isOnline) return;
    this.syncInProgress = true;

    const isHealthy = await checkBackendHealth();
    if (!isHealthy) {
      this.syncInProgress = false;
      return;
    }

    for (const item of [...this.syncQueue]) {
      try {
        await this.executeSync(item);
        this.syncQueue = this.syncQueue.filter(q => q.id !== item.id);
        this.saveQueueToStorage();
      } catch (error) {
        console.error(`Sync failed for queue item ${item.id} action ${item.action}:`, error);
        // Break out of processing the queue if there's a connection / server error to avoid spamming
        break;
      }
    }

    this.syncInProgress = false;
  }

  private async executeSync(item: SyncQueueItem) {
    const url = `/${item.resource}${item.action !== 'CREATE' ? `/${item.id}` : ''}`;
    
    if (item.action === 'CREATE') {
      await api.post(url, item.data);
    } else if (item.action === 'UPDATE') {
      await api.put(url, item.data);
    } else if (item.action === 'DELETE') {
      await api.delete(url);
    }
  }

  async get<T>(resource: string, id?: string): Promise<T> {
    const isHealthy = this.isOnline && (await checkBackendHealth());
    
    if (isHealthy) {
      try {
        const url = id ? `/${resource}/${id}` : `/${resource}`;
        const response = await api.get(url);
        if (response.status >= 200 && response.status < 300) {
          const data = response.data;
          
          // Safety Check: If response is an HTML page (like a single-page app fallback)
          // or is not an array for collection resources, treat as a failed API call.
          if (typeof data === 'string' && (data.includes('<!DOCTYPE html>') || data.includes('<html'))) {
            throw new Error(`API returned HTML fallback instead of JSON data for ${resource}`);
          }
          if (!id && !Array.isArray(data)) {
            throw new Error(`API returned non-array response for list resource ${resource}`);
          }
          
          // Cache the response into localStorage
          localStorage.setItem(`cache_${resource}${id ? `_${id}` : ''}`, JSON.stringify(data));
          return data;
        }
      } catch (error) {
        console.warn(`API call failed for ${resource}, falling back to cache:`, error);
      }
    }
    
    // Fallback: get from cache
    const cacheKey = `cache_${resource}${id ? `_${id}` : ''}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        // Ensure cache is valid type (array for lists, object/null for item)
        if (!id && !Array.isArray(parsed)) {
          console.warn(`Cached data for list resource ${resource} is not an array, discarding.`);
        } else {
          return parsed as T;
        }
      } catch (e) {
        console.error(`Error parsing cache for ${cacheKey}`, e);
      }
    }
    
    // Default fallback
    return (id ? null : []) as unknown as T;
  }

  async create(resource: string, data: any): Promise<any> {
    const generatedId = data.id || `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newItem = {
      ...data,
      id: generatedId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    // Update local cache synchronously so the user sees changes instantly
    const cacheKey = `cache_${resource}`;
    const existingCache = localStorage.getItem(cacheKey);
    const items = existingCache ? JSON.parse(existingCache) : [];
    const updatedItems = [newItem, ...items];
    localStorage.setItem(cacheKey, JSON.stringify(updatedItems));
    
    // Queue the sync action
    this.syncQueue.push({
      id: newItem.id,
      action: 'CREATE',
      resource,
      data: newItem,
      timestamp: Date.now(),
    });
    this.saveQueueToStorage();
    
    // Attempt background sync immediately if we believe we are online
    if (this.isOnline) {
      this.processSyncQueue();
    }
    
    return newItem;
  }

  async update(resource: string, id: string, data: any): Promise<any> {
    const updatedItem = {
      ...data,
      id,
      updated_at: new Date().toISOString(),
    };
    
    // Update local cache synchronously
    const cacheKey = `cache_${resource}`;
    const existingCache = localStorage.getItem(cacheKey);
    if (existingCache) {
      try {
        const items = JSON.parse(existingCache);
        const index = items.findIndex((i: any) => i.id === id);
        if (index !== -1) {
          items[index] = { ...items[index], ...updatedItem };
          localStorage.setItem(cacheKey, JSON.stringify(items));
        }
      } catch (e) {
        console.error(`Error updating cache for ${cacheKey}`, e);
      }
    }
    
    // Queue the sync action
    // If a CREATE action for this specific offline ID is already in the queue, we merge or just append update
    this.syncQueue.push({
      id,
      action: 'UPDATE',
      resource,
      data: updatedItem,
      timestamp: Date.now(),
    });
    this.saveQueueToStorage();
    
    if (this.isOnline) {
      this.processSyncQueue();
    }
    
    return updatedItem;
  }

  async delete(resource: string, id: string): Promise<void> {
    // Update local cache synchronously
    const cacheKey = `cache_${resource}`;
    const existingCache = localStorage.getItem(cacheKey);
    if (existingCache) {
      try {
        const items = JSON.parse(existingCache);
        const filtered = items.filter((i: any) => i.id !== id);
        localStorage.setItem(cacheKey, JSON.stringify(filtered));
      } catch (e) {
        console.error(`Error deleting from cache for ${cacheKey}`, e);
      }
    }
    
    // Queue the sync action
    this.syncQueue.push({
      id,
      action: 'DELETE',
      resource,
      data: null,
      timestamp: Date.now(),
    });
    this.saveQueueToStorage();
    
    if (this.isOnline) {
      this.processSyncQueue();
    }
  }

  public getSyncQueueLength(): number {
    return this.syncQueue.length;
  }
}

export const hybridData = new HybridDataService();
