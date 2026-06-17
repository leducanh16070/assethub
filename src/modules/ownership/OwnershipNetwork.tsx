import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import api from '../../services/api';
import { mockDetailedAssets } from '../../components/assetData';
import { clientApi } from '../clients/clientApi';
import { 
  Network, 
  Workflow, 
  Building2, 
  User, 
  Activity, 
  Check, 
  Plus, 
  HelpCircle, 
  ChevronRight,
  TrendingUp,
  Percent
} from 'lucide-react';

export const OwnershipNetwork: React.FC = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Stats
  const loadData = async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        clientApi.getClients({ limit: 100 }),
        api.get('/assets').catch(() => ({ data: mockDetailedAssets }))
      ]);
      setClients(cRes.data || []);
      setAssets(aRes.data || mockDetailedAssets);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      <StickyBar 
        title="Mạng Lưới Sở Hữu"
        subtitle="Tổng kho dữ liệu mô tả cơ cấu sở hữu uỷ nhiệm toàn diện của tập đoàn, liên thông giữa dòng vốn và danh mục tài sản."
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-805">
          <div className="flex items-center gap-2">
            <Network className="text-[#0097A7]" size={18} />
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
              Cây Phân Cấp Sở Hữu Toàn Danh Mục (Comprehensive Registry)
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 dark:bg-emerald-950/10 text-emerald-600 dark:text-emerald-400 font-extrabold uppercase animate-pulse">
            Sovereign Ledger Active
          </span>
        </div>

        {/* Tree visual container */}
        <div className="space-y-6 relative border border-slate-100 dark:border-slate-850 p-6 md:p-10 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20">
          
          {/* Node 1: Supreme Master Entity */}
          <div className="flex justify-center">
            <div className="p-4 bg-slate-900 border-2 border-[#0097A7] text-white rounded-xl shadow-lg text-center max-w-md w-full">
              <span className="text-[8px] font-black tracking-widest text-teal-400 uppercase">Hội Đồng Quản Trị Tối Cao</span>
              <h3 className="text-sm font-black uppercase mt-0.5">LE FAMILY SOVEREIGN TRUST</h3>
              <p className="text-[9px] text-slate-400 mt-1 font-mono">100% Quyền hạn thụ hưởng & Chỉ định uỷ thác</p>
            </div>
          </div>

          <div className="flex justify-center py-2">
            <div className="h-8 w-0.5 bg-slate-350 dark:bg-slate-700 pointer-events-none" />
          </div>

          {/* Node 2: Clients and High-worth accounts */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 text-center">Các đại diện pháp nhân & Nhóm thụ hưởng</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {loading ? (
                <p className="text-xs text-slate-400 text-center col-span-3">Đang đồng bộ dữ liệu sở hữu...</p>
              ) : clients.length === 0 ? (
                <p className="text-xs text-slate-400 text-center col-span-3">Chưa có pháp nhân thụ hưởng.</p>
              ) : (
                clients.slice(0, 3).map(c => (
                  <div key={c.id} className="p-4 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl relative hover:border-[#0097A7] transition">
                    <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500">Pháp nhân thụ hưởng</p>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate pt-0.5">{c.fullName}</h5>
                    <div className="mt-2 text-[10px] text-slate-400 space-y-1 font-mono">
                      <p>Mã uỷ thác: {c.clientCode}</p>
                      <p className="text-emerald-500 font-bold">
                        Đóng góp vốn: {c.majorShareholders?.[0]?.ownershipPercentage || 100}%
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-center py-2">
            <div className="h-8 w-0.5 bg-slate-350 dark:bg-slate-700 pointer-events-none" />
          </div>

          {/* Node 3: Target Investment Portfolio (Assets) */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 text-center">Danh mục bất động sản & tài sản uỷ thác trực thuộc</h4>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {loading ? (
                <p className="text-xs text-slate-450 text-center col-span-4">Đang tải...</p>
              ) : (
                assets.slice(0, 4).map(a => (
                  <div key={a.id} className="p-3 bg-white dark:bg-slate-900 border border-slate-230 dark:border-slate-800 rounded-xl hover:border-indigo-500 transition">
                    <p className="text-[9px] font-extrabold tracking-wider text-indigo-500 uppercase">{a.typeLabel || 'BẤT ĐỘNG SẢN'}</p>
                    <h5 className="text-[10px] font-extrabold text-slate-900 dark:text-white truncate pt-0.5" title={a.name}>{a.name}</h5>
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-[9px] font-mono">
                      <span className="text-slate-400">Trị giá:</span>
                      <span className="font-bold text-slate-750 dark:text-slate-300">
                        {a.value ? (a.value / 1e9).toFixed(1) + 'B' : 'N/A'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Legal notice bottom */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/20 text-slate-500 text-xs">
          Hệ thống cấu trúc sở hữu của <strong>PLUTUS</strong> ghi nhận mức bảo mật mã hóa cao cấp. Tất cả các sửa đổi, gỡ bỏ liên kết pháp lý cần có sự đồng thuận ký số của Đại diện thường trực gia tộc và Ban đầu mối đầu tư được Ủy thác hành động.
        </div>

      </div>
    </div>
  );
};
