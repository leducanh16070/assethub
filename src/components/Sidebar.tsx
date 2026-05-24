import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  UserSquare2, 
  FileText, 
  Lock, 
  Settings,
  ChevronRight,
  DollarSign,
  ShieldAlert,
  Handshake,
  Receipt
} from 'lucide-react';

interface SidebarProps {
  currentActive?: string;
  onNavigate?: (menuId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentActive = 'financial', 
  onNavigate 
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeItem, setActiveItem] = useState(currentActive);
  const [isDashboardOpen, setIsDashboardOpen] = useState(true);
  const [isAssetsOpen, setIsAssetsOpen] = useState(false);
  const [isStaffOpen, setIsStaffOpen] = useState(false);
  const [isClientsOpen, setIsClientsOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isRiskOpen, setIsRiskOpen] = useState(false);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [isPartnersOpen, setIsPartnersOpen] = useState(false);
  const [isTransactionsOpen, setIsTransactionsOpen] = useState(false);
  const [prevBaseRoute, setPrevBaseRoute] = useState('');

  useEffect(() => {
    const path = location.pathname;
    const currentBaseRoute = path.split('/')[1] || '';

    if (currentBaseRoute !== prevBaseRoute) {
      if (currentBaseRoute === 'staff') {
        setIsStaffOpen(true);
      } else if (currentBaseRoute === 'clients') {
        setIsClientsOpen(true);
      } else if (currentBaseRoute === 'assets') {
        setIsAssetsOpen(true);
      } else if (currentBaseRoute === 'reports') {
        setIsReportsOpen(true);
      } else if (currentBaseRoute === 'risk') {
        setIsRiskOpen(true);
      } else if (currentBaseRoute === 'vault') {
        setIsVaultOpen(true);
      } else if (currentBaseRoute === 'partners') {
        setIsPartnersOpen(true);
      } else if (currentBaseRoute === 'transactions') {
        setIsTransactionsOpen(true);
      } else if (currentBaseRoute === 'dashboard' || path === '/') {
        setIsDashboardOpen(true);
      }
      setPrevBaseRoute(currentBaseRoute);
    }

    if (path.startsWith('/staff')) {
      if (path === '/staff/list') setActiveItem('staff-list');
      else if (path.startsWith('/staff/detail')) setActiveItem('staff-detail');
      else if (path === '/staff/add') setActiveItem('staff-add');
      else if (path === '/staff/commission-history') setActiveItem('staff-commission-history');
      else if (path === '/staff/performance-report') setActiveItem('staff-performance-report');
    } else if (path.startsWith('/clients')) {
      if (path === '/clients/list') setActiveItem('clients-list');
      else if (path.startsWith('/clients/detail')) setActiveItem('clients-detail');
      else if (path.startsWith('/clients/legal')) setActiveItem('clients-legal');
      else if (path.startsWith('/clients/decision')) setActiveItem('clients-decision');
    } else if (path.startsWith('/reports')) {
      if (path === '/reports/staff-performance') setActiveItem('reports-staff-performance');
      else if (path === '/reports/portfolio') setActiveItem('reports-portfolio');
      else if (path === '/reports/client-center') setActiveItem('reports-client-center');
      else if (path === '/reports/financial-deep') setActiveItem('reports-financial-deep');
      else if (path === '/reports/revenue-cost') setActiveItem('reports-revenue-cost');
    } else if (path.startsWith('/risk')) {
      if (path === '/risk/entity-analysis') setActiveItem('risk-entity-analysis');
      else if (path.startsWith('/risk/entity-detail')) setActiveItem('risk-entity-detail');
      else if (path.startsWith('/risk/remediation')) setActiveItem('risk-remediation');
      else if (path === '/risk/system-center') setActiveItem('risk-system-center');
      else if (path === '/risk/post-remediation-report') setActiveItem('risk-post-remediation-report');
    } else if (path.startsWith('/partners')) {
      if (path === '/partners/list') setActiveItem('partners-list');
      else if (path === '/partners/add') setActiveItem('partners-add');
      else if (path === '/partners/projects') setActiveItem('partners-projects');
      else if (path === '/partners/reports') setActiveItem('partners-reports');
    } else if (path.startsWith('/transactions')) {
      if (path === '/transactions/history') setActiveItem('transactions-history');
      else if (path === '/transactions/add-expense') setActiveItem('transactions-add-expense');
      else if (path === '/transactions/add-revenue') setActiveItem('transactions-add-revenue');
    } else if (path.startsWith('/vault')) {
      if (path === '/vault/all') setActiveItem('vault-all');
      else if (path === '/vault/contracts') setActiveItem('vault-contracts');
      else if (path === '/vault/financial') setActiveItem('vault-financial');
      else if (path === '/vault/reports') setActiveItem('vault-reports');
      else if (path === '/vault/trash') setActiveItem('vault-trash');
    } else {
      setActiveItem(currentActive);
    }
  }, [location.pathname, currentActive, prevBaseRoute]);

  const menuItems: any[] = [];

  const handleItemClick = (id: string, path?: string) => {
    setActiveItem(id);
    if (path) {
      navigate(path);
    } else {
      // Clear staff routes and go back to root state-based dashboard
      navigate('/');
    }
    if (onNavigate) {
      onNavigate(id);
    }
  };

  const isDashboardActive = activeItem === 'dashboard-aum' || activeItem === 'dashboard-financial' || activeItem === 'dashboard' || activeItem === 'financial';
  const isStaffActive = activeItem.startsWith('staff');
  const isClientsActive = activeItem.startsWith('clients');
  const isReportsActive = activeItem.startsWith('reports');
  const isRiskActive = activeItem.startsWith('risk');
  const isVaultActive = activeItem.startsWith('vault');
  const isPartnersActive = activeItem.startsWith('partners');
  const isTransactionsActive = activeItem.startsWith('transactions');

  return (
    <aside className="w-72 bg-slate-50 dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col h-screen fixed top-0 left-0 z-20 text-slate-700 dark:text-slate-300 transition-colors duration-250">
      {/* Logo Section (Fixed at top) */}
      <div className="pt-8 pb-4 px-8 shrink-0">
        <Logo size="md" className="text-slate-900 dark:text-white" />
      </div>

      {/* Navigation Items (Scrollable) */}
      <nav className="flex-1 overflow-y-auto px-6 py-4 space-y-1 sidebar-scroll">
        {/* Dashboard Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsDashboardOpen(!isDashboardOpen);
                // When toggled on and not already active on a dashboard, select default
                if (!isDashboardActive) {
                  handleItemClick('dashboard-aum');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isDashboardActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <LayoutDashboard 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isDashboardActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Dashboard</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isDashboardOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Dashboard Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isDashboardOpen ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {/* Nested Option 1: Tổng quan AUM */}
                <button
                  onClick={() => handleItemClick('dashboard-aum')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                    activeItem === 'dashboard-aum' || activeItem === 'dashboard'
                      ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80'
                      : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      activeItem === 'dashboard-aum' || activeItem === 'dashboard' ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                    }`} />
                    Tổng quan AUM
                  </span>
                </button>

                {/* Nested Option 2: Tài chính tổng hợp */}
                <button
                  onClick={() => handleItemClick('dashboard-financial')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                    activeItem === 'dashboard-financial' || activeItem === 'financial'
                      ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80'
                      : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      activeItem === 'dashboard-financial' || activeItem === 'financial' ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                    }`} />
                    Tài chính tổng hợp
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Assets Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsAssetsOpen(!isAssetsOpen);
                if (!activeItem.startsWith('assets')) {
                  handleItemClick('assets-list');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                activeItem.startsWith('assets') 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Briefcase 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    activeItem.startsWith('assets') ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Tài sản</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isAssetsOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Assets Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isAssetsOpen ? 'max-h-[350px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'assets-list', name: 'Danh mục quản lý' },
                  { id: 'assets-fluctuation', name: 'Biến động giá trị' },
                  { id: 'assets-detail', name: 'Chi tiết & rủi ro' },
                  { id: 'assets-exploitation', name: 'Khai thác & dòng tiền' },
                  { id: 'assets-pl', name: 'Quản lý P&L' },
                  { id: 'assets-ownership', name: 'Cấu trúc sở hữu' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-semibold'
                        : 'text-slate-400/85 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Clients (Khách hàng) Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsClientsOpen(!isClientsOpen);
                if (!activeItem.startsWith('clients')) {
                  handleItemClick('clients-list', '/clients/list');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isClientsActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Users 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isClientsActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Khách hàng</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isClientsOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Clients Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isClientsOpen ? 'max-h-[350px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'clients-list', name: 'Danh sách khách hàng', path: '/clients/list' },
                  { id: 'clients-detail', name: 'Dashboard chi tiết', path: '/clients/detail/vinh-thinh' },
                  { id: 'clients-legal', name: 'Hồ sơ pháp lý', path: '/clients/legal/vinh-thinh' },
                  { id: 'clients-decision', name: 'Cấu trúc ra quyết định', path: '/clients/decision/vinh-thinh' },
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Partners (Đối tác) Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsPartnersOpen(!isPartnersOpen);
                if (!activeItem.startsWith('partners')) {
                  handleItemClick('partners-list', '/partners/list');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isPartnersActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Handshake 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isPartnersActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Đối tác</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isPartnersOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Partners Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isPartnersOpen ? 'max-h-[355px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'partners-list', name: 'Tất cả đối tác', path: '/partners/list' },
                  { id: 'partners-add', name: 'Thêm đối tác mới', path: '/partners/add' },
                  { id: 'partners-projects', name: 'Dự án chung', path: '/partners/projects' },
                  { id: 'partners-reports', name: 'Báo cáo hợp tác', path: '/partners/reports' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transactions (Giao dịch) Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsTransactionsOpen(!isTransactionsOpen);
                if (!activeItem.startsWith('transactions')) {
                  handleItemClick('transactions-history', '/transactions/history');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isTransactionsActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Receipt 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isTransactionsActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Giao dịch</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isTransactionsOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Transactions Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isTransactionsOpen ? 'max-h-[355px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'transactions-history', name: 'Lịch sử giao dịch', path: '/transactions/history' },
                  { id: 'transactions-add-expense', name: 'Thêm chi phí mới', path: '/transactions/add-expense' },
                  { id: 'transactions-add-revenue', name: 'Thêm doanh thu mới', path: '/transactions/add-revenue' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Staff (Nhân sự) Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsStaffOpen(!isStaffOpen);
                if (!activeItem.startsWith('staff')) {
                  handleItemClick('staff-list', '/staff/list');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isStaffActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <UserSquare2 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isStaffActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Nhân sự</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isStaffOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Staff Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isStaffOpen ? 'max-h-[350px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'staff-list', name: 'Danh sách & hoa hồng', path: '/staff/list' },
                  { id: 'staff-detail', name: 'Hồ sơ chuyên viên', path: '/staff/detail/ASSET-S102' },
                  { id: 'staff-commission-history', name: 'Thanh toán hoa hồng', path: '/staff/commission-history' },
                  { id: 'staff-performance-report', name: 'Hiệu suất & báo cáo', path: '/staff/performance-report' },
                  { id: 'staff-add', name: 'Thêm nhân sự mới', path: '/staff/add' },
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reports (Báo cáo) Group Parent */}
          <div>
            <button
              onClick={() => {
                setIsReportsOpen(!isReportsOpen);
                if (!activeItem.startsWith('reports')) {
                  handleItemClick('reports-staff-performance', '/reports/staff-performance');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isReportsActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <FileText 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isReportsActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-550 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Báo cáo</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isReportsOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Reports Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isReportsOpen ? 'max-h-[350px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'reports-staff-performance', name: 'Hiệu suất & hoa hồng', path: '/reports/staff-performance' },
                  { id: 'reports-portfolio', name: 'Hợp nhất danh mục', path: '/reports/portfolio' },
                  { id: 'reports-client-center', name: 'Báo cáo khách hàng', path: '/reports/client-center' },
                  { id: 'reports-financial-deep', name: 'Phân tích chuyên sâu', path: '/reports/financial-deep' },
                  { id: 'reports-revenue-cost', name: 'Doanh thu & chi phí', path: '/reports/revenue-cost' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quản lý rủi ro (Risk Management) Section */}
          <div>
            <button
              onClick={() => setIsRiskOpen(!isRiskOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 mt-1 cursor-pointer ${
                isRiskActive 
                  ? 'bg-slate-200 dark:bg-slate-950 font-black border border-slate-300/40 dark:border-slate-800' 
                  : 'hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-500 hover:text-slate-900 dark:hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg border transition-colors ${
                  isRiskActive 
                    ? 'bg-[#0097A7] text-white border-transparent' 
                    : 'bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800'
                }`}>
                  <ShieldAlert size={14} />
                </div>
                <span className={`text-[12px] font-black uppercase tracking-wider ${
                  isRiskActive ? 'text-slate-950 dark:text-white' : 'text-slate-450 dark:text-slate-400'
                }`}>
                  Quản lý rủi ro
                </span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400/80 transition-transform duration-300 ${
                  isRiskOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Risk Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isRiskOpen ? 'max-h-[350px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'risk-entity-analysis', name: 'Phân tích rủi ro thực thể', path: '/risk/entity-analysis' },
                  { id: 'risk-entity-detail', name: 'Chi tiết rủi ro thực thể', path: '/risk/entity-detail/grand-horizon' },
                  { id: 'risk-remediation', name: 'Kế hoạch khắc phục', path: '/risk/remediation/grand-horizon' },
                  { id: 'risk-system-center', name: 'Trung tâm xử lý khẩn cấp', path: '/risk/system-center' },
                  { id: 'risk-post-remediation-report', name: 'Hiệu quả khắc phục', path: '/risk/post-remediation-report' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Vault (Kho tài liệu / Két) Section */}
          <div>
            <button
              onClick={() => {
                setIsVaultOpen(!isVaultOpen);
                if (!isVaultActive) {
                  handleItemClick('vault-all', '/vault/all');
                }
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                isVaultActive 
                  ? 'bg-slate-200/60 dark:bg-slate-900/60 text-[#0097A7] dark:text-teal-400 font-extrabold border border-slate-300/25 dark:border-slate-800/40' 
                  : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Lock 
                  size={17} 
                  className={`transition-colors duration-300 ${
                    isVaultActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7]'
                  }`} 
                />
                <span>Vault / Két</span>
              </div>
              <ChevronRight 
                size={14} 
                className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-300 ${
                  isVaultOpen ? 'rotate-90' : ''
                }`} 
              />
            </button>

            {/* Vault Submenu */}
            <div 
              className={`pl-5 mt-1 space-y-1 overflow-hidden transition-all duration-300 ease-in-out ${
                isVaultOpen ? 'max-h-[350px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="border-l border-slate-200 dark:border-slate-800 pl-4 py-1 space-y-1">
                {[
                  { id: 'vault-all', name: 'Tất cả tài liệu', path: '/vault/all' },
                  { id: 'vault-contracts', name: 'Hợp đồng (Contract)', path: '/vault/contracts' },
                  { id: 'vault-financial', name: 'Chứng từ tài chính', path: '/vault/financial' },
                  { id: 'vault-reports', name: 'Báo cáo lưu trữ', path: '/vault/reports' },
                  { id: 'vault-trash', name: 'Thùng rác', path: '/vault/trash' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => handleItemClick(sub.id, sub.path)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[11px] font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                      activeItem === sub.id
                        ? 'text-slate-950 dark:text-white bg-slate-200/50 dark:bg-slate-900/80 font-black'
                        : 'text-slate-400/80 dark:text-slate-500 hover:text-slate-950 dark:hover:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        activeItem === sub.id ? 'bg-[#0097A7]' : 'bg-slate-300 dark:bg-slate-800'
                      }`} />
                      {sub.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Other Top-Level Menu Items */}
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 font-bold text-xs tracking-wide uppercase group cursor-pointer ${
                  isActive 
                    ? 'bg-slate-200/70 dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm border border-slate-300/40 dark:border-slate-800/60' 
                    : 'hover:bg-slate-200/40 dark:hover:bg-slate-900/40 hover:text-slate-950 dark:hover:text-slate-100 text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon 
                    size={17} 
                    className={`transition-colors duration-300 ${
                      isActive ? 'text-[#0097A7]' : 'text-slate-400 dark:text-slate-500 group-hover:text-[#0097A7] dark:group-hover:text-slate-300'
                    }`} 
                  />
                  <span>{item.label}</span>
                </div>
                {/* Visual Active Indicator (Teal Pill) */}
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7] animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Senior Partner User Profile Section */}
        <div className="p-5 border-t border-slate-200 dark:border-slate-900 bg-slate-100/30 dark:bg-slate-900/30 shrink-0">
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-900/60 transition-colors duration-200 group">
          <div className="flex items-center gap-3.5">
            {/* Avatar block */}
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                {/* Render elegant stylized partner illustration */}
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-500 dark:text-slate-400">
                  <rect width="100" height="100" fill="#0f172a" />
                  <circle cx="50" cy="40" r="22" fill="#334155" />
                  <path d="M15 90 C 20 62, 80 62, 85 90 Z" fill="#475569" />
                  {/* Tie detail */}
                  <path d="M47 55 L53 55 L55 75 L50 82 L45 75 Z" fill="#0097A7" />
                </svg>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
            </div>

            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-[#0097A7] transition-colors duration-200">
                Huy Nguyễn
              </span>
              <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mt-0.5">
                ĐỐI TÁC CẤP CAO
              </span>
            </div>
          </div>

          <button className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">
            <Settings size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};
