import { useState, useEffect } from 'react';
import api from '../services/api';
import { checkBackendHealth } from '../services/healthService';

// Import genuine existent mock data for perfect compliance
import { mockDetailedAssets } from '../components/assetData';
import { mockStaffMembers } from '../mock/staffData';
import { mockClients } from '../mock/clientData';
import { initialPartners } from '../modules/partners/mockData';
import { mockRiskAlerts } from '../modules/risk/mockData';

const MOCK_DATA: Record<string, any> = {
  '/assets': mockDetailedAssets,
  '/staff': mockStaffMembers,
  '/clients': mockClients,
  '/partners': initialPartners,
  '/risk/dashboard': {
    success: true,
    riskIndicators: {
      marketRisk: 72,
      liquidityRisk: 45,
      legalRisk: 18,
      operationalRisk: 54,
    },
    exposureChartData: {
      '6m': [
        { name: 'Jan', value: 400 },
        { name: 'Feb', value: 300 },
        { name: 'Mar', value: 200 },
        { name: 'Apr', value: 278 },
        { name: 'May', value: 189 },
        { name: 'Jun', value: 239 },
      ]
    },
    alerts: mockRiskAlerts
  },
  '/dashboard/summary': {
    totalAum: mockDetailedAssets.reduce((sum, a) => sum + (a.value || 0), 0),
    growthPct: 12.4,
    riskIndex: 'medium',
    topAssets: mockDetailedAssets.slice(0, 3).map(a => ({
      id: a.id,
      name: a.name,
      type: a.typeLabel || a.type,
      value: a.value,
      performance: a.growth6M || 5.0,
      manager: { name: 'Lê Minh Anh', initials: 'MA' },
      iconType: a.type === 'Bất động sản' ? 'building' : 'chart'
    }))
  },
  '/users/list': [
    { id: 'usr-admin', name: 'Lê Hoài Nam', email: 'nam.le@assethub.com', role: 'admin', projects: [] },
    { id: 'usr-pm', name: 'Nguyễn Minh Hoàng', email: 'hoang.nguyen@assethub.com', role: 'project_manager', projects: [] }
  ],
  '/projects': [
    { id: 'project-v-capital', name: 'Quỹ Đầu tư V-Capital', code: 'VCP', status: 'active' }
  ],
  '/project-assignments': [],
  '/audit-logs': [],
  '/candidates': [
    {
      id: 'cand-1',
      fullName: 'Phạm Minh Đức',
      email: 'duc.pm@gmail.com',
      phone: '0912345678',
      cvUrl: 'https://assethub.com/cv/duc.pm.pdf',
      status: 'pending',
      appliedAt: '2024-05-20T08:30:00Z'
    },
    {
      id: 'cand-2',
      fullName: 'Lê Thị Thảo',
      email: 'thao.lt@gmail.com',
      phone: '0987654321',
      cvUrl: 'https://assethub.com/cv/thao.lt.pdf',
      status: 'pending',
      appliedAt: '2024-05-21T09:15:00Z'
    },
    {
      id: 'cand-3',
      fullName: 'Nguyễn Hoàng Nam',
      email: 'nam.nh@gmail.com',
      phone: '0905556677',
      cvUrl: 'https://assethub.com/cv/nam.nh.pdf',
      status: 'approved',
      appliedAt: '2024-05-18T14:20:00Z'
    },
    {
      id: 'cand-4',
      fullName: 'Trần Thu Trang',
      email: 'trang.tt@gmail.com',
      phone: '0933334455',
      cvUrl: 'https://assethub.com/cv/trang.tt.pdf',
      status: 'rejected',
      rejectionReason: 'Thiếu kinh nghiệm quản lý tài sản quốc tế.',
      appliedAt: '2024-05-19T10:00:00Z'
    }
  ]
};

export function useOfflineFallback<T>(endpoint: string, options: { fallbackData?: T; enabled?: boolean } = {}) {
  const defaultFallback = (MOCK_DATA[endpoint] || MOCK_DATA[endpoint.replace('/api', '')] || []) as T;
  const { fallbackData = defaultFallback, enabled = true } = options;
  const [data, setData] = useState<T>(fallbackData);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);

  const fetchData = async (_args?: any) => {
    try {
      setLoading(true);
      
      if (!enabled) {
        setData(fallbackData);
        setError(null);
        setLoading(false);
        return;
      }
      
      // Check backend health first
      const isHealthy = await checkBackendHealth();
      
      if (!isHealthy && enabled) {
        console.warn(`Backend is offline, using fallback mock data for endpoint: ${endpoint}`);
        setIsOfflineMode(true);
        
        // Try to get cached data first, otherwise fallback
        const cached = localStorage.getItem(`cache_${endpoint}`);
        if (cached) {
          try {
            setData(JSON.parse(cached) as T);
          } catch (e) {
            setData(fallbackData);
          }
        } else {
          setData(fallbackData);
        }
        setError(null);
        setLoading(false);
        return;
      }
      
      // Backend is online, fetch real data
      const response = await api.get(endpoint);
      setData(response.data);
      setError(null);
      setIsOfflineMode(false);
      
      // Save cache
      try {
        localStorage.setItem(`cache_${endpoint}`, JSON.stringify(response.data));
      } catch (cacheError) {
        // Quota exceed ignore
      }
    } catch (err: any) {
      console.error(`Failed to load authentic data for ${endpoint}:`, err);
      setError(err.message || 'Error occurred');
      setIsOfflineMode(true);
      
      // Error fetching -> Try client-side cache
      const cached = localStorage.getItem(`cache_${endpoint}`);
      if (cached) {
        try {
          setData(JSON.parse(cached) as T);
        } catch (e) {
          setData(fallbackData);
        }
      } else {
        setData(fallbackData);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [endpoint, enabled]);

  return { data, loading, error, isOfflineMode, refetch: fetchData };
}
