import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, Flame, Send, Clock, X, Users, Check } from 'lucide-react';

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface CreateNotificationFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateNotificationForm: React.FC<CreateNotificationFormProps> = ({ onSuccess, onCancel }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'info' | 'warning' | 'success' | 'error'>('info');
  
  // Auditing target constraints
  const [targetType, setTargetType] = useState<'all' | 'roles' | 'users'>('all');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');

  // Available database users
  const [usersList, setUsersList] = useState<UserItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMess, setErrorMess] = useState<string | null>(null);

  // Available roles matching permission configurations
  const availableRoles = [
    { value: 'admin', label: 'Quản trị viên (Admin)' },
    { value: 'hr', label: 'Quản lý nhân sự (HR)' },
    { value: 'project_manager', label: 'Quản lý dự án (PM)' },
    { value: 'analyst', label: 'Phân tích viên (Analyst)' },
    { value: 'compliance', label: 'Kiểm soát tuân thủ (Compliance)' },
    { value: 'viewer', label: 'Người xem (Viewer)' }
  ];

  // Fetch list of users for selection
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/users/list');
        if (res.ok) {
          const data = await res.json();
          setUsersList(data);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh sách người dùng:', err);
      }
    };
    fetchUsers();

    // Default scheduled time matching current time + 5 minutes
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
    setScheduledTime(localISOTime);
  }, []);

  const handleRoleToggle = (role: string) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter(r => r !== role));
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  const handleUserToggle = (id: string) => {
    if (selectedUserIds.includes(id)) {
      setSelectedUserIds(selectedUserIds.filter(uid => uid !== id));
    } else {
      setSelectedUserIds([...selectedUserIds, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMess(null);

    if (!title.trim() || !content.trim()) {
      setErrorMess('Vui lòng điền đầy đủ tiêu đề và nội dung thông báo.');
      return;
    }

    if (targetType === 'roles' && selectedRoles.length === 0) {
      setErrorMess('Vui lòng chọn ít nhất một vai trò nhận thông báo.');
      return;
    }

    if (targetType === 'users' && selectedUserIds.length === 0) {
      setErrorMess('Vui lòng chọn ít nhất một người dùng nhận thông báo.');
      return;
    }

    if (isScheduled && !scheduledTime) {
      setErrorMess('Vui lòng chọn thời gian lên lịch phát thông báo.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        type,
        targetRoles: targetType === 'roles' ? selectedRoles : [],
        targetUserIds: targetType === 'users' ? selectedUserIds : [],
        isScheduled,
        scheduledTime: isScheduled ? new Date(scheduledTime).toISOString() : undefined
      };

      const res = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Có lỗi xảy ra khi tạo thông báo.');
      }

      onSuccess();
    } catch (err: any) {
      setErrorMess(err.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="create-notification-form" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden max-w-2xl mx-auto transition-all duration-300">
      {/* Form Header */}
      <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Send size={16} className="text-[#0097A7]" />
            Soạn thông báo hệ thống mới
          </h3>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Gửi ngay hoặc lên lịch phát tự động đến các vai trò hay cá nhân.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Form Area */}
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {errorMess && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-800 rounded-xl flex items-start gap-2.5 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <p>{errorMess}</p>
          </div>
        )}

        {/* Title details */}
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 uppercase font-mono tracking-wider">
            Tiêu đề thông báo *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nhập tiêu đề tóm lược nội dung (ví dụ: Bảo trì hệ thống, Lịch nghỉ lễ...)"
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#0097A7] dark:focus:border-[#0097A7] transition-all"
          />
        </div>

        {/* Content detail */}
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 uppercase font-mono tracking-wider">
            Nội dung thông báo *
          </label>
          <textarea
            required
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nhập chi tiết nội dung thông báo. Hỗ trợ hiển thị văn bản thuần..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#0097A7] dark:focus:border-[#0097A7] transition-all resize-y"
          />
        </div>

        {/* Types of notifications with styling presets */}
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase font-mono tracking-wider">
            Phân loại thông báo (Type)
          </label>
          <div className="grid grid-cols-4 gap-3">
            {[
              { id: 'info', label: 'Thông tin', icon: Info, border: 'border-blue-200 dark:border-blue-900', active: 'bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-500' },
              { id: 'success', label: 'Thành công', icon: CheckCircle, border: 'border-emerald-200 dark:border-emerald-900', active: 'bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-500' },
              { id: 'warning', label: 'Cảnh báo', icon: AlertCircle, border: 'border-amber-200 dark:border-amber-900', active: 'bg-amber-50/50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-500' },
              { id: 'error', label: 'Sự cố khẩn', icon: Flame, border: 'border-rose-200 dark:border-rose-900', active: 'bg-rose-50/50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-500' }
            ].map((preset) => {
              const Icon = preset.icon;
              const isSelected = type === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setType(preset.id as any)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transiton-all cursor-pointer ${
                    isSelected 
                      ? preset.active + ' border-2 shadow-sm' 
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={16} />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipients targeting configuration */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase font-mono tracking-wider">
              Khán thính giả mục tiêu (Target Audience)
            </label>
            <div className="flex gap-4">
              {[
                { value: 'all', label: 'Tất cả người dùng' },
                { value: 'roles', label: 'Lọc vai trò (Role)' },
                { value: 'users', label: 'Gửi người dùng cụ thể' }
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="targetType"
                    checked={targetType === opt.value}
                    onChange={() => setTargetType(opt.value as any)}
                    className="text-[#0097A7] focus:ring-[#0097A7] bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-850 h-3.5 w-3.5"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Role Checkbox selector */}
          {targetType === 'roles' && (
            <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800 space-y-2">
              <label className="block text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">
                Chọn danh sắc vai trò nhận tin:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {availableRoles.map((role) => {
                  const active = selectedRoles.includes(role.value);
                  return (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => handleRoleToggle(role.value)}
                      className={`flex items-center justify-between p-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0097A7]/10 border-[#0097A7]/60 text-teal-700 dark:text-teal-400'
                          : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span>{role.label}</span>
                      {active ? <Check size={13} className="text-[#0097A7]" /> : <div className="w-3.5 h-3.5 rounded border border-slate-300 dark:border-slate-700" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom users multi-dropdown / checkable list search */}
          {targetType === 'users' && (
            <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800 space-y-2">
              <label className="block text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">
                Chọn người dùng cụ thể nhận tin ({selectedUserIds.length}):
              </label>
              <div className="max-h-36 overflow-y-auto bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-2 divide-y divide-slate-100 dark:divide-slate-850">
                {usersList.length === 0 ? (
                  <p className="text-[10px] text-slate-400 p-2 text-center">Đang tải danh sách tài khoản...</p>
                ) : (
                  usersList.map((user) => {
                    const active = selectedUserIds.includes(user.id);
                    return (
                      <div
                        key={user.id}
                        onClick={() => handleUserToggle(user.id)}
                        className={`flex items-center justify-between p-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors select-none ${
                          active ? 'bg-slate-50 dark:bg-slate-900/50' : ''
                        }`}
                      >
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-100">{user.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{user.email} • {user.role.toUpperCase()}</p>
                        </div>
                        {active ? <Check size={13} className="text-[#0097A7] stroke-2" /> : <div className="w-4 h-4 rounded border border-slate-300 dark:border-slate-700" />}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Delivery Schedule block */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3">
          <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isScheduled}
              onChange={(e) => setIsScheduled(e.target.checked)}
              className="text-[#0097A7] focus:ring-[#0097A7] bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-800 rounded h-4 w-4"
            />
            <div className="flex items-center gap-1.5">
              <Clock size={15} className="text-slate-400" />
              <span>Tiến hành lên lịch phát sóng tự động (Scheduler)</span>
            </div>
          </label>

          {isScheduled && (
            <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                Hệ thống tự động phát sóng vào lúc:
              </label>
              <input
                type="datetime-local"
                required={isScheduled}
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#0097A7] max-w-sm"
              />
            </div>
          )}
        </div>

        {/* Buttons submission */}
        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center justify-center gap-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white px-5 py-2 rounded-xl text-xs font-black shadow-md shadow-teal-500/10 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Đang gửi...
              </>
            ) : isScheduled ? (
              <>
                <Clock size={14} />
                Lưu lịch thông báo
              </>
            ) : (
              <>
                <Send size={14} />
                Tạo và gửi ngay
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
