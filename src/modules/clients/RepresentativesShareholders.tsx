import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { clientApi } from './clientApi';
import { 
  Users, 
  ShieldCheck, 
  UserSquare2, 
  Percent, 
  Building2, 
  Plus, 
  Trash2, 
  TrendingUp, 
  Briefcase 
} from 'lucide-react';

export const RepresentativesShareholders: React.FC = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [representatives, setRepresentatives] = useState<any[]>([]);
  const [shareholders, setShareholders] = useState<any[]>([]);
  
  // States for adding reps
  const [newRep, setNewRep] = useState({
    fullName: '',
    position: '',
    idNumber: '',
    phone: '',
    email: '',
    isLegalRepresentative: true,
    isPrimaryDecisionMaker: false
  });
  
  // States for adding shareholders
  const [newShareholder, setNewShareholder] = useState({
    shareholderName: '',
    ownershipPercentage: 10,
    investedAmount: 5000000000,
    relationshipNote: ''
  });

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

  useEffect(() => {
    loadClients();
  }, []);

  const currentClient = clients.find(c => c.id === selectedClientId);

  const [loadingDetails, setLoadingDetails] = useState(false);

  const fetchClientDetails = async (clientId: string) => {
    if (!clientId) return;
    setLoadingDetails(true);
    try {
      const [reps, majorShs] = await Promise.all([
        clientApi.getRepresentatives(clientId),
        clientApi.getMajorShareholders(clientId)
      ]);
      setRepresentatives(reps || []);
      setShareholders(majorShs || []);
    } catch (err) {
      console.error('Error fetching representatives and shareholders:', err);
      // Fallback
      const linkedClient = clients.find(c => c.id === clientId);
      if (linkedClient) {
        setRepresentatives(linkedClient.representatives || []);
        setShareholders(linkedClient.majorShareholders || []);
      }
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    if (selectedClientId) {
      fetchClientDetails(selectedClientId);
    } else {
      setRepresentatives([]);
      setShareholders([]);
    }
  }, [selectedClientId]);

  const handleAddRep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRep.fullName || !newRep.position || !currentClient) return;

    const repWithId = {
      ...newRep,
      id: 'REP-' + Math.floor(Math.random() * 9000 + 1000)
    };

    const updatedReps = [...representatives, repWithId];
    try {
      await clientApi.updateClient(currentClient.id, {
        representatives: updatedReps
      });
      // Fetch fresh details from backend
      await fetchClientDetails(currentClient.id);
      setNewRep({
        fullName: '',
        position: '',
        idNumber: '',
        phone: '',
        email: '',
        isLegalRepresentative: true,
        isPrimaryDecisionMaker: false
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRep = async (repId: string) => {
    if (!currentClient) return;
    const updatedReps = representatives.filter(r => r.id !== repId);
    try {
      await clientApi.updateClient(currentClient.id, {
        representatives: updatedReps
      });
      // Fetch fresh details from backend
      await fetchClientDetails(currentClient.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddShareholder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShareholder.shareholderName || !currentClient) return;

    const shWithId = {
      ...newShareholder,
      id: 'SH-' + Math.floor(Math.random() * 9000 + 1000)
    };

    const updatedShs = [...shareholders, shWithId];
    try {
      await clientApi.updateClient(currentClient.id, {
        majorShareholders: updatedShs
      });
      // Fetch fresh details from backend
      await fetchClientDetails(currentClient.id);
      setNewShareholder({
        shareholderName: '',
        ownershipPercentage: 10,
        investedAmount: 5000000000,
        relationshipNote: ''
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteShareholder = async (shId: string) => {
    if (!currentClient) return;
    const updatedShs = shareholders.filter(s => s.id !== shId);
    try {
      await clientApi.updateClient(currentClient.id, {
        majorShareholders: updatedShs
      });
      // Fetch fresh details from backend
      await fetchClientDetails(currentClient.id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <StickyBar 
        title="Người Đại Diện & Cổ Đông"
        subtitle="Quản lý thông tin ban lãnh đạo, người đại diện pháp luật và cơ cấu cổ đông lớn của các gia tộc & đối tác."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Selector Panel */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-4">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Chọn khách hàng</label>
          <div className="space-y-2">
            {loading ? (
              <p className="text-xs text-slate-400">Đang tải...</p>
            ) : (
              clients.map(c => (
                <button
                  key={c.id}
                  onClick={() => setSelectedClientId(c.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition ${
                    selectedClientId === c.id
                      ? 'bg-slate-100 dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 font-bold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Building2 size={14} />
                  <span className="truncate">{c.fullName}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-3 space-y-6">
          {currentClient ? (
            <>
              {/* Representatives section */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="text-[#0097A7]" size={18} />
                    <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                      Người đại diện pháp luật & Ban lãnh đạo
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {representatives.length === 0 ? (
                    <p className="text-xs text-slate-400 col-span-2">Chưa bổ sung thông tin ban lãnh đạo.</p>
                  ) : (
                    representatives.map(rep => (
                      <div key={rep.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{rep.fullName}</p>
                          <p className="text-[10px] font-extrabold tracking-wider text-[#0097A7] uppercase">{rep.position}</p>
                          <div className="text-[10px] text-slate-400 space-y-0.5 pt-1">
                            {rep.idNumber && <p>CCCD: {rep.idNumber}</p>}
                            {rep.phone && <p>SĐT: {rep.phone}</p>}
                            {rep.email && <p>Email: {rep.email}</p>}
                          </div>
                          <div className="flex gap-1.5 mt-2">
                            {rep.isLegalRepresentative && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400">
                                Đại diện pháp lý
                              </span>
                            )}
                            {rep.isPrimaryDecisionMaker && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 dark:bg-amber-900/10 text-amber-600 dark:text-amber-400">
                                Quyết định chính
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteRep(rep.id)}
                          className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-red-500 rounded transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Form to insert representative */}
                <form onSubmit={handleAddRep} className="p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20 space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Thêm người đại diện / ban lãnh đạo</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Họ và tên *"
                      required
                      value={newRep.fullName}
                      onChange={e => setNewRep({ ...newRep, fullName: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Chức vụ * (ví dụ: Chủ tịch HĐQT, Tổng Giám đốc)"
                      required
                      value={newRep.position}
                      onChange={e => setNewRep({ ...newRep, position: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Số CMND/CCCD/Hộ chiếu"
                      value={newRep.idNumber}
                      onChange={e => setNewRep({ ...newRep, idNumber: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Số điện thoại"
                      value={newRep.phone}
                      onChange={e => setNewRep({ ...newRep, phone: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <input
                      type="email"
                      placeholder="Địa chỉ Email"
                      value={newRep.email}
                      onChange={e => setNewRep({ ...newRep, email: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newRep.isLegalRepresentative}
                          onChange={e => setNewRep({ ...newRep, isLegalRepresentative: e.target.checked })}
                        />
                        Đại diện pháp luật
                      </label>
                      <label className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={newRep.isPrimaryDecisionMaker}
                          onChange={e => setNewRep({ ...newRep, isPrimaryDecisionMaker: e.target.checked })}
                        />
                        Uỷ viên Quyết định chính
                      </label>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0097A7] text-white text-[10px] font-bold tracking-wider rounded uppercase hover:bg-teal-600 transition"
                  >
                    <Plus size={12} /> Thêm vào ban lãnh đạo
                  </button>
                </form>
              </div>

              {/* Shareholders Section */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Percent className="text-[#0097A7]" size={18} />
                    <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                      Cơ cấu cổ đông & Tỷ lệ góp vốn
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {shareholders.length === 0 ? (
                    <p className="text-xs text-slate-400 col-span-2">Chưa khai báo danh sách cổ đông sáng lập.</p>
                  ) : (
                    shareholders.map(sh => (
                      <div key={sh.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{sh.shareholderName}</p>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-rose-500 dark:text-rose-400">
                              {sh.ownershipPercentage}% cổ phần
                            </span>
                            {sh.investedAmount > 0 && (
                              <span className="text-[10px] font-mono font-extrabold text-slate-500">
                                💰 {sh.investedAmount.toLocaleString('vi-VN')} VND
                              </span>
                            )}
                          </div>
                          {sh.relationshipNote && (
                            <p className="text-[10px] text-slate-400 italic pt-1">Ghi chú: {sh.relationshipNote}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteShareholder(sh.id)}
                          className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-red-500 rounded transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Form to insert shareholders */}
                <form onSubmit={handleAddShareholder} className="p-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/20 space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Thêm cổ đông / Thành viên ủy thác mới</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <input
                      type="text"
                      placeholder="Tên cổ đông *"
                      required
                      value={newShareholder.shareholderName}
                      onChange={e => setNewShareholder({ ...newShareholder, shareholderName: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white col-span-2"
                    />
                    <input
                      type="number"
                      placeholder="Tỉ lệ % *"
                      required
                      min={0}
                      max={100}
                      value={newShareholder.ownershipPercentage}
                      onChange={e => setNewShareholder({ ...newShareholder, ownershipPercentage: parseFloat(e.target.value) || 0 })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <input
                      type="number"
                      placeholder="Vốn góp (VND)"
                      value={newShareholder.investedAmount}
                      onChange={e => setNewShareholder({ ...newShareholder, investedAmount: parseFloat(e.target.value) || 0 })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Mối quan hệ chính (vd: Đại diện gia tộc Lê, SPV Partner)"
                      value={newShareholder.relationshipNote}
                      onChange={e => setNewShareholder({ ...newShareholder, relationshipNote: e.target.value })}
                      className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white col-span-4"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0097A7] text-white text-[10px] font-bold tracking-wider rounded uppercase hover:bg-teal-600 transition"
                  >
                    <Plus size={12} /> Đăng ký cổ phần
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-400">Không tìm thấy khách hàng nào trong hệ thống.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
