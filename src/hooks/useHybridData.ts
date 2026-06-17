import { useState, useEffect, useCallback } from 'react';
import { hybridData } from '../services/hybridDataService';

export function useHybridData<T>(resource: string, options?: { realtime?: boolean; fallbackData?: T[] }) {
  const [data, setData] = useState<T[]>(() => {
    // Attempt eager local cache initialization to avoid a blank secondary screen during offline load
    const cacheKey = `cache_${resource}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed as T[];
        }
      } catch (e) {
        // Fallback
      }
    }
    return options?.fallbackData || [];
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await hybridData.get<T[]>(resource);
      
      const parsedResult = Array.isArray(result) ? result : null;
      
      // If result is empty or invalid, fallback to the pre-loaded initial cache or options.fallbackData
      if ((!parsedResult || parsedResult.length === 0) && options?.fallbackData) {
        const cacheKey = `cache_${resource}`;
        const cached = localStorage.getItem(cacheKey);
        if (!cached) {
          setData(options.fallbackData);
          localStorage.setItem(cacheKey, JSON.stringify(options.fallbackData));
          setLoading(false);
          setIsOfflineMode(typeof navigator !== 'undefined' ? !navigator.onLine : false);
          return;
        } else {
          try {
            const cacheParsed = JSON.parse(cached);
            if (Array.isArray(cacheParsed) && cacheParsed.length > 0) {
              setData(cacheParsed);
              setLoading(false);
              setIsOfflineMode(typeof navigator !== 'undefined' ? !navigator.onLine : false);
              return;
            }
          } catch (e) {}
        }
      }
      
      setData(parsedResult || []);
      setIsOfflineMode(typeof navigator !== 'undefined' ? !navigator.onLine : false);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch hybrid data');
      setIsOfflineMode(true);
    } finally {
      setLoading(false);
    }
  }, [resource, options?.fallbackData]);

  const createItem = useCallback(async (item: Omit<T, 'id'> & { id?: string }) => {
    const newItem = await hybridData.create(resource, item);
    setData(prev => [newItem as T, ...prev]);
    return newItem as T;
  }, [resource]);

  const updateItem = useCallback(async (id: string, updates: Partial<T>) => {
    const updated = await hybridData.update(resource, id, updates);
    setData(prev => prev.map(item => (item as any).id === id ? { ...item, ...updated } : item));
    return updated as T;
  }, [resource]);

  const deleteItem = useCallback(async (id: string) => {
    await hybridData.delete(resource, id);
    setData(prev => prev.filter(item => (item as any).id !== id));
  }, [resource]);

  // Initial Fetch Setup
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Track Online/Offline state dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOfflineMode(false);
      fetchData(); // reload real data immediately when connection is restored
    };
    const handleOffline = () => {
      setIsOfflineMode(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchData]);

  // Real-time polling fallback if designated
  useEffect(() => {
    if (!options?.realtime) return;

    const interval = setInterval(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        fetchData();
      }
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, [fetchData, options?.realtime]);

  return {
    data,
    loading,
    error,
    isOfflineMode,
    createItem,
    updateItem,
    deleteItem,
    refetch: fetchData,
  };
}
