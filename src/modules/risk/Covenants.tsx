import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  HelpCircle, 
  Download, 
  FileText, 
  Calendar, 
  History, 
  AlertCircle,
  FileCheck,
  Tag,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { mockCovenantMetrics, mockDocuments, mockTransactionEvents } from './mockData';
import { Card, CardHeader, CardBody, CardFooter } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Table, Thead, Th, Td } from '../../components/common/Table';
import { CovenantForm } from './CovenantForm';

import api from '../../services/api';

export const Covenants: React.FC = () => {
  const [pageLoading, setPageLoading] = useState<boolean>(true);
  const [noi, setNoi] = useState<number>(150000);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const [covenantMetrics, setCovenantMetrics] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('covenant_metrics');
      return saved ? JSON.parse(saved) : mockCovenantMetrics;
    } catch {
      return mockCovenantMetrics;
    }
  });

  useEffect(() => {
    localStorage.setItem('covenant_metrics', JSON.stringify(covenantMetrics));
  }, [covenantMetrics]);

  useEffect(() => {
    console.log('✅ [Covenants] MOUNTED');
    return () => console.log('❌ [Covenants] UNMOUNTED');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);
  const [debtService, setDebtService] = useState<number>(100000);
  const [interestExpense, setInterestExpense] = useState<number>(60000);
  const [dscr, setDscr] = useState<number | string>(1.5);
  const [icr, setIcr] = useState<number | string>(2.5);
  const [sandboxLoading, setSandboxLoading] = useState<boolean>(false);

  useEffect(() => {
    setSandboxLoading(true);
    api.post('/risk/calculate-dscr', {
      noi,
      totalDebtService: debtService,
      interestExpense
    })
      .then(res => {
        const data = res.data;
        if (data.success) {
          setDscr(data.results.dscr);
          setIcr(data.results.icr);
        }
        setSandboxLoading(false);
      })
      .catch(err => {
        console.error('Error calculating DSCR/ICR', err);
        setSandboxLoading(false);
      });
  }, [noi, debtService, interestExpense]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100"
      id="covenants-container"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md bg-slate-50/80 dark:bg-slate-900/80">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">
            Bảo chứng pháp lý
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Theo dõi Điều khoản cam kết (Covenants)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Giám hộ tuân thủ hạn mức nọ vay tổng hợp, hệ số thanh khoản và các khế ước pháp lý liên đới.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <Button 
            onClick={() => setShowAddModal(true)}
            className="font-extrabold uppercase bg-teal-600 hover:bg-teal-500 text-white shrink-0"
          >
            + Điều khoản mới
          </Button>
          <Button variant="secondary" size="sm" className="font-extrabold uppercase">
            <FileCheck size={14} />
            Yêu cầu kiểm định
          </Button>
        </div>
      </div>

      {/* Main Grid: Covenants indices on left, Documents on right */}
      {pageLoading ? (
        <div className="py-24 text-center space-y-4 col-span-full">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang đối chiếu chỉ số khế ước tài chính DSCR & ICR...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
        
        {/* Left column: Covenant list */}
        <Card className="lg:col-span-2 shadow-soft hover:shadow-md flex flex-col justify-between">
          <div>
            <CardHeader className="flex justify-between items-center bg-slate-50/20 dark:bg-slate-900/15">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#0097A7] dark:text-teal-400 font-mono">
                Điều khoản cam kết (Covenants)
              </h3>
              <span className="text-[10px] font-mono font-bold text-[#0097A7]">
                Chi tiết
              </span>
            </CardHeader>

            <Table>
              <Thead>
                <tr>
                  <Th className="px-6 py-4">Chỉ số / Điều khoản</Th>
                  <Th className="px-6 py-4 text-center font-mono">Ngưỡng yêu cầu</Th>
                  <Th className="px-6 py-4 text-center">Trạng thái</Th>
                  <Th className="px-6 py-4 text-center">Lần kiểm tra cuối</Th>
                </tr>
              </Thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900/60">
                {covenantMetrics.map((cov) => (
                  <tr key={cov.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all duration-200">
                    <Td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-100 font-sans">
                      {cov.metric}
                    </Td>
                    <Td className="px-6 py-4 text-center font-bold text-slate-900 dark:text-white font-mono" financial>
                      {cov.requirement}
                    </Td>
                    <Td className="px-6 py-4 text-center">
                      {cov.status === 'compliant' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase">
                          Tuân thủ
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/10 text-amber-550 dark:text-amber-400 border border-amber-500/25 uppercase">
                          Cần lưu ý
                        </span>
                      )}
                    </Td>
                    <Td className="px-6 py-4 text-center font-mono text-slate-400 font-medium">
                      {cov.lastChecked}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          <CardFooter className="py-4 text-[10px] text-slate-500 font-mono leading-relaxed bg-slate-50/50 dark:bg-slate-900/20">
            * Hệ thống tự động truy vết dữ liệu tài chính định kỳ từ SAP ERP đầu ngày để cập nhật các chỉ số khế ước trên. Tránh tình trạng chậm nợ phạt do vượt trần định mức tín dụng liên danh.
          </CardFooter>
        </Card>

        {/* Right Column: Files / Documents */}
        <Card className="shadow-soft hover:shadow-md flex flex-col justify-between">
          <CardBody className="p-6 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
                <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FileText size={16} className="text-[#0097A7]" />
                  Hồ sơ Tài liệu
                </h3>
              </div>

              {/* Document Cards */}
              <div className="space-y-3">
                {mockDocuments.map((doc) => (
                  <div 
                    key={doc.id}
                    className="p-3.5 bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded flex items-center justify-between gap-4 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100 dark:border-rose-900/40 shrink-0">
                        <FileText size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate font-sans">
                          {doc.fileName}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {doc.size} • Last Modified: {doc.date}
                        </p>
                      </div>
                    </div>

                    <button className="p-2 text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 rounded-full hover:bg-slate-205/30 hover:shadow-sm border border-transparent hover:border-slate-200 transition-all cursor-pointer">
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-teal-500/5 rounded border border-teal-500/15 text-[10px] text-teal-600 dark:text-teal-400 leading-snug mt-6 font-mono flex items-start gap-2">
              <ShieldCheck size={14} className="shrink-0 mt-0.5" />
              <span>Tất cả hồ sơ pháp lý liên danh và chứng chỉ quỹ an toàn đều được lưu trữ bảo mật dưới định dạng mã hóa cao cấp SHA-256.</span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Interactive Credit Indicators Playground */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm animate-fadeIn">
        <div className="border-b border-slate-100 dark:border-slate-900 pb-4 mb-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">Covenant SandBox / Simulator</span>
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5">
              Hệ thống Thử nghiệm Chỉ số Tín dụng (DSCR & ICR Playground)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Thử nghiệm hệ số khả năng trả nợ (DSCR) và khả năng chi trả phí lãi vay (ICR) để kiểm định ngưỡng khế ước an toàn.
            </p>
          </div>
          <span className="text-[10px] text-teal-500 font-bold bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/15 font-mono">
            LIVE CALCULATION
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase block font-mono">THU NHẬP HOẠT ĐỘNG RÒNG (NOI)</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-mono text-xs">$</span>
              <input
                type="number"
                value={noi}
                onChange={(e) => setNoi(Math.max(0, Number(e.target.value)))}
                className="w-full text-xs font-semibold p-1.5 pl-7 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0097A7] font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase block font-mono">TỔNG NỢ GỐC VÀ LÃI (DEBT SERVICE)</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-mono text-xs">$</span>
              <input
                type="number"
                value={debtService}
                onChange={(e) => setDebtService(Math.max(0, Number(e.target.value)))}
                className="w-full text-xs font-semibold p-1.5 pl-7 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0097A7] font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase block font-mono">CHI PHÍ LÃI VAY (INTEREST EXPENSE)</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-mono text-xs">$</span>
              <input
                type="number"
                value={interestExpense}
                onChange={(e) => setInterestExpense(Math.max(0, Number(e.target.value)))}
                className="w-full text-xs font-semibold p-1.5 pl-7 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0097A7] font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded border border-slate-150 dark:border-slate-850">
            <div className="flex justify-between items-center text-[9px] font-mono">
              <span className="text-slate-450 font-bold uppercase">KẾT QUẢ ĐẦU RA</span>
              {sandboxLoading ? (
                <div className="w-3 h-3 border-2 border-[#0097A7]/20 border-t-[#0097A7] rounded-full animate-spin" />
              ) : (
                <span className="text-teal-500 font-black">● RUNNING</span>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-1.5 font-mono">
              <div>
                <span className="text-[9px] text-slate-400 uppercase block">DSCR:</span>
                <span className={`text-sm font-black ${Number(dscr) < 1.25 ? 'text-rose-500' : 'text-emerald-500'}`}>
                  {typeof dscr === 'number' ? `${dscr.toFixed(2)}x` : dscr}
                </span>
              </div>
              <div className="border-l border-slate-200 dark:border-slate-800 pl-3">
                <span className="text-[9px] text-slate-400 uppercase block">ICR:</span>
                <span className={`text-sm font-black ${Number(icr) < 1.50 ? 'text-rose-500' : 'text-[#0097A7]'}`}>
                  {typeof icr === 'number' ? `${icr.toFixed(2)}x` : icr}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic status assessment */}
        <div className="mt-3 flex items-center gap-2 p-2 bg-slate-50/50 dark:bg-slate-900/40 rounded border border-slate-150/50 dark:border-slate-850 font-mono text-[9px]">
          <span className="font-bold text-slate-500">ĐÁNH GIÁ NHANH SỨC CHỊU ĐỰNG:</span>
          {Number(dscr) < 1.25 || Number(icr) < 1.5 ? (
            <span className="text-rose-600 font-bold">⚠️ CẢNH BÁO: Chỉ số nằm bên ngoài vùng khế ước tối thiểu (Có rủi ro bị thanh lý nghĩa vụ bắt buộc).</span>
          ) : (
            <span className="text-emerald-600 dark:text-emerald-400 font-bold font-sans">✓ AN TOÀN: Đạt trần điều khoản chỉ bảo đảm an toàn tín dụng hiện đới.</span>
          )}
        </div>
      </div>

      {/* Timeline Section: Lịch sử Giao dịch & Sự kiện */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm animate-fadeIn">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-6">
          <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5">
            <History size={16} className="text-[#0097A7]" />
            Lịch sử Giao dịch & Sự kiện bảo lãnh
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Nhật ký hành động khế ước
          </span>
        </div>

        {/* Vertical Timeline */}
        <div className="relative pl-6 space-y-6 before:absolute before:inset-y-0 before:left-2.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {mockTransactionEvents.map((event) => (
            <div key={event.id} className="relative group">
              {/* Point Node Indicator */}
              <div className={`absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full border-2 bg-white dark:bg-slate-950 transition-all duration-300 group-hover:scale-125 ${
                event.status === 'success' ? 'border-emerald-500' : event.status === 'warning' ? 'border-amber-500' : 'border-blue-500'
              }`} />
              
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-150/50 dark:border-slate-850 rounded shadow-xs relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all duration-300">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 font-bold font-mono uppercase tracking-wider rounded border border-slate-200/30">
                      {event.category}
                    </span>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-[#0097A7] transition-colors">
                      {event.title}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-4xl">
                    {event.desc}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 shrink-0 self-start sm:self-center">
                  <Clock size={11} className="text-[#0097A7]" />
                  <span>{event.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </>
      )}

      {showAddModal && (
        <CovenantForm
          onClose={() => setShowAddModal(false)}
          onSuccess={(data) => {
            const nextId = `COV-2026-${String(covenantMetrics.length + 1).padStart(3, '0')}`;
            const newCovenant = {
              id: nextId,
              metric: data.metric,
              requirement: data.requirement,
              status: data.status,
              lastChecked: data.lastChecked
            };
            setCovenantMetrics(prev => [newCovenant, ...prev]);
            setShowAddModal(false);
          }}
        />
      )}

    </motion.div>
  );
};
export default Covenants;
