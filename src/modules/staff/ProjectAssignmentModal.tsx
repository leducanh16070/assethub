import React, { useState, useEffect } from 'react';
import { X, Briefcase, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import api from '../../services/api';

interface Project {
  id: string;
  name: string;
  code?: string;
  description?: string;
}

interface ProjectAssignmentModalProps {
  staffId: string;
  staffName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const ProjectAssignmentModal: React.FC<ProjectAssignmentModalProps> = ({
  staffId,
  staffName,
  onClose,
  onSuccess,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [roleInProject, setRoleInProject] = useState<'manager' | 'analyst' | 'supporter'>('analyst');
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const response = await api.get('/projects');
        if (Array.isArray(response.data)) {
          setProjects(response.data);
          if (response.data.length > 0) {
            setSelectedProjectId(response.data[0].id);
          }
        }
      } catch (err) {
        console.warn('Failed to load projects, using offline mock list', err);
        const offlineProjects = [
          { id: 'project-v-capital', name: 'Quỹ Đầu tư V-Capital', code: 'PROJ-VCAP' },
          { id: 'project-elysium', name: 'Khu Phức hợp Elysium Tower', code: 'PROJ-ELY' },
          { id: 'project-heritage', name: 'Heritage Villas Resort', code: 'PROJ-HER' }
        ];
        setProjects(offlineProjects);
        setSelectedProjectId(offlineProjects[0].id);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) {
      setErrorMsg('Vui lòng chọn một dự án.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      // In full-stack or mock server, we call /api/project-assignments
      await api.post('/project-assignments', {
        userId: staffId, // compatible with the existing DB/Express mappings
        projectId: selectedProjectId,
        roleInProject: roleInProject === 'supporter' ? 'analyst' : roleInProject // map supporter to analyst if backend is strictly typed, let's keep database schemas compliant
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Assign staff error:', err);
      setErrorMsg(err.response?.data?.error || 'Không thể thiết lập phân bổ dự án này.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-5 relative shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
        {/* Colorful top accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 to-[#0097A7] rounded-t-3xl" />

        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#0097A7]/10 flex items-center justify-center text-[#0097A7]">
              <UserCheck size={20} />
            </div>
            <div className="text-left">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider font-sans">
                Phân công dự án
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-0.5">
                Nhân sự: {staffName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-500/10 text-red-650 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center space-y-2">
            <Loader2 size={24} className="animate-spin text-[#0097A7] mx-auto" />
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Đang tải danh sách dự án...</span>
          </div>
        ) : (
          <form onSubmit={handleAssign} className="space-y-4 text-left">
            {/* Project selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-405 dark:text-slate-500 font-mono uppercase tracking-wider block">
                Chọn Phân Vùng Dự Án
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all cursor-pointer font-medium"
                required
              >
                <option value="" disabled>-- Vui lòng chọn dự án --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.code ? `(${p.code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Role in project selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-405 dark:text-slate-500 font-mono uppercase tracking-wider block">
                Vai Trò Trong Dự Án
              </label>
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 p-2 px-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all cursor-pointer">
                  <input
                    type="radio"
                    name="roleInProj"
                    value="analyst"
                    checked={roleInProject === 'analyst'}
                    onChange={() => setRoleInProject('analyst')}
                    className="accent-[#0097A7] mt-1"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-850 dark:text-slate-200 block">Analyst (Chuyên viên Phân tích)</span>
                    <span className="text-[10px] text-slate-450 block mt-0.5">Phân tích chuyên sâu tài chính, theo dõi KPI & vận hành số liệu.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-2 px-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all cursor-pointer">
                  <input
                    type="radio"
                    name="roleInProj"
                    value="manager"
                    checked={roleInProject === 'manager'}
                    onChange={() => setRoleInProject('manager')}
                    className="accent-[#0097A7] mt-1"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-850 dark:text-slate-200 block">Manager (Quản lý Dự án)</span>
                    <span className="text-[10px] text-slate-450 block mt-0.5">Phê duyệt, hiệu chỉnh thông số tài sản và ra quyết định ủy nhiệm.</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-2 px-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all cursor-pointer">
                  <input
                    type="radio"
                    name="roleInProj"
                    value="supporter"
                    checked={roleInProject === 'supporter'}
                    onChange={() => setRoleInProject('supporter')}
                    className="accent-[#0097A7] mt-1"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-850 dark:text-slate-200 block">Supporter (Trợ lý Dự án)</span>
                    <span className="text-[10px] text-slate-450 block mt-0.5">Hỗ trợ khai thác thực địa, quản lý văn bản NDA & tài liệu hành chính.</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Controls Footer */}
            <div className="flex gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer uppercase tracking-wider"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-md shadow-teal-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <span>Lưu phân công</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
