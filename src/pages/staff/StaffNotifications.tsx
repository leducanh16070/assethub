import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Bell, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  MailWarning, 
  Tag,
  CircleDot
} from 'lucide-react';
import { getStaffNotificationsApi } from '../../services/staffApi';

interface Notification {
  id: number;
  title: string;
  content: string;
  tag: string;
  time: string;
  sender: string;
  read?: boolean;
}

export const StaffNotifications: React.FC = () => {
  const { darkTheme } = useOutletContext<{ darkTheme: boolean }>();
  const [notices, setNotices] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTag, setFilterTag] = useState<string>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const data = await getStaffNotificationsApi();
        // Set all to unread initially
        setNotices(data.map((n: Notification) => ({ ...n, read: false })));
      } catch (err) {
        console.error('Error fetching staff notices:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  const handleMarkAsRead = (id: number) => {
    setNotices(prev => prev.map(n => tId => n.id === id ? { ...n, read: true } : n));
    // Or just toggle
    setNotices(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const handleDismissNotice = (id: number) => {
    setNotices(prev => prev.filter(n => n.id !== id));
  };

  const handleMarkAllRead = () => {
    setNotices(prev => prev.map(n => ({ ...n, read: true })));
  };

  const tagsList = ['All', 'PHÁP LÝ', 'NHÂN SỰ', 'KỸ THUẬT'];

  const filteredNotices = notices.filter(n => {
    const matchesTag = filterTag === 'All' || n.tag.toLowerCase() === filterTag.toLowerCase();
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) || 
                          n.content.toLowerCase().includes(search.toLowerCase());
    return matchesTag && matchesSearch;
  });

  const unreadCount = notices.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="staff-notifications-page">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="text-indigo-500 w-6 h-6 animate-bounce" />
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">Thông báo nội bộ ({notices.length})</h2>
          </div>
          <p className="text-slate-400 text-xs mt-1">Nơi tập trung công điện, quy chuẩn hành chính và cảnh báo rủi ro</p>
        </div>
        
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-all shadow"
          >
            Đánh dấu đọc hết
          </button>
        )}
      </div>

      {/* Filter and search controllers */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search Input */}
        <div className="md:col-span-2 relative rounded-lg shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4.5 h-4.5 text-slate-500" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm tiêu đề hoặc nội dung thông cáo..."
            className="block w-full pl-10 pr-3 py-2 bg-slate-150 dark:bg-slate-900 border border-slate-700/60 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs transition-all text-left"
          />
        </div>

        {/* Filter Selection Tabs */}
        <div className="md:col-span-2 flex items-center gap-1.5 overflow-x-auto">
          {tagsList.map((tag) => (
            <button
              key={tag}
              onClick={() => setFilterTag(tag)}
              className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                filterTag === tag 
                  ? 'bg-indigo-600 text-white' 
                  : darkTheme 
                    ? 'bg-slate-900 text-slate-400 hover:bg-slate-800' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tag === 'All' ? 'Tất cả phân vùng' : tag}
            </button>
          ))}
        </div>
      </div>

      {/* Logs and notices canvas list */}
      <div className="space-y-4">
        {filteredNotices.length === 0 ? (
          <div className={`p-10 rounded-2xl border text-center shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <MailWarning className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold dark:text-slate-300">Hộp thư thông trị trống.</p>
            <p className="text-xs text-slate-500 mt-1">Không tìm thấy thông cáo nào phù hợp với bộ lọc hiện hành.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotices.map((notice, idx) => (
              <motion.div
                key={notice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`p-5 rounded-2xl border shadow-sm transition-all relative overflow-hidden ${
                  notice.read 
                    ? 'opacity-65 bg-slate-950/20 border-slate-900' 
                    : darkTheme 
                      ? 'bg-slate-900 border-slate-800/80 hover:border-slate-750' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Visual Unread dot indicator */}
                {!notice.read && (
                  <div className="absolute top-5 left-2">
                    <CircleDot className="w-3 h-3 text-indigo-500 animate-pulse fill-indigo-500" />
                  </div>
                )}
                
                <div className="pl-3.5 space-y-3">
                  <div className="flex justify-between items-center gap-2 flex-wrap text-[11px] text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold tracking-wider">
                        {notice.tag}
                      </span>
                      <span className="font-semibold flex items-center gap-1">
                        <Tag className="w-3 h-3 text-slate-500" /> {notice.sender}
                      </span>
                    </div>
                    <span className="font-mono">{notice.time}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className={`text-sm font-extrabold tracking-tight ${
                      notice.read ? 'text-slate-400' : 'dark:text-slate-100 text-slate-900'
                    }`}>
                      {notice.title}
                    </h3>
                    <p className={`text-xs leading-relaxed ${
                      notice.read ? 'text-slate-500' : 'dark:text-slate-300 text-slate-600'
                    }`}>
                      {notice.content}
                    </p>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/20 text-xs">
                    <button
                      onClick={() => handleMarkAsRead(notice.id)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                        notice.read 
                          ? 'bg-slate-950/40 text-slate-400 hover:bg-slate-950/60' 
                          : 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-500/20'
                      }`}
                      id={`mark-read-${notice.id}`}
                    >
                      {notice.read ? 'Đánh dấu Chưa đọc' : 'Đánh dấu Đã đọc'}
                    </button>
                    
                    <button
                      onClick={() => handleDismissNotice(notice.id)}
                      className="px-3 py-1 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-lg font-semibold border border-rose-500/20 transition-all"
                      id={`dismiss-${notice.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 inline mr-1 shrink-0" /> Xóa bỏ
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
