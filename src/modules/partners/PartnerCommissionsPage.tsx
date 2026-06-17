import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  DollarSign, 
  Settings, 
  Calculator, 
  FileSpreadsheet, 
  Clock, 
  Calendar, 
  Check, 
  X, 
  AlertCircle, 
  FileText, 
  Ban, 
  ArrowRight,
  TrendingUp,
  Percent,
  CheckCircle2,
  HelpCircle,
  TrendingDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Cell 
} from 'recharts';
import api from '../../services/api';

// Sync type to layout outlet context
interface OutletContextType {
  partners: any[];
}

export const PartnerCommissionsPage: React.FC = () => {
  const context = useOutletContext<OutletContextType>();
  const partners = context?.partners || [];

  // Local state tabs
  const [activeTab, setActiveTab] = useState<'config' | 'calc' | 'history' | 'report'>('calc');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // ----------------------------------------------------
  // Tab 1 States: COMMISSION CONFIGS
  // ----------------------------------------------------
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [currentConfig, setCurrentConfig] = useState<any>(null);
  const [configForm, setConfigForm] = useState({
    commissionType: 'percentage_aum',
    rate: 0.5,
    fixedAmount: 5000000,
    currency: 'VND',
    effectiveFrom: new Date().toISOString().split('T')[0],
    effectiveTo: ''
  });

  // Fetch config for selected partner
  useEffect(() => {
    if (!selectedPartnerId) {
      setCurrentConfig(null);
      return;
    }
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/admin/partners/${selectedPartnerId}/commission-config`);
        // If config exists, prefill form, else set default back
        if (res.data) {
          setCurrentConfig(res.data);
          setConfigForm({
            commissionType: res.data.commissionType,
            rate: Number(res.data.rate) || 0,
            fixedAmount: Number(res.data.fixedAmount) || 0,
            currency: res.data.currency || 'VND',
            effectiveFrom: res.data.effectiveFrom ? res.data.effectiveFrom.split('T')[0] : new Date().toISOString().split('T')[0],
            effectiveTo: res.data.effectiveTo ? res.data.effectiveTo.split('T')[0] : ''
          });
        } else {
          setCurrentConfig(null);
          setConfigForm({
            commissionType: 'percentage_aum',
            rate: 0.5,
            fixedAmount: 5000000,
            currency: 'VND',
            effectiveFrom: new Date().toISOString().split('T')[0],
            effectiveTo: ''
          });
        }
      } catch (err: any) {
        console.error('Error fetching partner commission config:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, [selectedPartnerId]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartnerId) {
      setErrorMessage('Vui lòng chọn đối tác trước.');
      return;
    }
    try {
      setSubmitting(true);
      setErrorMessage('');
      setSuccessMessage('');
      const payload = {
        ...configForm,
        rate: Number(configForm.rate),
        fixedAmount: Number(configForm.fixedAmount),
        effectiveTo: configForm.effectiveTo || null
      };

      const res = await api.post(`/admin/partners/${selectedPartnerId}/commission-config`, payload);
      setCurrentConfig(res.data);
      setSuccessMessage('Cập nhật cấu hình hoa hồng thành công!');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Có lỗi xảy ra khi lưu cấu hình.');
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // Tab 2 States: COMMISSION CALCULATOR
  // ----------------------------------------------------
  const [calcPartnerId, setCalcPartnerId] = useState('');
  const [calcMonth, setCalcMonth] = useState(new Date().getMonth() + 1);
  const [calcYear, setCalcYear] = useState(new Date().getFullYear());
  const [calcResult, setCalcResult] = useState<any>(null);
  const [isCalculatedAndSaved, setIsCalculatedAndSaved] = useState(false);

  // Trigger preview calculation
  const handleCalculatePreview = async () => {
    if (!calcPartnerId) {
      alert('Vui lòng chọn đối tác cần tính toán.');
      return;
    }
    try {
      setLoading(true);
      setErrorMessage('');
      setIsCalculatedAndSaved(false);
      const res = await api.post(`/admin/partners/${calcPartnerId}/commissions/calculate`, {
        month: Number(calcMonth),
        year: Number(calcYear),
        save: false
      });
      setCalcResult(res.data);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Không tính toán được. Có thể đối tác này chưa cấu hình cơ chế tính.');
      setCalcResult(null);
    } finally {
      setLoading(false);
    }
  };

  // Save the previewed calculation
  const handleSaveCalculation = async () => {
    if (!calcPartnerId || !calcResult) return;
    try {
      setSubmitting(true);
      setErrorMessage('');
      const res = await api.post(`/admin/partners/${calcPartnerId}/commissions/calculate`, {
        month: Number(calcMonth),
        year: Number(calcYear),
        save: true
      });
      setIsCalculatedAndSaved(true);
      setSuccessMessage(`Đã lưu bản ghi hoa hồng kỳ ${calcMonth}/${calcYear} vào hệ thống!`);
      fetchHistory(); // Refresh history
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Không ghi nhận được kết quả tính toán.');
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // Tab 3 States: COMMISSION HISTORY & LOGS
  // ----------------------------------------------------
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [filterPartner, setFilterPartner] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [selectedCommission, setSelectedCommission] = useState<any>(null);
  const [statusComment, setStatusComment] = useState('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/reports/commissions');
      setHistoryList(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      console.error('Error fetching commission receipt logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: 'paid' | 'cancelled') => {
    try {
      setLoading(true);
      const res = await api.put(`/admin/commissions/${id}/status`, {
        status: newStatus,
        notes: statusComment || (newStatus === 'paid' ? 'Đã duyệt chi thanh toán hoa hồng.' : 'Hủy bỏ chi trả kỳ này.')
      });
      
      // Update local state list
      setHistoryList(prev => prev.map(item => item.id === id ? res.data : item));
      setSelectedCommission(null);
      setStatusComment('');
      setSuccessMessage('Cập nhật trạng thái thanh toán thành công!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Có lỗi xảy ra khi cập nhật trạng thái.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (historyList.length === 0) {
      alert('Không có dữ liệu để xuất.');
      return;
    }
    
    // Header Row with columns
    const headers = ['Mã', 'Đối tác', 'Kỳ tính', 'Tổng AUM giới thiệu', 'Tổng lợi nhuận', 'Hoa hồng thực tính', 'Trạng thái', 'Ngày chi trả', 'Ghi chú'];
    const rows = historyList.map(item => {
      const partnerName = partners.find((p: any) => p.id === item.partnerId)?.name || item.partnerId;
      return [
        item.id,
        partnerName,
        `Tháng ${item.periodMonth}/${item.periodYear}`,
        item.totalAum,
        item.totalProfit,
        item.commissionAmount,
        item.status === 'paid' ? 'Đã thanh toán' : (item.status === 'cancelled' ? 'Đã hủy' : 'Chờ xử lý'),
        item.paidAt ? new Date(item.paidAt).toLocaleDateString('vi-VN') : '',
        item.notes || ''
      ];
    });

    // Generate CSV string with BOM for Excel Vietnamese encoding
    const csvContent = "\uFEFF" + [
      headers.join(','),
      ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ASSET_HUB_HOA_HONG_DOI_TAC_REPORT.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ----------------------------------------------------
  // Tab 4 States: REPORTS & CHARTS
  // ----------------------------------------------------
  // Aggregate payout per month and payouts per partner
  const getAggregatedReportData = () => {
    // 1. Group by month
    const monthlyMap: Record<string, number> = {};
    const partnerMap: Record<string, { name: string, total: number, count: number }> = {};

    historyList.forEach(item => {
      const key = `${item.periodYear}-${String(item.periodMonth).padStart(2, '0')}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + Number(item.commissionAmount);

      const pId = item.partnerId;
      const partnerName = partners.find((p: any) => p.id === pId)?.name || 'Đối tác khác';
      if (!partnerMap[pId]) {
        partnerMap[pId] = { name: partnerName, total: 0, count: 0 };
      }
      partnerMap[pId].total += Number(item.commissionAmount);
      partnerMap[pId].count += 1;
    });

    const monthlyChartData = Object.entries(monthlyMap)
      .map(([period, total]) => ({ period, total }))
      .sort((a, b) => a.period.localeCompare(b.period));

    const partnerSummaryList = Object.entries(partnerMap).map(([id, info]) => ({
      id,
      name: info.name,
      total: info.total,
      count: info.count
    }));

    return { monthlyChartData, partnerSummaryList };
  };

  const { monthlyChartData, partnerSummaryList } = getAggregatedReportData();

  // Filtered History List
  const filteredHistory = historyList.filter(item => {
    if (filterPartner && item.partnerId !== filterPartner) return false;
    if (filterMonth && item.periodMonth !== parseInt(filterMonth)) return false;
    if (filterYear && item.periodYear !== parseInt(filterYear)) return false;
    return true;
  });

  return (
    <div id="commission-module-container" className="space-y-6 animate-fadeIn">
      {/* Alert Banner / Toast fallback */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-teal-600 dark:text-teal-400 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="p-1 hover:bg-teal-500/10 rounded-full">
            <X size={14} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage('')} className="p-1 hover:bg-rose-500/10 rounded-full">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Internal Navigation Menu Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-100/80 dark:bg-slate-900/60 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 w-full md:max-w-max">
        <button
          onClick={() => { setActiveTab('calc'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`flex items-center gap-2 text-xs font-bold py-2 px-4 rounded-xl transition-all ${
            activeTab === 'calc'
              ? 'bg-white dark:bg-slate-950 text-[#0097A7] dark:text-teal-400 shadow-sm border border-slate-200/40 dark:border-slate-800/60'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850'
          }`}
        >
          <Calculator size={14} />
          <span>Tính toán Hoa hồng</span>
        </button>

        <button
          onClick={() => { setActiveTab('history'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`flex items-center gap-2 text-xs font-bold py-2 px-4 rounded-xl transition-all ${
            activeTab === 'history'
              ? 'bg-white dark:bg-slate-950 text-[#0097A7] dark:text-teal-400 shadow-sm border border-slate-200/40 dark:border-slate-800/60'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850'
          }`}
        >
          <Clock size={14} />
          <span>Sổ cái & Lịch sử chi trả</span>
        </button>

        <button
          onClick={() => { setActiveTab('config'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`flex items-center gap-2 text-xs font-bold py-2 px-4 rounded-xl transition-all ${
            activeTab === 'config'
              ? 'bg-white dark:bg-slate-950 text-[#0097A7] dark:text-teal-400 shadow-sm border border-slate-200/40 dark:border-slate-800/60'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850'
          }`}
        >
          <Settings size={14} />
          <span>Cấu hình đối tác</span>
        </button>

        <button
          onClick={() => { setActiveTab('report'); setErrorMessage(''); setSuccessMessage(''); }}
          className={`flex items-center gap-2 text-xs font-bold py-2 px-4 rounded-xl transition-all ${
            activeTab === 'report'
              ? 'bg-white dark:bg-slate-950 text-[#0097A7] dark:text-teal-400 shadow-sm border border-slate-200/40 dark:border-slate-800/60'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850'
          }`}
        >
          <TrendingUp size={14} />
          <span>Báo cáo hoa hồng</span>
        </button>
      </div>

      {loading && (
        <div className="p-12 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest animate-pulse">
          Đang truy xuất thông tin dữ liệu...
        </div>
      )}

      {/* ----------------------------------------------------
          TAB 1: COMMISSION CONFIGS FORM
         ---------------------------------------------------- */}
      {!loading && activeTab === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Partner Selector left block */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 space-y-4 shadow-sm lg:col-span-1">
            <h3 className="text-xs font-black tracking-wider text-[#0097A7] uppercase">DANH SÁCH ĐỐI TÁC</h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Chọn một đối tác trong hệ thống để cấu hình công thức hoặc kiểm tra chính sách hoa hồng hiện tại.
            </p>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {partners.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPartnerId(p.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex flex-col gap-1 font-semibold ${
                    selectedPartnerId === p.id
                      ? 'bg-[#0097A7]/5 border-[#0097A7] text-[#0097A7] dark:bg-teal-500/10 dark:border-teal-400 dark:text-teal-400'
                      : 'bg-slate-50 hover:bg-slate-100/60 dark:bg-slate-900 border-slate-200/50 dark:border-slate-800'
                  }`}
                >
                  <span className="font-bold text-slate-800 dark:text-slate-200">{p.name}</span>
                  <span className="text-[10px] text-slate-400 flex items-center justify-between w-full">
                    <span>{p.type || 'Hợp tác'}</span>
                    <span className="capitalize">{p.status}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Detail & Form right block */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 space-y-6 shadow-sm lg:col-span-2">
            {!selectedPartnerId ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                <Settings size={28} className="text-slate-300 dark:text-slate-700" />
                <p className="text-xs font-semibold text-slate-400">Vui lòng chọn một đối tác từ cột bên trái để bắt đầu cấu hình.</p>
              </div>
            ) : (
              <form onSubmit={handleSaveConfig} className="space-y-6">
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                    Cấu hình chính sách: {partners.find(p => p.id === selectedPartnerId)?.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Thiết lập cách thức và tỷ lệ hoa hồng chi trả định kỳ cho đối tác khi giới thiệu khách hàng mới.
                  </p>
                </div>

                {/* Form Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Commission Type */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Loại hình tính hoa hồng</label>
                    <select
                      className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                      value={configForm.commissionType}
                      onChange={e => setConfigForm({ ...configForm, commissionType: e.target.value })}
                    >
                      <option value="percentage_aum">% Tổng Tài Sản Giới Thiệu (AUM)</option>
                      <option value="percentage_profit">% Lợi nhuận định kỳ mang lại</option>
                      <option value="fixed_amount">Số tiền cố định cố định hàng tháng</option>
                    </select>
                  </div>

                  {/* Currency */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Đơn vị tiền tệ</label>
                    <select
                      className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                      value={configForm.currency}
                      onChange={e => setConfigForm({ ...configForm, currency: e.target.value })}
                    >
                      <option value="VND">VND (Việt Nam Đồng)</option>
                      <option value="USD">USD (Đô la Mỹ)</option>
                    </select>
                  </div>

                  {/* Rate percentage input if percentage chosen */}
                  {configForm.commissionType !== 'fixed_amount' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Tỷ lệ hoa hồng (%) / kỳ</label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-3 pr-8 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-bold"
                          value={configForm.rate}
                          onChange={e => setConfigForm({ ...configForm, rate: parseFloat(e.target.value) || 0 })}
                        />
                        <div className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold pointer-events-none">%</div>
                      </div>
                    </div>
                  )}

                  {/* Fixed Amount input if fixed chosen */}
                  {configForm.commissionType === 'fixed_amount' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Số tiền trả định kỳ (VND)</label>
                      <input
                        type="number"
                        min="0"
                        className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-bold"
                        value={configForm.fixedAmount}
                        onChange={e => setConfigForm({ ...configForm, fixedAmount: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  )}

                  {/* Effective dates */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Hiệu lực từ ngày (Effective From)</label>
                    <input
                      type="date"
                      className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                      value={configForm.effectiveFrom}
                      onChange={e => setConfigForm({ ...configForm, effectiveFrom: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Hiệu lực đến ngày (Bỏ trống nếu vô hạn)</label>
                    <input
                      type="date"
                      className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                      value={configForm.effectiveTo}
                      onChange={e => setConfigForm({ ...configForm, effectiveTo: e.target.value })}
                    />
                  </div>
                </div>

                {/* Form Actions */}
                <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between">
                  <div>
                    {currentConfig ? (
                      <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full uppercase">
                        Đang cấu hình: {currentConfig.commissionType} ({currentConfig.commissionType === 'fixed_amount' ? `${currentConfig.fixedAmount.toLocaleString()} VND` : `${currentConfig.rate}%`})
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-full uppercase">
                        Chưa có chính sách
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-[#0097A7] hover:bg-teal-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-2"
                  >
                    {submitting ? 'Đang cập nhật...' : 'Cập nhật chính sách'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          TAB 2: COMMISSION CALCULATION PANEL
         ---------------------------------------------------- */}
      {!loading && activeTab === 'calc' && (
        <div className="space-y-6">
          {/* Controls Box */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 shadow-sm space-y-4">
            <h3 className="text-xs font-black tracking-wider text-[#0097A7] uppercase">TÍNH TOÁN HOA HỒNG THEO KỲ CHI TRẢ</h3>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-3xl">
              Chọn một đối tác, chọn kỳ tính toán (tháng/năm). Hệ thống sẽ tự động quét toàn bộ khách hàng và tài sản ủy thác liên quan trực tiếp đến đối tác, rà soát chính sách tỷ lệ phần trăm phân hoa hồng tương ứng tại thời điểm hoạt động và kết xuất kỳ hoa hồng.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              {/* Partner Dropdown */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Chọn đối tác</label>
                <select
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#0097A7] font-semibold"
                  value={calcPartnerId}
                  onChange={e => { setCalcPartnerId(e.target.value); setCalcResult(null); }}
                >
                  <option value="">-- Chọn đối tác thụ hưởng --</option>
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Month Selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Tháng tính</label>
                <select
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#0097A7] font-semibold"
                  value={calcMonth}
                  onChange={e => { setCalcMonth(parseInt(e.target.value)); setCalcResult(null); }}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>Tháng {m}</option>
                  ))}
                </select>
              </div>

              {/* Year Selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Năm tính</label>
                <select
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#0097A7] font-semibold"
                  value={calcYear}
                  onChange={e => { setCalcYear(parseInt(e.target.value)); setCalcResult(null); }}
                >
                  {[2025, 2026, 2027, 2028].map(y => (
                    <option key={y} value={y}>Năm {y}</option>
                  ))}
                </select>
              </div>

              {/* Run Trigger */}
              <button
                onClick={handleCalculatePreview}
                className="bg-[#0097A7] hover:bg-teal-600 text-white font-bold text-xs py-2.5 px-6 rounded-xl hover:shadow transition-all flex items-center justify-center gap-2 h-10 w-full"
              >
                <Calculator size={14} />
                <span>Chạy máy tính toán</span>
              </button>
            </div>
          </div>

          {/* Loading preview status */}
          {calcResult && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
              {/* Left Column: Metric Cards / Formula Breakdown */}
              <div className="md:col-span-2 space-y-4">
                <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 shadow-sm space-y-4">
                  <h4 className="text-xs font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase flex items-center gap-2">
                    <FileText size={14} />
                    CHỈ SỐ THAM CHIẾU KỲ {calcMonth}/{calcYear}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* AUM reference */}
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1 hover:border-[#0097A7]/25 duration-150">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Lũy kế AUM giới thiệu</span>
                      <p className="text-xl font-black text-slate-950 dark:text-white">
                        ${(calcResult.totalAum || 0).toLocaleString()}
                      </p>
                      <span className="text-[9px] text-[#0097A7] font-semibold block">Dựa trên data clients thụ hưởng</span>
                    </div>

                    {/* Profit reference */}
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1 hover:border-[#0097A7]/25 duration-150">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Lợi nhuận gộp danh mục</span>
                      <p className="text-xl font-black text-teal-600 dark:text-teal-400">
                        ${(calcResult.totalProfit || 0).toLocaleString()}
                      </p>
                      <span className="text-[9px] text-teal-500/80 font-semibold block">Phát sinh từ P&L tài sản</span>
                    </div>
                  </div>

                  {/* Active Policy Config */}
                  <div className="p-4 rounded-xl bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/20 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-amber-500 uppercase block">CƠ CHẾ ÁP DỤNG TRANG BỊ</span>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {calcResult.configUsed?.commissionType === 'percentage_aum' ? 'Tỷ lệ % AUM giới thiệu' :
                         calcResult.configUsed?.commissionType === 'percentage_profit' ? 'Tỷ lệ % Lợi nhuận định kỳ' : 'Số tiền mặt cố định định kỳ'}
                      </span>
                      <span className="font-mono font-black text-amber-600 dark:text-amber-400">
                        {calcResult.configUsed?.commissionType === 'fixed_amount' 
                          ? `${(calcResult.configUsed?.fixedAmount || 0).toLocaleString()} VND`
                          : `${calcResult.configUsed?.rate || 0}%`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Final Calc Sum and Safe Save */}
              <div className="md:col-span-1">
                <div className="bg-[#0097A7]/5 dark:bg-teal-500/5 p-6 rounded-2xl border border-[#0097A7]/30 dark:border-teal-400/30 h-full flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-[#0097A7] dark:text-teal-400 uppercase tracking-wider block">KẾT QUẢ KẾT XUẤT</span>
                    
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-500 block uppercase">Tổng hoa hồng thực nhận</span>
                      <p className="text-3xl font-black text-slate-900 dark:text-white">
                        {calcResult.commissionAmount.toLocaleString()} <span className="text-xs font-bold text-slate-500">{calcResult.currency || 'VND'}</span>
                      </p>
                    </div>

                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Sẵn sàng ghi nhận kết quả hoa hồng này vào Sổ cái hệ thống và bắt đầu chu kỳ duyệt chi thưởng định kỳ.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {isCalculatedAndSaved ? (
                      <div className="flex items-center gap-1.5 text-xs text-teal-600 dark:text-teal-400 font-bold bg-teal-500/10 p-2.5 rounded-xl justify-center">
                        <Check size={16} />
                        <span>Đã lưu kết quả thành công!</span>
                      </div>
                    ) : (
                      <button
                        onClick={handleSaveCalculation}
                        disabled={submitting}
                        className="w-full bg-[#0097A7] hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-all text-xs flex items-center justify-center gap-2"
                      >
                        {submitting ? 'Đang lưu bản ghi...' : 'Lưu kết quả & Ghi nhận sổ'}
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ----------------------------------------------------
          TAB 3: COMMISSION HISTORY / LOGS
         ---------------------------------------------------- */}
      {!loading && activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 shadow-sm space-y-6">
          {/* Filtering Layout */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">SỔ PHÂN BỔ HOA HỒNG CHI CHIẾN LƯỢC</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Danh sách các khoản hoa hồng đã kết xuất qua từng kỳ theo dõi.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                value={filterPartner}
                onChange={e => setFilterPartner(e.target.value)}
              >
                <option value="">-- Tất cả đối tác --</option>
                {partners.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              <select
                className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                value={filterMonth}
                onChange={e => setFilterMonth(e.target.value)}
              >
                <option value="">- Tất cả tháng -</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={m}>Tháng {m}</option>
                ))}
              </select>

              <select
                className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 focus:outline-none"
                value={filterYear}
                onChange={e => setFilterYear(e.target.value)}
              >
                <option value="">- Tất cả năm -</option>
                {[2025, 2026, 2027, 2028].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>

              <button
                onClick={handleExportCSV}
                className="bg-slate-550/10 text-slate-600 dark:text-slate-350 hover:bg-slate-50 border border-slate-200 dark:border-slate-800 font-bold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5"
              >
                <FileSpreadsheet size={13} />
                <span>Xuất Excel</span>
              </button>
            </div>
          </div>

          {/* History Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-850">
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Đối tác</th>
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Kỳ tính</th>
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Tổng AUM</th>
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Tổng lợi nhuận</th>
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Hoa hồng thực tế</th>
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center">Xử lý hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900/60">
                {filteredHistory.map(item => {
                  const partner = partners.find(p => p.id === item.partnerId);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 text-xs font-semibold">
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                        {partner ? partner.name : item.partnerId}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-bold">
                        Tháng {item.periodMonth}/{item.periodYear}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-500">
                        ${(item.totalAum || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-teal-600 dark:text-teal-400">
                        ${(item.totalProfit || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {Number(item.commissionAmount).toLocaleString()} {item.currency || 'VND'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                          item.status === 'paid' 
                            ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400' 
                            : item.status === 'cancelled'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}>
                          {item.status === 'paid' ? 'Đã chi trả' : item.status === 'cancelled' ? 'Hủy bỏ' : 'Chờ duyệt chi'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {item.status === 'pending' ? (
                          <button
                            onClick={() => setSelectedCommission(item)}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 px-2 py-1 rounded text-[10px] font-bold text-[#0097A7] dark:text-teal-400 transition-all border border-slate-200/50 dark:border-slate-800"
                          >
                            Duyệt chi
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {item.paidAt ? new Date(item.paidAt).toLocaleDateString('vi-VN') : '--'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                      Không tìm thấy bản ghi tính hoa hồng nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          TAB 4: REPORTS & CHARTS VISUALIZATION
         ---------------------------------------------------- */}
      {!loading && activeTab === 'report' && (
        <div className="space-y-6">
          {/* Top Analytical Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-950 p-4.5 rounded-2xl border border-slate-200/60 dark:border-slate-850 space-y-1 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">Tổng hoa hồng lũy kế</span>
              <p className="text-2xl font-black text-slate-950 dark:text-white">
                {historyList.filter(item => item.status !== 'cancelled').reduce((sum, item) => sum + Number(item.commissionAmount), 0).toLocaleString()} <span className="text-xs">VND</span>
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4.5 rounded-2xl border border-slate-200/60 dark:border-slate-850 space-y-1 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">Đã hoàn tất chi trả</span>
              <p className="text-2xl font-black text-teal-600 dark:text-teal-400">
                {historyList.filter(item => item.status === 'paid').reduce((sum, item) => sum + Number(item.commissionAmount), 0).toLocaleString()} <span className="text-xs">VND</span>
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4.5 rounded-2xl border border-slate-200/60 dark:border-slate-850 space-y-1 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">Chờ thanh toán (Pending)</span>
              <p className="text-2xl font-black text-amber-500">
                {historyList.filter(item => item.status === 'pending').reduce((sum, item) => sum + Number(item.commissionAmount), 0).toLocaleString()} <span className="text-xs">VND</span>
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4.5 rounded-2xl border border-slate-200/60 dark:border-slate-850 space-y-1 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">Số đối tác hưởng hoa hồng</span>
              <p className="text-2xl font-black text-[#0097A7] dark:text-teal-400">
                {new Set(historyList.map(item => item.partnerId)).size} <span className="text-xs">Đơn vị</span>
              </p>
            </div>
          </div>

          {/* Visual Bar Chart Payout Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 shadow-sm space-y-4 lg:col-span-2">
              <div>
                <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase block">XU HƯỚNG CHI TRẢ THEO KỲ THÁNG</h4>
              </div>

              {monthlyChartData.length > 0 ? (
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#64748b' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                      <Tooltip 
                        contentStyle={{ fontSize: 11, fontWeight: 'bold', borderRadius: 8, border: 'none', background: '#0f172a', color: '#fff' }}
                        formatter={(value) => [`${Number(value).toLocaleString()} VND`, 'Chi trả']}
                      />
                      <Bar dataKey="total" fill="#0097A7" radius={[4, 4, 0, 0]}>
                        {monthlyChartData.map((e, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0097A7' : '#00acc1'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[260px] text-slate-400 text-xs font-bold uppercase tracking-widest leading-loose">
                  Chưa có dữ liệu đồ thị xu hướng hoa hồng.
                </div>
              )}
            </div>

            {/* Pivot table grouping by partner summary matrix */}
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-850 shadow-sm space-y-4 lg:col-span-1">
              <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase block">CHI TIẾT PHÂN BỔ ĐỐI TÁC</h4>
              
              <div className="divide-y divide-slate-100 dark:divide-slate-900/60 overflow-y-auto max-h-[260px] pr-1">
                {partnerSummaryList.map(pSummary => (
                  <div key={pSummary.id} className="py-3 flex items-center justify-between gap-2 text-xs font-semibold">
                    <div className="space-y-0.5 max-w-[65%]">
                      <p className="font-bold text-slate-850 dark:text-slate-200 truncate">{pSummary.name}</p>
                      <span className="text-[10px] text-slate-400">{pSummary.count} kỳ tính toán</span>
                    </div>
                    <p className="font-mono font-black text-slate-950 dark:text-white text-right">
                      {pSummary.total.toLocaleString()} đ
                    </p>
                  </div>
                ))}

                {partnerSummaryList.length === 0 && (
                  <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                    Chưa có đối tác thụ hưởng.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QUICK APPROVAL STATUS MUTATION DIALOG MODAL */}
      {selectedCommission && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-850 shadow-xl max-w-md w-full space-y-6 animate-scaleIn">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">KẾT CHUYỂN DUYỆT CHI HOA HỒNG</h3>
              <button 
                onClick={() => { setSelectedCommission(null); setStatusComment(''); }} 
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full text-slate-400"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Thụ hưởng:</span>
                  <span className="font-black text-slate-800 dark:text-slate-200">
                    {partners.find(p => p.id === selectedCommission.partnerId)?.name || selectedCommission.partnerId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-bold">Kỳ hạn chi trả:</span>
                  <span className="font-bold text-slate-850 dark:text-slate-200">
                    Tháng {selectedCommission.periodMonth}/{selectedCommission.periodYear}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200/50 dark:border-slate-800/40 pt-2 font-bold">
                  <span className="text-slate-400">Tổng số tiền:</span>
                  <span className="font-mono text-sm font-black text-teal-600">
                    {Number(selectedCommission.commissionAmount).toLocaleString()} VND
                  </span>
                </div>
              </div>

              {/* Text notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">Ghi chú xác minh thanh toán</label>
                <textarea
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] h-20 placeholder-slate-400 font-semibold"
                  placeholder="Nhập mã tham chiếu chuyển khoản ngân hàng hoặc lý do hủy bỏ..."
                  value={statusComment}
                  onChange={e => setStatusComment(e.target.value)}
                />
              </div>
            </div>

            {/* Actions for Modal */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleUpdateStatus(selectedCommission.id, 'cancelled')}
                className="flex-1 bg-rose-500/10 hover:bg-rose-550/15 border border-rose-500/30 text-rose-500 font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <Ban size={14} />
                <span>Từ chối / Hủy</span>
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedCommission.id, 'paid')}
                className="flex-1 bg-teal-500 text-white hover:bg-teal-600 font-bold text-xs py-3 rounded-xl shadow transition-all flex items-center justify-center gap-1.5"
              >
                <Check size={14} />
                <span>Duyệt đã chuyển</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
