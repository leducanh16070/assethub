import React, { useState, useEffect } from 'react';
import { X, GitBranch, RefreshCw, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { OwnershipLinkList } from './OwnershipLinkList';
import { OwnershipLinkForm } from './OwnershipLinkForm';

interface UpdateOwnershipModalProps {
  isOpen: boolean;
  onClose: () => void;
  assetId: string;
  assetName: string;
  assetsState: any[];
  canEdit: boolean;
}

export const UpdateOwnershipModal: React.FC<UpdateOwnershipModalProps> = ({
  isOpen,
  onClose,
  assetId,
  assetName,
  assetsState,
  canEdit
}) => {
  const [links, setLinks] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Load clients and ownership links when open
  useEffect(() => {
    if (isOpen) {
      fetchClients();
      fetchOwnershipNetwork();
    }
  }, [isOpen, assetId, refreshKey]);

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      // Some paginations return { data: [...] } OR the array directly
      const clientsData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setClients(clientsData);
    } catch (err) {
      console.error('Failed to load clients', err);
    }
  };

  const fetchOwnershipNetwork = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/assets/${assetId}/ownership`);
      setLinks(res.data || []);
    } catch (err: any) {
      console.error('Failed to load ownership structure', err);
      setError('Không thể tải cấu trúc mạng lưới sở hữu của tài sản này.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLink = async (formData: any) => {
    try {
      await api.post(`/assets/${assetId}/ownership`, formData);
      setRefreshKey(prev => prev + 1);
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const handleUpdateLink = async (linkId: string, percentage: number, relationshipType: any, notes?: string) => {
    try {
      await api.put(`/assets/${assetId}/ownership/${linkId}`, {
        ownershipPercentage: percentage,
        relationshipType,
        notes
      });
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      console.error('Failed to update ownership link', err);
      alert('Có lỗi xảy ra khi cập nhật liên kết sở hữu.');
    }
  };

  const handleDeleteLink = async (linkId: string) => {
    try {
      await api.delete(`/assets/${assetId}/ownership/${linkId}`);
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      console.error('Failed to delete ownership link', err);
      alert('Có lỗi xảy ra khi xóa liên kết sở hữu.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      {/* Modal Container */}
      <div 
        id="update-ownership-modal-container"
        className="relative w-full max-w-5xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 text-left">
            <div className="p-2 bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 rounded-lg">
              <GitBranch size={18} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Cấu trúc Sở hữu: {assetName}</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">ID tài sản: {assetId}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRefreshKey(p => p + 1)}
              disabled={loading}
              className="p-1 px-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1.5 text-[11px] font-bold cursor-pointer"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              Tải lại
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 rounded-lg transition"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Modal Body with 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
          {/* Left Column: Sơ đồ danh sách (Spans 7 co) */}
          <div className="p-6 lg:col-span-7 border-r border-slate-200 dark:border-slate-800 overflow-y-auto max-h-[60vh] lg:max-h-none">
            <div className="mb-4 text-left">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Cây phác thảo & liên kết hiện hữu</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                Hiển thị tập hợp các liên kết sở hữu trực tiếp hoặc gián tiếp được cấu trúc trong mạng lưới của tài sản hiện tại.
              </p>
            </div>

            {loading && links.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center gap-2">
                <RefreshCw className="animate-spin text-[#0097A7] dark:text-teal-400" size={24} />
                <span className="text-xs text-slate-500 font-bold">Đang tra cứu dữ liệu sở hữu...</span>
              </div>
            ) : error ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl flex items-start gap-2.5 text-xs text-left">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <div>
                  <h5 className="font-bold">Lỗi không thể tải dữ liệu</h5>
                  <p className="mt-1 text-slate-500 dark:text-slate-400 leading-relaxed">{error}</p>
                </div>
              </div>
            ) : (
              <OwnershipLinkList
                links={links}
                clients={clients}
                assets={assetsState}
                onDelete={handleDeleteLink}
                onUpdate={handleUpdateLink}
                canEdit={canEdit}
              />
            )}
          </div>

          {/* Right Column: Form thêm mới (Spans 5 col) */}
          <div className="p-6 lg:col-span-5 bg-slate-50/50 dark:bg-slate-950/20 overflow-y-auto">
            {canEdit ? (
              <div className="space-y-4">
                <div className="text-left mb-2">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Cập nhật thiết lập</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                    Chỉ định tỷ lệ và vai trò sở hữu cho các đối tác, thành viên gia tộc hoặc pháp nhân trung gian.
                  </p>
                </div>
                <OwnershipLinkForm
                  currentAssetId={assetId}
                  clients={clients}
                  assets={assetsState}
                  onSubmit={handleCreateLink}
                />
              </div>
            ) : (
              <div className="p-5 border border-amber-500/10 bg-amber-500/5 text-amber-600 dark:text-amber-400 rounded-xl text-left text-xs space-y-2">
                <AlertCircle size={16} />
                <h5 className="font-extrabold uppercase tracking-wide">Bạn không có quyền chỉnh sửa</h5>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                  Tài khoản của bạn có quyền xem báo cáo chi tiết tài sản nhưng không thuộc thẩm quyền Quản lý hệ thống tối cao để thao tác tái cấu trúc mạng lưới sở hữu gia tộc.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:text-slate-300 rounded-xl transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
