import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { CreditCard, PlusCircle, History, Landmark, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { TransactionsProvider } from './TransactionsContext';

export const TransactionsLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { name: 'Lịch sử giao dịch', path: '/transactions/history', icon: History },
    { name: 'Thêm chi phí mới', path: '/transactions/add-expense', icon: ArrowDownRight },
    { name: 'Thêm doanh thu mới', path: '/transactions/add-revenue', icon: ArrowUpRight },
  ];

  return (
    <TransactionsProvider>
      <div id="transactions-module-root" className="space-y-6 animate-fadeIn pb-12">
        {/* Upper header title card block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
          <div>
            <span className="text-[10px] font-black text-[#0097A7] uppercase tracking-widest block">ASSET TRANSACTIONS LOGISTICS</span>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1 uppercase tracking-tight flex items-center gap-3">
              <Landmark className="text-[#0097A7]" size={28} />
              Quản lý Giao dịch
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Dịch vụ kế toán, đối chiếu số dư và ghi nhận dòng tài chính. Quản lý đồng bộ chi phí hoạt động, hoa hồng, doanh thu cho thuê bất động sản và lợi tức đầu tư của các quỹ.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {location.pathname !== '/transactions/add-expense' && (
              <button
                onClick={() => navigate('/transactions/add-expense')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/60 text-slate-700 dark:text-slate-300 font-bold text-[11px] uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
              >
                <PlusCircle size={14} className="text-[#0097A7]" />
                Chi phí mới
              </button>
            )}
            {location.pathname !== '/transactions/add-revenue' && (
              <button
                onClick={() => navigate('/transactions/add-revenue')}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-750 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <PlusCircle size={14} />
                Doanh thu mới
              </button>
            )}
          </div>
        </div>

        {/* Segmented Tab Bar navigation links */}
        <div className="border-b border-slate-200/40 dark:border-slate-800/40">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = location.pathname === tab.path || (tab.path === '/transactions/history' && location.pathname === '/transactions');

              return (
                <button
                  key={tab.path}
                  onClick={() => navigate(tab.path)}
                  className={`px-5 py-3 rounded-t-xl text-xs font-bold uppercase tracking-wider cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
                    isActive
                      ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400 bg-slate-100/10 dark:bg-slate-900/10 font-extrabold'
                      : 'border-transparent text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={13} className={isActive ? 'text-[#0097A7] dark:text-teal-400' : 'text-slate-400'} />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Render sub route content */}
        <div className="mt-6">
          <Outlet />
        </div>
      </div>
    </TransactionsProvider>
  );
};
