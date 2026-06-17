import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { NotificationList } from './NotificationList';
import { CreateNotificationForm } from './CreateNotificationForm';
import { NotificationDetail } from './NotificationDetail';
import { Bell, Send, History } from 'lucide-react';

interface NotificationDashboardProps {}

export const NotificationDashboard: React.FC<NotificationDashboardProps> = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'create' | 'detail'>('list');
  const [selectedNotifId, setSelectedNotifId] = useState<string | null>(null);

  const handleSelectNotification = (id: string) => {
    setSelectedNotifId(id);
    setActiveTab('detail');
  };

  const handleCreateSuccess = () => {
    setActiveTab('list');
  };

  return (
    <div className="space-y-6" id="admin-notification-dashboard">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-slate-900 via-[#006064] to-slate-900 border border-slate-800 p-6 md:p-8 rounded-2xl shadow-xl overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(0,151,167,0.15),transparent_60%)] pointer-events-none" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="p-3 bg-[#0097A7]/20 border border-[#0097A7]/40 rounded-xl text-[#0097A7]">
            <Bell size={24} className="animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">Trung tâm chiến dịch truyền thông (Notification Center)</h2>
            <p className="text-slate-300 text-xs mt-1 max-w-xl">
              Cổng quản trị tối cao điều phối tất cả luồng thông báo, tin cảnh báo, và tiến trình lập lịch gửi tin quảng bá tự động cho toàn hệ thống Plutus.
            </p>
          </div>
        </div>
      </div>

      {/* Main interactive area with transition animations */}
      <AnimatePresence mode="wait">
        {activeTab === 'list' && (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <NotificationList 
              onSelect={handleSelectNotification} 
              onCompose={() => setActiveTab('create')} 
            />
          </motion.div>
        )}

        {activeTab === 'create' && (
          <motion.div
            key="create"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <CreateNotificationForm 
              onSuccess={handleCreateSuccess} 
              onCancel={() => setActiveTab('list')} 
            />
          </motion.div>
        )}

        {activeTab === 'detail' && selectedNotifId && (
          <motion.div
            key="detail"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <NotificationDetail 
              notificationId={selectedNotifId} 
              onBack={() => {
                setSelectedNotifId(null);
                setActiveTab('list');
              }} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
