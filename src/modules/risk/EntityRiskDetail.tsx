import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  TrendingUp, 
  Lock, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar,
  XCircle,
  Clock,
  Play
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import { StickyBar } from '../../components/StickyBar';

interface DetailEntityData {
  id: string;
  name: string;
  typeLabel: string;
  totalRiskExposure: string;
  score: number;
  scoreLabel: string;
  scoreChangeText: string;
  trendData: Array<{ month: string; score: number; exposure: number }>;
}

const entityDataMap: Record<string, DetailEntityData> = {
  'grand-horizon': {
    id: 'grand-horizon',
    name: 'Grand Horizon Capital',
    typeLabel: 'QUỸ ĐẦU TƯ TƯ NHÂN',
    totalRiskExposure: '$2.4B',
    score: 42,
    scoreLabel: 'Trung bình',
    scoreChangeText: 'Thấp hơn 12% so với tháng trước',
    trendData: [
      { month: 'TH10 23', score: 38, exposure: 1.8 },
      { month: 'TH11 23', score: 45, exposure: 2.1 },
      { month: 'TH12 23', score: 34, exposure: 1.6 },
      { month: 'TH01 24', score: 40, exposure: 2.0 },
      { month: 'TH02 24', score: 58, exposure: 2.5 },
      { month: 'HIỆN TẠI', score: 45.2, exposure: 2.4 }
    ]
  },
  'EL-88902': {
    id: 'EL-88902',
    name: 'Lâm Phan Quốc Anh',
    typeLabel: 'CÁ NHÂN VIP',
    totalRiskExposure: '$420M',
    score: 64,
    scoreLabel: 'Cao',
    scoreChangeText: 'Tăng 12% so với tháng trước',
    trendData: [
      { month: 'TH10 23', score: 48, exposure: 3.2 },
      { month: 'TH11 23', score: 52, exposure: 3.5 },
      { month: 'TH12 23', score: 54, exposure: 3.6 },
      { month: 'TH01 24', score: 53, exposure: 3.4 },
      { month: 'TH02 24', score: 60, exposure: 3.9 },
      { month: 'HIỆN TẠI', score: 64, exposure: 4.2 }
    ]
  }
};

export const EntityRiskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Resolve active entity or default to Grand Horizon
  const activeKey = id && entityDataMap[id] ? id : 'grand-horizon';
  const entity = entityDataMap[activeKey];

  const [metricMode, setMetricMode] = useState<'score' | 'exposure'>('score');
  
  // Stateful alerts for direct UX feedback
  const [alerts, setAlerts] = useState([
    {
      id: 'alert-1',
      time: 'HÔM NAY',
      title: 'Biến động tỷ giá vượt ngưỡng 1.5%',
      desc: 'Danh mục Crypto-Assets đang bị áp lực thanh khoản lớn.',
      status: 'pending',
      actionLabel: 'Xử lý ngay'
    },
    {
      id: 'alert-2',
      time: '12 GIỜ TRƯỚC',
      title: 'Cập nhật quy định mới từ SEC (Rule 2a-7)',
      desc: 'Yêu cầu báo cáo tuân thủ bổ sung cho quỹ Grand Horizon.',
      status: 'pending',
      actionLabel: 'Chi tiết'
    },
    {
      id: 'alert-3',
      time: 'HÔM QUA',
      title: 'Thay đổi nhân sự cấp cao (CFO)',
      desc: 'Hợp đồng pháp lý cần được ký lại cho các tài khoản đối tác.',
      status: 'pending',
      actionLabel: 'Chi tiết'
    }
  ]);

  const handleActionClick = (alertId: string) => {
    setAlerts(prev => prev.map(al => {
      if (al.id === alertId) {
        return {
          ...al,
          status: 'processed',
          actionLabel: 'Đã lưu logs'
        };
      }
      return al;
    }));
    alert('Hành động rủi ro đã được ghi nhận vào nhật ký kiểm toán hệ thống thành công!');
  };

  return (
    <div id="risk-entity-detail-root" className="space-y-6">
      
      {/* Dynamic Navigation Toolbar using standard StickyBar structure */}
      <StickyBar 
        title={
          <div className="flex items-center gap-2.5">
            <button 
              onClick={() => navigate('/risk/entity-analysis')}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-[#0097A7] transition-all cursor-pointer mr-1"
            >
              <ArrowLeft size={14} />
            </button>
            <span className="text-[10px] font-bold tracking-widest text-[#0097A7] uppercase">Chi tiết thực thể</span>
            <span className="text-slate-350 dark:text-slate-650 font-mono">/</span>
            <span className="text-xs uppercase font-extrabold text-slate-550 dark:text-slate-400 tracking-tight">Xếp hạng nguy hiểm sâu</span>
          </div>
        }
        actionsSlot={
          <button
            onClick={() => navigate(`/risk/remediation/${activeKey}`)}
            className="flex items-center gap-2 bg-[#0097A7] hover:bg-[#0097A7]/90 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300 shadow-md shadow-[#0097A7]/25 cursor-pointer"
          >
            <Clock size={14} />
            Mở kế hoạch khắc phục
          </button>
        }
      />

      {/* Main entity metadata banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left name frame (Spans 8/12) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/85 p-6 rounded-3xl">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 tracking-widest uppercase">
            {entity.typeLabel}
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            {entity.name}
          </h2>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
            <span>Tổng rủi ro: <strong className="text-red-500 font-extrabold">{entity.totalRiskExposure}</strong></span>
            <span>•</span>
            <span>Hạng mục bảo bảo vệ: <strong className="text-[#0097A7]">Risk Exposure Level A1</strong></span>
          </div>
        </div>

        {/* Right circular radial progress frame (Spans 4/12) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/85 p-6 rounded-3xl flex items-center gap-5 justify-center lg:justify-start">
          <div className="relative w-16 h-16 flex items-center justify-center">
            {/* SVG circle gauge */}
            <svg className="w-16 h-16 transform -rotate-90">
              <circle cx="32" cy="32" r="28" className="stroke-slate-100 dark:stroke-slate-800 fill-none" strokeWidth="4" />
              <circle 
                cx="32" 
                cy="32" 
                r="28" 
                className="stroke-[#0097A7] fill-none" 
                strokeWidth="4" 
                strokeDasharray={175} 
                strokeDashoffset={175 - (175 * entity.score) / 100}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-sm font-black text-slate-900 dark:text-white">
              {entity.score}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#0097A7]">Risk Score</span>
            <h4 className="text-base font-black text-slate-800 dark:text-white mt-0.5">
              {entity.scoreLabel}
            </h4>
            <p className="text-[10px] text-slate-450 dark:text-slate-500 font-medium">
              {entity.scoreChangeText}
            </p>
          </div>
        </div>

      </div>

      {/* Main Analysis Visual Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Ma trận rủi ro 5x5 Heatmap detail representation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/85 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
              Phân tích tọa độ rủi ro (AUM Map)
            </h3>
            <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase">Interactive matrix</span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 h-64 relative max-w-sm mx-auto my-6">
            {/* Row index iterations */}
            {Array.from({ length: 5 }).map((_, r) => {
              return Array.from({ length: 5 }).map((_, c) => {
                const threatLevel = (4 - r) + c;
                let bgClass = 'bg-slate-100 dark:bg-slate-900/60';
                if (threatLevel >= 6) bgClass = 'bg-red-500/10 border-red-500/20';
                else if (threatLevel >= 4) bgClass = 'bg-amber-500/5 border-amber-500/20';
                else bgClass = 'bg-emerald-500/5 border-emerald-500/10';

                // Render coordinate dots for visual comparison
                const hasDot = (r === 1 && c === 3) || (r === 2 && c === 2) || (r === 3 && c === 1);
                const dotColor = r === 1 ? 'bg-red-500 shadow-red-500/50' : r === 2 ? 'bg-amber-500 shadow-amber-500/30' : 'bg-emerald-500 shadow-emerald-500/30';

                return (
                  <div 
                    key={`${r}-${c}`}
                    className={`w-full h-full rounded-lg border flex items-center justify-center transition-all ${bgClass}`}
                  >
                    {hasDot ? (
                      <span className={`w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 animate-pulse shadow ${dotColor}`} />
                    ) : (
                      <span className="text-[9px] font-mono text-slate-300 dark:text-slate-850 select-none">
                        {5 - r},{c + 1}
                      </span>
                    )}
                  </div>
                );
              });
            })}
          </div>

          <div className="flex items-center justify-around text-[10px] font-mono text-slate-400 dark:text-slate-550 border-t border-slate-100 dark:border-slate-800/80 pt-4">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Thị trường</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pháp lý</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Vận hành</span>
          </div>
        </div>

        {/* Right Side: Recharts Xu hướng rủi ro Area Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/85 rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                Xu hướng rủi ro
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Xếp hạng biến thiên 6 tháng gần nhất</p>
            </div>
            
            {/* Chart mode selection tabs */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
              <button
                onClick={() => setMetricMode('score')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                  metricMode === 'score'
                    ? 'bg-slate-900 text-white dark:bg-[#0097A7]'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-250'
                }`}
              >
                SCORE
              </button>
              <button
                onClick={() => setMetricMode('exposure')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                  metricMode === 'exposure'
                    ? 'bg-slate-900 text-white dark:bg-[#0097A7]'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-250'
                }`}
              >
                EXPOSURE
              </button>
            </div>
          </div>

          <div className="h-52 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={entity.trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0097A7" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0097A7" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.15} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '12px'
                  }}
                  labelStyle={{ color: '#0097A7', fontWeight: 'bold', fontSize: '11px' }}
                  itemStyle={{ color: '#fff', fontSize: '11px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={metricMode} 
                  stroke="#0097A7" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorMetric)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Core numerical aggregation summaries */}
          <div className="grid grid-cols-3 gap-2 text-center border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-4">
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Mức cao nhất</p>
              <h5 className="text-base font-black text-red-500 mt-1">
                {metricMode === 'score' ? '58' : '$2.5B'}
              </h5>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Mức thấp nhất</p>
              <h5 className="text-base font-black text-emerald-500 mt-1">
                {metricMode === 'score' ? '34' : '$1.6B'}
              </h5>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Trung bình</p>
              <h5 className="text-base font-black text-slate-850 dark:text-slate-200 mt-1">
                {metricMode === 'score' ? '45.2' : '$2.22B'}
              </h5>
            </div>
          </div>

        </div>

      </div>

      {/* Detailed Analysis Section (Phân tích Chi tiết) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/85 p-6 rounded-3xl">
        <h3 className="text-sm font-extrabold uppercase text-slate-900 dark:text-white mb-6">
          Phân tích Chi tiết từng loại Rủi ro
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Market Factor Card */}
          <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/60 dark:border-slate-850">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="text-[#0097A7]" size={18} />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Thị trường</h4>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Biến động giá</span>
                  <span className="text-red-500 font-extrabold">65%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500" style={{ width: '65%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Thanh khoản dòng</span>
                  <span className="text-[#0097A7] font-extrabold">28%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-[#0097A7]" style={{ width: '28%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Legal Card */}
          <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/60 dark:border-slate-850">
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="text-[#0097A7]" size={18} />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Pháp lý</h4>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold py-1 border-b border-slate-100 dark:border-slate-900">
                <span className="text-slate-500 dark:text-slate-400">Tuân thủ (Compliance)</span>
                <span className="text-emerald-500 font-black uppercase text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded">AN TOÀN</span>
              </div>

              <div className="flex items-center justify-between text-xs font-bold py-1 border-b border-slate-100 dark:border-slate-900">
                <span className="text-slate-500 dark:text-slate-400">Cấp phép bổ sung</span>
                <span className="text-amber-500 font-black uppercase text-[10px] bg-amber-500/10 px-2 py-0.5 rounded">ĐANG XÉT DUYỆT</span>
              </div>
            </div>
          </div>

          {/* Operational Card */}
          <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/60 dark:border-slate-850">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="text-[#0097A7]" size={18} />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Vận hành</h4>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Quy trình nội bộ</span>
                  <span className="text-slate-700 dark:text-slate-350 font-black">12%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-450 dark:bg-slate-700" style={{ width: '12%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-500 dark:text-slate-400">Nhân sự chủ chốt</span>
                  <span className="text-orange-500 font-black">54%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500" style={{ width: '54%' }} />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Critical alerts frame */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 border border-slate-850">
        <div className="flex items-center gap-2.5 mb-6">
          <AlertTriangle className="text-red-500 animate-pulse" size={18} />
          <h3 className="text-sm font-black uppercase tracking-wider">Cảnh báo rủi ro quan trọng ({alerts.filter(x=>x.status==='pending').length})</h3>
        </div>

        <div className="divide-y divide-slate-850 text-slate-300">
          {alerts.map((al) => (
            <div key={al.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 first:pt-0 last:pb-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold tracking-widest text-red-500 bg-red-500/10 px-2 py-0.5 rounded uppercase">
                    {al.time}
                  </span>
                  <span className="text-xs font-black text-white">{al.title}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">{al.desc}</p>
              </div>

              <button
                disabled={al.status === 'processed'}
                onClick={() => handleActionClick(al.id)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border transition-all shrink-0 ${
                  al.status === 'processed'
                    ? 'border-emerald-650 bg-emerald-500/10 text-emerald-450 cursor-not-allowed'
                    : 'border-slate-750 bg-white hover:bg-slate-100 text-slate-950 font-extrabold cursor-pointer'
                }`}
              >
                {al.actionLabel}
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
