import api from './api';

let isBackendAlive = true;
let lastCheck = 0;
const CHECK_INTERVAL = 30000; // 30 seconds

export async function checkBackendHealth(): Promise<boolean> {
  const now = Date.now();
  if (now - lastCheck < CHECK_INTERVAL) {
    return isBackendAlive;
  }
  
  lastCheck = now;
  
  try {
    await api.get('/health', { timeout: 5000 });
    isBackendAlive = true;
    return true;
  } catch (error: any) {
    isBackendAlive = false;
    console.warn('Backend is not responding:', error.message);
    return false;
  }
}

export function isBackendAvailable(): boolean {
  return isBackendAlive;
}
