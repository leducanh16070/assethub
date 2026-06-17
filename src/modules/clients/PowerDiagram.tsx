// src/modules/clients/PowerDiagram.tsx
import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { clientApi } from './clientApi';
import api from '../../services/api';
import { 
  Building2, 
  Network, 
  User, 
  ShieldAlert, 
  Sliders, 
  Activity, 
  Crown, 
  ShieldCheck, 
  Award, 
  Check, 
  Info,
  HelpCircle,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { TreeView } from './TreeView';
import { PowerNodeDetail, PowerNodeDetailModal } from './PowerNodeDetailModal';

export const PowerDiagram: React.FC = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [powerRankings, setPowerRankings] = useState<any[]>([]);
  const [ubo, setUbo] = useState<any | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  
  // Selected entity for detail modal
  const [selectedNode, setSelectedNode] = useState<PowerNodeDetail | null>(null);
  
  const loadClients = async () => {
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

  const loadPowerDetails = async (clientId: string) => {
    if (!clientId) return;
    setLoadingDetails(true);
    setErrorDetails(null);
    try {
      const [rankRes, uboRes] = await Promise.all([
        api.get(`/clients/${clientId}/power-ranking`),
        api.get(`/clients/${clientId}/ubo`)
      ]);
      setPowerRankings(rankRes.data || []);
      setUbo(uboRes.data || null);
    } catch (err: any) {
      console.error('Error fetching power ranking / UBO:', err);
      setErrorDetails('Không thể tải tệp tin thứ bậc quyền lực từ máy chủ.');
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    if (selectedClientId) {
      loadPowerDetails(selectedClientId);
    }
  }, [selectedClientId]);

  const currentClient = clients.find(c => c.id === selectedClientId);

  // Helper trigger methods to turn flowchart cards into interactive click targets opening the modal
  const handleFlowchartNodeClick = (nodeType: 'root' | 'committee' | 'manager' | 'majorShareholder' | 'approvalLimit') => {
    if (!currentClient) return;

    let detail: PowerNodeDetail;

    switch (nodeType) {
      case 'root':
        detail = {
          id: currentClient.id || 'client-root',
          name: currentClient.name || currentClient.fullName || 'Tập đoàn Gia tộc',
          type: 'corporate',
          position: `Pháp Nhân Tối Cao / Văn phòng Gia tộc (Phân hạng: ${currentClient.segment || 'AUM VIP'})`,
          ownershipPercentage: 100,
          votingRights: 'Sở hữu đầu tư trực tiếp ròng',
          approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
          authorizedBy: 'Nghị quyết đồng thuận Thành viên sáng lập',
          kycStatus: 'completed',
          reasons: ['Bản thể vận hành kiểm soát tất cả tài sản, quỹ ủy thác thuộc gia quy tự động.'],
          relationships: [
            { name: currentClient.representatives?.[0]?.fullName || 'Giám Đốc', relation: 'Đại diện Pháp lý' }
          ]
        };
        break;

      case 'committee':
        const structType = currentClient.decisionMaking?.structureType || 'board';
        const structLabel = structType === 'board' ? 'HỘI ĐỒNG QUẢN TRỊ' : 
                            structType === 'family' ? 'HỘI ĐỒNG GIA TỘC' : 
                            structType === 'committee' ? 'ỦY BAN ĐẦU TƯ' : 'ỦY BAN THÀNH VIÊN';
        detail = {
          id: 'committee-flow-node',
          name: structLabel,
          type: 'committee',
          position: 'Cơ chế phê duyệt chủ đạo trong nhóm gia tộc',
          ownershipPercentage: currentClient.decisionWithheldInfo || currentClient.decisionMaking?.votingThreshold || 51,
          votingRights: `Yêu cầu đạt biểu quyết tối thiểu ${currentClient.decisionMaking?.votingThreshold || 51}% để ban hành quyết định lớn`,
          approvalLimit: currentClient.decisionMaking?.approvalLimit || 10000000000,
          authorizedBy: 'Quy chế Thẩm quyền ban hành nội bộ',
          kycStatus: 'completed',
          reasons: ['Cơ cấu pháp quy cao nhất thông báo quyết định ngân sách, thanh khoản rủi ro ròng rò rỉ.']
        };
        break;

      case 'manager':
        detail = {
          id: 'manager-flow-node',
          name: currentClient.legalProfile?.managerName || currentClient.representatives?.[0]?.fullName || 'Đại diện Pháp Luật',
          type: 'individual',
          position: currentClient.representatives?.[0]?.position || 'Đại diện Pháp Luật / Người Thi Hành',
          ownershipPercentage: 0,
          votingRights: 'Hành chính điều hành & Ký kết văn bản pháp lý chính chủ',
          approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
          authorizedBy: 'Nghị quyết thành viên ban cử nhiệm chính xác',
          kycStatus: 'completed',
          reasons: ['Đăng ký pháp quy trên Giấy chứng nhận Đăng ký Doanh nghiệp quốc gia Việt Nam.']
        };
        break;

      case 'majorShareholder':
        detail = {
          id: 'shareholder-flow-node',
          name: currentClient.majorShareholders?.[0]?.shareholderName || 'Cổ Đông Chi Phối',
          type: 'individual',
          position: 'Cổ đông sở hữu tỷ trọng siêu quyền chi phối',
          ownershipPercentage: currentClient.majorShareholders?.[0]?.ownershipPercentage || 45,
          votingRights: 'Quyền cử ứng cử viên Hội đồng Quản trị và đồng quyết nghị phân phối thặng dư ròng',
          approvalLimit: currentClient.decisionMaking?.approvalLimit || 1000000000,
          authorizedBy: 'Sổ đăng ký cổ đông thành viên sáng lập',
          kycStatus: 'completed',
          reasons: ['Sở hữu cổ phần cực lớn để nắm cán cân quyết định độc lập tại các chi nhánh kinh doanh.'],
          relationships: [
            { name: currentClient.name, relation: 'Cổ đông liên thuộc', share: currentClient.majorShareholders?.[0]?.ownershipPercentage || 45 }
          ]
        };
        break;

      case 'approvalLimit':
        detail = {
          id: 'approval-limit-flow-node',
          name: 'Hạn Mức Độc Lập Tài Khoản Gia Tộc',
          type: 'committee',
          position: `Thẩm quyền Ngân sách hạn ngạch phán quyết`,
          ownershipPercentage: 100,
          votingRights: 'Dưới mức trần cho phép tự động giải ngân lập tức',
          approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
          authorizedBy: 'Chính sách Kiểm soát Nội bộ Quốc tế',
          kycStatus: 'completed',
          reasons: [
            'Hạn mức quy định bảo toàn rủi ro tránh lạm dụng quyền lực cá nhân',
            'Sử dụng cơ chế rà soát tự động bám sát theo sự phân cấp của hệ thống AssetHub'
          ]
        };
        break;

      default:
        return;
    }

    setSelectedNode(detail);
  };

  return (
    <div className="space-y-6 text-left" id="power-diagram-screen">
      <StickyBar 
        title="Sơ Đồ Quyền Lực & Cấu Trúc Kiểm Soát"
        subtitle="Hệ thống tự động xếp hạng thứ bậc quyền lực (Power Rank) dựa trên thuật toán tích hợp tỷ lệ sở hữu và thâm niên chức vụ."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Client Selector & Interactive Hierarchy Tree (Span 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* 1. Client Picker dropdown cards */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4 shadow-sm">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-150 dark:border-slate-800">
              <Sliders className="text-[#0097A7]" size={16} />
              <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Chọn nhóm khách hàng</h3>
            </div>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {loading ? (
                <div className="flex items-center gap-2 py-4 justify-center text-xs text-slate-400">
                  <div className="w-4.5 h-4.5 border-2 border-[#0097A7] border-t-transparent rounded-full animate-spin"></div>
                  Đang tải danh sách...
                </div>
              ) : clients.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">Không tìm thấy dữ liệu.</p>
              ) : (
                clients.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedClientId(c.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition cursor-pointer border ${
                      selectedClientId === c.id
                        ? 'bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 font-bold border-[#0097A7]/30 dark:border-teal-500/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-800/20'
                    }`}
                  >
                    <Building2 size={15} className={selectedClientId === c.id ? 'text-[#0097A7] dark:text-teal-400' : 'text-slate-450'} />
                    <div className="truncate text-left">
                      <span className="block font-black text-slate-900 dark:text-white">{c.name || c.fullName}</span>
                      <span className="block text-[8px] font-mono text-slate-450 uppercase mt-0.5">MÃ: {c.code || c.clientCode}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* 2. Collapsible Hierarchy TreeView representing control structures */}
          {currentClient && !loadingDetails && (
            <TreeView
              currentClient={currentClient}
              powerRankings={powerRankings}
              ubo={ubo}
              onSelectNode={(node) => setSelectedNode(node)}
            />
          )}

        </div>

        {/* Right Columns: Interactive Graphic Flow Diagram Canvas & Side Panels (Span 8) */}
        <div className="lg:col-span-8 space-y-6">
          {currentClient ? (
            <div className="space-y-6">
              
              {/* Graphic Flowchart Canvas - Now fully interactive with click targets! */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
                <div className="flex flex-wrap justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800 gap-4">
                  <div className="flex items-center gap-2">
                    <Network className="text-[#0097A7]" size={18} />
                    <div className="text-left">
                      <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-1.5">
                        Bản đồ định vị quyền kiểm soát: {currentClient.name || currentClient.fullName}
                      </h2>
                      <span className="text-[9px] text-slate-400 font-bold block mt-0.5">💡 Click vào bất kỳ Node nào dưới sơ đồ để mở Modal thẩm định chi tiết.</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded text-[9px] font-bold font-mono bg-[#0097A7]/5 text-[#0097A7] dark:text-[#0097A7] uppercase tracking-wider">
                      ALGORITHM: PRO-OWNER MULTI-LEVEL
                    </span>
                  </div>
                </div>

                <div className="p-8 border border-slate-105 dark:border-slate-850 rounded-2xl bg-slate-50/50 dark:bg-slate-950/40 relative min-h-[380px] flex flex-col justify-between overflow-x-auto">
                  
                  {/* SVG connection lines overlaying the layout */}
                  <div className="absolute inset-0 pointer-events-none hidden md:block">
                    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                      <line x1="50%" y1="90" x2="50%" y2="200" stroke="#0097A7" strokeWidth="2.5" strokeDasharray="4 4" />
                      <line x1="50%" y1="90" x2="25%" y2="200" stroke="#0097A7" strokeWidth="1.5" />
                      <line x1="50%" y1="90" x2="75%" y2="200" stroke="#0097A7" strokeWidth="1.5" />
                    </svg>
                  </div>

                  {/* Level 1: Ultimate Owner Node */}
                  <div className="flex justify-center z-10">
                    <div 
                      onClick={() => handleFlowchartNodeClick('root')}
                      title="Click để mở chi tiết nhóm gia tộc"
                      className="bg-slate-950 border-2 border-[#0097A7] hover:border-teal-400 p-5 rounded-2xl text-center shadow-lg max-w-sm w-full cursor-pointer hover:scale-102 hover:shadow-[#0097A7]/15 hover:shadow-xl transition-all duration-300"
                    >
                      <p className="text-[8px] font-black tracking-widest text-[#0097A7] uppercase mb-1">Pháp Nhân Tối Cao / Văn phòng Gia tộc (Root)</p>
                      <p className="text-xs font-bold text-white uppercase">{currentClient.name || currentClient.fullName}</p>
                      <div className="mt-2 flex justify-center gap-1.5 text-[9px] font-mono font-extrabold text-slate-400">
                        <span>Mã: {currentClient.code || currentClient.clientCode}</span>
                        <span>•</span>
                        <span>Tier: {currentClient.segment}</span>
                      </div>
                    </div>
                  </div>

                  {/* Level 2: Decision Committees / Representatives */}
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6 z-10 py-10">
                    
                    {/* Executive Rep Node */}
                    <div 
                      onClick={() => handleFlowchartNodeClick('manager')}
                      title="Click để mở hồ sơ người đại diện"
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs text-center max-w-[220px] w-full cursor-pointer hover:scale-102 hover:border-emerald-500/50 hover:shadow-md transition-all duration-300"
                    >
                      <p className="text-[9px] font-black tracking-widest text-emerald-500 uppercase mb-1.5">Thi hành Pháp Luật</p>
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-7 h-7 rounded bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                          <User size={13} />
                        </div>
                        <div className="text-left">
                          <p className="text-[11px] font-extrabold text-slate-900 dark:text-white leading-tight">
                            {currentClient.legalProfile?.managerName || currentClient.representatives?.[0]?.fullName || 'Giám Đốc'}
                          </p>
                          <p className="text-[8px] text-slate-500 font-bold uppercase mt-0.5">
                            {currentClient.representatives?.[0]?.position || 'Đại diện Pháp Luật'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Ultimate Decision Assembly */}
                    <div 
                      onClick={() => handleFlowchartNodeClick('committee')}
                      title="Click để mở chi tiết ủy ban"
                      className="bg-[#0097A7] hover:bg-[#00838F] text-white p-4.5 rounded-xl shadow-md text-center max-w-[240px] w-full border border-teal-400/20 cursor-pointer hover:scale-102 hover:shadow-teal-500/20 hover:shadow-xl transition-all duration-300"
                    >
                      <p className="text-[8px] font-black tracking-widest text-teal-100 uppercase mb-1.5">Cơ chế phê duyệt chủ đạo</p>
                      <p className="text-xs font-black uppercase text-white leading-snug">
                        {currentClient.decisionMaking?.structureType === 'board' ? 'HỘI ĐỒNG QUẢN TRỊ' : 
                         currentClient.decisionMaking?.structureType === 'family' ? 'HỘI ĐỒNG GIA TỘC' : 
                         currentClient.decisionMaking?.structureType === 'committee' ? 'ỦY BAN ĐẦU TƯ' : 'HỘI ĐỒNG THÀNH VIÊN'}
                      </p>
                      <p className="text-[9px] text-teal-50/80 mt-1 font-mono font-bold">
                        Ngưỡng biểu quyết: {currentClient.decisionWithheldInfo || currentClient.decisionMaking?.votingThreshold || 51}%
                      </p>
                    </div>

                    {/* Strategic Stakeholders Node */}
                    <div 
                      onClick={() => handleFlowchartNodeClick('majorShareholder')}
                      title="Click để mở chi tiết cổ đông chi phối"
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs text-center max-w-[220px] w-full cursor-pointer hover:scale-102 hover:border-rose-500/50 hover:shadow-md transition-all duration-300"
                    >
                      <p className="text-[9px] font-black tracking-widest text-rose-500 uppercase mb-1.5">Ủy thác cổ phần chính</p>
                      <div className="flex items-center justify-center gap-2 font-sans">
                        <div className="w-7 h-7 rounded bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold">
                          <Activity size={13} />
                        </div>
                        <div className="text-left">
                          <p className="text-[11px] font-extrabold text-slate-900 dark:text-white leading-tight">
                            {currentClient.majorShareholders?.[0]?.shareholderName || 'Cổ Đông Chi Phối'}
                          </p>
                          <p className="text-[9px] font-mono text-rose-500 font-extrabold mt-0.5">
                            Sở hữu {currentClient.majorShareholders?.[0]?.ownershipPercentage || 45}%
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Level 3: Dynamic limit details */}
                  <div className="flex justify-center z-10">
                    <div 
                      onClick={() => handleFlowchartNodeClick('approvalLimit')}
                      title="Click để xem cơ cấu quản lý ngân sách gia quy"
                      className="bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900/60 transition-colors p-3.5 rounded-xl border border-slate-200 dark:border-slate-850 max-w-sm w-full flex items-center gap-3 cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <div className="w-8.5 h-8.5 rounded bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                        <Sliders className="text-indigo-500" size={15} />
                      </div>
                      <div className="text-left space-y-0.5">
                        <p className="text-[8px] font-black tracking-widest text-indigo-500 uppercase">Hạn mức phê duyệt ngân sách độc lập</p>
                        <p className="text-xs font-mono font-black text-slate-950 dark:text-white">
                          {(currentClient.decisionMaking?.approvalLimit || 5000000000).toLocaleString('vi-VN')} đ
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Grid 2-column: Power Ranking breakdown and UBO License Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Ownership Power Ranking Table Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-850">
                      <div className="flex items-center gap-2">
                        <Crown className="text-amber-500" size={17} />
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                          THỨ BẬC QUYỀN LỰC SỞ HỮU (POWER RANK)
                        </span>
                      </div>
                      <span className="text-[8px] font-mono bg-amber-500/10 text-amber-500 font-black px-2 py-0.5 rounded uppercase">
                        Cổ phần & Chức vụ
                      </span>
                    </div>

                    {loadingDetails ? (
                      <div className="flex justify-center items-center py-12 text-xs text-slate-400">
                        <div className="w-4 h-4 border-2 border-[#0097A7] border-t-transparent rounded-full animate-spin shrink-0 mr-2"></div>
                        Đang xử lý thứ bậc từ máy chủ...
                      </div>
                    ) : errorDetails ? (
                      <div className="p-3 text-center text-xs text-rose-500 font-semibold">{errorDetails}</div>
                    ) : (
                      <div className="space-y-2.5">
                        {powerRankings.map((rank) => (
                          <div 
                            key={rank.powerRank}
                            onClick={() => {
                              const detail: PowerNodeDetail = {
                                id: `rank-grid-${rank.powerRank}`,
                                name: rank.name,
                                type: 'individual',
                                position: `${rank.position} (Power Rank #${rank.powerRank})`,
                                ownershipPercentage: rank.ownershipPercentage,
                                votingRights: 'Tỷ lệ biểu quyết nội hợp chiếu quy chuẩn',
                                approvalLimit: currentClient.decisionMaking?.approvalLimit || 5000000000,
                                authorizedBy: 'Đại hội đồng thành viên sáng lập',
                                kycStatus: 'completed',
                                reasons: rank.reasons || []
                              };
                              setSelectedNode(detail);
                            }}
                            title="Nhấp để phân tích chuyên sâu thẩm quyền"
                            className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer hover:border-amber-500/40 hover:shadow-xs transition-all ${
                              rank.powerRank === 1 
                                ? 'bg-amber-500/5 border-amber-500/20 ring-1 ring-amber-500/5' 
                                : 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-150 dark:border-slate-850'
                            }`}
                          >
                            <div className={`w-6 h-6 rounded-lg font-black text-xs font-mono flex items-center justify-center shrink-0 ${
                              rank.powerRank === 1
                                ? 'bg-amber-500 text-white shadow-sm'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-350'
                            }`}>
                              #{rank.powerRank}
                            </div>
                            
                            <div className="space-y-1 text-left flex-1 min-w-0 font-sans">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-slate-950 dark:text-white text-xs truncate">
                                  {rank.name}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-[#0097A7] dark:text-teal-400 whitespace-nowrap">
                                  {rank.ownershipPercentage}% sở hữu
                                </span>
                              </div>
                              <p className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400">
                                {rank.position}
                              </p>
                              <p className="text-[8.5px] text-[#0097A7] dark:text-cyan-400 italic font-mono mt-1">
                                💡 Nhấp để xem cơ sở phân hạng & thẩm quyền pháp quy...
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 rounded-xl text-[9px] text-slate-450 font-medium leading-relaxed">
                    ⚙️ <strong>Logic xếp hạng:</strong> Bản đồ lập chỉ mục tối cao dựa trên tỷ phú cổ phần nắm giữ gián tiếp/trực tiếp. Nếu bằng nhau, áp dụng trọng số chức vụ pháp quy (Chủ tịch &gt; CEO &gt; Giám đốc &gt; Trưởng phòng).
                  </div>
                </div>

                {/* 2. Ultimate Beneficial Owner Compliance Certificate */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-left flex flex-col justify-between">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-850">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="text-emerald-500" size={17} />
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                          CHỦ SỞ HỮU HƯỞNG LỢI CUỐI CÙNG (UBO)
                        </span>
                      </div>
                      <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-500 font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                        KYC Compliance
                      </span>
                    </div>

                    {loadingDetails ? (
                      <div className="flex justify-center items-center py-12 text-xs text-slate-400">
                        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin shrink-0 mr-2"></div>
                        Đang truy lục căn tính UBO tối thượng...
                      </div>
                    ) : errorDetails ? (
                      <div className="p-3 text-center text-xs text-rose-500 font-semibold">{errorDetails}</div>
                    ) : ubo ? (
                      <div className="space-y-4">
                        <div 
                          onClick={() => {
                            const detail: PowerNodeDetail = {
                              id: 'ubo-grid-node',
                              name: ubo.name,
                              type: 'individual',
                              position: 'Ultimate Beneficial Owner (UBO) / Đại diện Thụ hưởng cao nhất',
                              ownershipPercentage: ubo.totalIndirectOwnership || 100,
                              votingRights: 'Biểu quyết tối hậu phủ quyết',
                              approvalLimit: 'Giải ngân đầu tư trần mở rộng',
                              authorizedBy: 'Mạng lưới sở hữu chéo rà soát định danh',
                              kycStatus: 'completed',
                              reasons: [ubo.notes || 'Nắm quyền chi phối trực tiếp và gián tiếp đối với dòng khách hàng gia quy đại diện.']
                            };
                            setSelectedNode(detail);
                          }}
                          title="Click để thẩm tra giấy phép KYC rào chắn thụ hưởng rò rỉ"
                          className="p-4.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-800 shadow-md relative overflow-hidden cursor-pointer hover:border-emerald-500/40 hover:shadow-emerald-500/5 transition-all duration-300 group"
                        >
                          {/* Decorative seal */}
                          <div className="absolute right-3 bottom-3 opacity-10 pointer-events-none text-emerald-400 group-hover:scale-105 transition-transform duration-300">
                            <Award size={100} />
                          </div>

                          <div className="space-y-3.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-bold text-emerald-400 tracking-widest font-mono uppercase">
                                CHỨNG CHỈ TUÂN THỦ PHÁP LÝ TỐI CAO
                              </span>
                              <div className="bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 p-0.5 rounded-full">
                                <Check size={10} strokeWidth={4} />
                              </div>
                            </div>
                            
                            <div>
                              <div className="text-lg font-black tracking-tight group-hover:text-emerald-400 transition-colors">{ubo.name}</div>
                              <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                TYPE: {ubo.type.toUpperCase()} / THỂ NHÂN CÁ NHÂN
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3.5 mt-2.5 font-mono">
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500 uppercase">Quyền kiểm soát thụ hưởng</span>
                                <span className="text-sm font-black text-emerald-400 mt-1 block">{ubo.totalIndirectOwnership}%</span>
                              </div>
                              <div>
                                <span className="block text-[8px] font-bold text-slate-500 uppercase">Quyền phủ quyết tối cao</span>
                                <span className="text-sm font-black text-emerald-400 mt-1 block">CÓ HIỆU LỰC</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#0097A7]/5 border border-[#0097A7]/10 p-3 px-3.5 rounded-xl flex items-start gap-2.5">
                          <Info className="text-[#0097A7] shrink-0 mt-0.5" size={14} />
                          <p className="text-[9.5px] font-semibold text-slate-600 dark:text-slate-450 leading-relaxed text-left">
                            💡 Nhấp vào chứng chỉ thẻ màu đen phía trên để xem chi tiết rà soát định danh, căn cứ thụ hưởng tối cao và ghi chú chi tiết.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 text-center text-xs text-slate-400">Chưa xác nhận căn tính UBO phát sinh.</div>
                    )}
                  </div>

                  <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex gap-2 text-[9px] text-amber-600 dark:text-amber-400 leading-relaxed font-semibold mt-4">
                    <ShieldAlert size={14} className="shrink-0" />
                    <span>Hệ thống áp dụng đúng cấu trúc pháp lý tối quan trọng của Luật Doanh nghiệp nước CHXHCN Việt Nam để định đoạt UBO kiểm soát ủy quyền.</span>
                  </div>
                </div>

              </div>
              
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm">
              <p className="text-xs text-slate-400">Vui lòng chọn một nhóm khách hàng để xem bản đồ quyền lực.</p>
            </div>
          )}
        </div>

      </div>

      {/* Floating Detail inspection Modal */}
      {selectedNode && (
        <PowerNodeDetailModal
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </div>
  );
};
