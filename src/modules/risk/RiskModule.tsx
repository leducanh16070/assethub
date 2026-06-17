import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { RiskDashboard } from './RiskDashboard';
import { TreasuryFlow } from './TreasuryFlow';
import { ObligationsList } from './ObligationsList';
import { Covenants } from './Covenants';
import { ExposureAnalysis } from './ExposureAnalysis';
import { StressSimulation } from './StressSimulation';
import { CollateralAssets } from './CollateralAssets';
import { clientApi } from '../clients/clientApi';
import { Building2 } from 'lucide-react';

// Map path -> component
const componentMap: Record<string, React.ComponentType> = {
  dashboard: RiskDashboard,
  treasury: TreasuryFlow,
  obligations: ObligationsList,
  covenants: Covenants,
  exposure: ExposureAnalysis,
  simulation: StressSimulation,
  collateral: CollateralAssets,
};

// Map path -> title
const titleMap: Record<string, string> = {
  dashboard: 'Tổng quan rủi ro',
  treasury: 'Treasury & Dòng tiền',
  obligations: 'Danh sách nghĩa vụ',
  covenants: 'Điều khoản cam kết',
  exposure: 'Phân tích phơi nhiễm',
  simulation: 'Mô phỏng Stress-test',
  collateral: 'Tài sản đảm bảo',
};

export const RiskModule: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { clientId } = useParams<{ clientId?: string }>();
  
  // Get last segment of path (e.g. /risk/treasury -> 'treasury')
  const currentPath = location.pathname.split('/').pop() || 'dashboard';
  const [activeTab, setActiveTab] = useState(currentPath);
  
  const [clients, setClients] = useState<any[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  // Sync state with URL pathname updates and handle base route redirections
  useEffect(() => {
    const path = location.pathname.split('/').pop() || 'dashboard';
    if (componentMap[path]) {
      setActiveTab(path);
    } else {
      const targetTab = componentMap[path] ? path : 'dashboard';
      if (clientId) {
        navigate(`/clients/${clientId}/risk/${targetTab}`, { replace: true });
      } else {
        navigate(`/risk/${targetTab}`, { replace: true });
      }
    }
  }, [location.pathname, navigate, clientId]);

  // Load clients and handle global redirection if on raw /risk routes
  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoadingClients(true);
        const response = await clientApi.getClients({ limit: 100 });
        const list = Array.isArray(response) ? response : (response?.data || []);
        setClients(list);
        
        // If there is no clientId in URL, redirect immediately to local storage client or first client
        if (!clientId) {
          const defaultClientId = localStorage.getItem('activeClientId') || (list.length > 0 ? list[0].id : 'vinh-thinh');
          localStorage.setItem('activeClientId', defaultClientId);
          navigate(`/clients/${defaultClientId}/risk/${activeTab}`, { replace: true });
        }
      } catch (err) {
        console.error('Failed to load clients in RiskModule', err);
      } finally {
        setLoadingClients(false);
      }
    };
    
    fetchClients();
  }, [clientId, navigate, activeTab]);

  const handleClientChange = (newClientId: string) => {
    localStorage.setItem('activeClientId', newClientId);
    navigate(`/clients/${newClientId}/risk/${activeTab}`, { replace: true });
  };
  
  // Select corresponding target subcomponent
  const Component = componentMap[activeTab];
  
  const currentClient = clients.find(c => c.id === clientId);
  const currentClientName = currentClient ? currentClient.fullName : 'Đang tải...';

  // Tab configurations
  const tabs = [
    { id: 'dashboard', name: 'Tổng quan rủi ro' },
    { id: 'treasury', name: 'Treasury & Dòng tiền' },
    { id: 'obligations', name: 'Danh sách nghĩa vụ' },
    { id: 'covenants', name: 'Điều khoản cam kết' },
    { id: 'exposure', name: 'Phân tích phơi nhiễm' },
    { id: 'simulation', name: 'Mô phỏng Stress-test' },
    { id: 'collateral', name: 'Tài sản đảm bảo' },
  ];
  
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (clientId) {
      navigate(`/clients/${clientId}/risk/${tabId}`, { replace: true });
    } else {
      navigate(`/risk/${tabId}`, { replace: true });
    }
  };
  
  return (
    <div className="p-6 w-full h-full animate-fadeIn min-h-screen bg-slate-50 dark:bg-slate-900/40 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* Module Title Header + Client Picker Dropdown */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800/60 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
            Quản trị Rủi ro & Treasury
          </h1>
          <p className="text-xs text-[#0097A7] dark:text-teal-400 font-mono uppercase tracking-widest mt-1.5 flex items-center gap-1.5 font-bold">
            <Building2 size={13} />
            Khách hàng đang xem: <span className="underline font-black">{currentClientName}</span>
          </p>
        </div>

        {/* Dynamic Client Selector Dropdown Drop-in */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 shadow-sm border border-slate-250 dark:border-slate-850 px-3 py-2 rounded-xl transition duration-150">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono whitespace-nowrap">Chọn khách hàng:</span>
          {loadingClients ? (
            <span className="text-xs text-slate-400 animate-pulse font-bold">Đang tải danh sách...</span>
          ) : (
            <select
              value={clientId || ''}
              onChange={(e) => handleClientChange(e.target.value)}
              className="bg-transparent border-none text-xs font-black text-[#0097A7] dark:text-teal-400 focus:outline-none cursor-pointer max-w-[220px]"
            >
              {clients.map(c => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold">
                  {c.fullName}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
      
      {/* Tabs navigation - replacing sidebar sub-commands */}
      <div className="border-b border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto select-none">
        <nav className="flex gap-2 min-w-max pb-px">
          {tabs.map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  px-4 py-2.5 text-xs font-bold tracking-wider uppercase rounded-t-lg transition-all duration-200 cursor-pointer border-b-2
                  ${isTabActive
                    ? 'bg-teal-50 dark:bg-teal-950/20 text-[#0097A7] dark:text-teal-400 border-[#0097A7] dark:border-teal-400 font-black'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-950/40 border-transparent'
                  }
                `}
              >
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>
      
      {/* Tab Render Viewport - keyed by activeTab or clientId to guarantee pristine mounting refresh */}
      <div key={`${clientId}-${activeTab}`} className="risk-content-viewport w-full h-full">
        {Component ? <Component /> : <RiskDashboard />}
      </div>
    </div>
  );
};

export default RiskModule;
