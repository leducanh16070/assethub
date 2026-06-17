import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Search, 
  SlidersHorizontal, 
  AlertTriangle, 
  HelpCircle, 
  Maximize2, 
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  PlayCircle,
  FileSpreadsheet,
  AlertOctagon,
  Download,
  WifiOff,
  RefreshCw
} from 'lucide-react';
import { mockFinancialObligations, FinancialObligation } from './mockData';
import { Card, CardHeader, CardBody, CardFooter } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Table, Thead, Th, Td } from '../../components/common/Table';
import { ObligationForm } from './ObligationForm';
import { useHybridData } from '../../hooks/useHybridData';
import { calculateOfflineDSCR } from '../../services/offlineRiskCalculator';

// Expand list size slightly for nice pagination look & feel
const fullObligations: FinancialObligation[] = [
  ...mockFinancialObligations,
  {
    id: 'ob5',
    category: 'Bảo lãnh Dự án',
    entity: 'Global Dev Corp',
    dueDate: '20/11/2025',
    valueVND: 15300000000,
    status: 'ACTIVE',
    covenantStatus: 'good',
    covenantLabel: 'Tuân thủ tốt'
  },
  {
    id: 'ob6',
    category: 'Trái phiếu Corporate',
    entity: 'Manufacturing Corp',
    dueDate: '11/04/2025',
    valueVND: 220000000000,
    status: 'NEAR_TERM',
    covenantStatus: 'critical',
    covenantLabel: 'Vi phạm mức cảnh báo'
  },
  {
    id: 'ob7',
    category: 'Khoản vay Hạn mức',
    entity: 'Logistics Division',
    dueDate: '30/09/2026',
    valueVND: 50400000000,
    status: 'STANDBY',
    covenantStatus: 'good',
    covenantLabel: 'Chưa kích hoạt'
  },
  {
    id: 'ob8',
    category: 'Khoản vay Trung hạn',
    entity: 'South Region HQ',
    dueDate: '14/02/2028',
    valueVND: 84300000000,
    status: 'ACTIVE',
    covenantStatus: 'good',
    covenantLabel: 'Tuân thủ tốt'
  }
];

export const ObligationsList: React.FC = () => {
  const {
    data: obligations,
    loading: hybridLoading,
    isOfflineMode,
    createItem,
    deleteItem,
    refetch,
  } = useHybridData<any>('obligations', { realtime: true, fallbackData: fullObligations });

  const [filterEntity, setFilterEntity] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    console.log('✅ [ObligationsList] MOUNTED');
    return () => console.log('❌ [ObligationsList] UNMOUNTED');
  }, []);

  const [filterType, setFilterType] = useState('All');
  const [filterRisk, setFilterRisk] = useState<'All' | 'High' | 'Med' | 'Low'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const obligationsWithDSCR = useMemo(() => {
    return calculateOfflineDSCR(obligations);
  }, [obligations]);

  const filteredObligations = useMemo(() => {
    return obligationsWithDSCR.filter((ob) => {
      // Filter by Entity
      if (filterEntity !== 'All' && ob.entity !== filterEntity) return false;
      // Filter by Type
      if (filterType !== 'All' && ob.category !== filterType) return false;
      // Filter by Risk (approximate mapping based on covenant state)
      if (filterRisk !== 'All') {
        if (filterRisk === 'High' && ob.covenantStatus !== 'critical') return false;
        if (filterRisk === 'Med' && ob.covenantStatus !== 'warning') return false;
        if (filterRisk === 'Low' && ob.covenantStatus !== 'good') return false;
      }
      return true;
    });
  }, [obligationsWithDSCR, filterEntity, filterType, filterRisk]);

  const totalPages = Math.ceil(filteredObligations.length / itemsPerPage) || 1;
  const paginatedObligations = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredObligations.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredObligations, currentPage]);

  const handlePageChange = (pageNum: number) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100"
      id="obligations-list-container"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md bg-slate-50/80 dark:bg-slate-900/80">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">
            Bình ổn phơi nhiễm
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Quản lý Nghĩa vụ Tài chính & Công nợ
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Khảo sát hiệu năng chi trả, giám hộ các điều ước pháp lý ràng buộc.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <Button 
            onClick={() => setShowAddModal(true)}
            variant="primary" 
            size="sm" 
            className="font-extrabold uppercase tracking-wide bg-teal-600 border-teal-600 hover:bg-teal-500"
          >
            <Maximize2 size={13} />
            Thêm nghĩa vụ mới
          </Button>
          <Button variant="secondary" size="sm">
            <Download size={14} />
            Xuất file Excel
          </Button>
        </div>
      </div>

      {/* Banner offline mode */}
      {isOfflineMode && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 p-4 rounded-lg flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <WifiOff size={18} className="text-amber-500 animate-pulse" />
            <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Hệ thống đang hoạt động ở chế độ ngoại tuyến (Offline). Tất cả chỉnh sửa sẽ được lưu cục bộ và tự động đồng bộ khi kết nối mạng được khôi phục.
            </span>
          </div>
          <button 
            onClick={() => refetch()} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-550 border border-amber-250 dark:border-amber-800 text-[11px] font-black uppercase text-amber-800 dark:text-amber-400 hover:text-amber-900 rounded cursor-pointer transition-all hover:bg-amber-100 dark:hover:bg-amber-900/40"
          >
            <RefreshCw size={13} className="animate-spin-slow" />
            Thử kết nối lại
          </button>
        </div>
      )}

      {/* Grid: filter and alerts panel */}
      {hybridLoading ? (
        <div className="py-24 text-center space-y-4 col-span-full">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang đối soát danh sách nghĩa vụ thanh toán sắp tới...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Filter Controls */}
        <Card className="lg:col-span-2 shadow-soft hover:border-slate-350 dark:hover:border-slate-700">
          <CardBody className="p-5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-900 pb-2">
              <SlidersHorizontal size={14} className="text-[#0097A7]" />
              Bộ lọc & Công cụ phân tích
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Entity select dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Thực thể (Entity)
                </label>
                <select 
                  value={filterEntity}
                  onChange={(e) => { setFilterEntity(e.target.value); setCurrentPage(1); }}
                  className="w-full text-xs font-semibold p-2.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0097A7]"
                >
                  <option value="All">Tất cả thực thể</option>
                  <option value="South Region HQ">South Region HQ</option>
                  <option value="Global Dev Corp">Global Dev Corp</option>
                  <option value="Logistics Division">Logistics Division</option>
                  <option value="Manufacturing Corp">Manufacturing Corp</option>
                </select>
              </div>

              {/* Type dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Loại nghĩa vụ (Type)
                </label>
                <select 
                  value={filterType}
                  onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
                  className="w-full text-xs font-semibold p-2.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0097A7]"
                >
                  <option value="All">Tất cả loại hình</option>
                  <option value="Khoản vay Hạn mức">Khoản vay Hạn mức</option>
                  <option value="Trái phiếu Corporate">Trái phiếu Corporate</option>
                  <option value="Bảo lãnh Dự án">Bảo lãnh Dự án</option>
                  <option value="Khoản vay Trung hạn">Khoản vay Trung hạn</option>
                </select>
              </div>

              {/* Risk filter buttons */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Mức độ rủi ro (Risk)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['All', 'High', 'Med', 'Low'] as const).map((riskOpt) => (
                    <button
                      key={riskOpt}
                      onClick={() => { setFilterRisk(riskOpt); setCurrentPage(1); }}
                      className={`py-2 px-1 text-[10px] font-black tracking-widest uppercase rounded border transition-all cursor-pointer text-center ${
                        filterRisk === riskOpt
                          ? riskOpt === 'High' ? 'bg-rose-500 border-rose-500 text-white'
                            : riskOpt === 'Med' ? 'bg-amber-500 border-amber-500 text-white'
                            : riskOpt === 'Low' ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'bg-slate-800 border-slate-800 text-white dark:bg-teal-500 dark:border-teal-500 dark:text-slate-900'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      {riskOpt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Right Column: Custom Covenant Warning Alert */}
        <Card className="bg-[#121B2E] border-slate-950 text-slate-100 shadow-lg hover:border-slate-860">
          <CardBody className="p-5 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 text-amber-500 mb-3 block border-b border-slate-800 pb-2.5">
                <AlertTriangle size={18} className="animate-bounce" />
                <span className="text-[10px] font-black tracking-widest uppercase">CẢNH BÁO COVENANTS KHẨN</span>
              </div>
              <p className="text-sm font-black tracking-tight leading-snug">
                Có 02 khoản vay sắp chạm ngưỡng Debt-to-Equity (2.42x so với 2.50x tối thiểu).
              </p>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Các tài khoản này thuộc các nghĩa vụ nợ tại BIDV và VCB chi nhánh miền Nam. Hệ thống AI đề xuất chuyển đổi điều lệ dòng tiền hoặc bổ sung tài sản ròng.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => { setFilterRisk('Med'); setCurrentPage(1); }}
              className="w-full mt-4 py-2.5 text-[11px] font-extrabold uppercase bg-amber-500 hover:bg-amber-600 text-slate-950 border-none tracking-widest"
            >
              Cô lập bản ghi rủi ro
            </Button>
          </CardBody>
        </Card>
      </div>

      {/* Main Obligations List Table */}
      <Card className="shadow-soft hover:shadow-md">
        <CardHeader className="flex justify-between items-center bg-slate-50/20 dark:bg-slate-900/15">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#0097A7] dark:text-teal-400 font-mono">
            DANH SÁCH NGHĨA VỤ TÀI CHÍNH CHI TIẾT
          </h3>
          <span className="text-xs text-slate-400 font-mono font-semibold">
            Phơi nhiễm ròng kiểm duyệt: {filteredObligations.length} nghĩa vụ hợp lệ
          </span>
        </CardHeader>

        <Table>
          <Thead>
            <tr>
              <Th className="px-6 py-4">Phân loại nghĩa vụ</Th>
              <Th className="px-6 py-4">Thực thể</Th>
              <Th className="px-6 py-4 font-mono">Ngày đáo hạn</Th>
              <Th className="px-6 py-4 text-right">Dự thảo giá trị (VND)</Th>
              <Th className="px-6 py-4 text-center">Trạng thái</Th>
              <Th className="px-6 py-4 text-center">Cam kết (Covenants)</Th>
              <Th className="px-6 py-4 text-center">Thao tác</Th>
            </tr>
          </Thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-900/60">
            {paginatedObligations.map((ob) => (
              <tr key={ob.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/20 transition-all duration-200">
                <Td className="px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500">
                      <FileText size={14} />
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {ob.category}
                    </div>
                  </div>
                </Td>
                <Td className="px-6 py-4 text-slate-600 dark:text-slate-350 font-bold">
                  {ob.entity}
                </Td>
                <Td className="px-6 py-4 font-mono font-semibold text-slate-500">
                  {ob.dueDate}
                </Td>
                <Td className="px-6 py-4 text-right font-mono font-black text-slate-900 dark:text-white text-sm" financial>
                  {ob.valueVND.toLocaleString()} BĐ
                </Td>
                <Td className="px-6 py-4 text-center">
                  {ob.status === 'ACTIVE' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      ACTIVE
                    </span>
                  )}
                  {ob.status === 'NEAR_TERM' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/10 text-rose-500 border border-rose-500/20">
                      NEAR TERM
                    </span>
                  )}
                  {ob.status === 'STANDBY' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-slate-400/10 text-slate-500 dark:text-slate-400 border border-slate-300">
                      STANDBY
                    </span>
                  )}
                </Td>
                <Td className="px-6 py-4 text-center">
                  {ob.covenantStatus === 'good' && (
                    <div className="flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                      <ShieldCheck size={14} />
                      <span>{ob.covenantLabel}</span>
                    </div>
                  )}
                  {ob.covenantStatus === 'warning' && (
                    <div className="flex items-center justify-center gap-1.5 text-rose-600 font-bold animate-pulse">
                      <AlertOctagon size={14} />
                      <span>{ob.covenantLabel}</span>
                    </div>
                  )}
                  {ob.covenantStatus === 'critical' && (
                    <div className="flex items-center justify-center gap-1.5 text-slate-400 font-bold">
                      <PlayCircle size={14} />
                      <span>{ob.covenantLabel}</span>
                    </div>
                  )}
                </Td>
                <Td className="px-6 py-4 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <button className="text-[#0097A7] dark:text-teal-400 font-bold hover:underline cursor-pointer">
                      Chi tiết
                    </button>
                    <button 
                      onClick={() => deleteItem(ob.id)}
                      className="text-rose-500 hover:text-rose-600 font-bold hover:underline cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                </Td>
              </tr>
            ))}

            {filteredObligations.length === 0 && (
              <tr>
                <Td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-mono">
                  Không tìm thấy bản ghi nào khớp với điều kiện lọc tài chính ở trên.
                </Td>
              </tr>
            )}
          </tbody>
        </Table>

        {/* Custom Pagination */}
        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4">
          <span className="text-[11px] text-slate-500 font-mono">
            Hiển thị {filteredObligations.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} đến {Math.min(currentPage * itemsPerPage, filteredObligations.length)} trên {filteredObligations.length} bản ghi
          </span>

          <div className="flex gap-2 font-mono">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 border border-slate-200 dark:border-slate-800 rounded hover:bg-slate-105/10 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            
            {[...Array(totalPages)].map((_, index) => {
              const pNum = index + 1;
              return (
                <button
                  key={pNum}
                  onClick={() => handlePageChange(pNum)}
                  className={`px-3 py-1.5 text-xs font-black rounded border cursor-pointer ${
                    currentPage === pNum
                      ? 'bg-slate-950 border-slate-950 text-white dark:bg-teal-500 dark:border-teal-500 dark:text-slate-950'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 border border-slate-200 dark:border-slate-800 rounded hover:bg-slate-105/10 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </CardFooter>
      </Card>
      </>
      )}

      {showAddModal && (
        <ObligationForm
          onClose={() => setShowAddModal(false)}
          onSuccess={(data) => {
            const nextId = `ob-${Date.now()}`;
            createItem({
              id: nextId,
              category: data.category,
              entity: data.entity,
              dueDate: data.dueDate,
              valueVND: data.valueVND || 0,
              status: data.status || 'ACTIVE',
              covenantStatus: data.covenantStatus || 'good',
              covenantLabel: data.covenantLabel || 'Tuân thủ tốt'
            });
            setShowAddModal(false);
          }}
        />
      )}

    </motion.div>
  );
};
export default ObligationsList;
