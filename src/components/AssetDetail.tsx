import React, { useState, useEffect } from 'react';
import { 
  DetailedAsset 
} from './assetData';
import { 
  Building2, 
  MapPin, 
  ChevronLeft, 
  ShieldCheck, 
  Clock, 
  UserSquare2, 
  FileText, 
  ChevronDown, 
  Download,
  AlertTriangle,
  Flame,
  ExternalLink,
  Percent,
  TrendingUp,
  Vault,
  Plus,
  RefreshCw,
  GitBranch
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { UpdateOwnershipModal } from './UpdateOwnershipModal';
import { AssetMonthlyPNL } from '../types';
import { AssetPnLChart } from './AssetPnLChart';
import { AssetPnLTable } from './AssetPnLTable';
import { AssetPnLForm } from './AssetPnLForm';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  Legend,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Calendar, DollarSign, Activity } from 'lucide-react';

interface AssetDetailProps {
  darkMode: boolean;
  selectedAssetId: string;
  onBack: () => void;
  assetsState: DetailedAsset[];
  onSelectSubView: (viewId: string, assetId?: string) => void;
}

export const AssetDetail: React.FC<AssetDetailProps> = ({ 
  darkMode, 
  selectedAssetId, 
  onBack,
  assetsState,
  onSelectSubView
}) => {
  const { user } = useAuth();
  const [isOwnershipModalOpen, setIsOwnershipModalOpen] = useState(false);

  // Graceful fallback to select different assets dynamically inside detail page
  const [currentId, setCurrentId] = useState(selectedAssetId || assetsState[0]?.id || '');
  
  // Custom states for sub-tab and P&L reporting
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'pnl' | 'cashflow' | 'valuations' | 'returns'>('overview');
  const [pnlList, setPnlList] = useState<AssetMonthlyPNL[]>([]);
  const [chartDataList, setChartDataList] = useState<AssetMonthlyPNL[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [isPnlLoading, setIsPnlLoading] = useState(false);
  const [pnlError, setPnlError] = useState('');

  // Cashflow states
  const [cashflowList, setCashflowList] = useState<any[]>([]);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [comparisonData, setComparisonData] = useState<any[]>([]);
  const [isCashflowLoading, setIsCashflowLoading] = useState(false);
  const [cashflowError, setCashflowError] = useState('');
  
  // Create / Edit cashflow schedule modal state
  const [isCfModalOpen, setIsCfModalOpen] = useState(false);
  const [editingCf, setEditingCf] = useState<any | null>(null);
  
  // Cashflow form inputs
  const [cfDate, setCfDate] = useState('');
  const [cfType, setCfType] = useState<'inflow' | 'outflow'>('inflow');
  const [cfExpectedAmount, setCfExpectedAmount] = useState('');
  const [cfActualAmount, setCfActualAmount] = useState('');
  const [cfCategory, setCfCategory] = useState('Doanh thu cho thuê');
  const [cfNotes, setCfNotes] = useState('');
  const [isCfSubmitting, setIsCfSubmitting] = useState(false);

  // Valuation states
  const [valuationsList, setValuationsList] = useState<any[]>([]);
  const [isValuationsLoading, setIsValuationsLoading] = useState(false);
  const [valuationsError, setValuationsError] = useState('');
  const [isValuationModalOpen, setIsValuationModalOpen] = useState(false);

  // Form states for adding valuation
  const [newValDate, setNewValDate] = useState(new Date().toISOString().split('T')[0]);
  const [newValAmount, setNewValAmount] = useState('');
  const [newValMethod, setNewValMethod] = useState('market');
  const [newValNotes, setNewValNotes] = useState('');
  const [newValSubmitting, setNewValSubmitting] = useState(false);
  
  // Modal layout
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AssetMonthlyPNL | undefined>(undefined);

  const asset = assetsState.find(a => a.id === currentId) || assetsState[0];

  // Aggregated metrics for Cashflow Schedules
  const totalExpectedInflow = cashflowList
    .filter(c => c.type === 'inflow')
    .reduce((sum, c) => sum + (Number(c.expected_amount) || 0), 0);
    
  const totalActualInflow = cashflowList
    .filter(c => c.type === 'inflow' && c.actual_amount !== null && c.actual_amount !== undefined)
    .reduce((sum, c) => sum + (Number(c.actual_amount) || 0), 0);
    
  const totalExpectedOutflow = cashflowList
    .filter(c => c.type === 'outflow')
    .reduce((sum, c) => sum + (Number(c.expected_amount) || 0), 0);
    
  const totalActualOutflow = cashflowList
    .filter(c => c.type === 'outflow' && c.actual_amount !== null && c.actual_amount !== undefined)
    .reduce((sum, c) => sum + (Number(c.actual_amount) || 0), 0);
    
  const netExpectedCashflow = totalExpectedInflow - totalExpectedOutflow;
  const netActualCashflow = totalActualInflow - totalActualOutflow;
  const varianceAmt = netActualCashflow - netExpectedCashflow;

  const fetchPnlData = async () => {
    setIsPnlLoading(true);
    setPnlError('');
    try {
      const listRes = await api.get(`/assets/${currentId}/pnl${selectedYear ? `?year=${selectedYear}` : ''}`);
      setPnlList(listRes.data || []);
      
      const chartRes = await api.get(`/assets/${currentId}/pnl/chart`);
      setChartDataList(chartRes.data || []);
    } catch (err: any) {
      console.error("API error fetching P&L data", err);
      setPnlError("Kết nối server gián đoạn, ứng dụng đang vận hành ở chế độ offline an toàn.");
      
      // Offline fallback: simulate data from client-side mock
      const mockKey = `offline_pnl_${currentId}`;
      const saved = localStorage.getItem(mockKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as AssetMonthlyPNL[];
          let filtered = parsed;
          if (selectedYear) {
            filtered = parsed.filter(p => p.month.startsWith(selectedYear));
          }
          filtered.sort((a,b) => b.month.localeCompare(a.month));
          setPnlList(filtered);
          
          const sortedAll = [...parsed].sort((a,b) => a.month.localeCompare(b.month));
          setChartDataList(sortedAll.slice(-12));
          return;
        } catch (e){}
      }

      // Generate seed offline data first time
      const seedVal = [
        { id: `p1-${currentId}`, assetId: currentId, month: '2026-06-01', revenue: 950000000, expense: 130000000, profit: 820000000, cashflow: 810000000, notes: 'Thu tiền vận hành tháng 6 (Offline)' },
        { id: `p2-${currentId}`, assetId: currentId, month: '2026-05-01', revenue: 920000000, expense: 125000000, profit: 795000000, cashflow: 780000000, notes: 'Thu tiền vận hành tháng 5 (Offline)' },
        { id: `p3-${currentId}`, assetId: currentId, month: '2026-04-01', revenue: 890000000, expense: 120000000, profit: 770000000, cashflow: 750000000, notes: 'Thu tiền vận hành tháng 4 (Offline)' },
        { id: `p4-${currentId}`, assetId: currentId, month: '2026-03-01', revenue: 880000000, expense: 118000000, profit: 762000000, cashflow: 760000000, notes: 'Thu tiền vận hành tháng 3 (Offline)' },
        { id: `p5-${currentId}`, assetId: currentId, month: '2026-02-01', revenue: 860000000, expense: 115000000, profit: 745000000, cashflow: 730000000, notes: 'Thu tiền vận hành tháng 2 (Offline)' },
        { id: `p6-${currentId}`, assetId: currentId, month: '2026-01-01', revenue: 850000000, expense: 120000000, profit: 730000000, cashflow: 720000000, notes: 'Thu tiền vận hành tháng 1 (Offline)' },
      ];
      localStorage.setItem(mockKey, JSON.stringify(seedVal));
      
      let filtered = seedVal;
      if (selectedYear) {
        filtered = seedVal.filter(p => p.month.startsWith(selectedYear));
      }
      filtered.sort((a,b) => b.month.localeCompare(a.month));
      setPnlList(filtered);
      
      const sortedAll = [...seedVal].sort((a,b) => a.month.localeCompare(b.month));
      setChartDataList(sortedAll);
    } finally {
      setIsPnlLoading(false);
    }
  };

  const handlePnlFormSubmit = async (payload: Omit<AssetMonthlyPNL, 'id' | 'assetId'> & { id?: string }) => {
    try {
      if (payload.id) {
        await api.put(`/assets/${currentId}/pnl/${payload.id}`, payload);
      } else {
        await api.post(`/assets/${currentId}/pnl`, payload);
      }
      setIsFormOpen(false);
      setEditingRecord(undefined);
      fetchPnlData();
    } catch (err: any) {
      console.error("Failed to submit P&L API request", err);
      
      const mockKey = `offline_pnl_${currentId}`;
      const saved = localStorage.getItem(mockKey);
      let list: AssetMonthlyPNL[] = [];
      if (saved) {
        try { list = JSON.parse(saved); } catch (e){}
      }
      
      if (payload.id) {
        list = list.map(item => item.id === payload.id ? { ...item, ...payload as any, updatedAt: new Date().toISOString() } : item);
      } else {
        const newRecord: AssetMonthlyPNL = {
          ...payload,
          id: `pnl-offline-${Math.random().toString(36).substring(4)}`,
          assetId: currentId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        list.push(newRecord);
      }
      
      localStorage.setItem(mockKey, JSON.stringify(list));
      setIsFormOpen(false);
      setEditingRecord(undefined);
      fetchPnlData();
    }
  };

  const handlePnlDelete = async (pnlId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa báo cáo P&L tháng này không?")) return;
    try {
      await api.delete(`/assets/${currentId}/pnl/${pnlId}`);
      fetchPnlData();
    } catch (err: any) {
      console.error("Failed to delete P&L API request", err);
      
      const mockKey = `offline_pnl_${currentId}`;
      const saved = localStorage.getItem(mockKey);
      if (saved) {
        try {
          const list = JSON.parse(saved) as AssetMonthlyPNL[];
          const filtered = list.filter(item => item.id !== pnlId);
          localStorage.setItem(mockKey, JSON.stringify(filtered));
        } catch (e){}
      }
      fetchPnlData();
    }
  };

  const handlePnlEditTrigger = (record: AssetMonthlyPNL) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  const handlePnlAddNewTrigger = () => {
    setEditingRecord(undefined);
    setIsFormOpen(true);
  };

  const fetchValuationsData = async () => {
    setIsValuationsLoading(true);
    setValuationsError('');
    try {
      const res = await api.get(`/assets/${currentId}/valuations`);
      setValuationsList(res.data || []);
    } catch (err: any) {
      console.error("API error fetching valuation data", err);
      setValuationsError("Không thể kết nối máy chủ, kích hoạt chế độ quản lý ngoại tuyến.");
      
      const mockKey = `offline_valuations_${currentId}`;
      const saved = localStorage.getItem(mockKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setValuationsList(parsed);
          return;
        } catch (e){}
      }

      let seedValuations: any[] = [];
      if (currentId === 'ASSET-8829-VN') {
        seedValuations = [
          { id: 'val-1', asset_id: 'ASSET-8829-VN', valuation_date: '2026-01-31', value: 135000000000, valuation_method: 'market', notes: 'Định giá định kỳ đầu năm 2026 dựa trên giá thị trường thứ cấp.', created_by: 'usr-admin', created_at: '2026-01-31T17:00:00Z', percent_change: 0 },
          { id: 'val-2', asset_id: 'ASSET-8829-VN', valuation_date: '2026-03-31', value: 139000000000, valuation_method: 'appraised', notes: 'Định giá thẩm định quý 1/2026 từ đối tác liên kết Savills.', created_by: 'usr-admin', created_at: '2026-03-31T17:00:00Z', percent_change: 2.96 },
          { id: 'val-3', asset_id: 'ASSET-8829-VN', valuation_date: '2026-06-15', value: 142500000000, valuation_method: 'market', notes: 'Định giá cập nhật giữa năm theo thị trường giao dịch căn hộ cao cấp bàn giao.', created_by: 'usr-admin', created_at: '2026-06-15T17:00:00Z', percent_change: 2.52 }
        ];
      } else if (currentId === 'ASSET-3129-VN') {
        seedValuations = [
          { id: 'val-4', asset_id: 'ASSET-3129-VN', valuation_date: '2026-02-28', value: 42000000000, valuation_method: 'market', notes: 'Báo cáo định giá thị trường khu vực Quận 2.', created_by: 'usr-admin', created_at: '2026-02-28T17:00:00Z', percent_change: 0 },
          { id: 'val-5', asset_id: 'ASSET-3129-VN', valuation_date: '2026-05-30', value: 45000000000, valuation_method: 'appraised', notes: 'Thẩm định giá cập nhật điều chỉnh theo giá hạ tầng thông tuyến.', created_by: 'usr-admin', created_at: '2026-05-30T17:00:00Z', percent_change: 7.14 }
        ];
      } else {
        const currentAsset = assetsState.find(a => a.id === currentId) || assetsState[0];
        if (currentAsset) {
          seedValuations = [
            { 
              id: 'val-gen-1', 
              asset_id: currentId, 
              valuation_date: '2026-01-10', 
              value: currentAsset.value * 0.95, 
              valuation_method: 'cost', 
              notes: 'Giá trị ghi sổ khởi tạo đầu kỳ.', 
              created_by: 'usr-admin', 
              created_at: new Date().toISOString(), 
              percent_change: 0 
            },
            { 
              id: 'val-gen-2', 
              asset_id: currentId, 
              valuation_date: new Date().toISOString().split('T')[0], 
              value: currentAsset.value, 
              valuation_method: 'market', 
              notes: 'Định giá cập nhật vận hành thực tế.', 
              created_by: 'usr-admin', 
              created_at: new Date().toISOString(), 
              percent_change: 5.26 
            }
          ];
        }
      }
      localStorage.setItem(mockKey, JSON.stringify(seedValuations));
      setValuationsList(seedValuations);
    } finally {
      setIsValuationsLoading(false);
    }
  };

  const [returnsData, setReturnsData] = useState<any>(null);
  const [isReturnsLoading, setIsReturnsLoading] = useState(false);
  const [returnsError, setReturnsError] = useState('');

  const fetchReturnsData = async () => {
    setIsReturnsLoading(true);
    setReturnsError('');
    try {
      const res = await api.get(`/assets/${currentId}/returns`);
      setReturnsData(res.data);
    } catch (err: any) {
      console.error('Failed fetching asset returns:', err);
      // Fallback offline generator if endpoint fails
      const assetObj = assetsState.find(a => a.id === currentId) || assetsState[0];
      const g6 = assetObj?.growth6M || 8.5;
      setReturnsData({
        assetId: currentId,
        name: assetObj?.name || 'Tài sản',
        ytd: g6,
        qtd: parseFloat((g6 * 0.45).toFixed(2)),
        mtd: parseFloat((g6 * 0.15).toFixed(2)),
        roi: g6,
        irr: parseFloat((g6 * 1.15).toFixed(2)),
        period: 'ytd',
        period_return: g6
      });
    } finally {
      setIsReturnsLoading(false);
    }
  };

  const handleValuationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValDate || !newValAmount || parseFloat(newValAmount) <= 0) {
      alert("Vui lòng điền ngày và số tiền hợp lệ!");
      return;
    }
    setNewValSubmitting(true);
    const amountVal = parseFloat(newValAmount);
    try {
      await api.post(`/assets/${currentId}/valuations`, {
        valuation_date: newValDate,
        value: amountVal,
        valuation_method: newValMethod,
        notes: newValNotes
      });
      
      const newestDate = [newValDate, ...valuationsList.map(v => v.valuation_date)].sort().slice(-1)[0];
      if (newValDate >= newestDate) {
        const found = assetsState.find(a => a.id === currentId);
        if (found) {
          found.value = amountVal;
        }
      }

      setIsValuationModalOpen(false);
      setNewValAmount('');
      setNewValNotes('');
      setNewValMethod('market');
      fetchValuationsData();
    } catch (err: any) {
      console.error("Valuation submission API error", err);
      const mockKey = `offline_valuations_${currentId}`;
      const saved = localStorage.getItem(mockKey);
      let list: any[] = [];
      if (saved) {
        try { list = JSON.parse(saved); } catch (e){}
      }
      
      list.sort((a, b) => a.valuation_date.localeCompare(b.valuation_date));
      let pctChange = 0;
      if (list.length > 0) {
        const lastVal = list[list.length - 1];
        pctChange = parseFloat((((amountVal - lastVal.value) / lastVal.value) * 100).toFixed(2));
      }

      const newValObj = {
        id: 'val-off-' + Math.random().toString(36).substring(4),
        asset_id: currentId,
        valuation_date: newValDate,
        value: amountVal,
        valuation_method: newValMethod,
        notes: newValNotes + ' (Ngoại tuyến)',
        created_by: 'usr-admin',
        created_at: new Date().toISOString(),
        percent_change: pctChange
      };

      list.push(newValObj);
      list.sort((a,b) => a.valuation_date.localeCompare(b.valuation_date));
      
      const updatedList = list.map((val, idx) => {
        let percentChange = 0;
        if (idx > 0) {
          const prev = list[idx - 1];
          if (prev.value > 0) {
            percentChange = parseFloat((((val.value - prev.value) / prev.value) * 100).toFixed(2));
          }
        }
        return {
          ...val,
          percent_change: percentChange
        };
      });

      localStorage.setItem(mockKey, JSON.stringify(updatedList));

      const newestDate = newValDate;
      const allDates = updatedList.map(v => v.valuation_date);
      const isNewest = allDates.every(d => d <= newestDate);
      if (isNewest) {
        const found = assetsState.find(a => a.id === currentId);
        if (found) {
          found.value = amountVal;
          if (updatedList.length > 1) {
            const lastPct = updatedList[updatedList.length - 1].percent_change;
            found.growth6M = lastPct;
          }
        }
      }

      setIsValuationModalOpen(false);
      setNewValAmount('');
      setNewValNotes('');
      setNewValMethod('market');
      fetchValuationsData();
    } finally {
      setNewValSubmitting(false);
    }
  };

  const fetchCashflowData = async () => {
    setIsCashflowLoading(true);
    setCashflowError('');
    try {
      const listRes = await api.get(`/assets/${currentId}/cashflows`);
      setCashflowList(listRes.data || []);
      
      const forecastRes = await api.get(`/assets/${currentId}/cashflows/forecast`);
      setForecastData(forecastRes.data?.byMonth || []);
      
      const comparisonRes = await api.get(`/assets/${currentId}/cashflows/comparison`);
      setComparisonData(comparisonRes.data?.byCategory || []);
    } catch (err: any) {
      console.error("API error fetching cashflow data", err);
      setCashflowError("Lỗi kết nối máy chủ dòng tiền. Đang dùng cấu hình offline tạm thời.");
      
      const mockList = [
        { id: 'cf-off-1', asset_id: currentId, transaction_date: '2026-06-10', type: 'inflow', expected_amount: 850000000, actual_amount: 850000000, category: 'Doanh thu cho thuê', notes: 'Thu tiền phòng hợp phần offline' },
        { id: 'cf-off-2', asset_id: currentId, transaction_date: '2026-06-15', type: 'outflow', expected_amount: 120000000, actual_amount: null, category: 'Chi phí vận hành', notes: 'Chi phí dọn dẹp vận hành dự kiến' },
      ];
      setCashflowList(mockList);
      setForecastData([
        { month: '2026-06', expectedInflow: 850000000, actualInflow: 850000000, expectedOutflow: 120000000, actualOutflow: 121000000 },
        { month: '2026-07', expectedInflow: 850000000, actualInflow: 0, expectedOutflow: 120000000, actualOutflow: 0 },
      ]);
      setComparisonData([
        { category: 'Doanh thu cho thuê', expectedInflow: 850000000, actualInflow: 850000000, expectedOutflow: 0, actualOutflow: 0, variance: 0 },
        { category: 'Chi phí vận hành', expectedInflow: 0, actualInflow: 0, expectedOutflow: 120000000, actualOutflow: 121000000, variance: -1000000 }
      ]);
    } finally {
      setIsCashflowLoading(false);
    }
  };

  const handleCfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfDate || !cfCategory || !cfExpectedAmount) {
      alert("Vui lòng điền đầy đủ thông tin bắt buộc.");
      return;
    }
    
    setIsCfSubmitting(true);
    const payload = {
      transaction_date: cfDate,
      type: cfType,
      expected_amount: parseFloat(cfExpectedAmount),
      actual_amount: cfActualAmount !== '' ? parseFloat(cfActualAmount) : null,
      category: cfCategory,
      notes: cfNotes
    };
    
    try {
      if (editingCf) {
        await api.put(`/assets/${currentId}/cashflows/${editingCf.id}`, payload);
      } else {
        await api.post(`/assets/${currentId}/cashflows`, payload);
      }
      setIsCfModalOpen(false);
      setEditingCf(null);
      fetchCashflowData();
    } catch (err: any) {
      console.error("Error submitting cashflow item", err);
      alert("Có lỗi xảy ra khi lưu lịch trình dòng tiền.");
    } finally {
      setIsCfSubmitting(false);
    }
  };

  const handleCfDelete = async (id: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa mục lịch trình dòng tiền này không?")) return;
    try {
      await api.delete(`/assets/${currentId}/cashflows/${id}`);
      fetchCashflowData();
    } catch (err) {
      console.error("Error deleting cashflow item", err);
      alert("Có lỗi xảy ra khi xóa.");
    }
  };

  const handleConfirmPaid = async (item: any) => {
    try {
      await api.put(`/assets/${currentId}/cashflows/${item.id}`, {
        ...item,
        actual_amount: item.expected_amount
      });
      fetchCashflowData();
    } catch (err) {
      console.error("Error confirming payment of cashflow item", err);
    }
  };

  const openAddCf = () => {
    setEditingCf(null);
    setCfDate(new Date().toISOString().split('T')[0]);
    setCfType('inflow');
    setCfExpectedAmount('');
    setCfActualAmount('');
    setCfCategory('Doanh thu cho thuê');
    setCfNotes('');
    setIsCfModalOpen(true);
  };

  const openEditCf = (item: any) => {
    setEditingCf(item);
    setCfDate(item.transaction_date);
    setCfType(item.type);
    setCfExpectedAmount(item.expected_amount.toString());
    setCfActualAmount(item.actual_amount !== null ? item.actual_amount.toString() : '');
    setCfCategory(item.category);
    setCfNotes(item.notes || '');
    setIsCfModalOpen(true);
  };

  useEffect(() => {
    fetchPnlData();
    fetchValuationsData();
    fetchReturnsData();
    fetchCashflowData();
  }, [currentId, selectedYear]);

  if (!asset) {
    return (
      <div className="p-8 text-center text-slate-400">
        Không có dữ liệu chi tiết cho tài sản này.
      </div>
    );
  }

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  const roundedInMillions = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' M';
  };

  const canManageOwnership = user?.role === 'admin' || user?.role === 'project_manager';

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Top action nav and selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0097A7] dark:text-teal-400 hover:text-slate-900 dark:hover:text-white transition-colors duration-200 cursor-pointer"
          >
            <ChevronLeft size={16} />
            <span>Quay lại danh mục</span>
          </button>

          {canManageOwnership && (
            <button
              onClick={() => setIsOwnershipModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 border border-slate-200/50 dark:border-slate-800 px-3 py-1.5 rounded-lg hover:bg-[#0097A7] hover:text-white hover:border-[#0097A7] dark:hover:bg-teal-500 dark:hover:text-slate-950 dark:hover:border-teal-400 transition cursor-pointer"
            >
              <GitBranch size={14} />
              <span>Cập nhật sở hữu</span>
            </button>
          )}
        </div>

        {/* Dynamic Detail Selector */}
        <div className="relative inline-block w-full sm:w-64">
          <select
            value={currentId}
            onChange={e => setCurrentId(e.target.value)}
            className="appearance-none w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-[11px] font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer text-left uppercase tracking-wide"
          >
            {assetsState.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
        </div>
      </div>

      {/* Main Asset Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-slate-950 text-white text-[9px] font-black px-2.0 py-0.5 rounded-sm tracking-wider uppercase font-mono">
              {asset.typeLabel}
            </span>
            <span className="text-slate-400 dark:text-slate-500 font-mono text-[10px] uppercase font-bold">
              ID: {asset.id}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {asset.name}
          </h1>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
            <MapPin size={13} className="text-slate-400" />
            <span>{asset.location}</span>
          </div>
        </div>

        <div className="text-left md:text-right space-y-1">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
            GIÁ TRỊ HIỆN TẠI
          </span>
          <div className="text-2xl lg:text-3xl font-black text-slate-950 dark:text-white font-mono tracking-tight">
            {formatVND(asset.value)}
          </div>
          <span className="text-[10px] text-emerald-500 font-bold block">
            &nbsp;▲ +{asset.growth6M}% so với năm trước
          </span>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`pb-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer relative ${
            activeSubTab === 'overview'
              ? 'text-[#0097A7] dark:text-teal-400 font-extrabold border-b-2 border-[#0097A7]'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
          }`}
        >
          Tổng quan dự án
        </button>
        <button
          onClick={() => setActiveSubTab('pnl')}
          className={`pb-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer relative ${
            activeSubTab === 'pnl'
              ? 'text-[#0097A7] dark:text-teal-400 font-extrabold border-b-2 border-[#0097A7]'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
          }`}
        >
          P&L hàng tháng (Kế toán Realtime)
        </button>
        <button
          onClick={() => setActiveSubTab('cashflow')}
          className={`pb-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer relative ${
            activeSubTab === 'cashflow'
              ? 'text-[#0097A7] dark:text-teal-400 font-extrabold border-b-2 border-[#0097A7]'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
          }`}
        >
          Kế hoạch Dòng tiền
        </button>
        <button
          onClick={() => setActiveSubTab('valuations')}
          className={`pb-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer relative ${
            activeSubTab === 'valuations'
              ? 'text-[#0097A7] dark:text-teal-400 font-extrabold border-b-2 border-[#0097A7]'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
          }`}
        >
          Lịch sử định giá
        </button>
        <button
          onClick={() => setActiveSubTab('returns')}
          className={`pb-3 text-xs font-black uppercase tracking-wider transition-all cursor-pointer relative ${
            activeSubTab === 'returns'
              ? 'text-[#0097A7] dark:text-teal-400 font-extrabold border-b-2 border-[#0097A7]'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
          }`}
        >
          Tỷ suất sinh lời (ROI & IRR)
        </button>
      </div>

      {activeSubTab === 'overview' && (
        <>
          {/* Hero row styling: Image Box + Right Ownership Ring */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Component: Stylized Visual Card */}
        <div className="lg:col-span-2 bg-slate-950 text-white p-6 rounded-2xl border border-slate-900 relative min-h-[220px] flex flex-col justify-between overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-[#0097A7]/10 to-transparent blur-3xl pointer-events-none" />
          
          <div className="space-y-2">
            <div className="text-[9px] font-black tracking-widest text-[#0097A7] uppercase font-mono">
              Asset Workspace Core
            </div>
            <div className="text-xl md:text-2xl lg:text-3xl font-black text-slate-100 tracking-wider">
              {asset.name}
            </div>
          </div>

          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/80 max-w-md mt-6">
            <span className="text-[8px] font-black text-slate-400 tracking-widest uppercase block mb-1">
              CHỦ SỞ HỮU BIỂU QUYẾT
            </span>
            <div className="text-xs font-bold text-white block">
              {asset.owner}
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-1">
              Pháp nhân - Mã số thuế: {asset.ownerTaxId}
            </div>
          </div>
        </div>

        {/* Right Column: Visual Donut Chart Block */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl flex flex-col justify-between">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Cấu trúc sở hữu
          </h4>

          <div className="my-4 flex items-center justify-center relative">
            {/* Elegant Ring mimicking the 70% ring shown in Screenshot 3 */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke={darkMode ? '#1e293b' : '#f1f5f9'} strokeWidth="8" fill="transparent" />
                <circle cx="50" cy="50" r="40" stroke="#0097A7" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - 0.7)} />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-black text-slate-950 dark:text-white">70%</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Đa số</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-350">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0097A7]" />
                {asset.owner}
              </span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">70%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-350">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                Venture Partners
              </span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">25%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-350">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800" />
                Cá nhân khác
              </span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">5%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Downward stats row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Phân tích rủi ro / Risk indexes */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              Phân tích rủi ro
            </h4>
            
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 dark:text-emerald-400 uppercase tracking-wider">
              RỦI RO THẤP
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-950 dark:text-white font-mono">
                {asset.riskRating}
              </span>
              <span className="text-xs text-slate-450 dark:text-slate-500 font-bold">/ 100</span>
            </div>

            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${asset.riskRating}%` }} />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-900">
            <span className="text-[8px] font-black text-slate-400 tracking-widest uppercase block mb-1">
              CHI TIẾT RỦI RO
            </span>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
              {asset.riskDetails}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-150 dark:border-slate-800/60 text-xs font-bold">
            <div className="flex items-center gap-2 text-slate-700 dark:text-emerald-400">
              <ShieldCheck size={15} />
              <span>Pháp lý hoàn thiện (Sổ hồng)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 dark:text-emerald-400">
              <ShieldCheck size={15} />
              <span>Tỷ lệ lấp đầy: {asset.occupancyRate}%</span>
            </div>
          </div>
        </div>

        {/* Center/Right column: Quản lý tài chính (Hàng tháng) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85  shadow-sm dark:shadow-xl space-y-6">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Quản lý tài chính (Hàng tháng)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="border-l-2 border-[#0097A7] pl-3">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Dòng tiền từ TS
              </span>
              <div className="text-base font-black text-slate-950 dark:text-white mt-1 font-mono">
                {roundedInMillions(asset.financials.monthlyInflow)}
              </div>
              <span className="text-[9px] text-slate-405 dark:text-slate-400 font-semibold block mt-1">
                Lợi nhuận cho thuê & vận hành
              </span>
            </div>

            <div className="border-l-2 border-slate-355 pl-3">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Chi phí vận hành
              </span>
              <div className="text-base font-black text-slate-950 dark:text-white mt-1 font-mono">
                ({roundedInMillions(asset.financials.monthlyOutflow)})
              </div>
              <span className="text-[9px] text-slate-405 dark:text-slate-400 font-semibold block mt-1">
                Phí quản lý, bảo trì, thuế
              </span>
            </div>

            <div className="border-l-2 border-emerald-500 pl-3">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Lợi nhuận ròng
              </span>
              <div className="text-base font-black text-emerald-500 mt-1 font-mono">
                {roundedInMillions(asset.financials.netProfit)}
              </div>
              <span className="text-[9px] text-emerald-400 font-semibold block mt-1 uppercase tracking-wider">
                Tỷ suất sinh lời: {asset.financials.netYield}% / Năm
              </span>
            </div>
          </div>

          {/* Minimal monthly column block diagram */}
          <div className="space-y-3">
            <div className="flex justify-between items-end h-24 gap-3 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-150 dark:border-slate-850">
              <div className="bg-[#0097A7] h-[40%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[58%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[45%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[82%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-slate-300 dark:bg-slate-800 h-[60%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[100%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
            </div>
            <div className="flex justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
              <span>T1</span>
              <span>T2</span>
              <span>T3</span>
              <span>T4</span>
              <span>T5</span>
              <span>T6</span>
            </div>
          </div>
        </div>
      </div>

      {/* Downward Row 2: Managing Team (Left) + Vault (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Team Grid (Spans 1/3) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Đội ngũ quản lý
            </h4>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-3 pt-1">
              {asset.team.map((member, index) => (
                <div key={index} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg ${member.avatarBg || 'bg-slate-100'} flex items-center justify-center font-bold text-xs text-white shrink-0`}>
                      {member.initials}
                    </div>
                    <div className="text-left">
                      <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                        {member.role}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-200 block">
                        {member.name}
                      </span>
                    </div>
                  </div>

                  <span className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-[9px] font-bold text-slate-505 dark:text-slate-405 rounded-md font-mono uppercase">
                    {member.details}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-black uppercase tracking-wide transition-colors duration-200 cursor-pointer mt-4">
            Thêm nhân sự
          </button>
        </div>

        {/* Vault Archive File list (Spans 2/3) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Kho hồ sơ (Vault)
            </h4>
            
            <button className="text-xs text-[#0097A7] dark:text-teal-400 hover:underline font-extrabold cursor-pointer">
              Tải lên tài liệu
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {asset.vaultFiles.map((file, index) => (
              <div 
                key={file.id}
                className="bg-slate-50 dark:bg-slate-950/65 border border-slate-200 dark:border-slate-850 p-4 rounded-xl flex items-center justify-between group hover:border-[#0097A7]/50 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 w-[80%]">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0 group-hover:text-[#0097A7] transition-colors">
                    <FileText size={18} />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 truncate block">
                      {file.name}
                    </span>
                    <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 mt-0.5 block">
                      {file.updatedAt} • {file.size}
                    </span>
                  </div>
                </div>

                <button className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white hover:border-slate-350 transition-colors cursor-pointer">
                  <Download size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
        </>
      )}

      {activeSubTab === 'pnl' && (
        <div className="space-y-6 animate-fadeIn">
          {/* P&L View Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm text-left">
            <div className="text-left w-full md:w-auto">
              <h3 className="text-sm font-extrabold text-[#0097A7] dark:text-teal-400 uppercase tracking-wider mt-0 pt-0">
                Bảng báo cáo tài chính P&L hàng tháng
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                Cung cấp báo cáo chính xác về chỉ số tài chính, tổng doanh thu thực tế, chi phí đầu tư vận hành và dòng tiền của tài sản theo từng tháng.
              </p>
              {pnlError && (
                <span className="text-[10px] text-[#EF4444] bg-red-500/10 px-2 py-0.5 mt-2 rounded inline-block font-bold">
                  {pnlError}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
              {/* Year Select Filter */}
              <div className="relative inline-block w-28 font-mono">
                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(e.target.value)}
                  className="appearance-none w-full bg-slate-150 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-805 dark:text-white text-[11px] font-bold rounded-lg pl-3 pr-8 py-2.5 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer text-left"
                >
                  <option value="">Tất cả năm</option>
                  <option value="2026">Năm 2026</option>
                  <option value="2025">Năm 2025</option>
                  <option value="2024">Năm 2024</option>
                </select>
                <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-450 pointer-events-none" />
              </div>

              {/* Refresh Button */}
              <button
                onClick={fetchPnlData}
                disabled={isPnlLoading}
                className="p-2.5 bg-slate-100 dark:bg-slate-950 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-550 dark:text-slate-400 transition-colors cursor-pointer disabled:opacity-50"
                title="Làm mới dữ liệu"
              >
                <RefreshCw size={14} className={isPnlLoading ? 'animate-spin' : ''} />
              </button>

              {/* Add record button */}
              <button
                onClick={handlePnlAddNewTrigger}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black uppercase tracking-wide cursor-pointer transition-colors shadow-sm"
              >
                <Plus size={14} />
                <span>Thêm báo cáo</span>
              </button>
            </div>
          </div>

          {/* Chart Section */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider block text-left">
                Biểu đồ xu hướng P&L (12 tháng gần nhất)
              </h4>
            </div>
            <AssetPnLChart data={chartDataList} darkMode={darkMode} />
          </div>

          {/* Table list Section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider block text-left">
              Bảng lưu trữ giao dịch chi tiết
            </h4>
            <AssetPnLTable 
              data={pnlList} 
              onEdit={handlePnlEditTrigger} 
              onDelete={handlePnlDelete} 
            />
          </div>
        </div>
      )}

      {activeSubTab === 'cashflow' && (
        <div className="space-y-6 animate-fadeIn text-left">
          {/* Cashflow Tab Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm text-left">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-500" />
                Dòng tiền & Kế hoạch Thu chi
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Quản lý chi tiết lịch trình dòng tiền (vào/ra dự kiến và thực tế) để dự báo thanh khoản và đánh giá rủi ro tài sản.
              </p>
            </div>
            
            <button
              onClick={openAddCf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wide bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Lên lịch dòng tiền
            </button>
          </div>

          {cashflowError && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>{cashflowError}</span>
            </div>
          )}

          {/* Aggregated Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">TỔNG THU (Dự kiến/Thực tế)</span>
              <div className="text-sm lg:text-base font-black font-mono text-emerald-600 dark:text-emerald-400">
                {formatVND(totalExpectedInflow)}
              </div>
              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                Thực tế: <span className="font-bold text-emerald-500">{formatVND(totalActualInflow)}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">TỔNG CHI (Dự kiến/Thực tế)</span>
              <div className="text-sm lg:text-base font-black font-mono text-rose-600 dark:text-rose-400">
                {formatVND(totalExpectedOutflow)}
              </div>
              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                Thực tế: <span className="font-bold text-rose-500">{formatVND(totalActualOutflow)}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">DÒNG TIỀN RÒNG (Thực tế)</span>
              <div className="text-sm lg:text-base font-black font-mono text-slate-950 dark:text-white">
                {formatVND(netActualCashflow)}
              </div>
              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                Dự kiến ròng: <span className="font-bold text-slate-500">{formatVND(netExpectedCashflow)}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">ĐỘ LỆCH SÁT SAO (Variance)</span>
              <div className={`text-sm lg:text-base font-black font-mono ${varianceAmt >= 0 ? "text-teal-600 dark:text-teal-400" : "text-amber-600 dark:text-amber-400"}`}>
                {varianceAmt >= 0 ? "+" : ""}{formatVND(varianceAmt)}
              </div>
              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                Sai số: <span className="font-bold">{totalExpectedInflow > 0 ? ((varianceAmt / totalExpectedInflow) * 105).toFixed(1) : 0}%</span> so dự phòng
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Forecast chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-left">
              <div className="mb-4">
                <h4 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider">
                  Biểu Đồ Dự Báo & Lũy Kế Dòng Tiền (Thu/Chi)
                </h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Dữ liệu phân tích dự báo luồng tiền vào đối soát luồng tiền ra theo kế hoạch.
                </p>
              </div>

              <div className="h-64 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={forecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#1e293b" : "#f1f5f9"} />
                    <XAxis dataKey="month" stroke={darkMode ? "#64748b" : "#94a3b8"} fontSize={10} tickLine={false} />
                    <YAxis stroke={darkMode ? "#64748b" : "#94a3b8"} fontSize={10} tickLine={false} tickFormatter={(val) => roundedInMillions(val / 1000000)} />
                    <RechartsTooltip 
                      formatter={(val: any) => [formatVND(Number(val)), ""]}
                      contentStyle={{ backgroundColor: darkMode ? "#020617" : "#ffffff", borderColor: darkMode ? "#1e293b" : "#e2e8f0" }}
                      labelStyle={{ color: darkMode ? "#ffffff" : "#0f172a", fontWeight: "bold" }}
                    />
                    <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                    <Bar name="Dự thu" dataKey="expectedInflow" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar name="Thực thu" dataKey="actualInflow" fill="#34d399" radius={[4, 4, 0, 0]} opacity={0.8} />
                    <Bar name="Dự chi" dataKey="expectedOutflow" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    <Bar name="Thực chi" dataKey="actualOutflow" fill="#f87171" radius={[4, 4, 0, 0]} opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Comparison of Net */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-left">
              <div className="mb-4">
                <h4 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider">
                  Dự Kiến Ròng vs Thực Tế Ròng Hàng Tháng
                </h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Dự phóng chênh lệch dòng tiền ròng của từng tháng để tính toán vốn lưu động dự phòng.
                </p>
              </div>

              <div className="h-64 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "#1e293b" : "#f1f5f9"} />
                    <XAxis dataKey="month" stroke={darkMode ? "#64748b" : "#94a3b8"} fontSize={10} tickLine={false} />
                    <YAxis stroke={darkMode ? "#64748b" : "#94a3b8"} fontSize={10} tickLine={false} tickFormatter={(val) => roundedInMillions(val / 1000000)} />
                    <RechartsTooltip 
                      formatter={(val: any) => [formatVND(Number(val)), ""]}
                      contentStyle={{ backgroundColor: darkMode ? "#020617" : "#ffffff", borderColor: darkMode ? "#1e293b" : "#e2e8f0" }}
                      labelStyle={{ color: darkMode ? "#ffffff" : "#0f172a", fontWeight: "bold" }}
                    />
                    <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" name="Net Dự Kiến" dataKey="netExpected" stroke="#0097A7" strokeWidth={3} activeDot={{ r: 8 }} />
                    <Line type="monotone" name="Net Thực Tế" dataKey="netActual" stroke="#f59e0b" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Table list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider">
                Lịch trình và Đối soát dòng tiền chi tiết
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800">Ngày thanh toán</th>
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800">Loại luồng tiền</th>
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800">Phân mục (Category)</th>
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800">Kế hoạch / Dự kiến</th>
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800">Thực nhận / Thực chi</th>
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800">Ghi chú</th>
                    <th className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {cashflowList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-400 dark:text-slate-500">
                        Chưa có lịch trình dòng tiền nào được đăng ký. Nhấn "Lên lịch dòng tiền" để tạo mới.
                      </td>
                    </tr>
                  ) : (
                    cashflowList.map((item) => {
                      const isOver = item.actual_amount !== null && item.actual_amount !== undefined;
                      
                      return (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/40 transition-colors">
                          <td className="px-6 py-3.5 font-mono font-semibold text-slate-900 dark:text-slate-300">
                            {item.transaction_date}
                          </td>
                          <td className="px-6 py-3.5">
                            {item.type === 'inflow' ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 animate-fadeIn">
                                Hợp phần THU (Inflow)
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-rose-500/10 text-rose-500 border border-rose-500/20 animate-fadeIn">
                                Hợp phần CHI (Outflow)
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 font-semibold text-slate-700 dark:text-slate-300">
                            {item.category}
                          </td>
                          <td className="px-6 py-3.5 font-mono font-bold text-slate-900 dark:text-white">
                            {formatVND(item.expected_amount)}
                          </td>
                          <td className="px-6 py-3.5 font-mono font-bold">
                            {isOver ? (
                              <span className={item.type === 'inflow' ? 'text-emerald-500' : 'text-rose-500'}>
                                {formatVND(item.actual_amount)}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-600 block italic">Dự phòng (Chưa thu chi)</span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                            {item.notes || <span className="text-slate-300 dark:text-slate-700">-</span>}
                          </td>
                          <td className="px-6 py-3.5 text-right space-x-1">
                            {!isOver && (
                              <button
                                onClick={() => handleConfirmPaid(item)}
                                title="Xác nhận số thực tế giống dự kiến"
                                className="px-2 py-1 text-[10px] font-bold bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white border border-emerald-500/20 rounded-md transition cursor-pointer"
                              >
                                Nghiệm thu khớp
                              </button>
                            )}
                            <button
                              onClick={() => openEditCf(item)}
                              className="px-2 py-1 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-[#0097A7] dark:hover:bg-teal-600 text-slate-700 dark:text-slate-300 hover:text-white rounded-md transition cursor-pointer"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => handleCfDelete(item.id)}
                              className="px-2 py-1 text-[10px] font-bold bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-md transition cursor-pointer"
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'valuations' && (
        <div className="space-y-6 animate-fadeIn text-left">
          {/* Valuation Tab Header */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm text-left">
            <div className="text-left w-full md:w-auto">
              <h3 className="text-sm font-extrabold text-[#0097A7] dark:text-teal-400 uppercase tracking-wider mt-0 pt-0 flex items-center gap-2">
                <Activity size={16} className="text-[#0097A7] dark:text-teal-400" />
                Lịch sử định giá & Biên độ biến động giá trị tài sản
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                Lưu trữ tất cả các mốc thẩm định giá trị của tài sản theo thời gian thực (được xác thực định kỳ hoặc theo thị trường). Các lần cập nhật định giá mới nhất sẽ tự động điều chỉnh tổng giá trị tài sản toàn hệ thống.
              </p>
              {valuationsError && (
                <span className="text-[10px] text-[#EF4444] bg-red-400/10 px-2 py-0.5 mt-2 rounded inline-block font-bold">
                  {valuationsError}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
              {/* Refresh Button */}
              <button
                onClick={fetchValuationsData}
                disabled={isValuationsLoading}
                className="p-2.5 bg-slate-100 dark:bg-slate-950 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-550 dark:text-slate-400 transition-colors cursor-pointer disabled:opacity-50"
                title="Làm mới dữ liệu"
              >
                <RefreshCw size={14} className={isValuationsLoading ? 'animate-spin' : ''} />
              </button>

              {/* Add Valuation Button */}
              <button
                onClick={() => setIsValuationModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black uppercase tracking-wide cursor-pointer transition-colors shadow-sm"
              >
                <Plus size={14} />
                <span>Thêm định giá mới</span>
              </button>
            </div>
          </div>

          {/* Recharts Line Chart illustrating asset trend values */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider block text-left">
              Biểu đồ biến động xu hướng giá trị (Tỷ VND)
            </h4>
            <div className="h-72 w-full">
              {valuationsList.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs font-mono">
                  Đang thu thập mốc định giá...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={valuationsList.map(v => ({
                      date: v.valuation_date ? new Date(v.valuation_date).toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric' }) : '',
                      'Giá trị (Tỷ)': parseFloat((v.value / 1000000000).toFixed(2)),
                      method: v.valuation_method === 'market' ? 'Thị trường' : v.valuation_method === 'appraised' ? 'Savills' : 'Kế toán',
                      notes: v.notes || ''
                    }))}
                    margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1E293B' : '#E2E8F0'} vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fill: darkMode ? '#94A3B8' : '#64748B', fontSize: 10, fontFamily: 'monospace' }} 
                      stroke={darkMode ? '#334155' : '#CBD5E1'}
                    />
                    <YAxis 
                      tick={{ fill: darkMode ? '#94A3B8' : '#64748B', fontSize: 10, fontFamily: 'monospace' }} 
                      stroke={darkMode ? '#334155' : '#CBD5E1'}
                      label={{ value: 'Tỷ VND', angle: -90, position: 'insideLeft', style: { fill: darkMode ? '#94A3B8' : '#64748B', fontSize: 10 } }}
                    />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: darkMode ? '#0F172A' : '#FFFFFF',
                        borderColor: darkMode ? '#1E293B' : '#E2E8F0',
                        color: darkMode ? '#FFFFFF' : '#0F172A',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                    <Line 
                      type="monotone" 
                      dataKey="Giá trị (Tỷ)" 
                      stroke="#0097A7" 
                      strokeWidth={3}
                      activeDot={{ r: 8 }} 
                      name="Giá trị tài sản (Tỷ VND)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Table list of valuation records */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider block text-left">
              Bảng lưu trữ lịch sử định giá chi tiết
            </h4>
            
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4 text-left">Ngày định giá</th>
                    <th className="py-3.5 px-4 text-right">Giá trị thẩm định</th>
                    <th className="py-3.5 px-4 text-right">Biên độ dao động</th>
                    <th className="py-3.5 px-4 text-left">Phương pháp áp dụng</th>
                    <th className="py-3.5 px-4 text-left">Ghi chú kiểm toán</th>
                    <th className="py-3.5 px-4 text-left">Người tạo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {valuationsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 dark:text-slate-500 font-mono">
                        Không tìm thấy nhật ký biến động định giá nào.
                      </td>
                    </tr>
                  ) : (
                    [...valuationsList].reverse().map((val) => (
                      <tr 
                        key={val.id} 
                        className="hover:bg-slate-50 dark:hover:bg-slate-850/20 transition-colors text-slate-705 dark:text-slate-300"
                      >
                        <td className="py-3 px-4 font-bold font-mono">
                          {val.valuation_date}
                        </td>
                        <td className="py-3 px-4 text-right font-black font-mono text-[#0097A7] dark:text-teal-400">
                          {formatVND(val.value)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold font-mono">
                          {val.percent_change > 0 ? (
                            <span className="text-emerald-500">▲ +{val.percent_change}%</span>
                          ) : val.percent_change < 0 ? (
                            <span className="text-rose-500">▼ {val.percent_change}%</span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">0.00%</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono tracking-wider ${
                            val.valuation_method === 'market' 
                              ? 'bg-emerald-550/10 text-emerald-400' 
                              : val.valuation_method === 'appraised'
                                ? 'bg-indigo-500/10 text-indigo-400'
                                : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {val.valuation_method === 'market' 
                              ? 'Thị trường' 
                              : val.valuation_method === 'appraised'
                                ? 'Thẩm định độc lập'
                                : val.valuation_method === 'cost'
                                  ? 'Giá trị sổ sách'
                                  : 'Khác'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400 italic">
                          {val.notes || 'Không có ghi chú'}
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          {val.created_by || 'Hệ thống'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialog for Create/Edit P&L */}
      {isFormOpen && (
        <AssetPnLForm 
          initialData={editingRecord}
          onSubmit={handlePnlFormSubmit}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingRecord(undefined);
          }}
          assetName={asset.name}
        />
      )}

      {/* Modal Dialog for Add/Edit Cashflow Schedules */}
      {isCfModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl border text-left flex flex-col gap-4 ${
            darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2 text-[#0097A7] dark:text-teal-400">
                <DollarSign className="w-5 h-5 text-emerald-500" />
                {editingCf ? "Cập nhật lịch trình dòng tiền" : "Thêm kế hoạch dòng tiền mới"}
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Nhập thông tin thanh toán dự kiến hoặc thực tế để hệ thống tự động hạch toán vào biểu đồ dự phóng dòng tiền.
              </p>
            </div>

            <form onSubmit={handleCfSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Date selection input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Ngày thanh toán
                  </label>
                  <input 
                    type="date"
                    required
                    value={cfDate}
                    onChange={(e) => setCfDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7]"
                  />
                </div>

                {/* Cashflow Type selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Loại luồng tiền
                  </label>
                  <select
                    value={cfType}
                    onChange={(e: any) => {
                      setCfType(e.target.value);
                      if (e.target.value === 'inflow') setCfCategory('Doanh thu cho thuê');
                      else setCfCategory('Chi phí vận hành');
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7]"
                  >
                    <option value="inflow">Thu (Inflow)</option>
                    <option value="outflow">Chi (Outflow)</option>
                  </select>
                </div>
              </div>

              {/* Category selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Phân mục (Category)
                </label>
                <select
                  value={cfCategory}
                  onChange={(e) => setCfCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7]"
                >
                  {cfType === 'inflow' ? (
                    <>
                      <option value="Doanh thu cho thuê">Doanh thu cho thuê</option>
                      <option value="Thu phí tư vấn">Thu phí tư vấn</option>
                      <option value="Hợp tác đầu tư">Hợp tác đầu tư</option>
                      <option value="Thanh lý tài sản">Thanh lý tài sản</option>
                      <option value="Doanh thu khai thác khác">Doanh thu khai thác khác</option>
                    </>
                  ) : (
                    <>
                      <option value="Chi phí vận hành">Chi phí vận hành</option>
                      <option value="Bảo trì bảo dưỡng">Bảo trì bảo dưỡng</option>
                      <option value="Thuế & Phí Nhà nước">Thuế & Phí Nhà nước</option>
                      <option value="Trả lãi vay ngân hàng">Trả lãi vay ngân hàng</option>
                      <option value="Chi khác">Chi khác</option>
                    </>
                  )}
                </select>
              </div>

              {/* Amounts inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Vốn dự kiến (VND)
                  </label>
                  <input 
                    type="number"
                    required
                    min="0"
                    placeholder="VD: 50000000"
                    value={cfExpectedAmount}
                    onChange={(e) => setCfExpectedAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    Thực tế (VND) - Trống nếu chưa thu chi
                  </label>
                  <input 
                    type="number"
                    min="0"
                    placeholder="Bỏ trống nếu chưa khớp"
                    value={cfActualAmount}
                    onChange={(e) => setCfActualAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7]"
                  />
                </div>
              </div>

              {/* Notes input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Ghi chú giao dịch
                </label>
                <textarea 
                  rows={2}
                  placeholder="VD: Thu đợt 2 của quý 1..."
                  value={cfNotes}
                  onChange={(e) => setCfNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7] resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsCfModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isCfSubmitting}
                  className="px-5 py-2 text-xs font-black uppercase tracking-wider bg-[#0097A7] text-white rounded-xl hover:bg-[#00838F] disabled:bg-slate-300 transition cursor-pointer"
                >
                  {isCfSubmitting ? "Đang xử lý..." : "Lưu dữ liệu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Dialog for Add asset valuations */}
      {isValuationModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className={`w-full max-w-md rounded-2xl p-6 shadow-2xl border text-left flex flex-col gap-4 ${
            darkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2 text-[#0097A7] dark:text-teal-400">
                <Activity className="w-5 h-5" />
                Thêm mốc định giá tài sản mới
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Nhập số liệu định giá thực tế tại một thời điểm để cập nhật lịch sử tăng trưởng của {asset.name}.
              </p>
            </div>

            <form onSubmit={handleValuationSubmit} className="space-y-4">
              {/* Date selection input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Ngày định giá
                </label>
                <div className="relative">
                  <input 
                    type="date"
                    required
                    value={newValDate}
                    onChange={(e) => setNewValDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-805 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7] text-left"
                  />
                </div>
              </div>

              {/* Amount input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Giá trị định giá (VND)
                </label>
                <div className="relative">
                  <input 
                    type="number"
                    required
                    min="1"
                    placeholder="ví dụ: 145000000000"
                    value={newValAmount}
                    onChange={(e) => setNewValAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-805 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7] text-left font-mono"
                  />
                </div>
                {parseFloat(newValAmount) > 0 && (
                  <span className="text-[9px] font-bold text-[#0097A7] dark:text-teal-400 block mt-1 font-mono">
                    = {formatVND(parseFloat(newValAmount))}
                  </span>
                )}
              </div>

              {/* Method valuation input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Phương pháp định giá
                </label>
                <div className="relative">
                  <select 
                    value={newValMethod}
                    onChange={(e) => setNewValMethod(e.target.value)}
                    className="appearance-none w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-805 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7]"
                  >
                    <option value="market">Giá thị trường tự do (Market Value)</option>
                    <option value="appraised">Thẩm định độc lập (Appraised Value - Savills/đối tác)</option>
                    <option value="cost">Nguyên giá/Giá trị sổ sách kế toán (Cost Value)</option>
                    <option value="other">Phương pháp phối hợp khác (Other)</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                </div>
              </div>

              {/* Notes of audits input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Ghi chú kiểm soát & Thẩm định
                </label>
                <textarea 
                  rows={2}
                  placeholder="Nhập thông tin đơn vị đánh giá giá trị, cơ sở hoặc quyết định..."
                  value={newValNotes}
                  onChange={(e) => setNewValNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-205 dark:border-slate-805 text-xs font-semibold rounded-lg p-2.5 outline-none focus:border-[#0097A7] text-left"
                />
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsValuationModalOpen(false)}
                  className="px-4 py-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={newValSubmitting}
                  className="px-4 py-2 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer shadow-md disabled:opacity-50"
                >
                  {newValSubmitting ? 'Đang thực thi...' : 'Xác thực định giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeSubTab === 'returns' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top description */}
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-slate-800 dark:text-slate-100">
                Chỉ số hiệu suất sinh lời (Profitability & Returns)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Được tính toán theo thời gian thực (Real-time Financial Solvers) dựa trên dòng tiền P&L và lịch sử định giá tài sản.
              </p>
            </div>
          </div>

          {/* Loading and Error states */}
          {isReturnsLoading && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-2xl flex flex-col justify-center items-center gap-3">
              <div className="w-8 h-8 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-400 font-mono">Đang giải phương trình IRR & ROI lũy kế tài sản...</p>
            </div>
          )}

          {returnsError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs p-4 rounded-xl">
              {returnsError}
            </div>
          )}

          {!isReturnsLoading && returnsData && (
            <>
              {/* KPIs indicators Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {/* ROI CARD */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-center">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">ROI Toàn diện</span>
                  <div className="text-xl md:text-2xl font-black text-[#0097A7] dark:text-teal-400 font-mono mt-2">
                    {returnsData.roi}%
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Tỷ suất sinh lời tổng hợp</span>
                </div>

                {/* IRR CARD */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-center">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">IRR Nội hoàn</span>
                  <div className="text-xl md:text-2xl font-black text-amber-500 font-mono mt-2">
                    {returnsData.irr}%
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Lợi suất năm hóa liên tục</span>
                </div>

                {/* YTD CARD */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-center">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block">YTD Return</span>
                  <div className="text-xl md:text-2xl font-black text-indigo-500 font-mono mt-2">
                    {returnsData.ytd}%
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Lũy kế từ đầu năm 2026</span>
                </div>

                {/* QTD CARD */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-center">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block">QTD Return</span>
                  <div className="text-xl md:text-2xl font-black text-blue-500 font-mono mt-2">
                    {returnsData.qtd}%
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Hiệu suất Q2/2026</span>
                </div>

                {/* MTD CARD */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm text-center col-span-2 md:col-span-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block">MTD Return</span>
                  <div className="text-xl md:text-2xl font-black text-emerald-500 font-mono mt-2">
                    {returnsData.mtd}%
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 block">Hiệu suất Tháng 6/2026</span>
                </div>
              </div>

              {/* Chart & Explanations */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-5">Biểu đồ so sánh tỷ lệ lợi suất sinh lời (%)</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { name: 'MTD', value: returnsData.mtd },
                          { name: 'QTD', value: returnsData.qtd },
                          { name: 'YTD', value: returnsData.ytd },
                          { name: 'ROI', value: returnsData.roi },
                          { name: 'IRR', value: returnsData.irr }
                        ]}
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.2} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(val) => `${val}%`} />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderColor: '#334155',
                            borderRadius: '12px',
                            color: '#ffffff'
                          }}
                          formatter={(val: number) => [`${val}%`, 'Tỷ suất']}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {
                            [
                              { fill: '#10b981' },
                              { fill: '#3b82f6' },
                              { fill: '#6366f1' },
                              { fill: '#0097A7' },
                              { fill: '#f59e0b' }
                            ].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))
                          }
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Terminology card */}
                <div className="bg-slate-950 dark:bg-slate-900 text-slate-200 border border-slate-900 dark:border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Giải nghĩa thuật ngữ</span>
                    <div className="mt-4 space-y-4">
                      <div>
                        <h5 className="text-xs font-bold text-[#0097A7] dark:text-teal-400">ROI (Return on Investment)</h5>
                        <p className="text-[11px] text-slate-400 mt-1 lines-spaced">
                          Tỷ suất sinh lời thực tế trên vốn chủ sở hữu ban đầu cộng dồn với P&L khai thác định kỳ và chênh lệch điều chỉnh định giá.
                        </p>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-amber-500 font-mono">IRR (Internal Rate of Return)</h5>
                        <p className="text-[11px] text-slate-400 mt-1 lines-spaced">
                          Hệ số hoàn vốn nội bộ – phản ánh tốc độ sinh lời hiệu dụng theo năm (Annualized) từ toàn bộ dòng tiền. Nếu IRR vượt trội so với chi phí đòn bẩy, tài sản đang thặng dư hoàn hảo.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500 border-t border-slate-800 dark:border-slate-800 pt-3 mt-4">
                    Công thức tuân thủ tiêu chuẩn tài chính quốc tế IFRS.
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <UpdateOwnershipModal
        isOpen={isOwnershipModalOpen}
        onClose={() => setIsOwnershipModalOpen(false)}
        assetId={asset.id}
        assetName={asset.name}
        assetsState={assetsState}
        canEdit={canManageOwnership}
      />

    </div>
  );
};
