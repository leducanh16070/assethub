import React, { useState } from 'react';
import { Trash2, Edit2, Check, X, Shield, Link2 } from 'lucide-react';

interface OwnershipLink {
  id: string;
  parentEntityId: string;
  parentEntityType: 'client' | 'asset';
  childEntityId: string;
  childEntityType: 'client' | 'asset';
  ownershipPercentage: number;
  relationshipType: 'owns' | 'invests' | 'controls' | 'influences';
  notes?: string;
}

interface OwnershipLinkListProps {
  links: OwnershipLink[];
  clients: any[];
  assets: any[];
  onDelete: (linkId: string) => void;
  onUpdate: (linkId: string, percentage: number, relationshipType: any, notes?: string) => void;
  canEdit: boolean;
}

export const OwnershipLinkList: React.FC<OwnershipLinkListProps> = ({
  links,
  clients,
  assets,
  onDelete,
  onUpdate,
  canEdit
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPercentage, setEditPercentage] = useState<number>(0);
  const [editRelType, setEditRelType] = useState<'owns' | 'invests' | 'controls' | 'influences'>('owns');
  const [editNotes, setEditNotes] = useState<string>('');

  const getEntityName = (id: string, type: 'client' | 'asset') => {
    if (type === 'client') {
      const client = clients.find(c => c.id === id);
      return client ? client.name : `Khách hàng: ${id}`;
    } else {
      const asset = assets.find(a => a.id === id);
      return asset ? asset.name : `Tài sản: ${id}`;
    }
  };

  const startEdit = (link: OwnershipLink) => {
    setEditingId(link.id);
    setEditPercentage(link.ownershipPercentage);
    setEditRelType(link.relationshipType);
    setEditNotes(link.notes || '');
  };

  const handleSave = (linkId: string) => {
    onUpdate(linkId, editPercentage, editRelType, editNotes);
    setEditingId(null);
  };

  const getRelationshipLabel = (type: string) => {
    switch (type) {
      case 'owns': return 'Sở hữu trực tiếp';
      case 'invests': return 'Đầu tư góp vốn';
      case 'controls': return 'Phân cấp chi phối';
      case 'influences': return 'Tác động ảnh hưởng';
      default: return type;
    }
  };

  const getRelationshipColor = (type: string) => {
    switch (type) {
      case 'owns': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'invests': return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20';
      case 'controls': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20';
      case 'influences': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-600';
    }
  };

  if (links.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-slate-200 dark:border-slate-850 rounded-2xl text-center">
        <Link2 className="text-slate-300 dark:text-slate-700 w-12 h-12 mb-3" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Không có liên kết sở hữu nào</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          Chưa có thực thể liên kết nào được gán cho tài sản này. Sử dụng form bên phải để thiết kế liên kết mới.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {links.map((link) => {
        const isEditing = editingId === link.id;
        return (
          <div
            id={`link-item-${link.id}`}
            key={link.id}
            className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:shadow-sm transition duration-200 space-y-3"
          >
            {/* Link Participants Visual representation */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-bold text-slate-900 dark:text-white max-w-[150px] truncate" title={getEntityName(link.parentEntityId, link.parentEntityType)}>
                  {getEntityName(link.parentEntityId, link.parentEntityType)}
                </span>
                <span className="text-[10px] bg-slate-200/50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 uppercase tracking-wide">
                  {link.parentEntityType === 'client' ? 'Khách' : 'Tài sản'}
                </span>
              </div>
              
              <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                ───&gt;
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-bold text-slate-900 dark:text-white max-w-[150px] truncate" title={getEntityName(link.childEntityId, link.childEntityType)}>
                  {getEntityName(link.childEntityId, link.childEntityType)}
                </span>
                <span className="text-[10px] bg-slate-200/50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 uppercase tracking-wide">
                  {link.childEntityType === 'client' ? 'Khách' : 'Tài sản'}
                </span>
              </div>
            </div>

            {/* Editing mode or detail description */}
            {isEditing ? (
              <div className="p-3 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-lg space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Tỷ lệ (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className="w-full px-2.5 py-1.5 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7]"
                      value={editPercentage}
                      onChange={(e) => setEditPercentage(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Quan hệ</label>
                    <select
                      className="w-full px-2.5 py-1.5 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7] cursor-pointer"
                      value={editRelType}
                      onChange={(e) => setEditRelType(e.target.value as any)}
                    >
                      <option value="owns">Sở hữu</option>
                      <option value="invests">Đầu tư</option>
                      <option value="controls">Chi phối</option>
                      <option value="influences">Ảnh hưởng</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Ghi chú</label>
                  <input
                    type="text"
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-lg focus:outline-none"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Nhập ghi chú quan hệ..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    onClick={() => setEditingId(null)}
                    className="p-1 px-2.5 text-[10px] font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={() => handleSave(link.id)}
                    className="p-1 px-3 text-[10px] font-bold bg-[#0097A7] text-white hover:bg-[#00838F] rounded transition cursor-pointer flex items-center gap-1"
                  >
                    <Check size={12} />
                    Xác nhận
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black font-mono text-slate-900 dark:text-white">
                    {link.ownershipPercentage}%
                  </span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider ${getRelationshipColor(link.relationshipType)}`}>
                    {getRelationshipLabel(link.relationshipType)}
                  </span>
                  {link.notes && (
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 italic block truncate max-w-[200px]" title={link.notes}>
                      - {link.notes}
                    </span>
                  )}
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => startEdit(link)}
                      className="p-1.5 text-slate-500 hover:text-[#0097A7] hover:bg-slate-200/50 dark:hover:bg-slate-800 rounded-lg transition"
                      title="Sửa liên kết"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Bạn có chắc chắn muốn xóa liên kết sở hữu này không?')) {
                          onDelete(link.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
                      title="Xóa liên kết"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
