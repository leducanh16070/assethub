import React, { useEffect, useState } from 'react';
import { 
  Network, 
  ChevronDown, 
  ChevronRight, 
  Building2, 
  User, 
  TrendingUp, 
  Link2, 
  Briefcase,
  Layers,
  AlertCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';

interface AssetOwnershipTreeProps {
  entityId: string;
  entityType?: 'client' | 'asset';
  entityName?: string;
  onSelectEntity?: (id: string, type: 'client' | 'asset') => void;
}

export interface OwnershipTreeNode {
  entityId: string;
  entityType: string;
  directPercentage: number;
  cumulativePercentage: number;
  relationshipType: string;
  depth: number;
  children: OwnershipTreeNode[];
  entityName?: string; // Resolved name from details
}

export interface FlatInfluenceSummary {
  entityId: string;
  entityType: string;
  cumulativePercentage: number;
  paths: Array<{
    pathStr: string;
    indirectPercentage: number;
  }>;
  entityName?: string; // Resolved name
}

export const AssetOwnershipTree: React.FC<AssetOwnershipTreeProps> = ({
  entityId,
  entityType = 'client',
  entityName,
  onSelectEntity
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [treeData, setTreeData] = useState<OwnershipTreeNode | null>(null);
  const [influenceList, setInfluenceList] = useState<FlatInfluenceSummary[]>([]);
  const [resolvedNames, setResolvedNames] = useState<Record<string, { name: string; type: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  // Fetch ownership recursive tree from backend
  const loadTree = async () => {
    setLoading(true);
    setError(null);
    try {
      // Endpoint: GET /assets/ownership-tree/:entityId
      const res = await api.get(`/assets/ownership-tree/${entityId}`);
      if (res.data) {
        setTreeData(res.data.tree);
        setInfluenceList(res.data.influenceList || []);
        
        // Collect all entity IDs to resolve their human-friendly names (assets and clients)
        const idsToResolve: { id: string; type: string }[] = [];
        
        const collectIds = (node: OwnershipTreeNode) => {
          if (node.entityId) {
            idsToResolve.push({ id: node.entityId, type: node.entityType });
          }
          if (node.children) {
            node.children.forEach(collectIds);
          }
        };
        
        if (res.data.tree) {
          collectIds(res.data.tree);
        }

        // Fetch display names for all nodes to guarantee literal labels rather than UUIDs
        const nameMap: Record<string, { name: string; type: string }> = {};
        
        // Load existing assets and clients from API in parallel to resolve names
        try {
          const [clientsRes, assetsRes] = await Promise.all([
            api.get('/clients').catch(() => ({ data: [] })),
            api.get('/assets').catch(() => ({ data: [] }))
          ]);

          const clients = Array.isArray(clientsRes.data) ? clientsRes.data : (clientsRes.data?.data || []);
          const assets = Array.isArray(assetsRes.data) ? assetsRes.data : (assetsRes.data?.data || []);

          clients.forEach((c: any) => {
            nameMap[c.id] = { name: c.fullName || c.name || 'Khách hàng', type: 'client' };
          });
          assets.forEach((a: any) => {
            nameMap[a.id] = { name: a.name || 'Tài sản', type: 'asset' };
          });
        } catch (err) {
          console.warn('Error resolving display names:', err);
        }

        setResolvedNames(nameMap);
      }
    } catch (err: any) {
      console.error('Error fetching ownership tree:', err);
      setError('Không thể tải cấu trúc biểu quyết & sở hữu mạng lưới từ cơ sở dữ liệu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entityId) {
      loadTree();
    }
  }, [entityId]);

  const toggleExpand = (nodeId: string) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  // Human-friendly representation of Entity Type
  const renderEntityBadge = (type: string) => {
    const isClient = type === 'client';
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider uppercase border ${
        isClient 
          ? 'bg-blue-500/10 border-blue-500/20 text-blue-500 dark:text-blue-400' 
          : 'bg-[#0097A7]/10 border-[#0097A7]/20 text-[#0097A7] dark:text-teal-400'
      }`}>
        {isClient ? <User size={10} /> : <Briefcase size={10} />}
        {isClient ? 'Đối tác / KH' : 'Tài sản'}
      </span>
    );
  };

  // Helper to get entity name
  const getEntityName = (id: string, fallback: string = 'Đang tải...') => {
    if (id === entityId && entityName) return entityName;
    return resolvedNames[id]?.name || fallback || 'Thực thể ẩn danh';
  };

  // Recursive Tree Node Renderer with CSS connecting lines
  const renderTreeNode = (node: OwnershipTreeNode) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[node.entityId] !== false; // Default expanded
    const name = getEntityName(node.entityId, node.entityId === entityId ? entityName : 'Thực thể phụ thuộc');
    const isRoot = node.depth === 0;

    return (
      <div key={node.entityId} className="relative pl-6 block text-left">
        {/* Visual Line Connectors */}
        {!isRoot && (
          <div className="absolute left-0 top-0 bottom-1/2 w-4 border-l-2 border-b-2 border-slate-200 dark:border-slate-800 rounded-bl-lg" />
        )}
        {hasChildren && isExpanded && !isRoot && (
          <div className="absolute left-0 top-1/2 bottom-0 w-4 border-l-2 border-slate-200 dark:border-slate-800" />
        )}
        {hasChildren && isExpanded && isRoot && (
          <div className="absolute left-3 top-10 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-3.5 shadow-xs mb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group hover:border-[#0097A7] dark:hover:border-teal-500/40 transition-all duration-200">
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Toggle Expand Icon */}
            {hasChildren ? (
              <button 
                onClick={() => toggleExpand(node.entityId)}
                className="p-1 rounded-sm hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              >
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <span className="w-5 pr-1" />
            )}

            {/* Entity Icon Wrapper */}
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              node.entityType === 'client' 
                ? 'bg-blue-500/10 text-blue-500' 
                : 'bg-[#0097A7]/10 text-[#0097A7]'
            }`}>
              {node.entityType === 'client' ? <Building2 size={16} /> : <TrendingUp size={16} />}
            </div>

            <div className="min-w-0 text-left">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block truncate max-w-[200px] md:max-w-xs">{name}</span>
                {renderEntityBadge(node.entityType)}
              </div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-mono mt-0.5 truncate uppercase">
                ID: {node.entityId.slice(0, 8)}...• Quan hệ: {node.relationshipType === 'root' ? 'Gốc sở hữu' : decodeURI(node.relationshipType)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 self-end md:self-auto shrink-0 bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-250/20 dark:border-slate-850/40">
            {/* Direct Ownership Rate */}
            {!isRoot && (
              <div className="text-right">
                <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase tracking-wider">Trực tiếp</span>
                <span className="text-xs font-black text-slate-700 dark:text-slate-300 font-mono">{node.directPercentage}%</span>
              </div>
            )}
            
            {!isRoot && <ArrowRight size={12} className="text-slate-400" />}

            {/* Cumulative Ownership Rate */}
            <div className="text-right">
              <span className="text-[9px] text-teal-600 block font-bold uppercase tracking-wide">Tích lũy chéo</span>
              <span className="text-xs font-black text-teal-500 dark:text-teal-400 font-mono">{node.cumulativePercentage}%</span>
            </div>
          </div>
        </div>

        {/* Child Nodes */}
        {hasChildren && isExpanded && (
          <div className="pl-4 border-l border-dashed border-slate-100 dark:border-slate-900 mt-1 space-y-1">
            {node.children.map(child => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="py-12 text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-t-2 border-[#0097A7] animate-spin mx-auto" />
          <p className="text-xs text-slate-450 font-mono tracking-widest uppercase">Đang phân tích mạng lưới biểu quyết...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20 flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider">Gặp sự cố kết nối</p>
            <p className="text-xs font-medium mt-1">{error}</p>
          </div>
        </div>
      ) : !treeData ? (
        <div className="p-8 text-center bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400">
          <Layers size={32} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
          <p className="text-xs font-bold">Chưa tìm thấy liên kết sở hữu nào đại diện từ thực thể này.</p>
          <p className="text-[10px] text-slate-450 mt-1">Sử dụng khai báo biểu quyết sở hữu chéo ở tab bên cạnh để liên kết mạng lưới.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel: Beautiful Interactive Hierarchical Tree View (Spans 2/3) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <Network size={14} className="text-[#0097A7]" /> Biểu đồ sơ đồ phân mảnh và phân cấp
              </h4>
              <span className="text-[10px] font-bold text-[#0097A7] bg-[#0097A7]/10 px-2 py-0.5 rounded-md font-mono uppercase">
                Active Node
              </span>
            </div>
            
            <div className="p-6 bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200/50 dark:border-slate-900 rounded-2xl overflow-y-auto max-h-[500px]">
              {renderTreeNode(treeData)}
            </div>
          </div>

          {/* Right panel: Overall Flat Influence & Control Summary (Spans 1/3) */}
          <div className="lg:col-span-1 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <Layers size={14} className="text-emerald-500" /> Tỷ lệ thụ hưởng & biểu quyết
            </h4>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4 text-left">
              <div className="space-y-1">
                <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-widest uppercase block font-mono">
                  Tổng hợp thẩm quyền gián tiếp
                </span>
                <p className="text-[11px] text-slate-550 dark:text-slate-400 leading-relaxed">
                  Tổng kết phần sở hữu tích lũy cộng dồn thông qua tất cả các nhánh đầu tư ủy thác, kiểm soát chéo.
                </p>
              </div>

              {influenceList.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400 font-medium">
                  Chưa xác định luồng ảnh hưởng gián tiếp.
                </div>
              ) : (
                <div className="space-y-3 pt-2 max-h-[300px] overflow-y-auto pr-1">
                  {influenceList.map((item, idx) => {
                    const name = getEntityName(item.entityId, 'Công ty liên kết');
                    return (
                      <div key={item.entityId} className="border-b border-slate-100 dark:border-slate-800/60 pb-3 last:border-b-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate block max-w-[150px]">
                            {idx + 1}. {name}
                          </span>
                          <span className="text-xs font-black text-emerald-550 dark:text-emerald-400 font-mono">
                            {item.cumulativePercentage}%
                          </span>
                        </div>
                        
                        {/* Rendering paths mapped as clean secondary details */}
                        <div className="mt-1 space-y-1 pl-3 border-l-2 border-slate-100 dark:border-slate-800">
                          {item.paths.map((p, pIdx) => (
                            <div key={pIdx} className="text-[9px] text-slate-450 dark:text-slate-500 flex flex-wrap items-center gap-1">
                              <span className="font-mono">Luồng {pIdx + 1}: {p.indirectPercentage}% qua </span>
                              <span className="italic truncate block max-w-full font-mono text-slate-400">{p.pathStr.split(' -> ').map(pId => getEntityName(pId, pId.slice(0, 5))).join(' → ')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Secure certification footer container */}
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/80 text-[10px] text-slate-400 font-medium flex items-start gap-2">
                <HelpCircle size={14} className="text-[#0097A7] shrink-0 mt-0.5" />
                <p className="leading-normal">
                  Hệ thống tự động sử dụng giải thuật duyệt đồ thị sâu (DFS) và xử lý chu kỳ để đề phòng trường hợp lặp chéo.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
