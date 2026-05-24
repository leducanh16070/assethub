import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  ArrowUpRight, 
  ShieldAlert, 
  Download, 
  Sliders, 
  Lock,
  ChevronDown,
  Info
} from 'lucide-react';
import { StickyBar } from '../../components/StickyBar';

interface EntityData {
  id: string;
  name: string;
  portfolio: string;
  riskScore: number;
  riskLevel: 'AN TOÀN' | 'TRUNG BÌNH' | 'CAO' | 'NGUY HIỂM';
  riskRatioText: string;
  marketRisk: number;
  liquidityRisk: number;
  legalRisk: number;
  operationalRisk: number;
  alertingAssets: Array<{
    id: string;
    name: string;
    detail: string;
    metric: string;
    badge: string;
    type: 'critical' | 'warning' | 'normal';
    icon: string;
  }>;
  matrixDots: Array<{ x: number; y: number; label: string; details: string; type: 'market' | 'finance' | 'legal' | 'operation'; color: string }>;
}

const mockEntities: Record<string, EntityData> = {
  'EL-88902': {
    id: 'EL-88902',
    name: 'Lâm Phan Quốc Anh',
    portfolio: 'Private Growth Aggressive',
    riskScore: 64,
    riskLevel: 'CAO',
    riskRatioText: 'Chỉ số tăng +12% so với tháng trước do biến động mạnh tại thị trường Crypto và các khoản nợ Margin chưa tất toán.',
    marketRisk: 78,
    liquidityRisk: 12,
    legalRisk: 34,
    operationalRisk: 5,
    alertingAssets: [
      { id: 'BTC', name: 'Bitcoin (BTC) - Spot', detail: 'Mức phơi nhiễm: 34% Portfolio', metric: '-14.2%', badge: 'BIẾN ĐỘNG QUÁ MỨC', type: 'critical', icon: '₿' },
      { id: 'MARGIN', name: 'Margin Debt - Tier 2', detail: 'Lãi suất: 11.5% APY', metric: '$245,000', badge: 'MARGIN CALL RISK', type: 'critical', icon: '⚡' },
      { id: 'REITS', name: 'REITs Vietnam Fund', detail: 'Tính thanh khoản thấp', metric: '+2.4%', badge: 'THANH KHOẢN THẤP', type: 'warning', icon: '🏢' },
    ],
    matrixDots: [
      { x: 2, y: 2, label: 'Vận hành', details: 'Hệ thống giao dịch tự động sụt lụt nhẹ', type: 'operation', color: 'bg-emerald-500' },
      { x: 3, y: 3, label: 'Pháp lý', details: 'Nghị định mới sửa đổi về tính minh bạch', type: 'legal', color: 'bg-amber-500' },
      { x: 4, y: 1, label: 'Thị trường', details: 'Bitcoin tụt dốc kích hoạt tín hiệu margin call', type: 'market', color: 'bg-red-500' },
      { x: 1, y: 4, label: 'Thanh khoản', details: 'Quỹ BDS gặp trở ngại rút vốn sớm', type: 'finance', color: 'bg-blue-500' }
    ]
  },
  'GH-4092X': {
    id: 'GH-4092X',
    name: 'Grand Horizon Capital',
    portfolio: 'Institutional Equity Fund',
    riskScore: 42,
    riskLevel: 'TRUNG BÌNH',
    riskRatioText: 'Chỉ số giảm -8.5% nhờ việc thoái vốn bớt tài sản rủi ro cao và tái cấu trúc các kỳ hạn nợ ngắn trong tháng.',
    marketRisk: 65,
    liquidityRisk: 28,
    legalRisk: 15,
    operationalRisk: 12,
    alertingAssets: [
      { id: 'ETH', name: 'Ethereum (ETH) - Futures', detail: 'Mức phơi nhiễm: 15% Portfolio', metric: '-8.4%', badge: 'BIẾN ĐỘNG CAO', type: 'warning', icon: 'Ξ' },
      { id: 'DEBT-OUT', name: 'USD Short Debt Obligation', detail: 'Khoảng cách thanh toán: 5 ngày', metric: '$1,200,000', badge: 'LIQUIDITY WARNING', type: 'critical', icon: '💸' },
    ],
    matrixDots: [
      { x: 1, y: 2, label: 'Pháp lý', details: 'Thanh tra kiểm định định kỳ', type: 'legal', color: 'bg-amber-400' },
      { x: 3, y: 1, label: 'Thị trường', details: 'Biến động tỷ giá USD/VND', type: 'market', color: 'bg-red-500' },
      { x: 2, y: 3, label: 'Vận hành', details: 'Quy trình ký tệp thông tin điện tử', type: 'operation', color: 'bg-[#0097A7]' }
    ]
  },
  'EL-55419': {
    id: 'EL-55419',
    name: 'Elysium Wealth Fund',
    portfolio: 'Balanced Core Conservative',
    riskScore: 18,
    riskLevel: 'AN TOÀN',
    riskRatioText: 'Chỉ số duy trì mức an toàn tối đa. Tài sản phần lớn phân bổ vào trái phiếu chính phủ ngắn hạn và tiền gửi kỳ hạn.',
    marketRisk: 14,
    liquidityRisk: 5,
    legalRisk: 8,
    operationalRisk: 2,
    alertingAssets: [
      { id: 'GOLD', name: 'Gold Bullion - Spot', detail: 'Chênh lệch mua bán gia tăng', metric: '+0.8%', badge: 'SATELLITE WARNING', type: 'normal', icon: '🪙' },
    ],
    matrixDots: [
      { x: 0, y: 0, label: 'Mục rủi ro', details: 'An toàn cơ bản', type: 'market', color: 'bg-emerald-400' }
    ]
  }
};

export const EntityAnalysis: React.FC = () => {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string>('EL-88902');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAllAlerts, setShowAllAlerts] = useState(false);
  const [clickedMatrixCell, setClickedMatrixCell] = useState<{ r: number; c: number; text: string } | null>(null);

  const activeEntity = mockEntities[selectedId] || mockEntities['EL-88902'];

  const handleExportPDF = () => {
    alert(`Đang khởi tạo tệp báo cáo rủi ro PDF cho ${activeEntity.name}. Tiến trình mã hóa khóa bảo mật 256-bit đang diễn ra.`);
  };

  const handleStrategyChange = () => {
    navigate(`/risk/remediation/${activeEntity.id === 'EL-88902' ? 'grand-horizon' : activeEntity.id}`);
  };

  // Matrix generation grid metadata
  // 5x5 heatmap grid colors. (r=0 is top, r=4 is bottom; c=0 is left, c=4 is right).
  // Dynamic threat level color scale. Red zone is top-right, Green zone is bottom-left.
  const getMatrixCellColor = (r: number, c: number) => {
    // r index goes 0 -> 4 (high impact to low impact)
    // c index goes 0 -> 4 (low prob to high prob)
    // Red/Danger zone: r is small (top), c is high (right)
    const severity = (4 - r) + c; // higher means worse risk level
    if (severity >= 6) return 'bg-red-600 dark:bg-red-700 hover:bg-red-500'; // High priority (Trọng yếu)
    if (severity >= 4) return 'bg-amber-400/80 dark:bg-amber-500/80 hover:bg-amber-400'; // Medium (Trung bình)
    return 'bg-emerald-450/40 dark:bg-emerald-500/20 hover:bg-[#0097A7]/40'; // Low (Thấp)
  };

  return (
    <div id="risk-entity-analysis-root" className="space-y-6">
      {/* Dynamic Header incorporating corporate actions */}
      <StickyBar 
        title={
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest text-[#0097A7] uppercase">Phân Tích</span>
            <span className="text-slate-350 dark:text-slate-650 font-mono">/</span>
            <span className="text-xs uppercase font-extrabold text-slate-550 dark:text-slate-400 tracking-tight">Mức độ phơi nhiễm rủi ro</span>
          </div>
        }
        actionsSlot={
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-slate-200/50 dark:bg-slate-900 border border-slate-350 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all duration-200 cursor-pointer"
            >
              <Download size={14} className="text-[#0097A7]" />
              Xuất báo cáo PDF
            </button>
            <button
              onClick={handleStrategyChange}
              className="flex items-center gap-2 bg-[#0097A7] hover:bg-[#0097A7]/90 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300 shadow-lg shadow-[#0097A7]/20 cursor-pointer"
            >
              <Sliders size={14} />
              Điều chỉnh chiến lược
            </button>
          </div>
        }
      />

      {/* Selector and Main Entity Heading Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="relative">
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 mb-1">
            Thực thể phân tích
          </p>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-3 text-2xl md:text-3xl font-black text-slate-900 dark:text-white hover:text-[#0097A7] dark:hover:text-teal-400 transition-colors text-left focus:outline-none"
          >
            <span>{activeEntity.name}</span>
            <ChevronDown size={18} className="text-[#0097A7] shrink-0 mt-1" />
          </button>
          
          {showDropdown && (
            <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Chọn thành viên / quỹ</span>
              </div>
              <div className="py-1">
                {Object.values(mockEntities).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setShowDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-xs font-bold transition-colors block ${
                      selectedId === item.id 
                        ? 'bg-[#0097A7]/10 text-[#0097A7] border-l-4 border-[#0097A7]' 
                        : 'text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950/80 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span>{item.name}</span>
                      <span className="text-[10px] text-slate-450 dark:text-slate-500 font-normal">{item.portfolio}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>ID: <strong className="font-mono text-slate-700 dark:text-slate-350">{activeEntity.id}</strong></span>
            <span>•</span>
            <span>Portfolio: <strong className="text-[#0097A7]">{activeEntity.portfolio}</strong></span>
          </div>
        </div>

        {/* View Details Button for redirection */}
        <button
          onClick={() => navigate(`/risk/entity-detail/${activeEntity.id === 'EL-88902' ? 'grand-horizon' : activeEntity.id}`)}
          className="bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide hover:bg-slate-200/50 dark:hover:bg-slate-900 hover:text-[#0097A7] dark:hover:text-teal-400 transition-all duration-200 cursor-pointer shrink-0 md:self-end"
        >
          Xem chi tiết sâu &rarr;
        </button>
      </div>

      {/* Top Indicators Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left main component: CHỈ SỐ RỦI RO TỔNG HỢP (Spans 5/12) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-250/70 dark:border-slate-850/75 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden transition-all duration-300">
          <div className="space-y-4">
            <h3 className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold tracking-widest">
              Chỉ số rủi ro tổng hợp
            </h3>

            {/* Main Score Value Frame */}
            <div className="flex items-baseline gap-4 py-4 justify-center md:justify-start">
              <span className="text-8-6-xl font-black text-slate-900 dark:text-white leading-none tracking-tight">
                {activeEntity.riskScore}
              </span>
              <div className="flex flex-col">
                <span className={`text-base font-black px-2 py-0.5 rounded-md uppercase tracking-wider text-center ${
                  activeEntity.riskLevel === 'CAO' || activeEntity.riskLevel === 'NGUY HIỂM' 
                    ? 'text-red-500 bg-red-500/10' 
                    : activeEntity.riskLevel === 'TRUNG BÌNH' 
                    ? 'text-amber-500 bg-amber-500/10' 
                    : 'text-emerald-500 bg-emerald-500/10'
                }`}>
                  {activeEntity.riskLevel}
                </span>
                <span className="text-[10px] text-slate-450 dark:text-slate-500 font-medium mt-1 uppercase tracking-wider">
                  Quy chuẩn: 45 - 55
                </span>
              </div>
            </div>

            {/* Standard Visual Gauge Slider */}
            <div className="space-y-2 mt-2">
              <div className="relative h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                <div className="h-full w-1/3 bg-emerald-500/80" />
                <div className="h-full w-1/3 bg-amber-400/80" />
                <div className="h-full w-1/3 bg-red-600/80" />
                
                {/* Score Marker */}
                <span 
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-slate-900 dark:bg-white border-2 border-[#0097A7] rounded-full shadow-lg transition-all duration-500" 
                  style={{ left: `${activeEntity.riskScore}%` }}
                />
              </div>

              {/* Slider scale markings */}
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                <span>AN TOÀN</span>
                <span>TRUNG BÌNH</span>
                <span>CẢNH BÁO</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-6">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeEntity.riskRatioText}
            </p>
          </div>
        </div>

        {/* Right sub-components: 4 Risk subcategories metrics (Spans 7/12) */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Market Risk Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2.5">
              <h4 className="text-slate-700 dark:text-slate-200 text-sm font-bold flex items-center gap-2">
                <TrendingUp size={16} className="text-[#0097A7]" />
                Thị trường
              </h4>
              <span className="text-[9px] font-black uppercase text-red-500 bg-red-500/15 px-2 py-0.5 rounded">
                NGUY HIỂM
              </span>
            </div>
            
            <p className="text-slate-450 dark:text-slate-500 text-[11px] font-medium mt-1">
              Biến động giá trị tài sản ròng
            </p>

            <div className="flex items-end justify-between gap-4 mt-4">
              <span className="text-3xl font-black text-slate-800 dark:text-white leading-none">
                {activeEntity.marketRisk}%
              </span>
              
              {/* Fake aesthetic mini bar chart */}
              <div className="flex items-end gap-1 h-8">
                <div className="w-1.5 h-[20%] bg-slate-200 dark:bg-slate-800 rounded-sm" />
                <div className="w-1.5 h-[40%] bg-slate-200 dark:bg-slate-800 rounded-sm" />
                <div className="w-1.5 h-[65%] bg-slate-350 dark:bg-red-500/50 rounded-sm" />
                <div className="w-1.5 h-[80%] bg-[#0097A7] dark:bg-red-600 rounded-sm" />
              </div>
            </div>
          </div>

          {/* Liquidity Risk Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2.5">
              <h4 className="text-slate-700 dark:text-slate-200 text-sm font-bold flex items-center gap-2">
                <Lock size={16} className="text-[#0097A7]" />
                Thanh khoản
              </h4>
              <span className="text-[9px] font-black uppercase text-emerald-500 bg-emerald-500/15 px-2 py-0.5 rounded">
                TỐI ƯU
              </span>
            </div>
            
            <p className="text-slate-450 dark:text-slate-500 text-[11px] font-medium mt-1">
              Khả năng chuyển đổi tiền mặt
            </p>

            <div className="flex flex-col gap-2 mt-4 w-full">
              <span className="text-3xl font-black text-slate-800 dark:text-white leading-none">
                {activeEntity.liquidityRisk}%
              </span>
              
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${activeEntity.liquidityRisk}%` }} />
              </div>
            </div>
          </div>

          {/* Legal Compliance Risk Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2.5">
              <h4 className="text-slate-700 dark:text-slate-200 text-sm font-bold flex items-center gap-2">
                <ShieldAlert size={16} className="text-[#0097A7]" />
                Pháp lý
              </h4>
              <span className="text-[9px] font-black uppercase text-amber-500 bg-amber-505/15 px-2 py-0.5 rounded">
                CẦN LƯU Ý
              </span>
            </div>
            
            <p className="text-slate-450 dark:text-slate-500 text-[11px] font-medium mt-1">
              Tuân thủ thuế và quy định
            </p>

            <div className="flex items-end justify-between gap-4 mt-4">
              <span className="text-3xl font-black text-slate-800 dark:text-white leading-none">
                {activeEntity.legalRisk}%
              </span>
              <AlertTriangle className="text-amber-500 shrink-0" size={24} />
            </div>
          </div>

          {/* Operational Risk Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2.5">
              <h4 className="text-slate-700 dark:text-slate-200 text-sm font-bold flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#0097A7]" />
                Vận hành
              </h4>
              <span className="text-[9px] font-black uppercase text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded">
                ỔN ĐỊNH
              </span>
            </div>
            
            <p className="text-slate-450 dark:text-slate-500 text-[11px] font-medium mt-1">
              Hệ thống & quy trình giao dịch
            </p>

            <div className="flex items-end justify-between gap-4 mt-4">
              <span className="text-3xl font-black text-slate-800 dark:text-white leading-none">
                0{activeEntity.operationalRisk}%
              </span>
              <CheckCircle2 className="text-emerald-500 dark:text-teal-400 shrink-0" size={24} />
            </div>
          </div>

        </div>
      </div>

      {/* Grid Layout Row 2: Heatmap matrix + Alerts list */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: 5x5 Heatmap (Spans 7/12) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 rounded-3xl p-6 relative">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Ma trận rủi ro danh mục
              </h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Lập bản đồ rủi ro theo Xác suất & Tác động (Bấm vào ô màu để xem chi tiết vùng rủi ro)
              </p>
            </div>
            <div className="flex items-center gap-3.5 text-[10px] font-bold tracking-wide uppercase">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Trọng yếu</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Trung bình</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400/50" /> Thấp</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 mx-auto max-w-md my-4">
            {/* Top scale */}
            <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest pb-1">
              {['Thấp', 'Ít khả thi', 'Trung bình', 'Cao', 'Họ rất rộng'].map((l, i) => (
                <span key={i} className="truncate">{l}</span>
              ))}
            </div>

            {/* Matrix rows generating 5x5 */}
            <div className="space-y-1.5 relative">
              {Array.from({ length: 5 }).map((_, rIndex) => (
                <div key={rIndex} className="grid grid-cols-5 gap-1.5 h-16 relative">
                  {Array.from({ length: 5 }).map((_, cIndex) => {
                    // Check if any metric asset dot fits inside this cell
                    // Mapping dots matching active coordinate calculation
                    const cellDot = activeEntity.matrixDots.find(
                      dot => dot.x === cIndex && dot.y === rIndex
                    );

                    return (
                      <button
                        key={cIndex}
                        onClick={() => {
                          const level = (4 - rIndex) + cIndex;
                          const text = level >= 6 
                            ? 'Vùng TRỌNG YẾU - Đòi hỏi kế hoạch xử lý rủi ro khẩn cấp' 
                            : level >= 4 
                            ? 'Vùng TRUNG BÌNH - Tiếp tục kiểm tra bảo hiểm và theo dõi sát sao' 
                            : 'Vùng AN TOÀN / THẤP - Tổ chức giám sát rủi ro nội bộ thông thường';
                          setClickedMatrixCell({ r: rIndex, c: cIndex, text });
                        }}
                        className={`w-full h-full rounded-xl transition-all duration-300 relative flex items-center justify-center border border-white/5 shadow-inner cursor-pointer ${getMatrixCellColor(rIndex, cIndex)}`}
                      >
                        {cellDot ? (
                          <div className="relative group/dot flex items-center justify-center">
                            <span className="w-3.5 h-3.5 bg-slate-900 border-2 border-white rounded-full flex items-center justify-center animate-bounce shadow" />
                            {/* Dot details tooltip on hover */}
                            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 w-48 bg-slate-950 text-white text-[10px] font-semibold py-2 px-2.5 rounded-lg shadow-xl hidden group-hover/dot:block z-40 leading-relaxed border border-slate-800">
                              <strong className="text-[#0097A7] block text-xs uppercase mb-1">{cellDot.label}</strong>
                              {cellDot.details}
                            </span>
                          </div>
                        ) : (
                          // Aesthetic cell index for grid visual
                          <span className="text-[10px] font-mono font-medium text-black/10 dark:text-white/10 select-none">
                            {5 - rIndex},{cIndex + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {/* Vertical left label rotated rotated */}
              <div className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 origin-center text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-widest uppercase pointer-events-none select-none flex items-center gap-1">
                <span>Tác động</span>
                <span>&rarr;</span>
                <span className="text-slate-550 dark:text-slate-300">Lớn</span>
              </div>
            </div>

            {/* Bottom horizontal label text */}
            <div className="text-center text-[9px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase pointer-events-none select-none mt-2 flex items-center justify-center gap-2">
              <span>&larr;</span>
              <span>Xác suất xảy ra</span>
              <span>&rarr;</span>
            </div>
          </div>

          {clickedMatrixCell && (
            <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 flex items-start gap-3 transition-all">
              <Info className="text-[#0097A7] mt-0.5 shrink-0" size={16} />
              <div className="space-y-1">
                <span id="heatmap-info" className="text-xs font-bold text-slate-800 dark:text-white">
                  Tọa độ ô: [{5 - clickedMatrixCell.r}, {clickedMatrixCell.c + 1}]
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {clickedMatrixCell.text}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: "Tài sản đang báo động" (Spans 5/12) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Tài sản đang báo động
              </h4>
              <span className="text-[10px] font-extrabold text-red-500 bg-red-500/10 px-2 py-0.5 rounded font-mono">
                {activeEntity.alertingAssets.length} ALERTS
              </span>
            </div>

            <div className="space-y-3">
              {activeEntity.alertingAssets.map((asset) => (
                <div 
                  key={asset.id}
                  className={`p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-950/30 ${
                    asset.type === 'critical'
                      ? 'border-red-200 dark:border-red-950/60 hover:bg-red-500/[0.02]'
                      : 'border-amber-250 dark:border-amber-950/40 hover:bg-amber-500/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 shadow-sm ${
                      asset.type === 'critical' 
                        ? 'bg-red-500/10 text-red-500' 
                        : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {asset.icon}
                    </div>
                    <div>
                      <span className="text-xs font-extrabold text-slate-800 dark:text-white block">
                        {asset.name}
                      </span>
                      <span className="text-[10px] text-slate-450 dark:text-slate-500 mt-0.5 block">
                        {asset.detail}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-xs font-black block ${
                      asset.type === 'critical' ? 'text-red-500' : 'text-amber-500'
                    }`}>
                      {asset.metric}
                    </span>
                    <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded tracking-wide border mt-1.5 inline-block ${
                      asset.type === 'critical'
                        ? 'text-red-500 bg-red-500/5 border-red-500/15'
                        : 'text-amber-500 bg-amber-500/5 border-amber-500/15'
                    }`}>
                      {asset.badge}
                    </span>
                  </div>
                </div>
              ))}

              {showAllAlerts && (
                <div className="animate-fadeIn space-y-3">
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-55/40 dark:bg-slate-950/30 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg shrink-0 text-slate-500 font-bold">
                        💴
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">DongAbank Equity Note</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-500 mt-0.5 block">Lãi phát sinh chưa quyết toán</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block text-slate-700 dark:text-slate-350">$12,000</span>
                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded text-slate-400 bg-slate-100 dark:bg-slate-800 mt-1 inline-block">CHỜ PHÊ DUYỆT</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-55/40 dark:bg-slate-950/30 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg shrink-0 text-slate-500 font-bold">
                        💳
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">Short-term USD Bond Q2</span>
                        <span className="text-[10px] text-slate-455 dark:text-slate-500 mt-0.5 block">Biến động lãi suất Libor +0.5%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block text-slate-700 dark:text-slate-350">+5.25%</span>
                      <span className="text-[8px] font-bold px-1.5 py-0.5 rounded text-slate-400 bg-slate-100 dark:bg-slate-800 mt-1 inline-block">LÃI TRÔI NỔI</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowAllAlerts(!showAllAlerts)}
            className="w-full text-center py-3 mt-6 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black uppercase text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-950 hover:text-[#0097A7] dark:hover:text-teal-400 transition-all duration-200 cursor-pointer"
          >
            {showAllAlerts ? 'THU GỌN DANH SÁCH BÁO ĐỘNG' : 'XEM TẤT CẢ 12 BÁO ĐỘNG'}
          </button>
        </div>

      </div>
    </div>
  );
};
