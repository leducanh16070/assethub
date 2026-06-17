import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  UserSquare2, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Lock, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileText,
  Download,
  Trash2
} from 'lucide-react';
import staffApi, { getStaffProfileApi, updateStaffProfileApi } from '../../services/staffApi';

interface ProfileDetails {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  joinDate: string;
  cumulativeCommissions: number;
  commissionOutstanding: number;
  rating: number;
  successRate: string;
  kpi: string;
  commissionStructure: {
    maintenanceFee?: string;
    performanceBonus?: string;
    kpiOverTarget?: string;
    riskAppetite?: string;
    riskScore?: number;
  };
}

export const StaffProfile: React.FC = () => {
  const { darkTheme } = useOutletContext<{ darkTheme: boolean }>();
  const [profile, setProfile] = useState<ProfileDetails | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Editable fields form states
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saving, setSaving] = useState(false);

  // Staff documents state
  const [documentsList, setDocumentsList] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docType, setDocType] = useState<'cccd' | 'degree' | 'certificate' | 'resume'>('cccd');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchDocuments = async (staffId: string) => {
    setLoadingDocs(true);
    setUploadError(null);
    try {
      const res = await staffApi.get(`/staff/${staffId}/documents`);
      if (Array.isArray(res.data)) {
        setDocumentsList(res.data);
      }
    } catch (err: any) {
      console.error('Error fetching staff documents:', err);
      setUploadError('Không thể đồng bộ tệp tin tài liệu cá nhân.');
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    if (profile?.id) {
      fetchDocuments(profile.id);
    }
  }, [profile?.id]);

  const handleUploadFile = async (file: File) => {
    if (!profile?.id || !file) return;
    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', docType);

    try {
      await staffApi.post(`/staff/${profile.id}/documents`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      await fetchDocuments(profile.id);
    } catch (err: any) {
      console.error('Error uploading document:', err);
      setUploadError(err.response?.data?.error || 'Tải lên tài liệu thất bại.');
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUploadFile(e.target.files[0]);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getStaffProfileApi();
        setProfile(data);
        setPhone(data.phone);
        setFullName(data.fullName);
      } catch (err) {
        console.error('Error fetching staff profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const updated = await updateStaffProfileApi({
        phone,
        fullName
      });
      setProfile(updated.data);
      
      // Update the user stored in localstorage so the header name matches instantly!
      const stored = localStorage.getItem('staff_auth_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.name = fullName;
        localStorage.setItem('staff_auth_user', JSON.stringify(parsed));
      }

      setSuccessMsg('Đã lưu các thay đổi và đối kiểm thông tin liên hệ thành công.');
      // Refresh current page context names
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Không thể đồng bộ thay đổi vào lúc này.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in" id="staff-profile-page">
      {/* Upper Bio Card */}
      <div className={`p-6 md:p-8 rounded-2xl border shadow-sm relative overflow-hidden ${
        darkTheme ? 'bg-gradient-to-r from-slate-900 to-slate-850 border-slate-800' : 'bg-gradient-to-r from-indigo-50/50 to-white border-slate-200'
      }`}>
        <div className="relative flex flex-col md:flex-row gap-6 items-center z-10 text-center md:text-left">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white text-3xl font-bold shrink-0 shadow-lg shadow-indigo-600/10">
            {profile?.fullName.split(' ').pop()?.charAt(0) || 'U'}
          </div>
          <div className="space-y-1">
            <div className="flex flex-col md:flex-row items-center gap-2">
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight dark:text-white text-slate-900">
                {profile?.fullName}
              </h2>
              <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-xs font-bold leading-normal">
                {profile?.id}
              </span>
            </div>
            <p className="text-xs text-indigo-500 font-semibold">{profile?.position}</p>
            <p className={`text-xs ${darkTheme ? 'text-slate-400' : 'text-slate-500'}`}>Phòng ban gán số: <strong className="font-semibold">{profile?.department}</strong></p>
          </div>
          
          <div className="md:ml-auto shrink-0 bg-indigo-600/10 border border-indigo-500/20 py-2.5 px-4 rounded-xl text-xs flex flex-col justify-center items-center font-mono hover:bg-indigo-600/15">
            <span className="text-slate-500 text-[9px] font-bold tracking-widest">ĐÁNH GIÁ TRÒN KHÓA</span>
            <strong className="text-indigo-400 font-bold block mt-1 text-sm">{profile?.rating}.0 / 5.0★</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        {/* Left Side: System Read-Only settings (RBAC Guard in UI) */}
        <div className="md:col-span-2 space-y-6">
          <div className={`p-5 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider mb-4 text-slate-400 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-slate-500 shrink-0" /> THÔNG TIN HỆ THỐNG LOCKED
            </h3>

            <div className="space-y-4">
              <div className="p-3 bg-slate-950/20 border border-slate-800/80 rounded-xl space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500">Chức vụ điều hành</span>
                <p className="text-xs font-semibold text-slate-300 dark:text-slate-100">{profile?.position}</p>
              </div>

              <div className="p-3 bg-slate-950/20 border border-slate-800/80 rounded-xl space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500">Bộ phận chuyên môn</span>
                <p className="text-xs font-semibold text-slate-300 dark:text-slate-100">{profile?.department}</p>
              </div>

              <div className="p-3 bg-slate-950/20 border border-slate-800/80 rounded-xl space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500">Ngày gia nhập Tổ chức</span>
                <p className="text-xs font-semibold text-slate-300 dark:text-slate-100">{profile?.joinDate}</p>
              </div>

              <div className="p-3 bg-slate-950/20 border border-slate-800/80 rounded-xl space-y-1">
                <span className="text-[9px] uppercase font-bold text-slate-500">Mẫu định mức cơ chế hoa hồng</span>
                <div className="mt-1.5 text-[11px] space-y-1 text-slate-400">
                  <div className="flex justify-between">
                    <span>Phí quản lý AUM:</span>
                    <strong className="font-bold text-indigo-400">{profile?.commissionStructure.maintenanceFee || 'N/A'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Thưởng hiệu quả ròng:</span>
                    <strong className="font-bold text-indigo-400">{profile?.commissionStructure.performanceBonus || 'N/A'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Rủi ro khẩu vị:</span>
                    <strong className="font-bold text-teal-400">{profile?.commissionStructure.riskAppetite || 'N/A'}</strong>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 leading-relaxed mt-4 text-center italic">
              *Liên hệ Quản trị hệ thống (Admin) để có bất cứ bổ nhiệm sửa đổi dữ liệu khối điều hành nào.
            </p>
          </div>
        </div>

        {/* Right Side: Active Contact Editing Area (Enforces security logic) */}
        <div className="md:col-span-3">
          <div className={`p-6 rounded-2xl border shadow-sm h-full ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-1.5 text-indigo-400">
              <Sparkles className="w-4.5 h-4.5" /> Chỉnh sửa thông tin liên hệ
            </h3>

            <form onSubmit={handleUpdate} className="space-y-5" id="staff-profile-edit-form">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Họ và tên hiển thị</label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserSquare2 className="w-4.5 h-4.5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950/60 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm transition-all text-left"
                    placeholder="Tên đầy đủ của bạn..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Hộp thư hỗ trợ (Nhà phát hành)</label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="w-4.5 h-4.5 text-slate-500" />
                  </div>
                  <input
                    type="email"
                    disabled
                    value={profile?.email}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950/30 border border-slate-800 rounded-xl text-slate-400 cursor-not-allowed text-sm focus:outline-none text-left"
                    title="Trường dữ liệu email được lock phục vụ đăng nhập bảo mật."
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 mt-1.5 pl-1.5">
                  <Lock className="w-3 h-3 text-slate-500 shrink-0" /> Định dạng email đăng nhập được khóa bảo vệ
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Số điện thoại tiếp nhận thông tri</label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="w-4.5 h-4.5 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-950/60 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm transition-all text-left"
                    placeholder="+84 900 111 222..."
                  />
                </div>
              </div>

              {/* Status messages indicator */}
              {errorMsg && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-400 font-semibold text-left flex items-start gap-2"
                >
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-550" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}

              {successMsg && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs text-emerald-400 font-semibold text-left flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4.5 h-4.5 shrink-0 text-emerald-555" />
                  <span>{successMsg}</span>
                </motion.div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition-all shadow-md shadow-indigo-600/10"
                >
                  {saving ? 'Đang đồng bộ nghiệp vụ...' : 'Đăng ký thay đổi hồ sơ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Dynamic Profile Personal Documents Segment */}
      <div className={`p-6 md:p-8 rounded-2xl border shadow-sm ${
        darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`} id="personal-documents-section">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <FileText className="w-5.5 h-5.5" /> Giấy tờ & chứng chỉ số hóa
            </h3>
            <p className={`text-xs mt-1 ${darkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
              Nơi định danh lưu trữ hồ sơ, chứng nhận, văn bằng chính quy của bạn để phục vụ quy trình thẩm định.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Phân loại tệp:</span>
            <select
              value={docType}
              onChange={(e: any) => setDocType(e.target.value)}
              className="p-2 bg-slate-950/60 border border-slate-700/80 rounded-xl text-xs font-bold dark:text-white focus:outline-none"
            >
              <option value="cccd">Căn cước công dân (CCCD)</option>
              <option value="degree">Bằng cấp chuyên môn</option>
              <option value="certificate">Chứng chỉ quốc tế</option>
              <option value="resume">Sơ yếu lý lịch</option>
            </select>
          </div>
        </div>

        {/* Upload Container */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`p-6 border-2 border-dashed rounded-3xl text-center transition-all mb-6 ${
            isDragging 
              ? 'border-indigo-505 bg-indigo-500/5' 
              : 'border-slate-800/80 hover:border-slate-705 bg-slate-950/30'
          }`}
        >
          <input
            type="file"
            id="personal-doc-file-input"
            className="hidden"
            onChange={handleFileChange}
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx"
          />
          <label 
            htmlFor="personal-doc-file-input"
            className="flex flex-col items-center justify-center gap-2 cursor-pointer group"
          >
            <div className="p-3 bg-indigo-650/10 text-indigo-400 rounded-2xl group-hover:scale-105 transition-all">
              <UploadCloud size={24} />
            </div>
            <p className="text-xs font-bold text-slate-205 uppercase tracking-wide">
              {uploading ? 'Hệ thống đang mã hóa tài liệu...' : 'Kéo thả file tài liệu vào đây hoặc nhấp để tải lên'}
            </p>
            <p className="text-[10px] text-slate-500">
              Chấp nhận các định dạng ảnh, PDF, Word, Excel tối đa 50MB
            </p>
          </label>
        </div>

        {uploadError && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-450 font-semibold mb-6">
            {uploadError}
          </div>
        )}

        {/* Files database list */}
        {loadingDocs ? (
          <div className="py-12 text-center col-span-full">
            <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400 mt-2">Đang tải hồ sơ bảo mật...</p>
          </div>
        ) : documentsList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documentsList.map((doc) => {
              const typeLabels: any = {
                cccd: 'Căn cước công dân',
                degree: 'Bằng cấp chuyên môn',
                certificate: 'Chứng chỉ quốc tế',
                resume: 'Sơ yếu lý lịch'
              };
              const badgeStyles: any = {
                cccd: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
                degree: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                certificate: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                resume: 'bg-sky-500/10 text-sky-400 border-sky-500/20'
              };
              const dateFormatted = new Date(doc.created_at).toLocaleDateString('vi-VN', {
                year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
              });
              const kbSize = (doc.file_size / 1024).toFixed(1);
              const mbSize = (doc.file_size / (1024 * 1024)).toFixed(2);
              const isMb = doc.file_size > 1024 * 1024;

              const downloadUrl = `/api/staff/documents/${doc.id}/download`;

              return (
                <div 
                  key={doc.id}
                  className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800/80 flex items-center justify-between gap-4 group hover:border-[#0097A7] transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="p-2 bg-rose-500/10 text-rose-500 rounded-xl shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="text-left min-w-0 space-y-1">
                      <h4 className="text-xs font-extrabold text-slate-250 truncate pr-2 group-hover:text-indigo-400 transition-all" title={doc.document_name}>
                        {doc.document_name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badgeStyles[doc.document_type] || 'bg-slate-800 text-slate-400'}`}>
                          {typeLabels[doc.document_type] || doc.document_type || 'Tài liệu'}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {isMb ? `${mbSize} MB` : `${kbSize} KB`}
                        </span>
                        <span className="text-[9px] text-slate-550">
                          • {dateFormatted}
                        </span>
                      </div>
                    </div>
                  </div>

                  <a 
                    href={downloadUrl}
                    download
                    className="p-2 text-slate-500 hover:text-indigo-400 rounded-xl hover:bg-slate-900 transition-all cursor-pointer"
                    title="Tải tệp tin về máy"
                  >
                    <Download size={15} />
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center bg-slate-950/20 rounded-2xl border border-slate-800/80">
            <p className="text-slate-500 text-xs font-semibold">Tập tài liệu của bạn hiện đang trống. Vui lòng tải lên tài liệu định danh bên trên.</p>
          </div>
        )}
      </div>
    </div>
  );
};
