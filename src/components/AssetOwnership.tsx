import React, { useState } from 'react';
import { StickyBar } from './StickyBar';
import { 
  Network, 
  ChevronRight, 
  MapPin, 
  Scale, 
  ShieldAlert, 
  Sparkles, 
  UserSquare2, 
  Workflow,
  HelpCircle,
  Building2,
  Users2,
  ShieldCheck
} from 'lucide-react';

interface AssetOwnershipProps {
  darkMode: boolean;
}

export const AssetOwnership: React.FC<AssetOwnershipProps> = ({ 
  darkMode 
}) => {
  const [selectedEntityId, setSelectedEntityId] = useState<'family' | 'elysium' | 'spv' | 'direct'>('family');

  const entities = [
    {
      id: 'family',
      name: 'VIET NAM FAMILY WEALTH TRUST',
      role: 'Quỹ tín thác tối cao (Trustee)',
      country: 'Singapore (Thành lập)',
      director: 'Lê Minh Hoàng',
      share: '100% Thụ hưởng',
      decisions: 'Đồng thuận tuyệt đối',
      fiscals: 'Inland Revenue Auth',
      taxRate: '2.5% Tax Exempt',
      desc: 'Pháp nhân tối cao nắm giữ quyền ủy thác và phân bổ phân cấp lợi nhuận và quyền thụ hưởng cho toàn bộ dòng họ Lê.'
    },
    {
      id: 'elysium',
      name: 'ELYSIUM HOLDING CORP',
      role: 'Pháp nhân quản lý vận hành BĐS',
      country: 'Việt Nam (Hà Nội)',
      director: 'Trần Nhật Minh',
      share: '70% Hồ Tây Portfolio',
      decisions: 'Toàn quyền quyết định',
      fiscals: 'Cục thuế Hà Nội',
      taxRate: '15.0% Corp Tax',
      desc: 'Doanh nghiệp chịu trách nhiệm khai thác và quản lý kỹ thuật các bất động sản văn phòng và căn hộ dịch vụ khu vực phía Bắc.'
    },
    {
      id: 'spv',
      name: 'AETHEL-NORTH SPV CORP',
      role: 'Pháp nhân Đặc biệt (Special Purpose Vehicle)',
      country: 'Cayman Islands',
      director: 'Huy Nguyễn',
      share: '80% Hạ tầng Portfolio',
      decisions: 'Đồng ý liên đới',
      fiscals: 'Cayman Tax Authority',
      taxRate: '0% Tax Haven',
      desc: 'Công ty mục đích đặc biệt phục vụ cho các khoản đầu tư cổ phần hạ tầng và đầu tư tài chính xuyên biên giới.'
    },
    {
      id: 'direct',
      name: 'LÊ FAMILY DIRECT PARTNER',
      role: 'Sở hữu cá nhân trực tiếp',
      country: 'Việt Nam',
      director: 'Hội đồng gia tộc',
      share: '100% Di sản & Vàng',
      decisions: 'Đồng thuận gia tộc',
      fiscals: 'Chi cục thuế Hoàn Kiếm',
      taxRate: '0.0% Thu nhập cá nhân',
      desc: 'Phần nắm giữ trực tiếp phi tập trung cho các tài sản vàng vật chất, tác phẩm nghệ thuật sưu tầm và di sản văn hóa dòng họ.'
    }
  ];

  const activeEntity = entities.find(e => e.id === selectedEntityId) || entities[0];

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Title block - converted to StickyBar */}
      <StickyBar
        title="Cấu trúc sở hữu Asset"
        subtitle="Sơ đồ tổ chức pháp nhân nắm giữ, dòng tiền thụ hưởng và tỷ lệ biểu quyết tối mật của gia tộc Lê."
      />

      {/* Main Structural Tree Card Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Tree visual node diagram box (Spans 2/3) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-6">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
            Sơ đồ phân cấp cấu trúc sở hữu
          </h3>

          <div className="space-y-6 flex flex-col items-center relative py-4">
            {/* Top entity card */}
            <div 
              onClick={() => setSelectedEntityId('family')}
              className={`w-full max-w-sm rounded-xl p-4 text-center cursor-pointer border transition-all duration-300 relative z-10 ${
                selectedEntityId === 'family'
                  ? 'bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950 dark:border-white shadow-xl scale-102'
                  : 'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-850 hover:border-[#0097A7] text-slate-800 dark:text-slate-200'
              }`}
            >
              <div className="text-[8px] font-black uppercase tracking-widest text-[#0097A7] font-mono mb-1">
                Trustee Level 1
              </div>
              <h4 className="text-xs md:text-sm font-extrabold tracking-wider">
                VIET NAM FAMILY WEALTH TRUST
              </h4>
              <span className="text-[10px] opacity-80 block mt-1">Quỹ ủy thác tối cao – Singapore</span>
            </div>

            {/* Downward connector lines */}
            <div className="w-1 bg-[#0097A7] h-8 relative z-0">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#0097A7]" />
            </div>

            {/* Level 2 horizontal connections grid row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full relative z-10">
              {/* Branch 2A */}
              <div 
                onClick={() => setSelectedEntityId('elysium')}
                className={`rounded-xl p-4 border text-center cursor-pointer transition-all duration-300 ${
                  selectedEntityId === 'elysium'
                    ? 'bg-[#0097A7] text-white border-[#0097A7] shadow-xl scale-102'
                    : 'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-850 hover:border-[#0097A7] text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="text-[8px] font-black uppercase tracking-widest opacity-80 font-mono mb-1">
                  70% Share Option
                </div>
                <h5 className="text-xs font-bold tracking-wide truncate">
                  ELYSIUM HOLDING CORP
                </h5>
                <span className="text-[9px] opacity-75 block mt-0.5">Việt Nam SPV</span>
              </div>

              {/* Branch 2B */}
              <div 
                onClick={() => setSelectedEntityId('spv')}
                className={`rounded-xl p-4 border text-center cursor-pointer transition-all duration-300 ${
                  selectedEntityId === 'spv'
                    ? 'bg-[#0097A7] text-white border-[#0097A7] shadow-xl scale-102'
                    : 'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-850 hover:border-[#0097A7] text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="text-[8px] font-black uppercase tracking-widest opacity-80 font-mono mb-1">
                  80% Share Option
                </div>
                <h5 className="text-xs font-bold tracking-wide truncate">
                  AETHEL-NORTH SPV CORP
                </h5>
                <span className="text-[9px] opacity-75 block mt-0.5">Cayman Islands Corp</span>
              </div>

              {/* Branch 2C */}
              <div 
                onClick={() => setSelectedEntityId('direct')}
                className={`rounded-xl p-4 border text-center cursor-pointer transition-all duration-300 ${
                  selectedEntityId === 'direct'
                    ? 'bg-[#0097A7] text-white border-[#0097A7] shadow-xl scale-102'
                    : 'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-850 hover:border-[#0097A7] text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="text-[8px] font-black uppercase tracking-widest opacity-80 font-mono mb-1">
                  Private Assets
                </div>
                <h5 className="text-xs font-bold tracking-wide truncate">
                  LÊ FAMILY DIRECT TRUST
                </h5>
                <span className="text-[9px] opacity-75 block mt-0.5">Cá nhân thụ hưởng trực tiếp</span>
              </div>
            </div>

          </div>
        </div>

        {/* Right Details Panel Info */}
        <div className="space-y-6">
          
          {/* Active node detail information display box */}
          <div className="bg-[#0b1329] text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-[#0097A7]/10 rounded-full blur-2xl" />
            
            <div className="space-y-1">
              <span className="text-[8px] font-black text-[#0097A7] tracking-widest uppercase block font-mono">
                Thành viên cấu trúc hoạt động
              </span>
              <h4 className="text-base font-black tracking-normal uppercase">
                {activeEntity.name}
              </h4>
            </div>

            <div className="space-y-3.5 border-t border-slate-800 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Chức phi quân:</span>
                <span className="font-semibold text-slate-200">{activeEntity.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Khu vực pháp lý:</span>
                <span className="font-semibold text-slate-200">{activeEntity.country}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Nhân sự quản lý chính:</span>
                <span className="font-semibold text-[#0097A7]">{activeEntity.director}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Tỷ lệ nắm giữ/Thụ hưởng:</span>
                <span className="font-bold text-emerald-400 font-mono">{activeEntity.share}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Cơ quan thuế quản lý:</span>
                <span className="font-semibold text-slate-200">{activeEntity.fiscals}</span>
              </div>
            </div>

            <div className="bg-slate-900/40 p-3.5 rounded-xl border border-slate-800 text-[10px] text-slate-400 leading-relaxed">
              {activeEntity.desc}
            </div>
          </div>

          {/* Sponsoring indicators */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              An toàn pháp lý cấu trúc
            </h4>
            
            <div className="space-y-3 font-semibold text-slate-650 dark:text-slate-350 text-xs">
              <div className="flex justify-between items-center">
                <span>Mức độ bảo trợ pháp lý</span>
                <span className="text-emerald-500 font-bold uppercase tracking-wider block">TỐI ƯU</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Cơ cấu thuế trung hạn</span>
                <span className="font-extrabold text-[#0097A7] font-mono">4.8%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Hợp quy định kỳ FATCA/CRS</span>
                <span className="text-emerald-505 font-bold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  ĐẠT CHUẨN
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Beneficial & Decision table list */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl overflow-hidden">
        <div className="p-6 border-b border-secondary/15">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Bảng phân cấp quyền biểu quyết và thụ hưởng
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                <th className="py-4 px-6">Pháp nhân liên kết</th>
                <th className="py-4 px-6">Người thụ hưởng chính</th>
                <th className="py-4 px-6">% tỷ lệ thụ hưởng</th>
                <th className="py-4 px-6">Quyền quyết định biểu quyết</th>
                <th className="py-4 px-6 text-right font-mono">Cơ quan tài khóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {entities.map(row => (
                <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="py-4 px-6 text-xs text-slate-905 dark:text-white font-extrabold">{row.name}</td>
                  <td className="py-4 px-6 text-xs text-slate-605 dark:text-slate-300 font-semibold">{row.director}</td>
                  <td className="py-4 px-6 text-xs text-emerald-500 font-bold font-mono">{row.share}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1 bg-[#0097A7]/10 border border-[#0097A7]/25 text-[#0097A7] dark:text-teal-400 px-2 py-0.5 rounded text-[9px] font-bold uppercase">
                      {row.decisions}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right text-xs text-slate-405 dark:text-slate-505 font-bold font-mono">{row.fiscals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
