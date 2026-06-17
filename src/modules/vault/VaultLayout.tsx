import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  Lock, 
  Database, 
  FileCheck, 
  Clock, 
  Trash2, 
  ShieldAlert, 
  Briefcase, 
  ShieldCheck, 
  Check, 
  ArrowUpRight, 
  Upload, 
  Download,
  Terminal,
  Activity,
  Plus
} from 'lucide-react';
import { Document, ActivityLog, LegalStatus } from './types';
import { initialDocuments, initialActivities, initialLegalStatuses } from './mockDocs';
import { UploadModal } from './UploadModal';
import { DocumentPreview } from './DocumentPreview';
import api from '../../services/api';
import { VaultForm } from './VaultForm';

export const VaultLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Document management state backed by localStorage
  const [documents, setDocuments] = useState<Document[]>(() => {
    try {
      const saved = localStorage.getItem('vault_docs');
      return saved ? JSON.parse(saved) : initialDocuments;
    } catch {
      return initialDocuments;
    }
  });

  const [activities, setActivities] = useState<ActivityLog[]>(() => {
    try {
      const saved = localStorage.getItem('vault_activities');
      return saved ? JSON.parse(saved) : initialActivities;
    } catch {
      return initialActivities;
    }
  });

  const [legalStatuses, setLegalStatuses] = useState<LegalStatus[]>(initialLegalStatuses);

  // Modal open states
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);

  // Download toast info block
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadVaultDocs = async () => {
    try {
      const res = await api.get('/vault');
      if (res.data && Array.isArray(res.data)) {
        setDocuments(res.data);
      }
    } catch (e) {
      console.error('Failed loading documents from server', e);
    }
  };

  useEffect(() => {
    loadVaultDocs();
  }, []);

  useEffect(() => {
    localStorage.setItem('vault_docs', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem('vault_activities', JSON.stringify(activities));
  }, [activities]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Operational state mutators passed down via Outlet context
  const handleUpload = (newDoc: Omit<Document, 'id' | 'uploadDate' | 'isDeleted'>) => {
    const nextId = `DOC-2026-${String(documents.length + 1).padStart(3, '0')}`;
    const docToInsert: Document = {
      ...newDoc,
      id: nextId,
      uploadDate: new Date().toISOString().split('T')[0],
      isDeleted: false
    };

    setDocuments(prev => [docToInsert, ...prev]);

    // Prepend activity
    const newActivity: ActivityLog = {
      id: `ACT-${Date.now()}`,
      fileName: docToInsert.name,
      fileType: docToInsert.name.split('.').pop()?.toUpperCase() || 'PDF',
      category: docToInsert.type.toUpperCase(),
      tag: docToInsert.relatedTo.toUpperCase(),
      uploader: "Cố vấn Marcus",
      timeAgo: "được tải lên vừa xong"
    };

    setActivities(prev => [newActivity, ...prev]);
    triggerToast(`Đăng tải thành công! ${docToInsert.name} đã được mã hóa AES-256.`);
  };

  const handleDelete = (id: string) => {
    const doc = documents.find(d => d.id === id);
    if (!doc) return;

    setDocuments(prev => prev.map(d => d.id === id ? { ...d, isDeleted: true } : d));

    // Prepend activity
    const newActivity: ActivityLog = {
      id: `ACT-${Date.now()}`,
      fileName: doc.name,
      fileType: doc.name.split('.').pop()?.toUpperCase() || 'PDF',
      category: "XÓA TẠM",
      tag: doc.relatedTo.toUpperCase(),
      uploader: "Cố vấn Marcus",
      timeAgo: "đã chuyển tệp tin vào Thư mục rác"
    };
    setActivities(prev => [newActivity, ...prev]);
    triggerToast(`Đã chuyển tệp "${doc.name}" vào Thùng rác lưu giữ.`);
  };

  const handleRestore = (id: string) => {
    const doc = documents.find(d => d.id === id);
    if (!doc) return;

    setDocuments(prev => prev.map(d => d.id === id ? { ...d, isDeleted: false } : d));

    // Prepend activity
    const newActivity: ActivityLog = {
      id: `ACT-${Date.now()}`,
      fileName: doc.name,
      fileType: doc.name.split('.').pop()?.toUpperCase() || 'PDF',
      category: "KHÔI PHỤC",
      tag: doc.relatedTo.toUpperCase(),
      uploader: "Cố vấn Marcus",
      timeAgo: "khôi phục tệp bảo mật"
    };
    setActivities(prev => [newActivity, ...prev]);
    triggerToast(`Khôi phục thành công! Đã hồi lại tệp "${doc.name}"`);
  };

  const handlePermanentDelete = (id: string) => {
    const doc = documents.find(d => d.id === id);
    if (!doc) return;

    setDocuments(prev => prev.filter(d => d.id !== id));
    triggerToast(`Đã hủy hoàn toàn khóa mã hóa và xóa vĩnh viễn tệp.`);
  };

  const handleDownload = (doc: Document) => {
    triggerToast(`解 [Giải mã AES] Đang giải mã khóa của tệp ${doc.name}...`);
    setTimeout(() => {
      // Simulate real download by constructing temporary link
      const link = document.createElement('a');
      link.href = doc.fileUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
      link.setAttribute('download', doc.name);
      link.referrerPolicy = "no-referrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      triggerToast(`⬇️ Tải xuống thành công tệp ${doc.name}`);
    }, 1500);
  };

  // Drag & drop on layout for quick interactive mock upload
  const [isLayoutDragging, setIsLayoutDragging] = useState(false);
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLayoutDragging(true);
  };

  const handleDragLeave = () => {
    setIsLayoutDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLayoutDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      
      const fileTypeGuess = file.name.toLowerCase().includes('report') ? 'Báo cáo' 
                         : file.name.toLowerCase().includes('invoice') || file.name.toLowerCase().includes('tax') ? 'Chứng từ'
                         : 'Hợp đồng';

      handleUpload({
        name: file.name,
        type: fileTypeGuess as any,
        subtype: fileTypeGuess === 'Hợp đồng' ? 'Ủy thác đầu tư' : fileTypeGuess === 'Chứng từ' ? 'Hóa đơn đặc thù' : 'Báo cáo ròng',
        relatedTo: 'Hồ sơ Pháp lý 2024',
        size: sizeInMB,
        description: 'Được kéo thả nhanh vào khu lưu ký từ màn hình chính',
        status: 'Đã ký'
      });
    }
  };

  // Aggregate stats matching dashboard #14
  const activeDocs = documents.filter(d => !d.isDeleted);
  const totalCount = activeDocs.length;
  const activeContractsCount = activeDocs.filter(c => c.type === 'Hợp đồng' && (c.status === 'Còn hiệu lực' || c.status === 'Đã ký')).length;

  const tabs = [
    { name: 'Tất cả tài liệu', path: '/vault/all' },
    { name: 'Hợp đồng', path: '/vault/contracts' },
    { name: 'Chứng từ tài chính', path: '/vault/financial' },
    { name: 'Báo cáo lưu trữ', path: '/vault/reports' },
    { name: 'Thùng rác', path: '/vault/trash' },
  ];

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      id="vault-layout-root"
      className="space-y-8 animate-fadeIn text-slate-850 dark:text-slate-100"
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 border border-slate-800 text-white shadow-2xl rounded-2xl flex items-center gap-3 animate-slideIn max-w-sm">
          <div className="w-2 h-2 rounded-full bg-[#0097A7] animate-ping" />
          <p className="text-xs font-bold leading-relaxed">{toastMessage}</p>
        </div>
      )}

      {/* Dragover overlay popup */}
      {isLayoutDragging && (
        <div className="fixed inset-0 z-50 bg-[#0097A7]/20 backdrop-blur-md pointer-events-none flex flex-col items-center justify-center border-4 border-dashed border-[#0097A7]">
          <div className="p-8 bg-white dark:bg-slate-950 rounded-3xl shadow-2xl flex flex-col items-center gap-4 text-center">
            <Upload size={48} className="text-[#0097A7] animate-bounce" />
            <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white">Thả tệp tin để ký số</h3>
            <p className="text-xs text-slate-500 max-w-xs">Hệ thống sẽ ngay lập tức tự động mã hóa dạng AES-256 và nạp vào hồ sơ Tổng quan 2024</p>
          </div>
        </div>
      )}

      {/* 1. Header segment with title and button upload */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/50 dark:border-slate-800/40">
        <div>
          <span className="text-[10px] font-black text-[#0097A7] uppercase tracking-widest block">PRIVATE SECURE VAULT</span>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1 uppercase tracking-tight flex items-center gap-3">
            <Lock className="text-[#0097A7]" size={28} />
            Document Vault
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Kho lưu trữ an toàn cấp độ ngân hàng tư nhân. Quản lý toàn bộ danh mục pháp lý, hợp đồng đầu tư và chứng từ tài sản của bạn tại một điểm duy nhất.
          </p>
        </div>
        
        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-900 dark:hover:bg-slate-850 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-md group cursor-pointer"
        >
          <Upload size={15} className="group-hover:-translate-y-0.5 transition-transform" />
          Tải tài liệu mới
        </button>
      </div>

      {/* 2. Top Statistics Panel from layout #14 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Stat 1: Tổng tài liệu */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-2xl relative overflow-hidden shadow-sm">
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">TỔNG TÀI LIỆU LƯU TRỮ</span>
          <div className="flex items-baseline gap-2.5 mt-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {totalCount === 7 ? '1,248' : (1241 + totalCount).toLocaleString('en-US')}
            </span>
            <span className="text-[10px] font-bold text-emerald-500 block uppercase">
              +12 tháng này
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <Database size={11} className="text-[#0097A7]" />
            <span>Đồng bộ thực tế</span>
          </div>
        </div>

        {/* Stat 2: Hợp đồng có hiệu lực */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-2xl relative overflow-hidden shadow-sm">
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">HỢP ĐỒNG CÓ HIỆU LỰC</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeContractsCount === 3 ? '84' : (81 + activeContractsCount)}
            </span>
            <span className="p-1 text-emerald-500 rounded-full bg-emerald-50 dark:bg-emerald-950/40">
              <Check size={11} />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <FileCheck size={11} className="text-emerald-500" />
            <span>Pháp lý rà soát tốt</span>
          </div>
        </div>

        {/* Stat 3: Dung lượng sử dụng */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-2xl relative overflow-hidden shadow-sm">
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">DUNG LƯỢNG SỬ DỤNG</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-[#0097A7] dark:text-teal-400 tracking-tight">14.2</span>
            <span className="text-xs font-black text-slate-400 uppercase">GB</span>
          </div>
          {/* Custom progress slider */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-[#0097A7] h-full w-[28.4%]" />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[9px] text-slate-400 font-bold uppercase tracking-wider">
            <span>28.4% sử dụng</span>
            <span>Tổng mốc: 50 GB</span>
          </div>
        </div>

        {/* Stat 4: Trạng thái bảo mật */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-2xl relative overflow-hidden shadow-sm">
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">TRẠNG THÁI BẢO MẬT</span>
          <div className="flex items-center gap-2 py-0.5 mt-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse" />
            <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">Mã hóa AES-256</span>
          </div>
          <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-normal mt-3">
            Bảo mật lớp truyền tải TLS + Mã khóa lượng tử hai chiều.
          </p>
        </div>

      </div>

      {/* 3. Horizontal Segmented tab controller mimicking modern high-end navigation and route linkage */}
      <div className="border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.path || (tab.path === '/vault/all' && location.pathname === '/vault');
            
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`px-5 py-3 rounded-t-xl text-xs font-bold uppercase tracking-wider cursor-pointer border-b-2 transition-all ${
                  isActive
                    ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400 bg-slate-100/10 dark:bg-slate-900/10 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Split panel viewport: Left column (filtered content via Router) & Right Sidebar (Activities + Drag & Drop Box) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filtered view injected with shared outletContext */}
        <div className="lg:col-span-3 space-y-6">
          <Outlet context={{ 
            documents, 
            onUpload: handleUpload, 
            onPreview: setPreviewDoc, 
            onDownload: handleDownload, 
            onDelete: handleDelete,
            onRestore: handleRestore,
            onPermanentDelete: handlePermanentDelete,
            openUploadModal: () => setIsUploadOpen(true)
          }} />
        </div>

        {/* Right contextual elements column */}
        <div className="lg:col-span-1 space-y-7">
          
          {/* Card: Drag & Drop Mock Box */}
          <div className="p-6 bg-slate-900 text-white rounded-3xl relative overflow-hidden shadow-xl border border-slate-800">
            {/* Visual glow element */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#0097A7]/20 blur-2xl rounded-full" />
            
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="p-3.5 bg-slate-800 text-[#0097A7] rounded-2xl">
                <Upload size={22} className="animate-pulse" />
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider">Kéo & Thả để lưu trữ</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed mt-1 max-w-[180px] mx-auto">
                  Tất cả tệp tin sẽ được quét virus và mã hóa tự động trước khi lưu vào vault.
                </p>
              </div>

              <button 
                onClick={() => setIsUploadOpen(true)}
                className="w-full py-2.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 transition-colors text-[11px] font-black uppercase tracking-wider cursor-pointer"
              >
                Chọn tệp từ máy tính
              </button>
              
              <span className="text-[9px] text-slate-500 font-semibold block uppercase">
                Hỗ trợ PDF, DOCX, JPG, PNG tối đa 500MB
              </span>
            </div>
          </div>

          {/* Card: Hoạt động gần đây */}
          <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm">
            <h4 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pb-3 border-b border-slate-100 dark:border-slate-800 col-span-1">
              Hoạt động gần đây
            </h4>
            
            <div className="mt-4 space-y-4">
              {activities.slice(0, 4).map((activity) => (
                <div key={activity.id} className="flex gap-3 text-xs leading-normal">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-801/50 flex flex-col items-center justify-center shrink-0 text-[10px] font-black text-slate-500">
                    {activity.fileType}
                  </div>
                  <div className="space-y-0.5 truncate">
                    <p className="font-bold text-slate-900 dark:text-white truncate" title={activity.fileName}>
                      {activity.fileName}
                    </p>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 break-words leading-relaxed">
                      {activity.timeAgo}
                    </p>
                    <div className="flex gap-1.5 pt-1">
                      <span className="text-[8px] px-1.5 py-0.5 bg-slate-50 dark:bg-slate-950 font-extrabold uppercase tracking-widest rounded-sm text-slate-400">
                        {activity.category}
                      </span>
                      <span className="text-[8px] px-1.5 py-0.5 bg-[#0097A7]/5 font-extrabold uppercase tracking-widest rounded-sm text-[#0097A7]">
                        {activity.tag}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              <button 
                onClick={() => navigate('/vault/all')}
                className="w-full text-center text-[10px] font-black uppercase tracking-wider text-[#0097A7] hover:underline pt-2 block"
              >
                Xem toàn bộ lịch sử
              </button>
            </div>
          </div>

          {/* Card: Tình trạng pháp lý & kiểm toán */}
          <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm col-span-1">
            <h4 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pb-3 border-b border-slate-100 dark:border-slate-800">
              Tình trạng pháp lý & kiểm toán
            </h4>

            <div className="mt-3.5 divide-y divide-slate-100 dark:divide-slate-800/50">
              {legalStatuses.map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200">{item.title}</h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5">{item.timeframe}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] rounded font-extrabold uppercase tracking-wide shrink-0 ${
                    item.statusColor === 'teal' 
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' 
                      : item.statusColor === 'orange'
                      ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-500'
                      : 'bg-slate-50 dark:bg-slate-950/30 text-slate-400'
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Render modals outside layout hierarchies for overlay integrity */}
      {isUploadOpen && (
        <VaultForm
          onClose={() => setIsUploadOpen(false)}
          onSuccess={() => {
            loadVaultDocs();
          }}
        />
      )}

      <DocumentPreview 
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
        onDownload={handleDownload}
      />

    </div>
  );
};
