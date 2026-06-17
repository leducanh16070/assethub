// src/modules/clients/DecisionMakingStructure.tsx
import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { clientApi } from './clientApi';
import api from '../../services/api';
import { 
  Building2, 
  Workflow, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  DollarSign, 
  Scale,
  Users2,
  TrendingUp,
  UserCheck2,
  ShieldAlert,
  Fingerprint
} from 'lucide-react';

export const DecisionMakingStructure: React.FC = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [decisionHierarchy, setDecisionHierarchy] = useState<any[]>([]);
  const [loadingHierarchy, setLoadingHierarchy] = useState(false);

  // Decision Making Structure state
  const [formData, setFormData] = useState({
    structureType: 'board', // individual, board, committee, family
    primaryDecisionMakerId: '',
    secondaryDecisionMakerId: '',
    approvalLimit: 10000000000,
    requiresBoardApproval: true,
    requiresShareholderApproval: false,
    votingThreshold: 51,
    notes: '',
    effectiveDate: ''
  });

  const [representatives, setRepresentatives] = useState<any[]>([]);

  const loadClients = async () => {
    setLoading(true);
    try {
      const response = await clientApi.getClients({ limit: 100 });
      const list = Array.isArray(response) ? response : (response?.data || []);
      setClients(list);
      if (list.length > 0) {
        setSelectedClientId(list[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadDecisionHierarchy = async (clientId: string) => {
    if (!clientId) return;
    setLoadingHierarchy(true);
    try {
      const [hierarchyRes, repsRes] = await Promise.all([
        api.get(`/clients/${clientId}/decision-maker`),
        clientApi.getRepresentatives(clientId)
      ]);
      setDecisionHierarchy(hierarchyRes.data || []);
      setRepresentatives(repsRes || []);
    } catch (err) {
      console.error('Error fetching decision makers:', err);
    } finally {
      setLoadingHierarchy(false);
    }
  };

  const loadDecisionConfig = async (clientId: string) => {
    if (!clientId) return;
    try {
      const config = await clientApi.getDecisionMaking(clientId);
      if (config && Object.keys(config).length > 0) {
        setFormData({
          structureType: config.structureType || config.structure_type || 'board',
          primaryDecisionMakerId: config.primaryDecisionMakerId || config.primary_decision_maker_id || '',
          secondaryDecisionMakerId: config.secondaryDecisionMakerId || config.secondary_decision_maker_id || '',
          approvalLimit: config.approvalLimit || config.approval_limit || 10000000000,
          requiresBoardApproval: config.requiresBoardApproval !== undefined ? !!config.requiresBoardApproval : (config.requires_board_approval !== undefined ? !!config.requires_board_approval : true),
          requiresShareholderApproval: config.requiresShareholderApproval !== undefined ? !!config.requiresShareholderApproval : (config.requires_shareholder_approval !== undefined ? !!config.requires_shareholder_approval : false),
          votingThreshold: config.votingThreshold || config.voting_threshold || 51,
          notes: config.notes || '',
          effectiveDate: config.effectiveDate || config.effective_date || ''
        });
      } else {
        // Fallback or default
        const current = clients.find(c => c.id === clientId);
        const dm = current?.decisionMaking;
        setFormData({
          structureType: dm?.structureType || 'board',
          primaryDecisionMakerId: dm?.primaryDecisionMakerId || '',
          secondaryDecisionMakerId: dm?.secondaryDecisionMakerId || '',
          approvalLimit: dm?.approvalLimit || 10000000000,
          requiresBoardApproval: dm?.requiresBoardApproval !== undefined ? !!dm.requiresBoardApproval : true,
          requiresShareholderApproval: dm?.requiresShareholderApproval !== undefined ? !!dm.requiresShareholderApproval : false,
          votingThreshold: dm?.votingThreshold || 51,
          notes: dm?.notes || '',
          effectiveDate: dm?.effectiveDate || ''
        });
      }
    } catch (err) {
      console.error('Error loading decision making config:', err);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const currentClient = clients.find(c => c.id === selectedClientId);

  useEffect(() => {
    if (selectedClientId) {
      loadDecisionHierarchy(selectedClientId);
      loadDecisionConfig(selectedClientId);
    }
  }, [selectedClientId, clients]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClient) return;
    setSaving(true);
    try {
      const payload = {
        structure_type: formData.structureType,
        structureType: formData.structureType,
        primary_decision_maker_id: formData.primaryDecisionMakerId,
        primaryDecisionMakerId: formData.primaryDecisionMakerId,
        secondary_decision_maker_id: formData.secondaryDecisionMakerId,
        secondaryDecisionMakerId: formData.secondaryDecisionMakerId,
        approval_limit: formData.approvalLimit,
        approvalLimit: formData.approvalLimit,
        requires_board_approval: formData.requiresBoardApproval,
        requiresBoardApproval: formData.requiresBoardApproval,
        requires_shareholder_approval: formData.requiresShareholderApproval,
        requiresShareholderApproval: formData.requiresShareholderApproval,
        voting_threshold: formData.votingThreshold,
        votingThreshold: formData.votingThreshold,
        notes: formData.notes,
        effective_date: formData.effectiveDate,
        effectiveDate: formData.effectiveDate
      };
      
      await clientApi.updateDecisionMaking(currentClient.id, payload);
      setToast('Cập nhật cấu trúc ra quyết định thành công!');
      setTimeout(() => setToast(null), 3000);
      
      // Reload both hierarchy & config
      await Promise.all([
        loadDecisionHierarchy(currentClient.id),
        loadDecisionConfig(currentClient.id)
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      <StickyBar 
        title="Cấu Trúc Ra Quyết Định"
        subtitle="Quản lý quy chế hội đồng phê chuẩn, thiết lập hạn ngạch tài khóa độc lập và truy xuất sơ chế đại diện biểu quyết."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Selector Panel */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4 shadow-sm self-start">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-150 dark:border-slate-800">
            <Scale className="text-[#0097A7]" size={16} />
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Chọn khách hàng</span>
          </div>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {loading ? (
              <div className="flex items-center gap-2 py-4 justify-center text-xs text-slate-400">
                <div className="w-4 h-4 border-2 border-[#0097A7] border-t-transparent rounded-full animate-spin"></div>
                Đang nạp...
              </div>
            ) : (
              clients.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedClientId(c.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition cursor-pointer ${
                    selectedClientId === c.id
                      ? 'bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 font-bold border border-[#0097A7]/25 dark:border-teal-500/20'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 border border-transparent'
                  }`}
                >
                  <Building2 size={15} className={selectedClientId === c.id ? 'text-[#0097A7]' : 'text-slate-400'} />
                  <span className="truncate">{c.name || c.fullName}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Form and Preview Panel */}
        <div className="lg:col-span-3 space-y-6">
          {currentClient ? (
            <div className="space-y-6">
              
              {/* Form Rule Setups */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Workflow className="text-[#0097A7]" size={18} />
                    <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                      Quy chế Quản Trị & Ban Hành Quyết Định
                    </h2>
                  </div>
                  {toast && (
                    <span className="text-[11px] text-emerald-500 font-mono font-bold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded animate-pulse">
                      <CheckCircle2 size={12} /> {toast}
                    </span>
                  )}
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Category Type */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Mô hình biểu quyết</label>
                      <select
                        value={formData.structureType}
                        onChange={e => setFormData({ ...formData, structureType: e.target.value })}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-[#0097A7]"
                      >
                        <option value="individual">Cá nhân tự quyết trọn vẹn (Individual)</option>
                        <option value="board">Hội đồng quản trị (Board of Directors)</option>
                        <option value="committee">Ủy ban đầu tư (Investment Committee)</option>
                        <option value="family">Hội đồng dòng tộc / Thụ hưởng (Family Assembly)</option>
                      </select>
                    </div>

                    {/* Limit money */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Hạn mức tự phê duyệt tối đa (VND)</label>
                      <div className="relative">
                        <input
                          type="number"
                          value={formData.approvalLimit}
                          onChange={e => setFormData({ ...formData, approvalLimit: parseFloat(e.target.value) || 0 })}
                          className="w-full pl-8 pr-3 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-[#0097A7]"
                        />
                        <DollarSign size={12} className="absolute left-3 top-3.5 text-slate-400" />
                      </div>
                    </div>

                    {/* Người quyết định chính */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Người quyết định chính (Primary Decision Maker)</label>
                      <select
                        value={formData.primaryDecisionMakerId}
                        onChange={e => setFormData({ ...formData, primaryDecisionMakerId: e.target.value })}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-[#0097A7]"
                      >
                        <option value="">-- Chọn thành viên đại diện lãnh đạo --</option>
                        {representatives.map(rep => (
                          <option key={rep.id || rep.fullName} value={rep.id || rep.fullName}>
                            {rep.fullName} ({rep.position || 'Đại diện'})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Người quyết định phụ/Dự phòng */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Người quyết định phụ / Dự phòng (Secondary Decision Maker)</label>
                      <select
                        value={formData.secondaryDecisionMakerId}
                        onChange={e => setFormData({ ...formData, secondaryDecisionMakerId: e.target.value })}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-[#0097A7]"
                      >
                        <option value="">-- Chọn thành viên dự phòng (Không bắt buộc) --</option>
                        {representatives.map(rep => (
                          <option key={rep.id || rep.fullName} value={rep.id || rep.fullName}>
                            {rep.fullName} ({rep.position || 'Đại diện'})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Thresholds */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Tỷ lệ biểu quyết thông qua tối thiểu (%)</label>
                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 p-2.5 px-3 rounded-xl border border-slate-150 dark:border-slate-850">
                        <input
                          type="range"
                          min={51}
                          max={100}
                          value={formData.votingThreshold}
                          onChange={e => setFormData({ ...formData, votingThreshold: parseInt(e.target.value) || 51 })}
                          className="w-full accent-[#0097A7]"
                        />
                        <span className="text-xs font-mono font-black text-[#0097A7]">{formData.votingThreshold}%</span>
                      </div>
                    </div>

                    {/* Effective Date */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Ngày quy chế có hiệu lực</label>
                      <input
                        type="date"
                        value={formData.effectiveDate}
                        onChange={e => setFormData({ ...formData, effectiveDate: e.target.value })}
                        className="w-full px-3 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-[#0097A7]"
                      />
                    </div>

                    {/* Switch requirements */}
                    <div className="col-span-1 md:col-span-2 flex flex-col md:flex-row gap-5 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850">
                      <label className="flex items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.requiresBoardApproval}
                          onChange={e => setFormData({ ...formData, requiresBoardApproval: e.target.checked })}
                          className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-[#0097A7]"
                        />
                        Yêu cầu sự đồng ý tập thể từ Hội Đồng Trị Sự / HĐQT (Board)
                      </label>

                      <label className="flex items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.requiresShareholderApproval}
                          onChange={e => setFormData({ ...formData, requiresShareholderApproval: e.target.checked })}
                          className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-[#0097A7]"
                        />
                        Cần biểu quyết từ nhóm đại cổ đông ủy thác (Shareholder Approval)
                      </label>
                    </div>

                    {/* Notes */}
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-[9px] font-black uppercase tracking-wider text-slate-450">Quy định phê duyệt đặc thù (Khác)</label>
                      <textarea
                        rows={3}
                        value={formData.notes}
                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Nhập chi tiết các điều kiện phê duyệt rủi ro vượt hạn mức, quyền phủ quyết của Chủ Tộc..."
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white outline-none focus:border-[#0097A7]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 px-4.5 py-2.5 bg-[#0097A7] text-white text-[10px] font-black tracking-widest rounded-xl uppercase hover:bg-opacity-90 transition disabled:opacity-50 cursor-pointer"
                    >
                      <Save size={14} /> {saving ? 'Đang lưu...' : 'Lưu quy chế quản trị'}
                    </button>
                  </div>
                </form>
              </div>

              {/* 2. LIVE Calculated Decision Ranking Table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-5">
                  <div className="flex items-center gap-2">
                    <UserCheck2 className="text-[#0097A7]" size={17} />
                    <span className="text-[11px] font-black uppercase tracking-widest text-slate-900 dark:text-white">
                      BẢNG PHÂN TÍCH THỨ BẬC QUYẾT ĐỊNH ĐƯỢC CHỈ ĐỊNH (COMPLIANCE AUDIT)
                    </span>
                  </div>
                  <span className="text-[8px] font-mono bg-[#0097A7]/10 text-[#0097A7] font-black px-2 py-0.5 rounded uppercase">
                    RESOLVED HIERARCHY
                  </span>
                </div>

                {loadingHierarchy ? (
                  <div className="flex items-center justify-center py-10 gap-2 text-xs text-slate-405">
                    <div className="w-4 h-4 border-2 border-[#0097A7] border-t-transparent rounded-full animate-spin"></div>
                    Đang thiết lập ủy quyền...
                  </div>
                ) : decisionHierarchy.length === 0 ? (
                  <p className="text-center text-xs text-slate-450 py-6">Chưa có thông tin nhân sự điều hành đăng ký.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-850 text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-50/50 dark:bg-slate-950/10">
                          <th className="py-3 px-4">Thứ tự</th>
                          <th className="py-3 px-4">Đại diện chỉ định / Chức vụ</th>
                          <th className="py-3 px-4">Cổ phần (%)</th>
                          <th className="py-3 px-4">Ủy nhiệm quyết nghị</th>
                          <th className="py-3 px-4">Căn cứ pháp lý chứng chỉ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60">
                        {decisionHierarchy.map((dm) => (
                          <tr 
                            key={dm.rank} 
                            className={`transition hover:bg-slate-50/40 dark:hover:bg-slate-950/10 ${
                              dm.role === 'primary_decision_maker' 
                                ? 'font-semibold bg-emerald-500/[0.02]' 
                                : dm.role === 'secondary_decision_maker' 
                                  ? 'bg-[#0097A7]/[0.01]' 
                                  : ''
                            }`}
                          >
                            <td className="py-4 px-4 font-mono font-black text-slate-400">
                              #{dm.rank}
                            </td>
                            <td className="py-3.5 px-4">
                              <div>
                                <span className="block font-extrabold text-slate-900 dark:text-white">{dm.name}</span>
                                <span className="block text-[10px] text-[#0097A7] font-bold mt-0.5">{dm.position}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4 font-mono font-bold text-slate-550">
                              {dm.ownershipPercentage}%
                            </td>
                            <td className="py-3.5 px-4">
                              {dm.role === 'primary_decision_maker' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10">
                                  <Fingerprint size={12} /> QUYẾT ĐỊNH CHÍNH
                                </span>
                              ) : dm.role === 'secondary_decision_maker' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-extrabold bg-[#0097A7]/10 text-[#0097A7] dark:text-teal-400 border border-[#0097A7]/10">
                                  <UserCheck2 size={12} /> QUYẾT ĐỊNH PHỤ (BACKUP)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                                  <Users2 size={12} /> ỦY QUYỀN / CỐ VẤN
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 font-medium">
                              <div className="space-y-1">
                                {dm.reasons.map((rs: string, i: number) => (
                                  <div key={i} className="text-[9.5px] leading-tight flex items-start gap-1">
                                    <span className="text-emerald-500 shrink-0 select-none">•</span>
                                    <span>{rs}</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm">
              <p className="text-xs text-slate-400">Không tìm thấy thông tin khách hàng.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
