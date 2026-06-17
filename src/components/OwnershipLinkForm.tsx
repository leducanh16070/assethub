import React, { useState, useEffect } from 'react';
import { Plus, HelpCircle, Info } from 'lucide-react';

interface OwnershipLinkFormProps {
  currentAssetId: string;
  clients: any[];
  assets: any[];
  onSubmit: (data: {
    parentEntityId: string;
    parentEntityType: 'client' | 'asset';
    childEntityId: string;
    childEntityType: 'client' | 'asset';
    ownershipPercentage: number;
    relationshipType: 'owns' | 'invests' | 'controls' | 'influences';
    notes: string;
  }) => Promise<void>;
}

export const OwnershipLinkForm: React.FC<OwnershipLinkFormProps> = ({
  currentAssetId,
  clients,
  assets,
  onSubmit
}) => {
  const [parentType, setParentType] = useState<'client' | 'asset'>('client');
  const [parentId, setParentId] = useState('');
  const [childType, setChildType] = useState<'client' | 'asset'>('asset');
  const [childId, setChildId] = useState(currentAssetId);

  const [percentage, setPercentage] = useState<string>('50');
  const [relationshipType, setRelationshipType] = useState<'owns' | 'invests' | 'controls' | 'influences'>('owns');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Update fields if currentAssetId changes
  useEffect(() => {
    setChildId(currentAssetId);
  }, [currentAssetId]);

  // Set default parentId if none selected when parentType changes
  useEffect(() => {
    if (parentType === 'client' && clients.length > 0) {
      setParentId(clients[0].id);
    } else if (parentType === 'asset' && assets.length > 0) {
      // Avoid parent being the same as child by default
      const list = assets.filter(a => a.id !== childId);
      if (list.length > 0) {
        setParentId(list[0].id);
      } else {
        setParentId(assets[0].id);
      }
    }
  }, [parentType, clients, assets, childId]);

  // Set default childId when childType changes
  useEffect(() => {
    if (childType === 'asset') {
      setChildId(currentAssetId);
    } else if (childType === 'client' && clients.length > 0) {
      setChildId(clients[0].id);
    }
  }, [childType, currentAssetId, clients]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!parentId || !childId) {
      setError('Vui lòng chọn đầy đủ cả thực thể cha và thực thể con.');
      return;
    }

    if (parentId === childId && parentType === childType) {
      setError('Thực thể cha và thực thể con không được trùng dòng nhau.');
      return;
    }

    const pct = parseFloat(percentage);
    if (isNaN(pct) || pct < 0 || pct > 100) {
      setError('Tỷ lệ sở hữu phải nằm trong biên độ từ 0% đến 100%.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        parentEntityId: parentId,
        parentEntityType: parentType,
        childEntityId: childId,
        childEntityType: childType,
        ownershipPercentage: pct,
        relationshipType,
        notes
      });
      // Reset form variables exception for target asset to stay streamlined
      setNotes('');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Có lỗi xảy ra khi tạo liên kết.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left p-5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-2">
        <Info size={14} className="text-[#0097A7] dark:text-teal-400" />
        <h4 className="text-xs font-black uppercase text-slate-800 dark:text-slate-200 tracking-wider">Khởi tạo liên kết mới</h4>
      </div>

      {error && (
        <div className="p-3 text-xs bg-rose-500/10 text-rose-500 border border-rose-500/20 font-bold rounded-lg leading-relaxed">
          {error}
        </div>
      )}

      {/* 1. Parent Entity Selection */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-wider block">1. Thực thể Cha (Bên Đầu Tư / Sở Hữu)</label>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setParentType('client')}
            className={`py-1.5 text-xs font-black rounded-lg transition border cursor-pointer ${
              parentType === 'client'
                ? 'bg-[#0097A7] text-white border-[#0097A7]'
                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            Khách hàng
          </button>
          <button
            type="button"
            onClick={() => setParentType('asset')}
            className={`py-1.5 text-xs font-black rounded-lg transition border cursor-pointer ${
              parentType === 'asset'
                ? 'bg-[#0097A7] text-white border-[#0097A7]'
                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            Tài sản
          </button>
          <div className="col-span-1"></div>
        </div>

        <select
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7] font-bold cursor-pointer"
        >
          {parentType === 'client' ? (
            clients.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))
          ) : (
            assets.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))
          )}
        </select>
      </div>

      {/* 2. Child Entity Selection */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-wider block">2. Thực thể Con (Bên Nhận Đầu Tư / Sở Hữu)</label>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setChildType('client')}
            className={`py-1.5 text-xs font-black rounded-lg transition border cursor-pointer ${
              childType === 'client'
                ? 'bg-[#0097A7] text-white border-[#0097A7]'
                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            Khách hàng
          </button>
          <button
            type="button"
            onClick={() => setChildType('asset')}
            className={`py-1.5 text-xs font-black rounded-lg transition border cursor-pointer ${
              childType === 'asset'
                ? 'bg-[#0097A7] text-white border-[#0097A7]'
                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            Tài sản
          </button>
          <div className="col-span-1"></div>
        </div>

        <select
          value={childId}
          onChange={(e) => setChildId(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7] font-bold cursor-pointer"
        >
          {childType === 'client' ? (
            clients.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))
          ) : (
            assets.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))
          )}
        </select>
      </div>

      {/* 3. Percentage & relationshipType in row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-wider block">Tỷ lệ Sở hữu (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7] font-black font-mono"
            value={percentage}
            onChange={(e) => setPercentage(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-wider block">Loại Quan Hệ</label>
          <select
            value={relationshipType}
            onChange={(e) => setRelationshipType(e.target.value as any)}
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7] font-bold cursor-pointer"
          >
            <option value="owns">Sở hữu (Owns)</option>
            <option value="invests">Đầu tư (Invests)</option>
            <option value="controls">Chi phối (Controls)</option>
            <option value="influences">Ảnh hưởng (Influences)</option>
          </select>
        </div>
      </div>

      {/* 4. Notes */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-wider block">Ghi chú hoặc Điều khoản</label>
        <textarea
          className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-lg focus:outline-none focus:border-[#0097A7] h-16 resize-none"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ví dụ: Ủy thác phủ quyết, Thỏa thuận gia tộc..."
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800/50 text-white font-bold text-xs rounded-xl shadow-md transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Plus size={16} />
        {submitting ? 'Đóng băng đang nộp...' : 'Thiết lập Liên kết'}
      </button>
    </form>
  );
};
