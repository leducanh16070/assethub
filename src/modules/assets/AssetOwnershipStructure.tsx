import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import api from '../../services/api';
import { mockDetailedAssets } from '../../components/assetData';
import { 
  Briefcase, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Link2, 
  TrendingUp, 
  Percent, 
  ShieldCheck, 
  DollarSign 
} from 'lucide-react';

export const AssetOwnershipStructure: React.FC = () => {
  const [assets, setAssets] = useState<any[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [relationships, setRelationships] = useState<any[]>([]);

  // New relationship state
  const [newRel, setNewRel] = useState({
    relatedEntityName: '',
    relationshipType: 'parent', // parent, subsidiary, sister, joint-venture
    ownershipPercentage: 100,
    capitalContribution: 10000000000,
    note: ''
  });

  const loadAssets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/assets');
      const list = response.data || [];
      setAssets(list.length > 0 ? list : mockDetailedAssets);
      if (list.length > 0) {
        setSelectedAssetId(list[0].id);
      } else if (mockDetailedAssets.length > 0) {
        setSelectedAssetId(mockDetailedAssets[0].id);
      }
    } catch (err) {
      console.error(err);
      setAssets(mockDetailedAssets);
      if (mockDetailedAssets.length > 0) {
        setSelectedAssetId(mockDetailedAssets[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const currentAsset = assets.find(a => a.id === selectedAssetId);

  useEffect(() => {
    if (currentAsset) {
      // Pull existing relationships if available, or generate mock ones based on owner
      const existing = currentAsset.relationships || [
        {
          id: 'REL-1',
          relatedEntityName: currentAsset.owner || 'Gia tộc Lê Văn',
          relationshipType: 'parent',
          ownershipPercentage: 100,
          capitalContribution: currentAsset.value || 5000000000,
          note: 'Chủ sở hữu sáng lập ban đầu'
        }
      ];
      setRelationships(existing);
    } else {
      setRelationships([]);
    }
  }, [selectedAssetId, assets]);

  const handleAddRelationship = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRel.relatedEntityName || !currentAsset) return;

    const relWithId = {
      ...newRel,
      id: 'REL-' + Math.floor(Math.random() * 9000 + 1000)
    };

    const updated = [...relationships, relWithId];
    setRelationships(updated);

    // Save back to state or mock API
    const updatedAssets = assets.map(a => {
      if (a.id === currentAsset.id) {
        return { ...a, relationships: updated };
      }
      return a;
    });
    setAssets(updatedAssets);

    // Reset form
    setNewRel({
      relatedEntityName: '',
      relationshipType: 'parent',
      ownershipPercentage: 100,
      capitalContribution: 10000000000,
      note: ''
    });
  };

  const handleDeleteRelationship = (relId: string) => {
    if (!currentAsset) return;
    const updated = relationships.filter(r => r.id !== relId);
    setRelationships(updated);

    const updatedAssets = assets.map(a => {
      if (a.id === currentAsset.id) {
        return { ...a, relationships: updated };
      }
      return a;
    });
    setAssets(updatedAssets);
  };

  return (
    <div className="space-y-6">
      <StickyBar 
        title="Cấu Trúc Sở Hữu Tài Sản"
        subtitle="Quản lý và quy hoạch mạng lưới sở hữu pháp nhân mẹ - con, các đơn vị liên doanh liên kết nắm giữ từng bất động sản/tài sản."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Selector Panel */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-4">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Chọn Tài Sản</label>
          <div className="space-y-2">
            {loading ? (
              <p className="text-xs text-slate-400">Đang tải...</p>
            ) : (
              assets.map(a => (
                <button
                  key={a.id}
                  onClick={() => setSelectedAssetId(a.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
                    selectedAssetId === a.id
                      ? 'bg-slate-100 dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 font-bold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Briefcase size={14} />
                  <span className="truncate">{a.name}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-3 space-y-6">
          {currentAsset ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Link2 className="text-[#0097A7]" size={18} />
                  <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                    Mạng lưới sở hữu: {currentAsset.name}
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase">
                  Val: {currentAsset.value?.toLocaleString('vi-VN')} VND
                </span>
              </div>

              {/* Relationship grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relationships.length === 0 ? (
                  <p className="text-xs text-slate-400 col-span-2">Chưa bổ sung thông tin liên kết pháp nhân.</p>
                ) : (
                  relationships.map(rel => (
                    <div key={rel.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{rel.relatedEntityName}</p>
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold tracking-wider bg-teal-50 dark:bg-teal-900/10 text-teal-600 dark:text-teal-400 uppercase">
                          {rel.relationshipType === 'parent' ? 'Công ty mẹ / Chủ quản' : 
                           rel.relationshipType === 'subsidiary' ? 'Công ty con / Khai thác' : 
                           rel.relationshipType === 'joint-venture' ? 'Liên doanh / Liên kết' : 'Sở hữu chéo'}
                        </span>
                        <div className="text-[10px] text-slate-400 space-y-1 pt-1.5">
                          <p className="font-mono text-xs font-bold text-rose-500">
                            Ownership: {rel.ownershipPercentage}%
                          </p>
                          {rel.capitalContribution > 0 && (
                            <p className="font-mono text-[10px]">
                              Vốn góp: {rel.capitalContribution.toLocaleString('vi-VN')} VND
                            </p>
                          )}
                          {rel.note && <p className="italic">Ghi chú: {rel.note}</p>}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteRelationship(rel.id)}
                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-red-500 rounded transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Create relation form */}
              <form onSubmit={handleAddRelationship} className="p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20 space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Liên kết pháp nhân sở hữu / cổ đông mới</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Tên pháp nhân sở hữuặc cá nhân *"
                    required
                    value={newRel.relatedEntityName}
                    onChange={e => setNewRel({ ...newRel, relatedEntityName: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white col-span-2"
                  />
                  <select
                    value={newRel.relationshipType}
                    onChange={e => setNewRel({ ...newRel, relationshipType: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  >
                    <option value="parent">Công ty mẹ (Parent)</option>
                    <option value="subsidiary">Công ty con (Subsidiary)</option>
                    <option value="joint-venture">Liên doanh (Joint Venture)</option>
                    <option value="sister">Liên kết chéo (Sister)</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Tỉ lệ sở hữu % *"
                    required
                    min={0}
                    max={100}
                    value={newRel.ownershipPercentage}
                    onChange={e => setNewRel({ ...newRel, ownershipPercentage: parseFloat(e.target.value) || 0 })}
                    className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                  />
                  <input
                    type="number"
                    placeholder="Vốn đầu tư định mức (VND)"
                    value={newRel.capitalContribution}
                    onChange={e => setNewRel({ ...newRel, capitalContribution: parseFloat(e.target.value) || 0 })}
                    className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Điều kiện ràng buộc pháp lý..."
                    value={newRel.note}
                    onChange={e => setNewRel({ ...newRel, note: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0097A7] text-white text-[10px] font-bold tracking-wider rounded uppercase hover:bg-teal-600 transition"
                >
                  <Plus size={12} /> Thiết Lập Quan Hệ Sở Hữu
                </button>
              </form>

            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-400">Không tìm thấy tài sản trong hệ thống.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
