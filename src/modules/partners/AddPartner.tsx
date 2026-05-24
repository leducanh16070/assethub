import React, { useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { Handshake, Mail, Globe, Phone, FileText, Check, ArrowLeft, Building2, Cpu, Scale } from 'lucide-react';
import { Partner } from './types';

interface OutletContextType {
  onAddPartner: (p: Omit<Partner, 'id'>) => void;
}

export const AddPartner: React.FC = () => {
  const { onAddPartner } = useOutletContext<OutletContextType>();
  const navigate = useNavigate();

  // Form states
  const [partnerName, setPartnerName] = useState('');
  const [type, setType] = useState<Partner['type']>('Tài chính');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [initialProject, setInitialProject] = useState('');
  const [initialProgress, setInitialProgress] = useState(30);
  const [status, setStatus] = useState<Partner['status']>('Đang hoạt động');

  // Interactive feedback
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!partnerName.trim()) {
      setErrorMsg('Vui lòng nhập tên đối tác');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Vui lòng nhập email hợp lệ');
      return;
    }

    setErrorMsg(null);

    // Call onAddPartner
    onAddPartner({
      name: partnerName.trim(),
      type,
      email: email.trim(),
      phone: phone.trim() || undefined,
      website: website.trim() || undefined,
      description: description.trim() || `Đối tác liên kết thuộc khối chuyên môn ${type}`,
      project: initialProject.trim() || `Tích hợp hệ thống ${partnerName.trim()}`,
      progress: initialProgress,
      status
    });

    setSuccessMsg(`Đăng ký đối tác thành công! Hệ thống đã mật mã hóa dữ liệu liên kết cho ${partnerName}.`);
    
    // Clear state or auto-navigate
    setTimeout(() => {
      setSuccessMsg(null);
      navigate('/partners/list');
    }, 2000);
  };

  return (
    <div id="add-partner-container" className="max-w-3xl mx-auto bg-white dark:bg-slate-910 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl shadow-md animate-scaleUp">
      
      <div className="flex items-center gap-3 pb-5 border-b border-slate-100 dark:border-slate-800 mb-6">
        <button 
          onClick={() => navigate('/partners/list')}
          className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft size={14} />
        </button>
        <div>
          <h2 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">Đăng ký thành viên liên minh mới</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Khai báo cấu trúc tư cách pháp nhân và hệ thống rủi ro ban đầu</p>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-2xl flex items-center gap-2.5 animate-bounce">
          <Check size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold rounded-2xl animate-pulse">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        
        {/* Core details layout split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Tên tổ chức / Đối tác *
            </label>
            <input
              type="text"
              required
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Swiss Capital Group, Nexus Quantum..."
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Lĩnh vực hoạt động chính
            </label>
            <div className="relative">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white appearance-none text-xs"
              >
                <option value="Tài chính">🏦 Tài chính Quốc tế</option>
                <option value="Công nghệ">💻 Công nghệ Blockchain</option>
                <option value="Pháp lý">⚖️ Tư vấn Pháp lý & Tuân thủ</option>
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                ▼
              </div>
            </div>
          </div>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Địa chỉ Email liên lạc *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@swiss-capital.ch"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Số điện thoại
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+41 22 789 2200"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
              Website chính thức
            </label>
            <div className="relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://swiss-capital.ch"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Description textarea */}
        <div className="space-y-1.5">
          <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
            Mô tả định vị liên kết & rủi ro pháp lý
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Mô tả cấu trúc pháp lý, chiến lược phát triển bền vững hoặc thỏa thuận NDA..."
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white"
          />
        </div>

        {/* Associated initial Project information box */}
        <div className="p-5 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 rounded-2xl space-y-4">
          <span className="text-[10px] font-black text-[#0097A7] block uppercase tracking-widest">
            Khai báo dự án khởi điểm
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Tên dự án chung thiết lập ban đầu
              </label>
              <input
                type="text"
                value={initialProject}
                onChange={(e) => setInitialProject(e.target.value)}
                placeholder="Quản lý Quỹ Hưu trí G2, Tích hợp Vi Lạnh..."
                className="w-full px-4 py-2.5 bg-white dark:bg-slate-905 border border-slate-150 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Tiến độ khởi đầu ({initialProgress}%)
              </label>
              <div className="flex items-center gap-3 pt-2.5">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={initialProgress}
                  onChange={(e) => setInitialProgress(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#0097A7]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Selection of partner status */}
        <div className="space-y-1.5">
          <label className="font-extrabold text-slate-700 dark:text-slate-300 block uppercase tracking-wider">
            Trạng thái thẩm định
          </label>
          <div className="flex gap-3">
            {[
              { id: 'Đang hoạt động', label: '✅ Đang hoạt động' },
              { id: 'Đang đánh giá', label: '🔍 Đang thẩm định' },
              { id: 'Đang tạm dừng', label: '⚠️ Tạm hoãn' }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatus(st.id as any)}
                className={`px-4 py-2.5 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                  status === st.id
                    ? 'border-[#0097A7] bg-[#0097A7]/5 text-[#0097A7] dark:border-teal-500 dark:text-teal-400 font-black'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Final validation row actions */}
        <div className="pt-4 border-t border-slate-150 dark:border-slate-800/60 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/partners/list')}
            className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold text-xs uppercase tracking-wide text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-850 cursor-pointer"
          >
            Hủy bỏ
          </button>
          
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-[#0097A7] dark:hover:bg-teal-600 text-white font-black text-xs uppercase tracking-wide cursor-pointer shadow-md"
          >
            Lưu hồ sơ đối tác
          </button>
        </div>

      </form>

    </div>
  );
};
