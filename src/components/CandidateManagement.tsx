import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StickyBar } from './StickyBar';
import { 
  Users, 
  Search, 
  CheckCircle, 
  XSquare, 
  Clock, 
  FileText, 
  ExternalLink,
  ChevronRight,
  Plus,
  Shield,
  Briefcase,
  Trash2,
  Lock,
  Download,
  AlertCircle,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  cvUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  appliedAt: string;
  processedBy?: string;
  processedAt?: string;
}

import { useOfflineFallback } from '../hooks/useOfflineFallback';

interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  cvUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  appliedAt: string;
  processedBy?: string;
  processedAt?: string;
}

export const CandidateManagement: React.FC = () => {
  const { user, logAction } = useAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  
  // Modal controllers
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  
  // Operation input states
  const [assignedRole, setAssignedRole] = useState<'project_manager' | 'analyst'>('analyst');
  const [assignedProjects, setAssignedProjects] = useState<string[]>(['project-v-capital']);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processedUserCredentials, setProcessedUserCredentials] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync with backend API via useOfflineFallback
  const userRole = user?.role || '';
  const hasAccess = userRole === 'admin' || userRole === 'hr';
  const { data: candidatesData, loading, isOfflineMode, refetch: fetchCandidates } = useOfflineFallback<Candidate[]>('/candidates', {
    enabled: hasAccess
  });

  useEffect(() => {
    if (candidatesData) {
      if (statusFilter === 'all') {
        setCandidates(candidatesData);
      } else {
        setCandidates(candidatesData.filter(c => c.status === statusFilter));
      }
    }
  }, [candidatesData, statusFilter]);

  useEffect(() => {
    // Audit view logs
    if (user) {
      logAction('VIEW_CANDIDATE_LIST', 'CANDIDATE', undefined, `Xem danh sách ứng viên (Filter: ${statusFilter})`);
    }
  }, [statusFilter]);

  const handleSelectCandidate = async (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setProcessedUserCredentials(null);
    setErrorMsg(null);
    if (user) {
      logAction('VIEW_CANDIDATE_DETAIL', 'CANDIDATE', candidate.id, `Xem hồ sơ chi tiết của ứng viên ${candidate.fullName}`);
    }
  };

  const handleApprove = async () => {
    if (!selectedCandidate) return;
    setErrorMsg(null);
    try {
      const savedUser = localStorage.getItem('auth_user');
      const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';
      
      const response = await api.post(`/candidates/${selectedCandidate.id}/approve`, {
        requesterId: uId,
        role: assignedRole,
        projects: assignedProjects
      });

      if (response.data?.user) {
        setProcessedUserCredentials(response.data.user);
        setSelectedCandidate({ ...selectedCandidate, status: 'approved' });
        // Refresh candidates table list
        fetchCandidates();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Không thể duyệt hồ sơ ứng viên này.');
    }
  };

  const handleReject = async () => {
    if (!selectedCandidate) return;
    setErrorMsg(null);
    try {
      const savedUser = localStorage.getItem('auth_user');
      const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';

      await api.post(`/candidates/${selectedCandidate.id}/reject`, {
        requesterId: uId,
        rejectionReason: rejectionReason || 'Chưa đáp ứng đầy đủ tiêu chí của Quỹ.'
      });

      setSelectedCandidate({ 
        ...selectedCandidate, 
        status: 'rejected', 
        rejectionReason: rejectionReason 
      });
      setShowRejectModal(false);
      setRejectionReason('');
      fetchCandidates();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Có lỗi xảy ra khi từ chối hồ sơ.');
    }
  };

  // Helper metric for HR dashboard representation
  const hrMetrics = {
    total: candidates.length,
    pending: candidates.filter(c => c.status === 'pending').length,
    approved: candidates.filter(c => c.status === 'approved').length,
    rejected: candidates.filter(c => c.status === 'rejected').length
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Corporate Taskbar */}
      <StickyBar
        title="QUẢN LÝ ỨNG VIÊN (HR RECRUITMENT)"
        subtitle="Quản lý phễu tuyển dụng chuyên viên, duyệt gia nhập đội ngũ dự án, phân gán vai trò vận hành."
        badgeLabel={isOfflineMode ? "DỮ LIỆU CỤC BỘ (OFFLINE)" : `${candidates.length} HỒ SƠ CHUNG`}
        badgeColor={isOfflineMode ? "amber" : "teal"}
      />

      {/* HR Stats Hub Quick Widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total stats */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono">Tập cơ sở ứng viên</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-sans">{hrMetrics.total}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
            <Users size={18} />
          </div>
        </div>

        {/* Pending stats */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-amber-500 dark:text-amber-400 uppercase font-mono">Chờ thẩm định kyc</span>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-sans">{hrMetrics.pending}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center text-amber-500">
            <Clock size={18} className="animate-pulse" />
          </div>
        </div>

        {/* Approved stats */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-teal-500 dark:text-teal-400 uppercase font-mono">Đã duyệt thực tế</span>
            <div className="text-2xl font-black text-teal-600 dark:text-teal-400 font-sans">{hrMetrics.approved}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/20 flex items-center justify-center text-[#0097A7]">
            <CheckCircle size={18} />
          </div>
        </div>

        {/* Rejected stats */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-red-500 dark:text-red-400 uppercase font-mono">Hồ sơ từ chối</span>
            <div className="text-2xl font-black text-red-600 dark:text-red-400 font-sans">{hrMetrics.rejected}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center text-red-500">
            <XSquare size={18} />
          </div>
        </div>
      </div>

      {/* Main Dual Pane Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Candidates List Pane (2/3 columns) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl shadow-sm overflow-hidden">
          
          {/* List Headers Area */}
          <div className="p-6 border-b border-slate-250/60 dark:border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0097A7]/10 flex items-center justify-center text-[#0097A7] dark:text-teal-400">
                <FileText size={16} />
              </div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 tracking-wider uppercase font-sans">Bộ phân lập hồ sơ</h3>
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap items-center gap-1.5 self-start">
              {[
                { id: 'all', label: 'TẤT CẢ' },
                { id: 'pending', label: 'CHỜ DUYỆT' },
                { id: 'approved', label: 'CHẤP NHẬN' },
                { id: 'rejected', label: 'TỪ CHỐI' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] tracking-wider font-extrabold uppercase font-mono transition-all border cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-slate-900 dark:border-white'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* List Component body */}
          <div className="divide-y divide-slate-150/65 dark:divide-slate-850/80 max-h-[500px] overflow-y-auto">
            {loading ? (
              <div className="p-10 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-3 border-[#0097A7] border-t-transparent rounded-full animate-spin" />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-widest uppercase">Đang đồng bộ phễu kyc...</span>
              </div>
            ) : candidates.length === 0 ? (
              <div className="p-16 text-center space-y-2">
                <Users size={32} className="mx-auto text-slate-300 dark:text-slate-700" />
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-400">Không tìm thấy ứng viên nào phù hợp</h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-xs mx-auto">Tất cả hồ sơ có thể đã được duyệt tuyển sinh hoặc thay đổi cơ chế phân tách quyền hạn.</p>
              </div>
            ) : (
              candidates.map(candidate => (
                <div
                  key={candidate.id}
                  onClick={() => handleSelectCandidate(candidate)}
                  className={`p-5 flex items-center justify-between gap-4 transition-all duration-200 hover:bg-slate-105/10 cursor-pointer ${
                    selectedCandidate?.id === candidate.id 
                      ? 'bg-slate-100/60 dark:bg-slate-950/40 border-l-[3.5px] border-[#0097A7]' 
                      : 'border-l-[3.5px] border-transparent hover:bg-slate-50 dark:hover:bg-slate-850/30'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Status Circle Accent */}
                    <div className="mt-1.5">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                        candidate.status === 'approved' ? 'bg-emerald-500' :
                        candidate.status === 'rejected' ? 'bg-red-500' : 'bg-amber-400 animate-pulse'
                      }`} />
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        {candidate.fullName}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        <span>{candidate.email}</span>
                        <span>•</span>
                        <span>{candidate.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] tracking-wider font-extrabold uppercase font-mono ${
                      candidate.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                      candidate.status === 'rejected' ? 'bg-red-500/10 text-red-600 dark:text-red-400' :
                      'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}>
                      {candidate.status === 'approved' ? 'Approved (Đã tuyển)' :
                       candidate.status === 'rejected' ? 'Rejected' : 'Pending'}
                    </span>
                    <ChevronRight size={14} className="text-slate-400" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Candidate Detail Panel (1/3 columns) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-150 dark:border-slate-850">
            <Shield size={16} className="text-slate-400" />
            <h3 className="text-xs font-black tracking-wider text-slate-800 dark:text-slate-100 uppercase font-sans">Chi tiết thẩm định</h3>
          </div>

          {!selectedCandidate ? (
            <div className="py-16 text-center space-y-2">
              <FileText size={24} className="mx-auto text-slate-300 dark:text-slate-700" />
              <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest font-mono">Chưa chọn hồ sơ</h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Bấm chọn một ứng sinh từ danh sách để tiến hành kiểm định hồ sơ năng lực.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Profile Card Header */}
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0097A7] to-teal-400 text-white font-sans font-black text-lg mx-auto flex items-center justify-center shadow-md">
                  {selectedCandidate.fullName.split(' ').slice(-1)[0].substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">{selectedCandidate.fullName}</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 tracking-wider uppercase font-mono mt-0.5">Ứng sinh Nhân sự Tài chính</p>
                </div>
              </div>

              {/* Information Rows */}
              <div className="space-y-3.5 bg-slate-50 dark:bg-slate-950/45 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850">
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase font-mono">Email</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 break-all text-right">{selectedCandidate.email}</span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase font-mono">Điện thoại</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">{selectedCandidate.phone}</span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase font-mono">Cổng nộp</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Public Portal v1</span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase font-mono text-left">Nộp lúc</span>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-350 font-mono">
                    {new Date(selectedCandidate.appliedAt).toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>

              {/* PDF Preview Actions */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Hồ sơ đính kèm (CV)</label>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert(`Đã tải hồ sơ CV của ứng viên ${selectedCandidate.fullName} bảo mật thành công.`);
                    if (user) {
                      logAction('DOWNLOAD_CV', 'CANDIDATE', selectedCandidate.id, `Tải CV của ứng viên: ${selectedCandidate.fullName}`);
                    }
                  }}
                  className="w-full flex items-center justify-between p-3.5 bg-slate-100/50 hover:bg-slate-200/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-750 rounded-xl transition-all font-bold text-xs cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="text-red-500" size={16} />
                    <span className="text-slate-700 dark:text-slate-300 font-mono text-[10px]">CV_{selectedCandidate.fullName.replace(/\s+/g, '_')}.pdf</span>
                  </span>
                  <Download size={14} className="text-slate-400 group-hover:text-[#0097A7] transition-colors" />
                </a>
              </div>

              {/* Status specific details */}
              {selectedCandidate.status === 'rejected' && selectedCandidate.rejectionReason && (
                <div className="p-4 bg-red-500/10 text-red-650 dark:text-red-350 rounded-2xl border border-red-500/20 text-xs space-y-1">
                  <span className="text-[10px] font-black tracking-wider text-red-600 dark:text-red-400 uppercase font-mono block">Lý do từ chối hồ sơ</span>
                  <p className="leading-relaxed">{selectedCandidate.rejectionReason}</p>
                </div>
              )}

              {/* Processing Actions (Only for pending) */}
              {selectedCandidate.status === 'pending' ? (
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setProcessedUserCredentials(null);
                      setShowApproveModal(true);
                    }}
                    className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle size={15} />
                    Chấp nhận
                  </button>
                  <button
                    onClick={() => {
                      setShowRejectModal(true);
                    }}
                    className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <XSquare size={15} />
                    Từ Chối
                  </button>
                </div>
              ) : selectedCandidate.status === 'approved' && (
                <div className="p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-500/20 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-black md:text-sm">
                    <CheckCircle size={16} />
                    <span>Hồ Sơ Đã Duyệt</span>
                  </div>
                  <p className="text-[10px] leading-relaxed opacity-90">Ứng cử viên đã được tuyển dụng và sở hữu tài khoản thành viên để truy cập module phân vùng.</p>
                  
                  {processedUserCredentials && (
                    <div className="mt-3 p-3.5 bg-white dark:bg-slate-950 rounded-xl space-y-2 border border-emerald-500/20">
                      <div className="text-[9px] font-bold text-slate-400 uppercase font-mono">Thông tin đăng nhập cấp phát:</div>
                      <div className="space-y-1 text-slate-800 dark:text-slate-200">
                        <div className="flex justify-between">
                          <span className="text-[10px] font-mono text-slate-500">Email:</span>
                          <span className="font-bold">{processedUserCredentials.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[10px] font-mono text-slate-500">Mật khẩu để khởi tạo:</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-450 font-mono select-all bg-emerald-50 dark:bg-emerald-950/40 px-2 rounded">{processedUserCredentials.password}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* APPROVE MODAL */}
      <AnimatePresence>
        {showApproveModal && selectedCandidate && (
          <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-6 relative shadow-2xl"
            >
              <button 
                onClick={() => setShowApproveModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-500">
                  <CheckCircle size={20} />
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white font-sans uppercase">Đồng ý tuyển dụng nhân sự</h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-550 leading-relaxed">System sẽ tạo tài khoản hệ thống mới cho ứng viên <span className="font-bold text-slate-800 dark:text-slate-200">{selectedCandidate.fullName}</span>, gán phân quyền tuyển dụng.</p>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-500/10 text-red-650 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* 1. Select Role */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Chọn chức danh (Role)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAssignedRole('analyst')}
                      className={`p-3.5 rounded-xl border text-left flex flex-col space-y-1 transition-all cursor-pointer ${
                        assignedRole === 'analyst'
                          ? 'border-[#0097A7] bg-[#0097A7]/5 text-[#0097A7] dark:text-teal-400'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500'
                      }`}
                    >
                      <span className="text-xs font-black uppercase font-sans">Analyst (Chuyên viên)</span>
                      <span className="text-[9px] opacity-80 leading-relaxed">Chỉ được xem dữ liệu dự án, xuất báo cáo năng lực.</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssignedRole('project_manager')}
                      className={`p-3.5 rounded-xl border text-left flex flex-col space-y-1 transition-all cursor-pointer ${
                        assignedRole === 'project_manager'
                          ? 'border-[#0097A7] bg-[#0097A7]/5 text-[#0097A7] dark:text-teal-400'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500'
                      }`}
                    >
                      <span className="text-xs font-black uppercase font-sans font-extrabold">Project Manager</span>
                      <span className="text-[9px] opacity-80 leading-relaxed">Xem và tinh chỉnh tài sản, khách hàng dự án giao phó.</span>
                    </button>
                  </div>
                </div>

                {/* 2. Select Project Allocation */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Giao phó dự án ban đầu</label>
                  <select
                    value={assignedProjects[0]}
                    onChange={(e) => setAssignedProjects([e.target.value])}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-[#0097A7] transition-all"
                  >
                    <option value="project-v-capital">Quỹ đầu tư V-Capital (KH: Vĩnh Thịnh)</option>
                    <option value="project-elysium">Dự án Elysium Trust (KH: Elysium)</option>
                    <option value="project-phi-long">Dự án NP Long Family (KH: Phi Long)</option>
                  </select>
                </div>
              </div>

              {/* Controls Footer */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowApproveModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-750 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Bỏ qua
                </button>
                <button
                  onClick={async () => {
                    await handleApprove();
                    setShowApproveModal(false);
                  }}
                  className="flex-1 py-3 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black tracking-wider uppercase transition-colors cursor-pointer shadow"
                >
                  Lập tài khoản mới
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REJECT MODAL */}
      <AnimatePresence>
        {showRejectModal && selectedCandidate && (
          <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-5 relative shadow-2xl"
            >
              <button 
                onClick={() => setShowRejectModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="space-y-1.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center text-red-500">
                  <XSquare size={20} />
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white font-sans uppercase">Từ chối ứng sinh</h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">Hãy nêu rõ lý do tuyển dụng không tương hợp để lưu hồ sơ vào black-list hoặc khiếu nại.</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Lý do từ chối cụ thể</label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Kỹ năng phân tích tài chính chưa đạt yêu cầu..."
                  rows={4}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all resize-none"
                  required
                />
              </div>

              {/* Controls Footer */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={async () => {
                    await handleReject();
                  }}
                  className="flex-1 py-3 bg-red-650 hover:bg-red-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition-all cursor-pointer shadow"
                >
                  Ghi từ chối hồ sơ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
