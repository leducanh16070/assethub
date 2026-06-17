import React from 'react';
import { AlertCircle } from 'lucide-react';

interface OfflineBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ visible, onDismiss }) => {
  if (!visible) return null;
  
  return (
    <div id="offline-banner" className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-3.5 mb-5 rounded-r-lg shadow-sm animate-fade-in">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-1 rounded bg-amber-100 dark:bg-amber-900/50">
            <AlertCircle className="text-amber-600 dark:text-amber-400" size={18} />
          </div>
          <span className="text-xs md:text-sm font-medium text-amber-800 dark:text-amber-300">
            Hệ thống backend hiện không hoạt động. Đang hiển thị dữ liệu cục bộ (offline mode).
          </span>
        </div>
        <button 
          id="btn-dismiss-offline-banner"
          onClick={onDismiss} 
          className="text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200 text-xs font-semibold cursor-pointer select-none transition-colors px-2 py-1 hover:bg-amber-100/50 dark:hover:bg-amber-900/35 rounded"
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default OfflineBanner;
