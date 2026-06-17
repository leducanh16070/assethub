import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  ShieldAlert, 
  Building, 
  Plus, 
  Eye, 
  Download, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Lock, 
  UserCheck, 
  FileText,
  Trash2
} from 'lucide-react';
import { mockClients, ClientLegalDoc } from '../../mock/clientData';

export const ClientLegal: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Find details
  const client = mockClients.find(c => c.id === id) || mockClients[0];
  const profile = client.legalProfile;

  const [documentsState, setDocumentsState] = useState<ClientLegalDoc[]>(profile.documents);
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocCategory, setNewDocCategory] = useState<'Hợp đồng' | 'Định danh' | 'Pháp lý DN' | 'Địa chỉ'>('Hợp đồng');
  const [newDocExpiry, setNewDocExpiry] = useState('');

  // Handle uploading new legal item
  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) return;

    const newDoc: ClientLegalDoc = {
      id: `NEW-DOC-${Date.now()}`,
      name: newDocName,
      category: newDocCategory,
      expiryDate: newDocExpiry || '—',
      status: 'Đang xử lý'
    };

    setDocumentsState([...documentsState, newDoc]);
    setShowAddDocModal(false);
    setNewDocName('');
    setNewDocCategory('Hợp đồng');
    setNewDocExpiry('');
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Đã xác minh':
        return 'text-emerald-500 bg-emerald-500/10 dark:text-emerald-400 border-emerald-500/10';
      case 'Sắp hết hạn':
        return 'text-rose-500 bg-rose-500/10 dark:text-rose-400 border-rose-500/10 animate-pulse';
      case 'Đang xử lý':
        return 'text-amber-500 bg-amber-500/10 dark:text-amber-400 border-amber-500/10';
      default:
        return 'text-slate-500 bg-slate-500/10 border-slate-500/10';
    }
  };

  const getDocIcon = (category: string) => {
    switch (category) {
      case 'Hợp đồng':
        return <FileText size={16} className="text-teal-500" />;
      case 'Định danh':
        return <UserCheck size={16} className="text-blue-500" />;
      case 'Pháp lý DN':
        return <Building size={16} className="text-amber-500" />;
      default:
        return <FileText size={16} className="text-slate-450" />;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* 1. Compliancy & KYC Warning Alert Toast */}
      {documentsState.some(d => d.status === 'Sắp hết hạn') && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-rose-500/5 dark:bg-rose-500/5 border border-rose-500/20 text-rose-800 dark:text-rose-300">
          <div className="flex items-start gap-3 text-xs md:text-sm">
            <ShieldAlert className="shrink-0 text-rose-500 mt-0.5" size={18} />
            <div className="space-y-1 block text-left">
              <strong className="font-extrabold uppercase tracking-wide block">
                Cảnh báo pháp lý và KYC
              </strong>
              <p className="text-slate-550 dark:text-slate-400 text-xs font-normal">
                Hệ thống phát hiện tài chuẩn định danh hoặc giấy tờ ủy nhiệm pháp lý của <strong>{client.name}</strong> sắp đến kỳ đáo hạn (trong 15 ngày). Vui lòng cập nhật để tránh đóng băng và gián đoạn danh nghiệp.
              </p>
            </div>
          </div>
          <button className="px-4 py-2 bg-rose-500 hover:bg-rose-600 dark:bg-rose-800 dark:hover:bg-rose-700 text-white rounded-xl text-xs font-black tracking-wider uppercase shrink-0 transition-colors pointer-events-auto cursor-pointer">
            Cập nhật ngay
          </button>
        </div>
      )}

      {/* 2. Passport Dossier Grid with Associated Entities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main: Personal validation dossier */}
        <div className="lg:col-span-2 p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Elegant Vector Avatar / Sketch representing the client */}
            <div className="w-24 h-32 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-500">
                <rect width="100" height="100" fill="#0b0f1d" />
                {/* Detailed businessman contour sketch (Hồ Sơ Pháp Lý style) */}
                <circle cx="50" cy="38" r="18" fill="#1e293b" />
                <path d="M15 95 C 20 65, 80 65, 85 95 Z" fill="#334155" />
                <path d="M48 55 L52 55 L54 75 L50 81 L46 75 Z" fill="#0097A7" />
                {/* Verification check on avatar */}
                <circle cx="80" cy="20" r="10" fill="#10b981" />
                <path d="M76 20 L79 23 L85 17" stroke="white" strokeWidth="2" fill="none" />
              </svg>
            </div>

            {/* Profile fields alignment matching the design layout */}
            <div className="space-y-4 text-center sm:text-left flex-grow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-left space-y-0.5">
                  <span className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    Họ và tên đại diện
                  </span>
                  <p className="text-base font-extrabold text-slate-900 dark:text-white">
                    {profile.managerName}
                  </p>
                </div>

                <div className="text-left space-y-0.5">
                  <span className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    Mã khách hàng
                  </span>
                  <p className="text-base font-mono font-extrabold text-[#0097A7] dark:text-teal-400">
                    {client.code}
                  </p>
                </div>

                <div className="text-left space-y-0.5">
                  <span className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    Ngày sinh gốc
                  </span>
                  <p className="text-xs font-bold text-slate-805 dark:text-slate-300">
                    {profile.birthdate}
                  </p>
                </div>

                <div className="text-left space-y-0.5">
                  <span className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    Trạng thái định danh
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-extrabold text-slate-805 dark:text-slate-300">
                      {profile.verificationStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right main: Allied Legal Entities list in image 15 */}
        <div className="lg:col-span-1 p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
              <h4 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                Thực thể liên quan
              </h4>
              <button className="text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 transition-colors p-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
                <Plus size={16} />
              </button>
            </div>

            <div className="space-y-3">
              {profile.associatedEntities.length === 0 ? (
                <p className="text-[11px] text-slate-400 dark:text-slate-500 italic">Chưa liên kết thực thể pháp nhân.</p>
              ) : (
                profile.associatedEntities.map((entity, idx) => (
                  <div key={idx} className="text-left p-2.5 rounded-xl border border-slate-100 dark:border-slate-900 text-[11px]">
                    <h5 className="font-bold text-slate-900 dark:text-white">{entity.name}</h5>
                    <p className="text-slate-400 mt-0.5 font-medium">{entity.role}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <button className="w-full mt-4 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase bg-[#0097A7] hover:bg-[#00838F] text-white transition-all cursor-pointer">
            + THÊM THỰC THỂ PHÁP NHÂN
          </button>
        </div>
      </div>

      {/* 3. Document catalog directory */}
      <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm transition-colors duration-250">
        <div className="p-6 border-b border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase text-left">
            Danh mục tài liệu pháp lý
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddDocModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Plus size={12} /> Tải lên tài liệu mới
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 text-left">
                <th className="py-4 px-6">Tên Tài Liệu</th>
                <th className="py-4 px-6">Loại Hồ sơ</th>
                <th className="py-4 px-6">Ngày hết hạn</th>
                <th className="py-4 px-6">Trạng thái</th>
                <th className="py-4 px-6 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {documentsState.map((doc) => (
                <tr 
                  key={doc.id}
                  className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/20 dark:hover:bg-slate-900/10 transition-colors duration-150 text-xs text-slate-80 outsourcing-row text-slate-700 dark:text-slate-350"
                >
                  <td className="py-4 px-6 font-semibold flex items-center gap-3 text-left">
                    <span className="p-1 px-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-250/20">
                      {getDocIcon(doc.category)}
                    </span>
                    <span className="text-slate-900 dark:text-white font-bold">{doc.name}</span>
                  </td>
                  <td className="py-4 px-6 text-left">
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500">
                      {doc.category}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-mono font-bold text-slate-800 dark:text-slate-300 text-left">
                    {doc.expiryDate}
                  </td>
                  <td className="py-4 px-6 text-left">
                    <span className={`inline-block px-2.5 py-0.5 rounded-md text-[9px] font-bold border ${getStatusBadgeClass(doc.status)}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button className="text-slate-450 hover:text-slate-900 dark:hover:text-white p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 cursor-pointer">
                        <Eye size={13} />
                      </button>
                      <button className="text-slate-450 hover:text-slate-900 dark:hover:text-white p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 cursor-pointer">
                        <Download size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Compliance Rating progress segment */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left item: Visual completion gauge */}
        <div className="md:col-span-2 p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm text-left">
          <h4 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase pb-4">
            Phân tích tính tuân thủ
          </h4>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span className="uppercase tracking-wider">Độ hoàn thiện hồ sơ</span>
              <span className="font-mono text-sm">{profile.compliancePct}%</span>
            </div>

            <div className="overflow-hidden h-2.5 text-xs flex rounded bg-slate-150 dark:bg-slate-900">
              <div 
                style={{ width: `${profile.compliancePct}%` }} 
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-teal-500 rounded-full transition-all duration-300"
              />
            </div>
          </div>
        </div>

        {/* Right item: Encryption security disclaimer card in Image 15 */}
        <div className="md:col-span-1 p-6 md:p-8 rounded-3xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 shadow-xs flex flex-col justify-between">
          <div className="flex items-start gap-2.5">
            <Lock size={16} className="text-[#0097A7] mt-0.5" />
            <div className="text-[11px] leading-relaxed text-slate-405 dark:text-slate-450 italic font-medium text-left">
              &ldquo;Tất cả thông tin tài chính và pháp lý tại The Private Bank được bảo vệ bởi các tiêu chuẩn mã hóa quân sự và quy trình bảo mật đa lớp nghiêm ngặt nhất.&rdquo;
            </div>
          </div>
          <span className="text-[9px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase pt-4 block text-left">
            ENCRYPTED DATABASE LAYER
          </span>
        </div>
      </div>

      {/* Document Upload Modal */}
      {showAddDocModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl w-full max-w-md shadow-2xl space-y-4 animate-scale-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="text-[#0097A7]" size={16} />
                Tải Lên Tài Liệu Khách Hàng
              </h3>
            </div>

            <form onSubmit={handleAddDocument} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Tên Tài liệu / Văn bản
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: Bản sao Hộ chiếu Alexander"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Thể loại
                </label>
                <select
                  value={newDocCategory}
                  onChange={(e) => setNewDocCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-200"
                >
                  <option value="Hợp đồng">Hợp đồng giao dịch</option>
                  <option value="Định danh">Định danh UBO / Hộ chiếu</option>
                  <option value="Pháp lý DN">Giấy chứng doanh nghiệp</option>
                  <option value="Địa chỉ">Xác nhận cư trú</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Ngày hết hạn (Định dạng DD/MM/YYYY)
                </label>
                <input
                  type="text"
                  placeholder="VD: 12/10/2030 hoặc để trống (—)"
                  value={newDocExpiry}
                  onChange={(e) => setNewDocExpiry(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-900">
                <button
                  type="button"
                  onClick={() => setShowAddDocModal(false)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 rounded-lg cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#0097A7] hover:bg-[#00838F] rounded-lg transition-colors cursor-pointer"
                >
                  Lưu hồ sơ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
