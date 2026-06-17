import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Building, 
  TrendingUp, 
  History, 
  ShieldAlert, 
  MoreHorizontal, 
  User, 
  Activity, 
  CheckCircle, 
  Smartphone, 
  Calendar,
  AlertCircle,
  Phone,
  FileText,
  Users,
  Compass,
  Plus,
  Coins,
  Percent,
  Calculator,
  Settings,
  Trash2,
  Edit3,
  Save,
  Info,
  RefreshCw
} from 'lucide-react';
import { mockClients, ClientDecisionMaker, ClientOwnedAsset } from '../../mock/clientData';
import { clientApi } from './clientApi';

export const ClientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Find client, fall back to default
  const client = mockClients.find(c => c.id === id) || mockClients[0];

  const [fromDate, setFromDate] = React.useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1); // Default is last month
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = React.useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);

  // --- Dynamic Fee & Tax Reporting states ---
  const [reportPeriod, setReportPeriod] = React.useState<string>('2026-05');
  const [reportData, setReportData] = React.useState<any>(null);
  const [feeConfigs, setFeeConfigs] = React.useState<any[]>([]);
  const [taxConfigs, setTaxConfigs] = React.useState<any[]>([]);
  const [isLoadingReport, setIsLoadingReport] = React.useState<boolean>(false);
  const [isSavingFeeConfig, setIsSavingFeeConfig] = React.useState<boolean>(false);
  const [isSavingTaxConfig, setIsSavingTaxConfig] = React.useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = React.useState<'report' | 'fee-configs' | 'tax-configs'>('report');

  // Fee Config Form states
  const [editFeeId, setEditFeeId] = React.useState<string | null>(null);
  const [editFeeRate, setEditFeeRate] = React.useState<string>('1.5');
  const [editFeeAssetType, setEditFeeAssetType] = React.useState<string>('Tất cả');
  const [editFeeNotes, setEditFeeNotes] = React.useState<string>('');

  // Tax Config Form states
  const [editTaxId, setEditTaxId] = React.useState<string | null>(null);
  const [editTaxRate, setEditTaxRate] = React.useState<string>('10.0');
  const [editTaxAssetType, setEditTaxAssetType] = React.useState<string>('Tất cả');
  const [editTaxIncomeType, setEditTaxIncomeType] = React.useState<string>('Vận hành');
  const [editTaxNotes, setEditTaxNotes] = React.useState<string>('');

  // Currency utility formatting
  const formatCurrencyValue = (val: number) => {
    if (val === 0) return '$0';
    // If the value is in billions/millions VND scale (from database)
    if (val > 10000000) {
      if (val >= 1000000000) {
        return `${(val / 1000000000).toLocaleString(undefined, { maximumFractionDigits: 2 })}B ₫`;
      }
      return `${val.toLocaleString()} ₫`;
    } else {
      // If the value is in USD scale (from mockClients on frontend)
      if (val >= 1000000) {
        return `$${(val / 1000000).toLocaleString(undefined, { maximumFractionDigits: 2 })}M`;
      }
      return `$${val.toLocaleString()}`;
    }
  };

  // Fetch report calculations dynamically (or use detailed fallback math if server is offline)
  const fetchReportData = React.useCallback(async (selectedPeriod: string) => {
    if (!id) return;
    setIsLoadingReport(true);
    try {
      const data = await clientApi.getFeeTaxReport(id, selectedPeriod);
      setReportData(data);
    } catch (error) {
      console.warn('API error fetching report, using offline fallback calculation:', error);
      // Fallback calculation in frontend matching business formula
      const totalAUMVal = client.ownedAssets.reduce((sum, a) => sum + (a.value || 0), 0);
      const standardRate = id === 'vinh-thinh' ? 1.5 : id === 'elysium' ? 2.0 : 1.8;
      const annualF = totalAUMVal * (standardRate / 100);
      const monthlyF = annualF / 12;

      // Simulate asset profit and taxes per asset
      const calcsPerAsset = client.ownedAssets.map((asset) => {
        const simulatedProfit = asset.yieldPct > 0 
          ? (asset.value * (asset.yieldPct / 100) / 12) 
          : (asset.value * 0.005); // fallback estimate: 0.5% monthly return
        const catName = asset.category as string;
        const rate = catName === 'Bất động sản' ? 10.0 : (catName === 'Chứng khoán' || catName.includes('Chứng khoán')) ? 5.0 : 10.0;
        const taxAmount = simulatedProfit > 0 ? (simulatedProfit * rate / 100) : 0;
        return {
          assetId: asset.id,
          assetName: asset.name,
          assetType: asset.category,
          period: selectedPeriod + '-01',
          revenue: simulatedProfit * 1.25,
          expense: simulatedProfit * 0.25,
          profit: simulatedProfit,
          taxRate: rate,
          taxAmount,
          notes: 'Mặc định hệ thống'
        };
      });

      const totalT = calcsPerAsset.reduce((sum, item) => sum + item.taxAmount, 0);

      setReportData({
        clientId: id,
        clientName: client.name,
        period: selectedPeriod + '-01',
        aum: totalAUMVal,
        feeSummary: {
          configsCalculated: [
            {
              config: { id: 'fallback-cfg', clientId: id, assetType: 'Tất cả', feeRate: standardRate, period: 'annually', notes: 'Cấu hình tiêu chuẩn' },
              basisAum: totalAUMVal,
              annualAmount: annualF,
              monthlyAmount: monthlyF
            }
          ],
          totalMonthlyFee: monthlyF
        },
        taxSummary: {
          calculationsPerAsset: calcsPerAsset,
          totalMonthlyTax: totalT
        },
        consolidatedNet: (calcsPerAsset.reduce((sum, a) => sum + a.profit, 0) - monthlyF - totalT),
        isFallback: true
      });
    } finally {
      setIsLoadingReport(false);
    }
  }, [id, client]);

  // Fetch active fee and tax configs
  const fetchConfigs = React.useCallback(async () => {
    if (!id) return;
    try {
      const fees = await clientApi.getFeeConfigs(id);
      setFeeConfigs(fees);
    } catch (error) {
      console.warn('API error fetching configs, using offline configs:', error);
      const standardRate = id === 'vinh-thinh' ? 1.5 : id === 'elysium' ? 2.0 : 1.8;
      const type = id === 'elysium' ? 'Bất động sản' : 'Tất cả';
      setFeeConfigs([
        {
          id: 'fallback-fee-cfg',
          clientId: id,
          assetType: type,
          feeRate: standardRate,
          period: 'annually',
          notes: 'Phí quản lý chuẩn (Offline)'
        }
      ]);
    }

    try {
      const taxes = await clientApi.getTaxConfigs();
      setTaxConfigs(taxes);
    } catch (error) {
      setTaxConfigs([
        { id: 'tax-1', assetType: 'Bất động sản', incomeType: 'Vận hành', taxRate: 10.0, notes: 'Thuế vận hành BĐS' },
        { id: 'tax-2', assetType: 'Chứng khoán', incomeType: 'Cổ tức', taxRate: 5.0, notes: 'Thuế cổ tức' },
        { id: 'tax-3', assetType: 'Năng lượng tái tạo', incomeType: 'Vận hành', taxRate: 10.0, notes: 'Thuế năng lượng tái tạo' },
        { id: 'tax-4', assetType: 'Tất cả', incomeType: 'Tất cả', taxRate: 20.0, notes: 'Thuế thu nhập doanh nghiệp tiêu chuẩn' }
      ]);
    }
  }, [id]);

  React.useEffect(() => {
    fetchReportData(reportPeriod);
    fetchConfigs();
  }, [id, reportPeriod, fetchReportData, fetchConfigs]);

  // Management Fee Config handlers
  const handleSaveFeeConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setIsSavingFeeConfig(true);
    try {
      await clientApi.saveFeeConfig(id, {
        id: editFeeId || undefined,
        assetType: editFeeAssetType,
        feeRate: parseFloat(editFeeRate) || 1.5,
        period: 'annually',
        notes: editFeeNotes
      });
      fetchConfigs();
      fetchReportData(reportPeriod);
      // Reset edit state
      setEditFeeId(null);
      setEditFeeRate('1.5');
      setEditFeeAssetType('Tất cả');
      setEditFeeNotes('');
    } catch (err) {
      console.error('Error saving fee config:', err);
    } finally {
      setIsSavingFeeConfig(false);
    }
  };

  const handleDeleteFeeConfig = async (configId: string) => {
    if (!id || !window.confirm('Bạn có chắc chắn muốn xóa cấu hình phí này?')) return;
    try {
      await clientApi.deleteFeeConfig(id, configId);
      fetchConfigs();
      fetchReportData(reportPeriod);
    } catch (err) {
      console.error('Error deleting fee config:', err);
    }
  };

  // Tax Config handlers
  const handleSaveTaxConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingTaxConfig(true);
    try {
      await clientApi.saveTaxConfig({
        id: editTaxId || undefined,
        assetType: editTaxAssetType,
        incomeType: editTaxIncomeType,
        taxRate: parseFloat(editTaxRate) || 10.0,
        notes: editTaxNotes
      });
      fetchConfigs();
      fetchReportData(reportPeriod);
      setEditTaxId(null);
      setEditTaxRate('10.0');
      setEditTaxAssetType('Tất cả');
      setEditTaxIncomeType('Vận hành');
      setEditTaxNotes('');
    } catch (err) {
      console.error('Error saving tax config:', err);
    } finally {
      setIsSavingTaxConfig(false);
    }
  };

  const handleDeleteTaxConfig = async (taxId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa biểu thuế này?')) return;
    try {
      await clientApi.deleteTaxConfig(taxId);
      fetchConfigs();
      fetchReportData(reportPeriod);
    } catch (err) {
      console.error('Error deleting tax config:', err);
    }
  };

  const handleExportPdf = async () => {
    if (!id) return;
    setIsGenerating(true);
    setExportError(null);
    try {
      const blob = await clientApi.generatePdfReport(id, fromDate, toDate);
      
      // Trigger native download
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bao-cao-tai-san-${client.id || id}-${fromDate}-to-${toDate}.pdf`);
      document.body.appendChild(link);
      link.click();
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Lỗi khi xuất PDF:', err);
      setExportError(err.message || 'Không thể tạo tệp PDF do lỗi hệ thống.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Allocation Colors mapping helper
  const getAllocationColor = (category: string) => {
    switch (category) {
      case 'realEstate': return 'bg-teal-500';
      case 'equities': return 'bg-emerald-500';
      case 'privateDebt': return 'bg-blue-500';
      case 'alternatives': return 'bg-amber-500';
      case 'liquidity': return 'bg-slate-400';
      default: return 'bg-slate-500';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <Phone size={14} className="text-teal-500" />;
      case 'report':
        return <FileText size={14} className="text-blue-500" />;
      case 'agreement':
        return <CheckCircle size={14} className="text-emerald-500" />;
      case 'meeting':
        return <Users size={14} className="text-amber-500" />;
      default:
        return <Activity size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* 1. Client Premium Dossier Summary Header */}
      <div className="p-8 md:p-10 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-all duration-250 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-4 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-md font-mono select-none">
              {client.segment}
            </span>
            <span className="text-[10px] font-mono tracking-wider font-bold text-slate-400 dark:text-slate-500 uppercase">
              Mã: {client.code || client.clientCode}
            </span>
            {(client.taxCode || client.tax_code) && (
              <span className="text-[10px] font-mono tracking-wider font-bold bg-teal-500/15 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 border border-teal-580/10 rounded px-2 py-0.5">
                MST: {client.taxCode || client.tax_code}
              </span>
            )}
          </div>

          <h2 className="text-2xl md:text-3.5xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-none">
            {client.name}
          </h2>

          <p className="text-slate-505 dark:text-slate-400 text-xs md:text-sm leading-relaxed font-normal">
            {client.description}
          </p>
        </div>

        {/* Global Total Assets Under Management widget */}
        <div className="text-left py-4 px-6 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 shrink-0 self-start lg:self-center min-w-[240px]">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Tổng tài sản quản lý (AUM)
          </span>
          <div className="text-3xl font-black text-slate-900 dark:text-white tracking-wider mt-1.5 font-sans">
            {client.aumFormatted}
          </div>
          <p className="text-[10px] font-bold text-emerald-500 flex items-center gap-1 mt-2 font-mono">
            <TrendingUp size={12} />
            +{client.aumGrowthPct}% so với Quý trước
          </p>
        </div>
      </div>

      {/* 2. Double Horizontal Blocks: AUM Strategic Allocation vs Interaction Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Deep Strategic Asset Allocation details with specific indicators (Spans 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-6">
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Phân phối tài sản chiến lược
                </h3>
              </div>

              {/* Multi Category Custom progress visualization */}
              <div className="space-y-5">
                {/* Visual combined bar */}
                <div className="h-4 rounded-full bg-slate-100 dark:bg-slate-900 overflow-hidden flex">
                  {Object.entries(client.allocation).map(([key, value]) => {
                    const widthPct = `${value}%`;
                    return value > 0 ? (
                      <div 
                        key={key} 
                        style={{ width: widthPct }} 
                        className={`${getAllocationColor(key)} h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
                        title={`${key.toUpperCase()}: ${value}%`}
                      />
                    ) : null;
                  })}
                </div>

                {/* Sub Categorized numerical blocks representing strategic indicators */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  {[
                    { key: 'realEstate', label: 'REAL ESTATE', pct: client.allocation.realEstate },
                    { key: 'equities', label: 'EQUITIES', pct: client.allocation.equities },
                    { key: 'privateDebt', label: 'PRIVATE DEBT', pct: client.allocation.privateDebt },
                    { key: 'alternatives', label: 'ALTERNATIVES', pct: client.allocation.alternatives },
                    { key: 'liquidity', label: 'LIQUIDITY', pct: client.allocation.liquidity }
                  ].map(item => (
                    <div key={item.key} className="text-left space-y-1 p-2 bg-slate-50/50 dark:bg-slate-900/20 rounded-xl border border-slate-100 dark:border-slate-900/40">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${getAllocationColor(item.key)}`} />
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-sm font-black text-slate-950 dark:text-white font-sans block pt-0.5">
                        {item.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Strategic Indicators matched with the specification screenshot */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-900 pt-6 mt-8">
              <div className="text-left">
                <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Rủi ro hệ thống
                </span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                  {client.systemicRisk}
                </p>
              </div>

              <div className="text-left">
                <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Thanh khoản 30 ngày
                </span>
                <p className="text-base font-extrabold text-[#0097A7] dark:text-teal-400 mt-1 font-mono">
                  ${client.liquidity30Days}
                </p>
              </div>

              <div className="text-left">
                <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Biến động mục tiêu
                </span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-1 font-mono">
                  {client.targetVolatility}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Chronological Interaction Timeline (Spans 1 col) */}
        <div className="lg:col-span-1">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Lịch sử tương tác
                </h3>
                <button className="text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 cursor-pointer p-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
                  <Plus size={16} />
                </button>
              </div>

              {/* Vertical timeline items */}
              <div className="relative border-l border-slate-200 dark:border-slate-800 pl-4 space-y-6 py-2">
                {client.timeline.map((event, index) => (
                  <div key={index} className="relative group text-left">
                    {/* Visual Dot */}
                    <span className="absolute -left-[23px] top-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {getEventIcon(event.type)}
                    </span>
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                          {event.date} {event.time && `• ${event.time}`}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0097A7] transition-colors leading-tight">
                        {event.title}
                      </h4>
                      <p className="text-[11px] text-slate-405 dark:text-slate-450 leading-relaxed font-normal">
                        {event.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button className="w-full mt-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#0097A7] dark:hover:border-teal-400/50 hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-450 cursor-pointer">
              Xem tất cả tương tác
            </button>
          </div>
        </div>
      </div>

      {/* 3. Decision snapshot and Risk Spectrum section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left side: Decision structures */}
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
            <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Cấu trúc ra quyết định
            </h3>
            <button 
              onClick={() => navigate(`/clients/decision/${client.id}`)}
              className="text-[#0097A7] hover:text-[#00838F] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Xem Sơ Đồ
            </button>
          </div>

          <div className="space-y-4">
            {client.decisionMakers.map((maker, idx) => (
              <div 
                key={idx} 
                className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-900/10 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-500 dark:text-slate-400 border border-slate-200/40 dark:border-slate-700/40">
                    {maker.initials}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-950 dark:text-white">{maker.name}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">{maker.role}</p>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase font-mono border ${
                  maker.authority === 'Veto Power'
                    ? 'bg-slate-950 text-white border-transparent dark:bg-slate-800 dark:border-slate-700'
                    : maker.authority === 'Executor'
                    ? 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-350 border-slate-200 dark:border-slate-800'
                    : 'bg-slate-100/60 text-slate-500 dark:bg-slate-900/50 dark:text-slate-450 border-slate-200/60 dark:border-slate-850'
                }`}>
                  {maker.authority}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right side: Premium Risk Spectrum container */}
        <div className="p-6 md:p-8 rounded-3xl bg-[#0a0f1d] text-white border border-slate-800/30 shadow-sm flex flex-col justify-between min-h-[280px]">
          <div className="space-y-1">
            <span className="text-[9px] font-black tracking-widest text-[#0097A7] uppercase">
              RISK SPECTRUM
            </span>
            <h3 className="text-xl md:text-2xl font-semibold tracking-tight leading-relaxed max-w-sm">
              {client.riskText.replaceAll('tăng trưởng mạnh', '✈️ tăng trưởng mạnh')}
            </h3>
          </div>

          {/* Interactive Styled Slider bar representation */}
          <div className="space-y-4 py-4">
            <div className="relative pt-1">
              <div className="overflow-hidden h-1.5 text-xs flex rounded bg-slate-800">
                <div 
                  style={{ width: `${client.riskSliderPosition}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-teal-500 to-[#0097A7] rounded-full transition-all duration-300"
                />
              </div>
              
              {/* Slider thumb marker placement */}
              <div 
                style={{ left: `calc(${client.riskSliderPosition}% - 6px)` }} 
                className="absolute top-0 w-3 h-3 rounded-full bg-white border-2 border-[#0097A7] shadow-md transition-all duration-300"
              />
            </div>

            <div className="flex justify-between items-center text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              <span>CONSERVATIVE</span>
              <span>AGGRESSIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* --- MANAGEMENT FEE & TAX ACCOUNTING HUB --- */}
      <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 space-y-6">
        
        {/* Header Title with Sub-tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 gap-4">
          <div className="space-y-1 text-left">
            <h3 className="text-xs font-black tracking-widest text-[#0097A7] dark:text-teal-400 uppercase flex items-center gap-2">
              <Calculator size={14} /> Phí Quản Lý & Thuế Đầu Tư Định Kỳ
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Tính tự động phí quản lý AUM và nghĩa vụ thuế dựa trên lợi nhuận hoạt động đầu tư theo từng kỳ báo cáo.
            </p>
          </div>

          {/* Tab toggle buttons */}
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl self-start lg:self-center">
            <button
              onClick={() => setActiveSubTab('report')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase cursor-pointer ${
                activeSubTab === 'report'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Báo cáo kỳ
            </button>
            <button
              onClick={() => setActiveSubTab('fee-configs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase cursor-pointer ${
                activeSubTab === 'fee-configs'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Cấu hình phí
            </button>
            <button
              onClick={() => setActiveSubTab('tax-configs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase cursor-pointer ${
                activeSubTab === 'tax-configs'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Cấu hình thuế
            </button>
          </div>
        </div>

        {/* TAB 1: CALCULATION REPORT */}
        {activeSubTab === 'report' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Period Selection Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/40">
              <div className="flex items-center gap-3">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-505 uppercase tracking-widest">
                  KỲ BÁO CÁO:
                </label>
                <select
                  value={reportPeriod}
                  onChange={(e) => setReportPeriod(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="2026-05">Tháng 5/2026 (Kỳ hiện tại)</option>
                  <option value="2026-06">Tháng 6/2026</option>
                  <option value="2026-04">Tháng 4/2026</option>
                  <option value="2025-12">Tháng 12/2025</option>
                </select>
              </div>

              {isLoadingReport && (
                <div className="flex items-center gap-2 text-xs text-slate-405">
                  <RefreshCw size={14} className="animate-spin text-[#0097A7] dark:text-teal-400" /> Đang tính toán dữ liệu...
                </div>
              )}
            </div>

            {reportData ? (
              <div className="space-y-6 text-left">
                
                {/* Consolidated Summary Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-900 bg-slate-50/30 dark:bg-slate-900/10 text-left">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">AUM Tính Phí</span>
                    <div className="text-xl font-black text-slate-950 dark:text-white mt-1 font-sans">{formatCurrencyValue(reportData.aum)}</div>
                    <p className="text-[9px] text-slate-400 mt-1">Cơ sở tài sản đầu tư ủy thác</p>
                  </div>

                  <div className="p-4 rounded-2xl border border-teal-500/10 bg-teal-500/5 text-left">
                    <span className="text-[9px] font-bold text-[#0097A7] dark:text-teal-400 uppercase tracking-widest">Phí quản lý kỳ (Tháng)</span>
                    <div className="text-xl font-black text-[#0097A7] dark:text-teal-400 mt-1 font-sans">
                      {formatCurrencyValue(reportData.feeSummary?.totalMonthlyFee || 0)}
                    </div>
                    <p className="text-[9px] text-[#0097A7]/75 dark:text-teal-405 mt-1">
                      Công thức: AUM * 1.5% / 12 tháng
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-rose-500/10 bg-rose-500/5 text-left">
                    <span className="text-[9px] font-bold text-rose-500 dark:text-rose-450 uppercase tracking-widest">Thuế Thu Nhập Kỳ</span>
                    <div className="text-xl font-black text-rose-500 dark:text-rose-400 mt-1 font-sans">
                      {formatCurrencyValue(reportData.taxSummary?.totalMonthlyTax || 0)}
                    </div>
                    <p className="text-[9px] text-rose-500/75 dark:text-rose-455 mt-1">Áp dụng theo từng loại tài sản</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900 dark:bg-slate-950 border border-slate-800 text-white text-left">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Lợi Nhuận Sau Khấu Trừ</span>
                    <div className="text-xl font-black text-emerald-400 mt-1 font-sans">{formatCurrencyValue(reportData.consolidatedNet || 0)}</div>
                    <p className="text-[9px] text-slate-450 mt-1">Lợi nhuận trừ phí & nghĩa vụ thuế</p>
                  </div>

                </div>

                {/* Expanded Columns: Fee list vs Tax list */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  
                  {/* Left: Management Fee Calculation breakdown */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-left flex items-center gap-1.5">
                      <Coins size={14} className="text-teal-500" /> BÁO CÁO PHÍ QUẢN LÝ (AUM * fee_rate)
                    </h4>

                    <div className="space-y-3">
                      {reportData.feeSummary?.configsCalculated?.map((item: any, idx: number) => (
                        <div key={idx} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-left space-y-2 bg-slate-50/20 dark:bg-slate-900/10">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900 dark:text-white-85 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200/50 dark:border-slate-800/20">
                              Phân hệ: {item.config.assetType}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-500 dark:text-teal-400 text-[10px] font-bold font-mono">
                              Biểu phí: {item.config.feeRate}% / năm
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                            <div>
                              <span className="text-slate-400 dark:text-slate-500">Cơ sở AUM tính:</span>
                              <p className="font-extrabold text-slate-800 dark:text-slate-300 font-sans mt-0.5">{formatCurrencyValue(item.basisAum)}</p>
                            </div>
                            <div>
                              <span className="text-slate-400 dark:text-slate-500">Phí quản lý kỳ này:</span>
                              <p className="font-extrabold text-[#0097A7] dark:text-teal-400 font-sans mt-0.5">{formatCurrencyValue(item.monthlyAmount)}</p>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 italic mt-1 border-t border-slate-100/50 dark:border-slate-900/50 pt-1.5">
                            Chi chú: {item.config.notes || 'Hợp đồng ủy thác chính thức.'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Tax calculation breakdown */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-left flex items-center gap-1.5">
                      <Percent size={14} className="text-rose-500" /> BÁO CÁO THUẾ SỞ HỮU (Lợi nhuận * tax_rate)
                    </h4>

                    <div className="space-y-3">
                      {reportData.taxSummary?.calculationsPerAsset?.length > 0 ? (
                        reportData.taxSummary.calculationsPerAsset.map((item: any, idx: number) => (
                          <div key={idx} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-900 text-left space-y-2 bg-slate-50/20 dark:bg-slate-900/10">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-xs font-bold text-slate-900 dark:text-white block">{item.assetName}</span>
                                <span className="text-[9px] uppercase tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-405 dark:text-slate-450 px-1.5 py-0.5 rounded mt-0.5 inline-block border border-slate-200/50 dark:border-slate-800/10">
                                  {item.assetType}
                                </span>
                              </div>
                              <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-500 dark:text-rose-400 text-[10px] font-black font-mono">
                                THUẾ {item.taxRate}%
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                              <div>
                                <span className="text-slate-400 dark:text-slate-500">Lợi nhuận gộp kỳ:</span>
                                <p className="font-extrabold text-slate-800 dark:text-slate-300 font-sans mt-0.5">{formatCurrencyValue(item.profit)}</p>
                              </div>
                              <div>
                                <span className="text-slate-400 dark:text-slate-500">Thuế thu nhập phải nộp:</span>
                                <p className="font-extrabold text-rose-500 dark:text-rose-400 font-sans mt-0.5">{formatCurrencyValue(item.taxAmount)}</p>
                              </div>
                            </div>

                            <p className="text-[10px] text-slate-400 dark:text-slate-505 italic mt-1 border-t border-slate-100/50 dark:border-slate-900/50 pt-1.5 font-sans">
                              Luật áp dụng: {item.notes || 'Quy chế thuế ưu đãi đầu tư quỹ.'}
                            </p>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-400">
                          Không phát sinh lợi nhuận dương trong kỳ để tính thuế thu nhập.
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            ) : (
              <div className="p-12 border border-dashed border-slate-100 dark:border-slate-900 rounded-3xl text-center text-xs text-slate-400">
                Chưa có dữ liệu tính báo cáo kỳ. Vui lòng chọn Kỳ cụ thể.
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MANAGEMENT FEE CONFIGS */}
        {activeSubTab === 'fee-configs' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Creation/Edit Form */}
            <form onSubmit={handleSaveFeeConfig} className="p-5 rounded-2xl border border-slate-150 dark:border-slate-800 text-left space-y-4 bg-slate-50/30 dark:bg-slate-900/10">
              <h4 className="text-xs font-black tracking-wider text-[#0097A7] dark:text-teal-400 uppercase select-none">
                {editFeeId ? '🖊️ CHỈNH SỬA CẤU HÌNH PHÍ' : '➕ THÊM CẤU HÌNH PHÍ KHÁCH HÀNG'}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Phân loại tài sản</label>
                  <select
                    value={editFeeAssetType}
                    onChange={(e) => setEditFeeAssetType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="Tất cả">Tất cả (Toàn diện Portfolio)</option>
                    <option value="Bất động sản">Bất động sản</option>
                    <option value="Chứng khoán">Chứng khoán</option>
                    <option value="Cơ sở Hạ tầng">Cơ sở Hạ tầng</option>
                    <option value="Năng lượng tái tạo">Năng lượng tái tạo</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Tỷ lệ phí (% / năm)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="15"
                    value={editFeeRate}
                    onChange={(e) => setEditFeeRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                    placeholder="e.g. 1.5"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Ghi chú diễn giải</label>
                  <input
                    type="text"
                    value={editFeeNotes}
                    onChange={(e) => setEditFeeNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                    placeholder="Phí quản lý tiêu chuẩn..."
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                {editFeeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditFeeId(null);
                      setEditFeeRate('1.5');
                      setEditFeeAssetType('Tất cả');
                      setEditFeeNotes('');
                    }}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-950 select-none uppercase cursor-pointer"
                  >
                    Hủy sửa
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSavingFeeConfig}
                  className="px-4 py-2 bg-[#0097A7] hover:bg-[#00838F] dark:bg-teal-500 dark:hover:bg-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Save size={13} /> {isSavingFeeConfig ? 'Đang lưu...' : (editFeeId ? 'Cập nhật' : 'Thêm mới')}
                </button>
              </div>
            </form>

            {/* Configurations Table */}
            <div className="border border-slate-150 dark:border-slate-850/60 rounded-2xl overflow-hidden bg-white dark:bg-slate-950">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-150 dark:border-slate-850 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    <th className="py-3 px-4 font-bold">Loại tài sản</th>
                    <th className="py-3 px-4 font-bold">Tỷ lệ phí / năm</th>
                    <th className="py-3 px-4 font-bold">Kỳ hạn thu phí</th>
                    <th className="py-3 px-4 font-bold">Diễn giải</th>
                    <th className="py-3 px-4 font-bold text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {feeConfigs.length > 0 ? (
                    feeConfigs.map((cfg) => (
                      <tr key={cfg.id} className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs">
                        <td className="py-3 px-4 font-extrabold text-slate-900 dark:text-white uppercase">{cfg.assetType}</td>
                        <td className="py-3 px-4 font-bold text-teal-600 dark:text-teal-400 font-mono text-sm">{cfg.feeRate}%</td>
                        <td className="py-3 px-4 lowercase text-slate-400 dark:text-slate-500">{cfg.period || 'annually'}</td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-450 italic max-w-xs truncate" title={cfg.notes}>{cfg.notes || '—'}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setEditFeeId(cfg.id);
                                setEditFeeRate(cfg.feeRate.toString());
                                setEditFeeAssetType(cfg.assetType);
                                setEditFeeNotes(cfg.notes || '');
                              }}
                              className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                              title="Sửa cấu hình"
                            >
                              <Edit3 size={12} />
                            </button>
                            <button
                              onClick={() => handleDeleteFeeConfig(cfg.id)}
                              className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-rose-50 dark:hover:bg-rose-950/25 hover:text-rose-600 text-slate-400 cursor-pointer"
                              title="Xóa cấu hình"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                        Chưa thiết lập cấu hình phí quản lý khách hàng. Hệ thống ưu tiên áp dụng phí cơ sở tự động (1.5%).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SYSTEM TAX CONFIGS */}
        {activeSubTab === 'tax-configs' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Tax Form */}
            <form onSubmit={handleSaveTaxConfig} className="p-5 rounded-2xl border border-slate-150 dark:border-slate-850 text-left space-y-4 bg-slate-50/30 dark:bg-slate-900/10">
              <h4 className="text-xs font-black tracking-wider text-rose-500 dark:text-rose-400 uppercase select-none">
                {editTaxId ? '🖊️ CHỈNH SỬA BIỂU THUẾ' : '➕ THÊM BIỂU THUẾ THEO SẢN PHẨM'}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Loại tài sản</label>
                  <input
                    type="text"
                    value={editTaxAssetType}
                    onChange={(e) => setEditTaxAssetType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                    placeholder="e.g. Bất động sản"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Dòng thu nhập</label>
                  <input
                    type="text"
                    value={editTaxIncomeType}
                    onChange={(e) => setEditTaxIncomeType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                    placeholder="e.g. Vận hành / Cổ tức"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Thuế suất (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="50"
                    value={editTaxRate}
                    onChange={(e) => setEditTaxRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">Mô tả luật định</label>
                  <input
                    type="text"
                    value={editTaxNotes}
                    onChange={(e) => setEditTaxNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                    placeholder="Luật thuế bổ sung..."
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                {editTaxId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditTaxId(null);
                      setEditTaxRate('10.0');
                      setEditTaxAssetType('Tất cả');
                      setEditTaxIncomeType('Vận hành');
                      setEditTaxNotes('');
                    }}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-950 select-none uppercase cursor-pointer"
                  >
                    Hủy hủy
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSavingTaxConfig}
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Save size={13} /> {isSavingTaxConfig ? 'Đang lưu...' : (editTaxId ? 'Cập nhật thuế' : 'Thêm biểu thuế')}
                </button>
              </div>
            </form>

            {/* Tax Table */}
            <div className="border border-slate-150 dark:border-slate-850/60 rounded-2xl overflow-hidden bg-white dark:bg-slate-950">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-150 dark:border-slate-850 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    <th className="py-3 px-4 font-bold">Danh mục sản phẩm</th>
                    <th className="py-3 px-4 font-bold">Dòng thu nhập</th>
                    <th className="py-3 px-4 font-bold">Thuế suất áp dụng</th>
                    <th className="py-3 px-4 font-bold">Cơ sở luật định</th>
                    <th className="py-3 px-4 font-bold text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {taxConfigs.map((tax) => (
                    <tr key={tax.id} className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/40 dark:hover:bg-slate-900/10 text-xs">
                      <td className="py-3 px-4 font-extrabold text-slate-900 dark:text-white uppercase">{tax.assetType}</td>
                      <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-300">{tax.incomeType}</td>
                      <td className="py-3 px-4 font-extrabold text-rose-500 font-mono text-sm">{tax.taxRate}%</td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-450 italic max-w-sm truncate" title={tax.notes}>{tax.notes || '—'}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setEditTaxId(tax.id);
                              setEditTaxRate(tax.taxRate.toString());
                              setEditTaxAssetType(tax.assetType);
                              setEditTaxIncomeType(tax.incomeType);
                              setEditTaxNotes(tax.notes || '');
                            }}
                            className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                            title="Sửa biểu thuế"
                          >
                            <Edit3 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteTaxConfig(tax.id)}
                            className="p-1.5 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-rose-50 dark:hover:bg-rose-950/25 hover:text-rose-600 text-slate-400 cursor-pointer"
                            title="Xóa biểu thuế"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Dynamic PDF Report Exporter Segment */}
      <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-6 gap-4">
          <div className="space-y-1">
            <h3 className="text-xs font-black tracking-widest text-[#0097A7] dark:text-teal-400 uppercase flex items-center gap-2">
              <FileText size={14} /> Xuất báo cáo tài sản & cấu trúc chuẩn
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Thiết lập khoảng thời gian nhận bàn giao tài sản để kết xuất báo cáo pháp lý gia tộc dưới dạng PDF.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
              Từ ngày (From Date)
            </label>
            <input 
              type="date" 
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
              Đến ngày (To Date)
            </label>
            <input 
              type="date" 
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <button 
              onClick={handleExportPdf}
              disabled={isGenerating}
              className={`w-full py-2.5 px-5 rounded-xl text-xs font-black uppercase tracking-wider text-white flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer ${
                isGenerating 
                  ? 'bg-slate-400 dark:bg-slate-800 cursor-not-allowed' 
                  : 'bg-[#0097A7] hover:bg-[#00838F] dark:bg-teal-500 dark:hover:bg-teal-600'
              }`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  ĐANG PHÁT HÀNH...
                </>
              ) : (
                <>
                  <FileText size={14} /> Xuất Báo Cáo PDF
                </>
              )}
            </button>
          </div>
        </div>

        {exportError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 text-xs font-medium text-left">
            {exportError}
          </div>
        )}
      </div>

      {/* 4. Custody list of owned assets */}
      <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm transition-colors duration-250">
        <div className="p-6 border-b border-slate-100 dark:border-slate-900">
          <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            Danh mục tài sản sở hữu
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-left border-b border-slate-100 dark:border-slate-900">
                <th className="py-4 px-6">Tên Tài Sản</th>
                <th className="py-4 px-6">Phần loại</th>
                <th className="py-4 px-6 text-right">Giá Trị Hiện Tại</th>
                <th className="py-4 px-6 text-right">Lợi Nhuận Năm</th>
                <th className="py-4 px-6 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {client.ownedAssets.map((asset) => (
                <tr 
                  key={asset.id}
                  className="group border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/20 dark:hover:bg-slate-900/10 transition-colors duration-150 text-xs text-slate-800 dark:text-slate-300"
                >
                  <td className="py-4 px-6">
                    <div className="text-left font-bold text-slate-900 dark:text-white text-xs">
                      {asset.name}
                    </div>
                    {asset.type && (
                      <span className="text-[10px] text-slate-405 dark:text-slate-505 font-medium mt-0.5 block">
                        {asset.type}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-left">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800/10">
                      {asset.category}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right font-black font-sans text-slate-900 dark:text-slate-100">
                    ${asset.value.toLocaleString()}
                  </td>
                  <td className={`py-4 px-6 text-right font-black font-mono ${asset.yieldPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {asset.yieldPct >= 0 ? '+' : ''}{asset.yieldPct}%
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button className="text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 transition-colors p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 inline-flex items-center justify-center cursor-pointer">
                      <MoreHorizontal size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
