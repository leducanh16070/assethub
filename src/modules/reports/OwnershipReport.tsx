import React, { useState, useEffect } from 'react';
import { StickyBar } from '../../components/StickyBar';
import api from '../../services/api';
import { mockDetailedAssets } from '../../components/assetData';
import { clientApi } from '../clients/clientApi';
import { 
  FileText, 
  Building2, 
  Printer, 
  Download, 
  Workflow, 
  TrendingUp, 
  Percent, 
  Briefcase 
} from 'lucide-react';

export const OwnershipReport: React.FC = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        clientApi.getClients({ limit: 100 }),
        api.get('/assets').catch(() => ({ data: mockDetailedAssets }))
      ]);
      setClients(cRes.data || []);
      setAssets(aRes.data || mockDetailedAssets);
      if (cRes.data && cRes.data.length > 0) {
        setSelectedClientId(cRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeClient = clients.find(c => c.id === selectedClientId);

  return (
    <div className="space-y-6">
      <StickyBar 
        title="Báo Cáo Sở Hữu"
        subtitle="Tổng hợp báo cáo uỷ nhiệm dòng tiền và cấu trúc sở hữu chi tiết cho từng đối tác uỷ thác và tài sản trong hệ thống nhạy cảm."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Selector Panel */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-4">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Chọn Thực Thể Báo Cáo</label>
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

        {/* Report Preview Panel */}
        <div className="lg:col-span-3 space-y-6">
          {activeClient ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
              
              {/* Header with action triggers */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <FileText className="text-[#0097A7]" size={18} />
                  <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                    Bản Xem Trước Báo Cáo Tổng Hợp Cấu Trúc Quyền Sở Hữu
                  </h2>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => window.print()}
                    className="p-1 px-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer size={12} /> In báo cáo
                  </button>
                  <button className="p-1 px-2 bg-[#0097A7] hover:bg-teal-600 rounded text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5 cursor-pointer">
                    <Download size={12} /> Tải định dạng PDF
                  </button>
                </div>
              </div>

              {/* PDF Document Replica Sheet */}
              <div className="p-6 md:p-10 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-950 shadow-inner font-sans text-slate-800 dark:text-slate-300 space-y-8 max-w-4xl mx-auto">
                
                {/* PDF Header block */}
                <div className="text-center space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#0097A7]">PLUTUS CORPORATE & FAMILY TRUST TRUSTEE SYSTEM</p>
                  <h3 className="text-lg font-black uppercase text-slate-950 dark:text-white">BÁO CÁO CẤU TRÚC SỞ HỮU & QUYỀN SỞ HỮU TRỰC THỂ</h3>
                  <div className="text-[10px] text-slate-400 font-mono flex justify-center gap-4">
                    <span>MÃ TÀI LIỆU: PL-REP-{activeClient.clientCode}</span>
                    <span>•</span>
                    <span>NGÀY PHÁT HÀNH: {new Date().toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>

                {/* Section 1: Overview Profile */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-[#0097A7] border-b border-slate-100 dark:border-slate-850 pb-1">I. Thông Tin Trực Bản Đăng Ký</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400 font-medium">Tên khách hàng:</p>
                      <p className="font-bold text-slate-900 dark:text-white">{activeClient.fullName}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Mã đăng ký uỷ thác:</p>
                      <p className="font-mono font-bold text-slate-900 dark:text-white">{activeClient.clientCode}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Lĩnh vực hoạt động chính:</p>
                      <p className="font-bold text-slate-900 dark:text-white">{activeClient.industry || 'Quản lý tài chính hạt nhân & di sản uỷ thác'}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Số điện thoại / Email đăng ký:</p>
                      <p className="font-mono text-slate-900 dark:text-white">{activeClient.phone} / {activeClient.email}</p>
                    </div>
                  </div>
                </div>

                {/* Section 2: Representatives / Leadership */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-[#0097A7] border-b border-slate-100 dark:border-slate-850 pb-1">II. Người Đại Diện Pháp Luật & Ban Điều Hành</h4>
                  <table className="w-full text-left text-xs text-slate-700 dark:text-slate-400">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <th className="pb-1">Họ tên nhân sự</th>
                        <th className="pb-1">Chức vụ uỷ thác</th>
                        <th className="pb-1">CMND/CCCD đăng ký</th>
                        <th className="pb-1">Đại diện pháp lý</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                      {(activeClient.representatives || []).length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-2 text-slate-400 text-center">Chưaa đồng bộ ban lãnh đạo.</td>
                        </tr>
                      ) : (
                        activeClient.representatives.map((rep: any) => (
                          <tr key={rep.id}>
                            <td className="py-2 font-bold text-slate-900 dark:text-white">{rep.fullName}</td>
                            <td className="py-2">{rep.position}</td>
                            <td className="py-2 font-mono">{rep.idNumber || 'N/A'}</td>
                            <td className="py-2">{rep.isLegalRepresentative ? 'Có' : 'Không'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Section 3: Shares Breakdown */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-[#0097A7] border-b border-slate-100 dark:border-slate-850 pb-1">III. Cơ Cấu Cổ Đông & Tỉ Lệ Đóng Góp Sở Hữu</h4>
                  <table className="w-full text-left text-xs text-slate-700 dark:text-slate-400">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <th className="pb-1">Tên cổ đông / Thành viên ủy thác</th>
                        <th className="pb-1 text-right">Tỉ lệ phần trăm %</th>
                        <th className="pb-1 text-right">Vốn góp (VND)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                      {(activeClient.majorShareholders || []).length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-2 text-slate-400 text-center">Chưa khai báo cơ cấu cổ phần.</td>
                        </tr>
                      ) : (
                        activeClient.majorShareholders.map((sh: any) => (
                          <tr key={sh.id}>
                            <td className="py-2 font-bold text-slate-900 dark:text-white">{sh.shareholderName}</td>
                            <td className="py-2 text-right font-bold text-rose-500">{sh.ownershipPercentage}%</td>
                            <td className="py-2 text-right font-mono">{sh.investedAmount ? sh.investedAmount.toLocaleString('vi-VN') + ' VND' : 'N/A'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Section 4: Decision Matrix */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-[#0097A7] border-b border-slate-100 dark:border-slate-850 pb-1">IV. Thể Chế Phê Duyệt Đầu Tư</h4>
                  <div className="p-4 rounded border border-slate-100 dark:border-slate-850 bg-slate-50 dark:bg-slate-950/20 text-xs gap-4 grid grid-cols-2">
                    <div>
                      <p className="text-slate-400">Quy chế tự quyết tối ưu:</p>
                      <p className="font-bold">
                        {activeClient.decisionMaking?.structureType === 'board' ? 'Đồng thuận từ Hội đồng quản trị' : 
                         activeClient.decisionMaking?.structureType === 'family' ? 'Biểu quyết đại hội đồng gia tộc' : 
                         activeClient.decisionMaking?.structureType === 'committee' ? 'Ủy ban phân ban rủi ro' : 'Đơn phương uỷ quyền đại diện'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Hạn mức phê duyệt độc lập tối đa:</p>
                      <p className="font-bold text-teal-600">
                        {activeClient.decisionMaking?.approvalLimit ? activeClient.decisionMaking.approvalLimit.toLocaleString('vi-VN') : '0'} VND
                      </p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="h-64 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
              <p className="text-xs text-slate-400">Không tìm thấy thông tin thực thể khách hàng từ hệ sinh thái uỷ thác.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
