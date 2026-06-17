import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { RiskDashboard } from '../risk/RiskDashboard';
import { TreasuryFlow } from '../risk/TreasuryFlow';
import { ObligationsList } from '../risk/ObligationsList';
import { Covenants } from '../risk/Covenants';
import { ExposureAnalysis } from '../risk/ExposureAnalysis';
import { StressSimulation } from '../risk/StressSimulation';
import { CollateralAssets } from '../risk/CollateralAssets';
import { VolatilityAnalysis } from '../risk/VolatilityAnalysis';
import { clientApi } from './clientApi';
import { Building2 } from 'lucide-react';

// Map path segment -> component
const componentMap: Record<string, React.ComponentType<any>> = {
  dashboard: RiskDashboard,
  treasury: TreasuryFlow,
  obligations: ObligationsList,
  covenants: Covenants,
  exposure: ExposureAnalysis,
  simulation: StressSimulation,
  collateral: CollateralAssets,
  volatility: VolatilityAnalysis,
};

// Map path segment -> title
const titleMap: Record<string, string> = {
  dashboard: 'Tổng quan rủi ro',
  treasury: 'Treasury & Dòng tiền',
  obligations: 'Danh sách nghĩa vụ',
  covenants: 'Điều khoản cam kết',
  exposure: 'Phân tích phơi nhiễm',
  simulation: 'Mô phỏng Stress-test',
  collateral: 'Tài sản đảm bảo',
  volatility: 'Biến động & Tương quan',
};

const tabs = [
  { id: 'dashboard', label: 'Tổng quan rủi ro' },
  { id: 'treasury', label: 'Treasury & Dòng tiền' },
  { id: 'obligations', label: 'Danh sách nghĩa vụ' },
  { id: 'covenants', label: 'Điều khoản cam kết' },
  { id: 'exposure', label: 'Phân tích phơi nhiễm' },
  { id: 'simulation', label: 'Mô phỏng Stress-test' },
  { id: 'collateral', label: 'Tài sản đảm bảo' },
  { id: 'volatility', label: 'Biến động & Tương quan' },
];

export const ClientRiskModule: React.FC = () => {
  const { clientId } = useParams<{ clientId?: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine current active subtab/view from URL (e.g. /clients/:clientId/risk/treasury -> 'treasury')
  const currentTab = location.pathname.split('/').pop() || 'dashboard';
  const [activeTab, setActiveTab] = useState(currentTab);

  const [clients, setClients] = useState<any[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  // Load client parameters to get current selected client's full name and handle fallback
  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoadingClients(true);
        const response = await clientApi.getClients({ limit: 100 });
        const list = Array.isArray(response) ? response : (response?.data || []);
        setClients(list);

        // Save active clientId in localStorage for sidebar and state consistency
        if (clientId) {
          localStorage.setItem('activeClientId', clientId);
        } else {
          const defaultClientId = localStorage.getItem('activeClientId') || (list.length > 0 ? list[0].id : 'vinh-thinh');
          localStorage.setItem('activeClientId', defaultClientId);
          navigate(`/clients/${defaultClientId}/risk/dashboard`, { replace: true });
        }
      } catch (err) {
        console.error('Failed to load clients in ClientRiskModule', err);
      } finally {
        setLoadingClients(false);
      }
    };

    fetchClients();
  }, [clientId, navigate]);

  // Synchronize state with URL pathname updates
  useEffect(() => {
    const segment = location.pathname.split('/').pop() || 'dashboard';
    if (componentMap[segment]) {
      setActiveTab(segment);
    } else {
      // Handle fallback redirection
      const activeId = clientId || localStorage.getItem('activeClientId') || 'vinh-thinh';
      navigate(`/clients/${activeId}/risk/dashboard`, { replace: true });
    }
  }, [location.pathname, clientId, navigate]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    const activeId = clientId || localStorage.getItem('activeClientId') || 'vinh-thinh';
    navigate(`/clients/${activeId}/risk/${tabId}`, { replace: true });
  };

  const handleClientChange = (newClientId: string) => {
    localStorage.setItem('activeClientId', newClientId);
    navigate(`/clients/${newClientId}/risk/${activeTab}`, { replace: true });
  };

  const ActiveComponent = componentMap[activeTab] || RiskDashboard;
  const currentClient = clients.find(c => c.id === clientId);
  const currentClientName = currentClient ? currentClient.fullName : 'Đang tải...';

  if (!clientId) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-800/60">
        <p className="text-sm font-bold text-slate-500">Vui lòng chọn khách hàng trước khi xem dữ liệu rủi ro.</p>
      </div>
    );
  }

  return (
    <div className="p-6 w-full h-full animate-fadeIn min-h-screen bg-slate-50/50 dark:bg-slate-900/30 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* Module Title Header + Client Picker Dropdown */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800/60 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
            Rủi ro & Treasury - {titleMap[activeTab] || 'Tổng quan'}
          </h1>
          <p className="text-xs text-[#0097A7] dark:text-teal-400 font-mono uppercase tracking-widest mt-1.5 flex items-center gap-1.5 font-bold">
            <Building2 size={13} />
            Khách hàng đang xem: <span className="underline font-black">{currentClientName}</span>
          </p>
        </div>

        {/* Dynamic Client Selector Dropdown */}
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

      {/* Navigation tabs */}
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
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Formatted Content Viewport - keyed to trigger remount when activeTab or clientId shifts */}
      <div key={`${clientId}-${activeTab}`} className="risk-content-viewport w-full h-full">
        <ActiveComponent />
      </div>
    </div>
  );
};

export default ClientRiskModule;
