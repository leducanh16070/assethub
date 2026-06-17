import { useState, useEffect } from 'react';
import api from '../services/api';

export function useFetchWithFallback<T>(endpoint: string, fallbackData: T) {
  const [data, setData] = useState<T>(() => {
    try {
      const cached = localStorage.getItem(`cache_${endpoint}`);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    } catch (e) {
      // Ignore
    }
    return fallbackData;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.get(endpoint);
      setData(response.data);
      setError(null);
      setIsOfflineMode(false);
    } catch (err: any) {
      console.warn(`Backend error for ${endpoint}:`, err.message);
      setError(err.message || 'Disconnected from backend');
      setIsOfflineMode(true);
      
      try {
        const cached = localStorage.getItem(`cache_${endpoint}`);
        if (cached) {
          setData(JSON.parse(cached) as T);
        } else {
          setData(fallbackData);
        }
      } catch (e) {
        setData(fallbackData);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [endpoint]);

  // Cache data khi thành công
  useEffect(() => {
    if (!isOfflineMode && data !== fallbackData) {
      try {
        localStorage.setItem(`cache_${endpoint}`, JSON.stringify(data));
      } catch (e) {
        // Ignore quota errors
      }
    }
  }, [data, endpoint, isOfflineMode, fallbackData]);

  return { data, loading, error, isOfflineMode, refetch: fetchData };
}
