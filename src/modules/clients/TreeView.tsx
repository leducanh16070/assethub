import React, { useState } from 'react';
import { 
  Building2, 
  ChevronDown, 
  ChevronRight, 
  User, 
  Layers, 
  ShieldCheck, 
  Crown, 
  Search,
  Sparkles,
  Percent,
  IdCard
} from 'lucide-react';
import { PowerNodeDetail } from './PowerNodeDetailModal';

interface TreeViewProps {
  currentClient: any;
  powerRankings: any[];
  ubo: any | null;
  onSelectNode: (node: PowerNodeDetail) => void;
}

export const TreeView: React.FC<TreeViewProps> = ({
  currentClient,
  powerRankings,
  ubo,
  onSelectNode
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    root: true,
    committees: true,
    beneficiaries: true,
    powerRanks: true
  });

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const matchesSearch = (text: string) => {
    if (!searchTerm) return true;
    return (text || '').toLowerCase().includes(searchTerm.toLowerCase());
  };

  // Build model wrappers for interactions
  const triggerClientRoot = () => {
    const detail: PowerNodeDetail = {
      id: currentClient.id || 'client-root',
      name: currentClient.name || currentClient.fullName || 'Tập đoàn Gia tộc',
      type: 'corporate',
      position: `Văn phòng Đại diện / Phân khúc: ${currentClient.segment || 'VIP'}`,
      ownershipPercentage: 100,
      votingRights: 'Hành chính đầu não chỉ huy',
      approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
      authorizedBy: 'Đại hội đồng thành viên sáng lập',
      lastUpdated: '07/06/2026',
      kycStatus: 'completed',
      reasons: [
        'Pháp chủ sở hữu của tất cả cấu trúc tài sản ròng hạ tầng',
        'Cơ quan tối thượng vận hành dòng vốn đầu tư và phân bổ AUM quy mô gia tộc Lê'
      ],
      relationships: [
        { name: currentClient.representatives?.[0]?.fullName || 'Đại diện', relation: 'Người đại diện pháp luật' },
        ...(currentClient.majorShareholders || []).map((sh: any) => ({
          name: sh.shareholderName,
          relation: 'Cổ đông lớn trực thuộc',
          share: sh.ownershipPercentage
        }))
      ]
    };
    onSelectNode(detail);
  };

  const triggerCommittee = () => {
    const structType = currentClient.decisionMaking?.structureType || 'board';
    const structLabel = structType === 'board' ? 'HỘI ĐỒNG QUẢN TRỊ' : 
                        structType === 'family' ? 'HỘI ĐỒNG GIA TỘC' : 
                        structType === 'committee' ? 'ỦY BAN ĐẦU TƯ' : 'HỘI ĐỒNG THÀNH VIÊN';

    const detail: PowerNodeDetail = {
      id: 'committee-node',
      name: structLabel,
      type: 'committee',
      position: 'Cơ chế biểu quyết và kiểm soát tối cao',
      ownershipPercentage: currentClient.decisionWithheldInfo || currentClient.decisionMaking?.votingThreshold || 51,
      votingRights: `Quyết nghị biểu quyết đạt ngưỡng tối thiểu ${currentClient.decisionMaking?.votingThreshold || 51}% đồng thuận.`,
      approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
      authorizedBy: 'Quy chế Điều lệ Doanh nghiệp gia tộc Lê',
      lastUpdated: '07/06/2026',
      kycStatus: 'completed',
      reasons: [
        'Hội đồng cao nhất quyết định phân bổ ngân sách đầu tư',
        'Nắm vai trò phủ quyết tất cả hoạt động mua bán trái phiếu phi tập trung',
        'Quản lý trực kế người thừa kế tài sản ròng và phân quyền ủy thác liên đới'
      ],
      relationships: (currentClient.representatives || []).map((rep: any) => ({
        name: rep.fullName,
        relation: rep.position || 'Thành viên Hội đồng'
      }))
    };
    onSelectNode(detail);
  };

  const triggerUbo = () => {
    if (!ubo) return;
    const detail: PowerNodeDetail = {
      id: 'ubo-node',
      name: ubo.name,
      type: 'individual',
      position: `Chủ hữu ròng rò rỉ tối hậu (UBO) / Căn tính Thụ hưởng`,
      ownershipPercentage: ubo.totalIndirectOwnership || 100,
      votingRights: 'Quyền biểu quyết tối cao phủ quyết gián tiếp',
      approvalLimit: 'Không giới hạn thụ hưởng tối hậu',
      authorizedBy: 'Cấu trúc tỷ phần sở hữu chéo phức hợp rà soát bởi Compliance',
      lastUpdated: '07/06/2026',
      kycStatus: 'completed',
      reasons: [
        'Xác định là đối tượng thụ hưởng lợi ích tài chính lớn nhất định kỳ',
        ubo.notes || 'Nắm giữ tỷ phú quyền chi phối gián tiếp thông qua mạng lưới cổ phần liên kết chéo cực kỳ chặt chẽ.'
      ],
      relationships: [
        { name: currentClient.name, relation: 'Bên chi phối tối quan trọng', share: ubo.totalIndirectOwnership }
      ]
    };
    onSelectNode(detail);
  };

  const triggerRank = (rank: any) => {
    const detail: PowerNodeDetail = {
      id: `rank-node-${rank.powerRank}`,
      name: rank.name,
      type: 'individual',
      position: `${rank.position} (Power Rank #${rank.powerRank})`,
      ownershipPercentage: rank.ownershipPercentage,
      votingRights: rank.ownershipPercentage >= 35 ? 'Đủ quyền đồng phủ quyết Đại hội cổ đông' : 'Biểu nghị biểu quyết theo tỷ lệ cổ phần',
      approvalLimit: currentClient.decisionMaking?.approvalLimit || 1000000000,
      authorizedBy: 'Hợp đồng lao động & Tỷ lệ cổ đông đồng ủy thác',
      lastUpdated: '07/06/2026',
      kycStatus: 'completed',
      reasons: rank.reasons || ['Nắm giữ chức danh hành chính trọng yếu hoặc đại biểu quyền cổ phần gia tộc.'],
      relationships: [
        { name: currentClient.name, relation: 'Thành viên cốt cán', share: rank.ownershipPercentage }
      ]
    };
    onSelectNode(detail);
  };

  // Filter lists based on matchesSearch helper
  const showCommittee = matchesSearch('Hội đồng') || matchesSearch('Ủy ban') || matchesSearch('Ban Quản trị');
  const showUboNode = ubo && (matchesSearch(ubo.name) || matchesSearch('UBO') || matchesSearch('Thụ hưởng'));
  const filteredRanks = powerRankings.filter(r => matchesSearch(r.name) || matchesSearch(r.position));

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4.5 space-y-4 shadow-xs text-left" id="tree-view-wrapper">
      
      {/* Search Input */}
      <div className="relative group">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-[#0097A7] transition-colors" />
        <input
          type="text"
          placeholder="Tìm tên, chức vụ thành viên..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0097A7] dark:focus:border-[#0097A7] font-semibold transition-all"
        />
      </div>

      <div className="space-y-3 font-sans max-h-[550px] overflow-y-auto pr-1">
        {/* TOP LEVEL: ROOT */}
        <div className="space-y-2">
          <div 
            onClick={triggerClientRoot}
            className="p-3 bg-slate-900 border border-slate-850 hover:bg-slate-950 text-white rounded-xl transition flex items-center justify-between cursor-pointer group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded bg-[#0097A7]/20 border border-[#0097A7]/30 text-[#0097A7] flex items-center justify-center shrink-0">
                <Building2 size={14} />
              </div>
              <div className="truncate">
                <span className="block text-[11px] font-extrabold text-slate-200 uppercase truncate">
                  {currentClient.name || currentClient.fullName}
                </span>
                <span className="block text-[8px] font-mono text-slate-450 uppercase mt-0.5 tracking-wider">
                  MÃ GIA TỘC: {currentClient.code || currentClient.clientCode || 'LS-GROUP'}
                </span>
              </div>
            </div>
            <span className="text-[8.5px] font-black tracking-widest text-[#0097A7] bg-[#0097A7]/10 px-1.5 py-0.5 rounded uppercase group-hover:bg-[#0097A7] group-hover:text-white transition-all font-mono">
              ROOT
            </span>
          </div>
        </div>

        {/* Dynamic Branches under root */}
        
        {/* BRANCH 1: supreme committees & boards */}
        <div className="border border-slate-100 dark:border-slate-800/85 rounded-xl overflow-hidden bg-slate-50/20 dark:bg-slate-950/10">
          <button 
            onClick={() => toggleSection('committees')}
            className="w-full px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-850 transition"
          >
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Layers size={13} className="text-[#0097A7]" />
              Cơ chế Phê duyệt & Ban Quản trị
            </span>
            {expandedSections.committees ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {expandedSections.committees && (
            <div className="p-2 pt-0.5 space-y-1.5 pl-3 border-l border-[#0097A7]/15 ml-4.5 mb-1.5">
              {showCommittee && (
                <div 
                  onClick={triggerCommittee}
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 hover:border-[#0097A7]/50 hover:bg-slate-50/50 dark:hover:bg-slate-850/40 cursor-pointer flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-5.5 h-5.5 rounded bg-[#0097A7]/10 text-[#0097A7] flex items-center justify-center shrink-0">
                      <Layers size={11} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight">
                        {currentClient.decisionMaking?.structureType === 'board' ? 'Hội đồng Quản trị' : 
                         currentClient.decisionMaking?.structureType === 'family' ? 'Hội đồng Gia tộc' : 
                         currentClient.decisionMaking?.structureType === 'committee' ? 'Ủy ban Đầu tư' : 'Cơ chế Ủy thác'}
                      </p>
                      <p className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">Biểu quyết: {currentClient.decisionMaking?.votingThreshold || 51}%</p>
                    </div>
                  </div>
                  <ChevronRight size={11} className="text-slate-400 group-hover:text-[#0097A7] transition-colors" />
                </div>
              )}

              {/* Legal Representative Node */}
              {matchesSearch(currentClient.legalProfile?.managerName || '') && (
                <div 
                  onClick={() => {
                    const detail: PowerNodeDetail = {
                      id: 'legal-rep-node',
                      name: currentClient.legalProfile?.managerName || currentClient.representatives?.[0]?.fullName || 'Giám Đốc',
                      type: 'individual',
                      position: 'Người Đại Diện Pháp Luật / Thi hành luật',
                      ownershipPercentage: 0,
                      votingRights: 'Hành chính độc lập, thi hành nghị quyết của Hội đồng Quản trị',
                      approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
                      authorizedBy: 'Quyết nghị bổ nhiệm từ ĐHĐCĐ & Chủ sở hữu',
                      lastUpdated: '07/06/2026',
                      kycStatus: 'completed',
                      reasons: [
                        'Chịu trách nhiệm pháp quy trực tiếp trước pháp luật nước CHXHCN Việt Nam',
                        'Ký kết giấy tờ tín dụng ròng đại diện pháp nhân'
                      ],
                      relationships: [
                        { name: currentClient.name, relation: 'Đại diện ủy nhiệm thi hành điều hành' }
                      ]
                    };
                    onSelectNode(detail);
                  }}
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 hover:border-emerald-500/50 hover:bg-slate-50/50 dark:hover:bg-slate-850/40 cursor-pointer flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-5.5 h-5.5 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 font-bold text-[10px]">
                      <IdCard size={11} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight">
                        {currentClient.legalProfile?.managerName || currentClient.representatives?.[0]?.fullName || 'Người Đại Diện pháp lý'}
                      </p>
                      <p className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">Thời hạn: Trọn đời đại hội</p>
                    </div>
                  </div>
                  <ChevronRight size={11} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* BRANCH 2: ultimate beneficial owners (UBO) */}
        {ubo && (
          <div className="border border-slate-100 dark:border-slate-800/85 rounded-xl overflow-hidden bg-slate-50/20 dark:bg-slate-950/10">
            <button 
              onClick={() => toggleSection('beneficiaries')}
              className="w-full px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-850 transition"
            >
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-500" />
                Chủ Thụ Hưởng Thối Hậu (UBO)
              </span>
              {expandedSections.beneficiaries ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {expandedSections.beneficiaries && (
              <div className="p-2 pt-0.5 pl-3 border-l border-emerald-500/15 ml-4.5 mb-1.5">
                {showUboNode ? (
                  <div 
                    onClick={triggerUbo}
                    className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 hover:border-emerald-500/50 hover:bg-slate-50/50 dark:hover:bg-slate-850/40 cursor-pointer flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-5.5 h-5.5 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                        <User size={11} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                          {ubo.name}
                        </p>
                        <p className="text-[8px] text-emerald-500 font-black mt-0.5 flex items-center gap-1">
                          <Percent size={8} />
                          {ubo.totalIndirectOwnership}% SỞ HỮU THỤ HƯỞNG GIÁN TIẾP
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={11} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
                  </div>
                ) : (
                  <p className="text-[9px] text-slate-400 italic text-center py-1">Không khớp bộ lọc tìm kiếm.</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* BRANCH 3: algorithm power ranking */}
        <div className="border border-slate-100 dark:border-slate-800/85 rounded-xl overflow-hidden bg-slate-50/20 dark:bg-slate-950/10">
          <button 
            onClick={() => toggleSection('powerRanks')}
            className="w-full px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-850 transition"
          >
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Crown size={13} className="text-amber-500" />
              Chỉ mục Quyền lực thực tế (Power Rank)
            </span>
            {expandedSections.powerRanks ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {expandedSections.powerRanks && (
            <div className="p-2 pt-0.5 space-y-1.5 pl-3 border-l border-amber-500/15 ml-4.5 mb-1.5">
              {filteredRanks.length > 0 ? (
                filteredRanks.map(rank => (
                  <div 
                    key={rank.powerRank}
                    onClick={() => triggerRank(rank)}
                    className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 hover:border-amber-500/50 hover:bg-slate-50/50 dark:hover:bg-slate-850/40 cursor-pointer flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-5.5 h-5.5 rounded-md text-[10px] font-mono font-black flex items-center justify-center shrink-0 ${
                        rank.powerRank === 1 
                          ? 'bg-amber-500 text-white' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        #{rank.powerRank}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                          {rank.name}
                        </p>
                        <p className="text-[8px] text-slate-450 dark:text-slate-500 font-semibold mt-0.5 truncate">
                          {rank.position} • {rank.ownershipPercentage}% sở hữu
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={11} className="text-slate-400 group-hover:text-amber-500 transition-colors" />
                  </div>
                ))
              ) : (
                <p className="text-[9px] text-slate-400 italic text-center py-1">Không tìm thấy thành viên phù hợp chỉ mục.</p>
              )}
            </div>
          )}
        </div>

      </div>

      <div className="p-2.5 bg-amber-500/5 border border-amber-500/10 rounded-xl text-[9px] text-amber-600 dark:text-amber-400 leading-relaxed font-semibold">
        💡 Trống chỉ mục? Hãy nhấp chọn bất kỳ nút/mục rẽ nào ở Sơ đồ để rà soát đầy đủ hạn mức phê duyệt tiền, quyền phủ quyết, và biến động lịch sử.
      </div>

    </div>
  );
};
