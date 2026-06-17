import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import api from '../../services/api';
import { mockDetailedAssets } from '../../components/assetData';
import { 
  Network, 
  Workflow, 
  Layers, 
  Sparkles, 
  Percent, 
  ShieldCheck, 
  TrendingUp, 
  HelpCircle,
  Briefcase
} from 'lucide-react';

export const InfluenceNetwork: React.FC = () => {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const loadAssets = async () => {
    try {
      const response = await api.get('/assets');
      const list = response.data || [];
      setAssets(list.length > 0 ? list : mockDetailedAssets);
    } catch (err) {
      console.error(err);
      setAssets(mockDetailedAssets);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  return (
    <div className="space-y-6">
      <StickyBar 
        title="Mạng Lưới Ảnh Hưởng"
        subtitle="Hiển thị sơ đồ các mối quan hệ sở hữu chéo, dòng tiền chảy giữa các pháp nhân và các chỉ số ảnh hưởng danh mục."
      />

      {/* Visual Canvas Area */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-2xl shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Workflow className="text-[#0097A7]" size={18} />
            <span className="text-xs font-extrabold uppercase tracking-widest text-slate-800 dark:text-white">
              Sơ đồ cấu trúc sở hữu chéo & dòng tiền thụ hưởng
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
            Mode: Fully Connected Component
          </span>
        </div>

        {/* Visual Graph panel */}
        <div className="relative border border-slate-100 dark:border-slate-850 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 p-8 min-h-[420px] flex flex-col justify-between overflow-x-auto">
          {/* Overlay line layout */}
          <div className="absolute inset-0 pointer-events-none hidden md:block">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              {/* Parent Holding to intermediate SPVs */}
              <line x1="50%" y1="60" x2="25%" y2="200" stroke="#0097A7" strokeWidth="2" strokeDasharray="3 3"/>
              <line x1="50%" y1="60" x2="75%" y2="200" stroke="#0097A7" strokeWidth="2" strokeDasharray="3 3"/>
              {/* Intermediate SPVs to assets */}
              <line x1="25%" y1="230" x2="15%" y2="340" stroke="#10B981" strokeWidth="1.5" />
              <line x1="25%" y1="230" x2="45%" y2="340" stroke="#10B981" strokeWidth="1.5" />
              <line x1="75%" y1="230" x2="55%" y2="340" stroke="#8B5CF6" strokeWidth="1.5" />
              <line x1="75%" y1="230" x2="85%" y2="340" stroke="#8B5CF6" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Layer 1: Ultimate Parent Group */}
          <div className="flex justify-center z-10-1">
            <div 
              onMouseEnter={() => setHoveredNode('holding')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`p-4 rounded-xl text-center border-2 transition max-w-sm w-full cursor-pointer ${
                hoveredNode === 'holding' 
                  ? 'border-teal-500 bg-teal-500/10 text-teal-800 dark:text-teal-200' 
                  : 'border-[#0097A7] bg-[#0097A7]/10 text-slate-800 dark:text-white'
              }`}
            >
              <p className="text-[9px] font-black uppercase tracking-widest text-[#0097A7] dark:text-teal-400 mb-1">Công Ty Mẹ Tối Cao (Ultimate Parent)</p>
              <h3 className="text-xs font-black uppercase">VINH THINH CAPITAL HOLDING</h3>
              <p className="text-[9px] text-slate-400 font-mono mt-1">Nắm giữ tối đa 100% dòng tiền chi phối</p>
            </div>
          </div>

          {/* Layer 2: Intermediate Special Purpose Vehicles */}
          <div className="flex flex-col md:flex-row justify-between gap-6 z-10">
            <div 
              onMouseEnter={() => setHoveredNode('spv1')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`p-4 rounded-xl text-center border transition max-w-xs w-full cursor-pointer ${
                hoveredNode === 'spv1' ? 'bg-emerald-500/10 border-emerald-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500 mb-1">Công Ty Thành Viên Phía Bắc</p>
              <h4 className="text-[11px] font-black text-slate-800 dark:text-white">ELYSIUM NORTH CO., LTD</h4>
              <p className="text-[10px] text-slate-500 pt-0.5">Sở hữu 45% cổ phần BĐS khu vực Hà Nội & Bắc Ninh</p>
            </div>

            <div 
              onMouseEnter={() => setHoveredNode('spv2')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`p-4 rounded-xl text-center border transition max-w-xs w-full cursor-pointer ${
                hoveredNode === 'spv2' ? 'bg-purple-500/10 border-purple-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <p className="text-[9px] font-black uppercase tracking-widest text-purple-500 mb-1">Pháp Nhân Đặc Biệt Hải Ngoại</p>
              <h4 className="text-[11px] font-black text-slate-800 dark:text-white">AETHEL CAYMAN SPV</h4>
              <p className="text-[10px] text-slate-500 pt-0.5">Sở hữu 55% cổ phần các quỹ đầu tư & trái phiếu</p>
            </div>
          </div>

          {/* Layer 3: Individual Assets Inflow */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 z-10">
            {assets.slice(0, 4).map((a, idx) => (
              <div 
                key={a.id} 
                className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-250 dark:border-slate-800 text-center space-y-1 hover:border-teal-500 hover:shadow transition"
              >
                <div className="w-5 h-5 mx-auto rounded bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center">
                  <Briefcase size={12} />
                </div>
                <p className="text-[10px] font-extrabold text-slate-800 dark:text-white truncate" title={a.name}>{a.name}</p>
                <p className="text-[9px] font-mono font-black text-[#0097A7] dark:text-teal-400">
                  {idx % 2 === 0 ? '70%' : '100%'} Chi Phối
                </p>
              </div>
            ))}
          </div>

        </div>

        {/* Detailed Explanation / Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Chỉ số hữu dụng chéo</h3>
            <p className="text-2xl font-mono font-black text-slate-900 dark:text-white">84%</p>
            <p className="text-[10px] text-slate-400">Các tài sản đều có cấu trúc liên kết gián tiếp thông qua các đơn vị SPV và quỹ tín thác uỷ nhiệm tối cao.</p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Dòng tiền chi trả gián tiếp</h3>
            <p className="text-2xl font-mono font-black text-slate-900 dark:text-white">650M <span className="text-xs text-slate-400">/ mo</span></p>
            <p className="text-[10px] text-slate-400">Tổng dòng tiền phân bố từ công ty con ngược về quỹ tín thác trung tâm định kỳ hàng tháng.</p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Mức độ rủi ro hệ thống</h3>
            <span className="inline-block px-2.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 uppercase">
              Thấp (Low Correlation)
            </span>
            <p className="text-[10px] text-slate-400 pt-1">Các SPV hoạt động độc lập chống lây lan rủi ro pháp lý chéo hoặc thế chấp tài sản cam kết.</p>
          </div>
        </div>

      </div>
    </div>
  );
};
