import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { clientApi } from '../clients/clientApi';
import api from '../../services/api';
import { 
  Building2, 
  UserCheck, 
  Sliders, 
  PieChart, 
  Percent, 
  HelpCircle, 
  Scale, 
  ShieldAlert, 
  ArrowRight,
  TrendingUp,
  CircleDot,
  RefreshCw,
  Info,
  Shield,
  Briefcase,
  Layers,
  ChevronDown,
  AlertCircle
} from 'lucide-react';

export const PowerMatrix: React.FC = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selected Client State
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [powerRankings, setPowerRankings] = useState<any[]>([]);
  const [decisionMakers, setDecisionMakers] = useState<any[]>([]);
  const [ubo, setUbo] = useState<any | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);

  const loadClients = async () => {
    setLoading(true);
    try {
      const response = await clientApi.getClients({ limit: 100 });
      // Correct parsing since response is array or wrapped object
      const list = Array.isArray(response) ? response : (response?.data || []);
      setClients(list);
      if (list.length > 0) {
        setSelectedClientId(list[0].id);
      }
    } catch (err) {
      console.error('Failed to load clients for power matrix:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPowerDetails = async (clientId: string) => {
    if (!clientId) return;
    setLoadingDetails(true);
    setErrorDetails(null);
    try {
      const [rankRes, dmRes, uboRes] = await Promise.all([
        api.get(`/clients/${clientId}/power-ranking`).catch(() => ({ data: [] })),
        api.get(`/clients/${clientId}/decision-maker`).catch(() => ({ data: [] })),
        api.get(`/clients/${clientId}/ubo`).catch(() => ({ data: null }))
      ]);
      setPowerRankings(rankRes.data || []);
      setDecisionMakers(dmRes.data || []);
      setUbo(uboRes.data || null);
    } catch (err: any) {
      console.error('Error fetching power ranking details:', err);
      setErrorDetails('Không thể tải tệp tin thứ bậc quyền lực từ máy chủ. Đang áp dụng cơ chế tự tính toán tại thiết bị.');
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      loadPowerDetails(selectedClientId);
    }
  }, [selectedClientId]);

  const activeClient = clients.find(c => c.id === selectedClientId);

  // Position Weight Calculator Helper
  const getPositionWeight = (position: string): number => {
    const p = (position || '').toLowerCase();
    if (
      p.includes('chủ tịch') || 
      p.includes('chủ tộc') || 
      p.includes('head of family') || 
      p.includes('tộc trưởng') || 
      p.includes('sáng lập')
    ) {
      return 100;
    }
    if (
      p.includes('ceo') || 
      p.includes('tổng giám đốc') || 
      p.includes('giám đốc điều hành') || 
      p.includes('director')
    ) {
      return 80;
    }
    if (
      p.includes('giám đốc') || 
      p.includes('trưởng ban') || 
      p.includes('cố vấn tài chính')
    ) {
      return 60;
    }
    if (
      p.includes('trưởng phòng') || 
      p.includes('phó phòng') || 
      p.includes('manager')
    ) {
      return 40;
    }
    return 20; // Default weight for lower or other positions
  };

  // Power Index Calculator: (ownershipPercentage * 0.6) + (positionWeight * 0.4)
  const calculatePowerIndex = (ownershipPercentage: number, position: string): number => {
    const posWeight = getPositionWeight(position);
    return Math.round((ownershipPercentage * 0.6) + (posWeight * 0.4));
  };

  // Format governance mechanism structureType
  const getStructureLabel = (type: string) => {
    switch (type) {
      case 'board': return 'HĐQT biểu quyết';
      case 'family': return 'Hội đồng gia tộc';
      case 'committee': return 'Uỷ ban đầu tư';
      case 'individual': return 'Cá nhân tự chủ';
      default: return 'Cơ chế Ủy thác';
    }
  };

  // Unified stats calculation for the active client
  const getClientActiveStats = (client: any) => {
    if (!client) return null;

    const dm = client.decisionMaking || { structureType: 'board', approvalLimit: 5000000000, votingThreshold: 65 };
    
    // 1. Governance mechanism (Cơ chế quản trị)
    const governance = getStructureLabel(dm.structureType);

    // 2. Head nomination (Nhân vật đại diện uỷ nhiệm)
    let repName = 'Chưa uỷ quyền';
    let repPos = 'N/A';
    let repOwnership = 0;

    const primaryDm = decisionMakers.find(d => d.role === 'primary_decision_maker');
    if (primaryDm) {
      repName = primaryDm.name;
      repPos = primaryDm.position;
      repOwnership = primaryDm.ownershipPercentage;
    } else if (client.representatives?.length > 0) {
      // Fallback
      repName = client.representatives[0].fullName || client.representatives[0].name;
      repPos = client.representatives[0].position || 'Người đại diện';
      // Search ownership of this representative
      const matchingSh = client.majorShareholders?.find((s: any) => 
        (s.shareholderName || s.name || '').toLowerCase().trim() === repName.toLowerCase().trim()
      );
      repOwnership = matchingSh ? parseFloat(matchingSh.ownershipPercentage) || 0 : 0;
    } else if (powerRankings?.length > 0) {
      repName = powerRankings[0].name;
      repPos = powerRankings[0].position;
      repOwnership = powerRankings[0].ownershipPercentage;
    }

    // 3. Voting threshold (Tỷ lệ biểu quyết chính)
    // Rule: decision-making.voting_threshold or fallback to representative ownership%
    const votingThreshold = dm.votingThreshold && dm.votingThreshold > 0 
      ? `${dm.votingThreshold}%` 
      : `${repOwnership || 51}%`;

    // 4. Maximum independent approval limit (Hạn mức độc lập tối đa)
    const approvalLimitFormatted = dm.approvalLimit 
      ? `${(dm.approvalLimit).toLocaleString('vi-VN')} VND`
      : '0 VND';

    // 5. Representative combined power index (Chỉ số quyền lực đại diện)
    const powerIndex = calculatePowerIndex(repOwnership, repPos);

    return {
      name: client.fullName || client.name,
      code: client.clientCode || client.code,
      governance,
      representative: repName,
      position: repPos,
      votingThreshold,
      approvalLimit: approvalLimitFormatted,
      powerIndex,
      ownership: repOwnership
    };
  };

  const activeStats = getClientActiveStats(activeClient);

  // Map individual breakdown elements of the active client
  const renderBreakdownList = () => {
    if (!activeClient) return null;

    // Merge members list
    const shareholders = activeClient.majorShareholders || [];
    const representatives = activeClient.representatives || [];
    
    // Map with unique list
    const processed = new Set<string>();
    const members: any[] = [];

    shareholders.forEach((sh: any) => {
      const name = sh.shareholderName || sh.name;
      const pct = parseFloat(sh.ownershipPercentage) || 0;
      const type = sh.type || 'individual';
      
      const matchingRep = representatives.find((r: any) => 
        (r.fullName || r.name || '').toLowerCase().trim() === name.toLowerCase().trim()
      );
      
      const position = matchingRep ? matchingRep.position : 'Cổ đông sở hữu';
      
      members.push({
        name,
        position,
        ownership: pct,
        type,
        weight: getPositionWeight(position),
        powerIndex: calculatePowerIndex(pct, position)
      });
      processed.add(name.toLowerCase().trim());
    });

    representatives.forEach((rep: any) => {
      const name = rep.fullName || rep.name;
      if (!processed.has(name.toLowerCase().trim())) {
        members.push({
          name,
          position: rep.position || 'Thành viên điều hành',
          ownership: 0,
          type: 'individual',
          weight: getPositionWeight(rep.position || ''),
          powerIndex: calculatePowerIndex(0, rep.position || '')
        });
      }
    });

    // Sort by power score desc
    return members.sort((a, b) => b.powerIndex - a.powerIndex);
  };

  const activeMembers = renderBreakdownList();

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      <StickyBar 
        title="Ma Trận Quyền Lực"
        subtitle="Hệ thống phân tích cấu trúc phối hợp kiểm soát gia tộc, tính toán tập trung tầm ảnh hưởng của các thành viên uỷ nhiệm."
      />

      {/* 1. Selection and Control Header Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-left">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Chọn khách hàng uỷ thác</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Khởi động bảng điều phối, truy xuất bản đồ quyền chỉ huy của gia tộc được chỉ định.</p>
          </div>

          <div className="relative inline-block w-full sm:w-80">
            {loading ? (
              <div className="w-full h-10 bg-slate-100 dark:bg-slate-850 animate-pulse rounded-xl" />
            ) : (
              <div className="relative">
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-xs text-slate-800 dark:text-white font-black bg-slate-50 hover:bg-slate-100/80 dark:bg-slate-950 dark:hover:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] transition cursor-pointer appearance-none"
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.fullName || c.name} ({c.clientCode || c.code})
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Building2 size={14} />
                </div>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-450">
                  <ChevronDown size={14} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-2">
          <RefreshCw className="animate-spin text-[#0097A7]" size={28} />
          <p className="text-xs text-slate-500 font-bold">Đang liên kết cây sơ đồ toàn quyền...</p>
        </div>
      ) : clients.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-3">
          <AlertCircle size={44} className="text-amber-500" />
          <h4 className="text-sm font-bold text-slate-855 dark:text-slate-200">Chưa có dữ liệu thực thể gia tộc</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
            Chưa có dữ liệu. Vui lòng chọn khách hàng hoặc cấu hình cơ cấu quyền lực trong phần thông tin khách hàng để kích hoạt ma trận kiểm soát.
          </p>
        </div>
      ) : (
        <>
          {/* 2. Bento Grid of 6 Key Requested Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Card 1: Đơn vị uỷ thác */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-bl-full pointer-events-none" />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-lg">
                    <Building2 size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">1. Đơn vị ủy thác</span>
                </div>
                
                {activeStats ? (
                  <div className="pt-1">
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                      {activeStats.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-wider">
                      Mã ủy thác: {activeStats.code}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Thiếu thông tin hồ sơ pháp lý</p>
                )}
              </div>
              <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-4 border-t border-slate-100 dark:border-slate-800/80 pt-2 flex items-center justify-between">
                <span>Phân khúc VIP</span>
                <span className="font-bold text-teal-600 dark:text-teal-400 uppercase font-sans text-[9px] bg-teal-500/10 px-1.5 py-0.5 rounded">
                  {activeClient?.segment || 'UNASSIGNED'}
                </span>
              </div>
            </div>

            {/* Card 2: Cơ chế quản trị */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-bl-full pointer-events-none" />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 rounded-lg">
                    <Scale size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">2. Cơ chế quản trị</span>
                </div>
                
                {activeStats ? (
                  <div className="pt-1">
                    <span className="inline-block px-2.5 py-1 text-xs font-black bg-sky-500/10 text-sky-600 dark:text-sky-400 rounded-full tracking-wide">
                      {activeStats.governance}
                    </span>
                    <p className="text-[10px] text-slate-550 dark:text-slate-400 mt-2.5 line-clamp-1 italic">
                      {activeClient?.decisionMaking?.notes || 'Đã chuẩn hóa cơ chế phân cấp ra quyết định.'}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Chưa khai báo cơ chế quản trị</p>
                )}
              </div>
              <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-4 border-t border-slate-100 dark:border-slate-800/80 pt-2 flex items-center gap-1">
                <span>Ngày áp dụng:</span>
                <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">
                  {activeClient?.decisionMaking?.effectiveDate ? new Date(activeClient.decisionMaking.effectiveDate).toLocaleDateString('vi-VN') : '10/01/2026'}
                </span>
              </div>
            </div>

            {/* Card 3: Nhân vật đại diện uỷ nhiệm */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full pointer-events-none" />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
                    <UserCheck size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">3. Đại diện ủy nhiệm</span>
                </div>
                
                {activeStats ? (
                  <div className="pt-1">
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      {activeStats.representative}
                    </h4>
                    <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mt-1.5 antialiased">
                      {activeStats.position}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Chưa khai báo nhân sự</p>
                )}
              </div>
              <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-4 border-t border-slate-100 dark:border-slate-800/80 pt-2 flex items-center justify-between">
                <span>Cổ phần trực tiếp</span>
                <span className="font-bold underline text-slate-700 dark:text-slate-300 font-mono">
                  {activeStats?.ownership || 0}%
                </span>
              </div>
            </div>

            {/* Card 4: Tỷ lệ biểu quyết chính */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-bl-full pointer-events-none" />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg">
                    <Percent size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">4. Ngưỡng biểu quyết chính</span>
                </div>
                
                {activeStats ? (
                  <div className="pt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-black font-mono text-rose-600 dark:text-rose-400">
                      {activeStats.votingThreshold}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      Đồng thuận tối thiểu
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Không có ngưỡng quy định</p>
                )}
              </div>
              <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-4 border-t border-slate-100 dark:border-slate-800/80 pt-2 leading-tight">
                {activeClient?.decisionMaking?.requiresBoardApproval 
                  ? '⚠️ Yêu cầu văn bản chấp thuận của Hội đồng hành pháp.'
                  : '✓ Không yêu cầu họp gia tộc mở rộng.'}
              </div>
            </div>

            {/* Card 5: Hạn mức độc lập tối đa */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full pointer-events-none" />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-lg">
                    <Briefcase size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">5. Hạn mức tự xử tối đa</span>
                </div>
                
                {activeStats ? (
                  <div className="pt-1">
                    <p className="text-xs font-black font-mono text-slate-850 dark:text-amber-400 break-all leading-tight">
                      {activeStats.approvalLimit}
                    </p>
                    <p className="text-[9px] text-slate-400 font-extrabold uppercase mt-1">
                      Quá hạn mức cần bầu cử tập thể
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Chưa khai báo hạn mức tài sản</p>
                )}
              </div>
              <div className="text-[10px] text-slate-450 dark:text-slate-500 mt-4 border-t border-slate-100 dark:border-slate-800/80 pt-2 flex items-center justify-between">
                <span>Chính sách rủi ro hành vi</span>
                <span className="font-bold text-amber-600 dark:text-amber-400 font-mono text-[9px]">AUM-GATED</span>
              </div>
            </div>

            {/* Card 6: Chỉ số quyền lực uỷ uỷ nhiệm */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition duration-200 flex flex-col justify-between text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-bl-full pointer-events-none" />
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 rounded-lg">
                    <TrendingUp size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">6. Chỉ số Quyền lực (Power Index)</span>
                </div>
                
                {activeStats ? (
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-black font-mono text-purple-600 dark:text-purple-400">
                        {activeStats.powerIndex}%
                      </span>
                      <span className="text-[9px] bg-purple-500/10 text-purple-600 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                        {activeStats.powerIndex >= 70 ? 'Chi phối tuyệt đối' : activeStats.powerIndex >= 40 ? 'Trung bình' : 'Uỷ thác'}
                      </span>
                    </div>
                    {/* Progress Bar of Power */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-purple-600 dark:bg-purple-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${activeStats.powerIndex}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Không thể kết xuất chỉ số</p>
                )}
              </div>
              <div className="text-[9px] text-slate-400 mt-3 pt-1 flex items-center justify-between">
                <span>(Ownership% * 0.6) + (PosWeight * 0.4)</span>
                <span className="font-extrabold text-[8px] text-slate-400 uppercase tracking-widest">Calculated</span>
              </div>
            </div>

          </div>

          {/* 3. Detail breakdown of decision weights of family members */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left breakdown table of members of the active client: Spans 8 col */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 text-left">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#0097A7]" size={16} />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white">
                    Chi tiết chỉ số quyền lực từng thành viên gia tộc
                  </span>
                </div>
                <span className="text-[9px] font-sans text-slate-400 uppercase tracking-widest">
                  {activeMembers ? `${activeMembers.length} thành viên đã cấu hình` : 'N/A'}
                </span>
              </div>

              {loadingDetails ? (
                <div className="py-16 text-center space-y-2">
                  <RefreshCw className="animate-spin text-[#0097A7] mx-auto" size={24} />
                  <p className="text-xs text-slate-400 font-bold">Đang tổng kết dữ liệu thành viên...</p>
                </div>
              ) : !activeMembers || activeMembers.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Chưa khai báo cổ đông hay người đại diện nào cho khách hàng này.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-450 font-bold uppercase tracking-wider text-[9px]">
                        <th className="pb-3 font-extrabold pr-2">Thủ lĩnh / Người liên quan</th>
                        <th className="pb-3 font-extrabold px-2">Vai trò trong gia tộc</th>
                        <th className="pb-3 font-extrabold px-2">Cổ phần (%)</th>
                        <th className="pb-3 font-extrabold px-2">Hệ số chức vụ</th>
                        <th className="pb-3 font-extrabold px-3 text-right">Chỉ số Quyền lực</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                      {activeMembers.map((member, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                          
                          {/* Column 1: Member Name */}
                          <td className="py-3.5 pr-2">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-[#0097A7] flex items-center justify-center font-bold text-[10px] uppercase">
                                {member.name.charAt(0)}
                              </div>
                              <span className="font-bold text-slate-900 dark:text-white truncate max-w-[150px]">
                                {member.name}
                              </span>
                            </div>
                          </td>

                          {/* Column 2: Family position */}
                          <td className="py-3.5 px-2">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {member.position}
                            </span>
                          </td>

                          {/* Column 3: Ownership percentage */}
                          <td className="py-3.5 px-2 font-mono font-bold text-slate-600 dark:text-slate-350">
                            {member.ownership}%
                          </td>

                          {/* Column 4: Position weight weight */}
                          <td className="py-3.5 px-2 font-mono text-slate-450 dark:text-slate-500">
                            {member.weight}
                          </td>

                          {/* Column 5: Combination power index percentage bar */}
                          <td className="py-3.5 pl-3 text-right">
                            <div className="flex items-center justify-end gap-2.5">
                              <div className="w-24 bg-slate-100 dark:bg-slate-850 h-1.5 rounded-full overflow-hidden hidden sm:block">
                                <div 
                                  className="bg-[#0097A7] h-full rounded-full" 
                                  style={{ width: `${member.powerIndex}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-black text-[#0097A7] dark:text-teal-400">
                                {member.powerIndex}%
                              </span>
                            </div>
                          </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right Information card: Spans 4 col */}
            <div className="lg:col-span-4 space-y-4 text-left">
              
              {/* UBO Identity details if present */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-bl-full pointer-events-none" />
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <Shield className="text-emerald-500" size={16} />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-900 dark:text-white">Chủ sở hữu hưởng lợi (UBO)</span>
                </div>
                
                {ubo ? (
                  <div className="space-y-3">
                    <div>
                      <h5 className="text-xs font-black text-slate-800 dark:text-white">{ubo.name}</h5>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block mt-1">Căn tính thụ hưởng tối cao</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                      {ubo.notes}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">Đang tổng kết căn tính uỷ thác thụ hưởng tối hậu...</p>
                )}
              </div>

              {/* Formula & Rule card explanation */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Info className="text-purple-600" size={14} />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-900 dark:text-white">Công thức tính chỉ số</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-2.5 leading-relaxed font-sans">
                  <p>
                    Chỉ số Quyền lực tổng hợp được tính theo mô hình phân phối trọng số phi tuyến:
                  </p>
                  <p className="font-mono bg-white dark:bg-slate-900 p-2 border border-slate-150 dark:border-slate-800 text-[10px] font-bold text-center text-purple-600 dark:text-purple-400 rounded-lg">
                    (Cổ phần % * 0.6) + (Hệ số chức vụ * 0.4)
                  </p>
                  <p>
                    Hệ số chức vụ (Seniority weight) được xếp hạn theo thứ bậc hành pháp trong Điều lệ tổ chức gia tộc:
                  </p>
                  <ul className="text-[10px] space-y-1 pl-4 list-disc font-semibold">
                    <li>Chủ tịch / Chủ tộc / Sáng lập: 100đ</li>
                    <li>CEO / Tổng Giám Đốc: 80đ</li>
                    <li>Giám đốc / Thành phẩm: 60đ</li>
                    <li>Trưởng phòng / Quản lý: 40đ</li>
                    <li>Thành viên khác / Cổ đông: 20đ</li>
                  </ul>
                </div>
              </div>

            </div>

          </div>

          {/* 4. Complete Comparison Matrix Table List for all clients */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Scale className="text-[#0097A7]" size={18} />
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                  Danh sách Tổng quan ma trận quyền lực các đơn vị uỷ thác
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-[#0097A7]/10 text-[#0097A7] dark:text-teal-400 font-bold uppercase">
                Family Trusts Registry
              </span>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-extrabold">Đơn vị uỷ thác</th>
                    <th className="pb-3 font-extrabold">Cơ chế quản trị</th>
                    <th className="pb-3 font-extrabold">Nhân vật đại diện uỷ nhiệm</th>
                    <th className="pb-3 font-extrabold">Tỷ lệ biểu quyết chính</th>
                    <th className="pb-3 font-extrabold">Hạn mức độc lập tối đa</th>
                    <th className="pb-3 font-extrabold text-right">Chỉ số quyền lực đại diện</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-left">
                  {clients.map(c => {
                    const localStats = getClientActiveStats(c);
                    if (!localStats) return null;
                    return (
                      <tr 
                        key={c.id} 
                        onClick={() => setSelectedClientId(c.id)}
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors cursor-pointer ${selectedClientId === c.id ? 'bg-[#0097A7]/5 dark:bg-teal-500/5 font-semibold' : ''}`}
                      >
                        {/* Column 1: Client info */}
                        <td className="py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-[#0097A7] shrink-0 font-bold">
                              <Building2 size={13} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{localStats.name}</p>
                              <span className="text-[10px] font-mono text-slate-400 uppercase">{localStats.code}</span>
                            </div>
                          </div>
                        </td>

                        {/* Column 2: Governance pattern */}
                        <td className="py-4 font-semibold text-slate-600 dark:text-slate-400">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider bg-[#0097A7]/10 text-[#0097A7] dark:text-teal-400 uppercase">
                            {localStats.governance}
                          </span>
                        </td>

                        {/* Column 3: Representative */}
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <CircleDot size={8} className="text-emerald-500" />
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">{localStats.representative}</p>
                              <p className="text-[9px] text-slate-500 font-extrabold uppercase">{localStats.position}</p>
                            </div>
                          </div>
                        </td>

                        {/* Column 4: Shares weight */}
                        <td className="py-4 font-mono font-bold text-slate-950 dark:text-rose-450 text-sm">
                          {localStats.votingThreshold}
                        </td>

                        {/* Column 5: Action ceiling limit */}
                        <td className="py-4 font-mono text-slate-600 dark:text-slate-300">
                          {localStats.approvalLimit}
                        </td>

                        {/* Column 6: Combined power index percentage score */}
                        <td className="py-4 text-right pr-2">
                          <div className="flex items-center justify-end gap-1.5">
                            <div className="flex-1 max-w-[80px] bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden hidden md:block">
                              <div 
                                className="bg-[#0097A7] h-full rounded-full"
                                style={{ width: `${localStats.powerIndex}%` }}
                              />
                            </div>
                            <span className="font-mono text-[10px] font-black text-[#0097A7] dark:text-teal-400">
                              {localStats.powerIndex}% Power
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Warning card for executive powers */}
            <div className="p-4 rounded-xl border border-rose-200/50 dark:border-rose-950/30 bg-rose-500/5 flex gap-3 text-xs text-rose-600 dark:text-rose-400">
              <ShieldAlert size={16} className="shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Quy tắc xác lập chỉ số quyền kiểm soát tối cao dựa trên việc thống kê <strong>Lượng vốn góp cổ đông chi phối</strong> kết hợp <strong>Hệ số phòng ngừa rủi ro uỷ thác</strong>. Mọi sự ủy quyền biểu quyết đều được lưu vết trong Nhật ký kiểm định bảo mật tài nguyên. Nhấp chuột vào bất cứ dòng nào để tập trung nạp bảng tham số chi tiết phía trên.
              </p>
            </div>

          </div>
        </>
      )}
    </div>
  );
};
