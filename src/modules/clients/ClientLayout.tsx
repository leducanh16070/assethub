import React from 'react';
import { useParams, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { 
  ChevronLeft, 
  LayoutDashboard, 
  FileText, 
  Network,
  Download,
  DollarSign,
  Plus
} from 'lucide-react';
import { mockClients } from '../../mock/clientData';

export const ClientLayout: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Find the current active client in the mock database
  const client = mockClients.find(c => c.id === id) || mockClients[0];

  const currentTab = location.pathname.includes('/legal') 
    ? 'legal' 
    : location.pathname.includes('/decision') 
    ? 'decision' 
    : 'detail';

  const handleTabChange = (tabId: 'detail' | 'legal' | 'decision') => {
    if (tabId === 'detail') {
      navigate(`/clients/detail/${client.id}`);
    } else if (tabId === 'legal') {
      navigate(`/clients/legal/${client.id}`);
    } else if (tabId === 'decision') {
      navigate(`/clients/decision/${client.id}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Interactive breadcrumb bar with Back navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/clients/list')}
            className="flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200/60 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer transition-all"
            title="Quay lại danh sách"
          >
            <ChevronLeft size={16} />
          </button>
          
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                Khách hàng
              </span>
              <span className="text-[9px] font-extrabold text-[#0097A7] dark:text-teal-400 tracking-widest font-mono select-none">
                •
              </span>
              <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                {client.code}
              </span>
            </div>
            <h1 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mt-0.5">
              Hồ sơ: {client.name}
            </h1>
          </div>
        </div>

        {/* Global actions suited for high net worth families */}
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer">
            <Download size={12} />
            Xuất dữ liệu
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-[#0097A7] hover:bg-[#00838F] text-white transition-all cursor-pointer shadow-sm">
            <Plus size={12} />
            Giao dịch mới
          </button>
        </div>
      </div>

      {/* 2. Sub-tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800/80 -mx-6 md:-mx-10 px-6 md:px-10">
        <div className="flex gap-6 max-w-7xl mx-auto w-full">
          {[
            { id: 'detail', label: 'Dashboard Chi Tiết', icon: LayoutDashboard },
            { id: 'legal', label: 'Hồ Sơ Pháp Lý', icon: FileText },
            { id: 'decision', label: 'Cấu Trúc Ra Quyết Định', icon: Network }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as any)}
                className={`flex items-center gap-2 py-3 px-1 text-[11px] font-black tracking-widest uppercase border-b-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400'
                    : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-[#0097A7] dark:text-teal-400' : 'text-slate-400'} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Nested page layout content */}
      <div className="animate-fade-in">
        <Outlet />
      </div>
    </div>
  );
};
