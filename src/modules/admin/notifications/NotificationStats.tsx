import React from 'react';
import { Bell, Send, Clock, Eye, Percent } from 'lucide-react';

interface NotificationStatsProps {
  stats: {
    total: number;
    sent: number;
    pending: number;
    cancelled: number;
    deliveredCount: number;
    readCount: number;
  };
}

export const NotificationStats: React.FC<NotificationStatsProps> = ({ stats }) => {
  const readRate = stats.deliveredCount > 0 
    ? Math.round((stats.readCount / stats.deliveredCount) * 100) 
    : 0;

  const statCards = [
    {
      id: "stat-total",
      label: "Tổng Thông Báo",
      value: stats.total,
      icon: Bell,
      color: "text-blue-500 bg-blue-500/10 dark:text-blue-400 dark:bg-blue-950/20",
    },
    {
      id: "stat-sent",
      label: "Đã Phát Đi (Sent)",
      value: stats.sent,
      icon: Send,
      color: "text-emerald-500 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-950/20",
    },
    {
      id: "stat-pending",
      label: "Chờ Gửi Lịch",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-950/20",
    },
    {
      id: "stat-read",
      label: "Tổng Lượt Đọc",
      value: stats.readCount,
      icon: Eye,
      color: "text-[#0097A7] bg-[#0097A7]/10 dark:text-teal-400 dark:bg-teal-950/20",
    },
    {
      id: "stat-rate",
      label: "Tỷ Lệ Đọc",
      value: `${readRate}%`,
      icon: Percent,
      color: "text-indigo-500 bg-indigo-500/10 dark:text-indigo-400 dark:bg-indigo-950/20",
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            id={card.id}
            className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm transition-all duration-200"
          >
            <div className={`p-3 rounded-xl ${card.color} flex items-center justify-center`}>
              <Icon size={18} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 dark:text-slate-500">
                {card.label}
              </p>
              <h4 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
                {card.value}
              </h4>
            </div>
          </div>
        );
      })}
    </div>
  );
};
