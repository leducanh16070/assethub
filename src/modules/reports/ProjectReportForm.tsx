import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  FolderOpen, 
  User, 
  DollarSign, 
  TrendingUp, 
  Shield, 
  FileText, 
  Calendar, 
  Plus, 
  Trash2, 
  Upload, 
  Check, 
  AlertCircle, 
  Info, 
  ArrowUpRight, 
  Percent,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { DataForm } from '../../components/common/DataForm';
import { projectReportSchema, ProjectReportFormData } from '../../schemas/reportSchema';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

interface ProjectReportFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

const TABS = [
  { id: 'project', label: 'Thông tin dự án', icon: FolderOpen },
  { id: 'owner', label: 'Chủ sở hữu', icon: User },
  { id: 'financial', label: 'Tài chính & P&L', icon: DollarSign },
  { id: 'evaluation', label: 'Đánh giá', icon: TrendingUp },
  { id: 'risk', label: 'Rủi ro', icon: Shield },
  { id: 'documents', label: 'Tài liệu', icon: FileText },
  { id: 'periodic', label: 'Báo cáo định kỳ', icon: Calendar },
];

export function ProjectReportForm({ onClose, onSuccess, initialData }: ProjectReportFormProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('project');

  // Local helper states for dynamic entry additions
  const [newCoOwner, setNewCoOwner] = useState({ name: '', type: 'individual' as any, ownership: 0, investedAmount: 0 });
  const [newStrength, setNewStrength] = useState('');
  const [newWeakness, setNewWeakness] = useState('');
  const [newOpportunity, setNewOpportunity] = useState('');
  const [newThreat, setNewThreat] = useState('');
  const [newRiskFactor, setNewRiskFactor] = useState({ factor: '', impact: 'medium' as any, probability: 55, mitigation: '' });
  const [newDoc, setNewDoc] = useState({ name: '', type: 'financial' as any, fileUrl: 'https://cdn.assethub.com/files/report-temp.pdf' });
  const [newPeriodic, setNewPeriodic] = useState({ period: '', date: '', revenue: 0, expense: 0, profit: 0, notes: '' });

  // Main React Hook Form hooks setup
  const { 
    register, 
    handleSubmit, 
    watch, 
    setValue, 
    control, 
    formState: { errors, isSubmitting } 
  } = useForm<any>({
    resolver: zodResolver(projectReportSchema),
    defaultValues: initialData ? {
      ...initialData,
      mainOwner: initialData.mainOwner || { name: '', type: 'company', ownership: 100 },
      coOwners: initialData.coOwners || [],
      strengths: initialData.strengths || [],
      weaknesses: initialData.weaknesses || [],
      opportunities: initialData.opportunities || [],
      threats: initialData.threats || [],
      riskFactors: initialData.riskFactors || [],
      documents: initialData.documents || [],
      reports: initialData.reports || [],
      revenueBreakdown: initialData.revenueBreakdown || { sales: 0, services: 0, other: 0 },
      expenseBreakdown: initialData.expenseBreakdown || { operating: 0, personnel: 0, marketing: 0, interest: 0, depreciation: 0, tax: 0, other: 0 },
    } : {
      projectCode: 'PRJ-' + Math.floor(100 + Math.random() * 900),
      projectName: '',
      projectType: 'real_estate',
      projectStatus: 'planning',
      startDate: new Date().toISOString().split('T')[0],
      expectedEndDate: '',
      description: '',
      location: '',
      sector: '',
      mainOwner: { name: '', type: 'company', ownership: 100, email: '', phone: '', taxCode: '', address: '' },
      coOwners: [],
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
      totalInvestment: 0,
      investedCapital: 0,
      outstandingCapital: 0,
      totalRevenue: 0,
      revenueBreakdown: { sales: 0, services: 0, other: 0 },
      totalExpenses: 0,
      expenseBreakdown: { operating: 0, personnel: 0, marketing: 0, interest: 0, depreciation: 0, tax: 0, other: 0 },
      grossProfit: 0,
      operatingProfit: 0,
      netProfit: 0,
      profitMargin: 0,
      roi: 0,
      irr: 12,
      paybackPeriod: 24,
      overallScore: 7,
      riskScore: 4,
      potentialScore: 8,
      recommendation: 'buy',
      actionPlan: '',
      riskLevel: 'medium',
      riskFactors: [],
      marketRisk: 50,
      financialRisk: 40,
      operationalRisk: 45,
      legalRisk: 30,
      regulatoryRisk: 35,
      documents: [],
      reports: []
    }
  });

  // Watch field arrays via field-array controller structures
  const { fields: coOwnerFields, append: appendCoOwner, remove: removeCoOwner } = useFieldArray({ control, name: 'coOwners' });
  const { fields: strengthFields, append: appendStrength, remove: removeStrength } = useFieldArray({ control, name: 'strengths' as any });
  const { fields: weaknessFields, append: appendWeakness, remove: removeWeakness } = useFieldArray({ control, name: 'weaknesses' as any });
  const { fields: opportunityFields, append: appendOpportunity, remove: removeOpportunity } = useFieldArray({ control, name: 'opportunities' as any });
  const { fields: threatFields, append: appendThreat, remove: removeThreat } = useFieldArray({ control, name: 'threats' as any });
  const { fields: riskFactorFields, append: appendRiskFactor, remove: removeRiskFactor } = useFieldArray({ control, name: 'riskFactors' });
  const { fields: documentFields, append: appendDocument, remove: removeDocument } = useFieldArray({ control, name: 'documents' });
  const { fields: reportFields, append: appendReport, remove: removeReport } = useFieldArray({ control, name: 'reports' });

  // Dynamic automatic math calculator watch loops
  const totalInvestment = watch('totalInvestment') || 0;
  const salesRevenue = watch('revenueBreakdown.sales') || 0;
  const servicesRevenue = watch('revenueBreakdown.services') || 0;
  const otherRevenue = watch('revenueBreakdown.other') || 0;

  const costOperating = watch('expenseBreakdown.operating') || 0;
  const costPersonnel = watch('expenseBreakdown.personnel') || 0;
  const costMarketing = watch('expenseBreakdown.marketing') || 0;
  const costInterest = watch('expenseBreakdown.interest') || 0;
  const costDeprec = watch('expenseBreakdown.depreciation') || 0;
  const costTax = watch('expenseBreakdown.tax') || 0;
  const costOther = watch('expenseBreakdown.other') || 0;

  const totalRevenueCalculated = salesRevenue + servicesRevenue + otherRevenue;
  const totalExpensesCalculated = costOperating + costPersonnel + costMarketing + costInterest + costDeprec + costTax + costOther;
  
  const netProfitCalculated = totalRevenueCalculated - totalExpensesCalculated;
  const marginCalculated = totalRevenueCalculated > 0 ? (netProfitCalculated / totalRevenueCalculated) * 100 : 0;
  const roiCalculated = totalInvestment > 0 ? (netProfitCalculated / totalInvestment) * 100 : 0;

  // React effect trigger to synchronize computed state boundaries
  useEffect(() => {
    setValue('totalRevenue', totalRevenueCalculated);
    setValue('totalExpenses', totalExpensesCalculated);
    setValue('netProfit', netProfitCalculated);
    setValue('profitMargin', parseFloat(marginCalculated.toFixed(2)));
    setValue('roi', parseFloat(roiCalculated.toFixed(2)));
  }, [totalRevenueCalculated, totalExpensesCalculated, totalInvestment, setValue]);

  const handleFormSubmit = async (data: any) => {
    if (!user) return;
    try {
      const payload = {
        ...data,
        totalRevenue: totalRevenueCalculated,
        totalExpenses: totalExpensesCalculated,
        netProfit: netProfitCalculated,
        profitMargin: parseFloat(marginCalculated.toFixed(2)),
        roi: parseFloat(roiCalculated.toFixed(2)),
        updatedAt: new Date().toISOString(),
        createdBy: user.name || 'System Admin',
        // Support fallback search integrations inside Partner projects or transaction links
        name: data.projectName,
        code: data.projectCode,
        status: data.projectStatus === 'operating' ? 'Active' : (data.projectStatus === 'exited' ? 'Completed' : 'Draft')
      };

      if (initialData && initialData.id) {
        await api.put(`/reports/${initialData.id}`, payload);
      } else {
        await api.post('/reports', payload);
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Submit complex project report error:', err);
      alert('Đã xảy ra lỗi khi lưu báo cáo dự án.');
    }
  };

  return (
    <DataForm
      title="Báo cáo Phân tích Đầu tư Dự án"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(handleFormSubmit)}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Navigation Tabs Header */}
        <div className="flex border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto scroller-hidden">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold whitespace-nowrap border-b-2 uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400 bg-teal-500/5' 
                    : 'border-transparent text-slate-450 hover:text-slate-650 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Project Basic Info */}
        {activeTab === 'project' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
            <h3 className="col-span-full text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Thông tin nhận diện dự án / Tài sản đầu tư
            </h3>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Mã định danh dự án *</label>
              <input 
                type="text" 
                {...register('projectCode')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                placeholder="VD: PRJ-LD-HANOI"
              />
              {errors.projectCode && <p className="text-[10px] text-rose-500">{errors.projectCode.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tên dự án *</label>
              <input 
                type="text" 
                {...register('projectName')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                placeholder="VD: Khu nghỉ dưỡng Vĩnh Thịnh giai đoạn 2"
              />
              {errors.projectName && <p className="text-[10px] text-rose-500">{errors.projectName.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Loại cấu trúc tài sản</label>
              <select 
                {...register('projectType')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 cursor-pointer"
              >
                <option value="real_estate">Bất động sản cao cấp</option>
                <option value="infrastructure">Năng lượng & Cơ sở hạ tầng (Infrastructure)</option>
                <option value="private_equity">Cổ phần tư nhân (Private Equity)</option>
                <option value="startup">Startup & Đầu tư rủi ro (Venture Capital)</option>
                <option value="fund">Quỹ thành viên độc lập</option>
                <option value="other">Các loại tài sản khác</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Trạng thái triển khai</label>
              <select 
                {...register('projectStatus')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 cursor-pointer"
              >
                <option value="planning">Đang lập kế hoạch / Khảo sát khả thi</option>
                <option value="execution">Đang thi công / Giải ngân xây dựng</option>
                <option value="operating">Đang khai thác thương mại / Vận hành</option>
                <option value="exited">Đã thoái vốn toàn phần & Thanh toán</option>
                <option value="suspended">Tạm ngừng thực hiện / Chờ tái cấu trúc</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Ngày giải ngân ban đầu</label>
              <input 
                type="date" 
                {...register('startDate')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Ngày kỳ vọng kết thúc / Thoái vốn</label>
              <input 
                type="date" 
                {...register('expectedEndDate')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Địa bàn / Khu vực hành chính</label>
              <input 
                type="text" 
                {...register('location')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                placeholder="VD: Quận 1, TP. Hồ Chí Minh"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Lĩnh vực hoạt động (Sector)</label>
              <input 
                type="text" 
                {...register('sector')}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                placeholder="VD: Năng lượng tái tạo, Nghỉ dưỡng sinh thái"
              />
            </div>

            <div className="space-y-1 col-span-full">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tóm tắt mô tả nội dung dự án</label>
              <textarea 
                {...register('description')}
                rows={3}
                className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-teal-500/20"
                placeholder="Mô tả cụ thể và kỹ lưỡng các mục tiêu đầu tư, quy mô tài sản dự kiến và cấu trúc giải ngân..."
              />
            </div>
          </div>
        )}

        {/* Tab 2: Owners & Partners */}
        {activeTab === 'owner' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Chủ sở hữu & Đại diện Pháp luật
            </h3>

            {/* Primary Main Owner Section */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-450 uppercase block tracking-wider">🏢 CHỦ SỞ HỮU GỐC / THỤ HƯỞNG CHÍNH</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Tên chủ đầu tư chính *</label>
                  <input 
                    type="text" 
                    {...register('mainOwner.name')}
                    placeholder="VD: Tập đoàn Vinh Thịnh Capital"
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                  {(errors as any).mainOwner?.name && <p className="text-[10px] text-rose-500">{(errors as any).mainOwner.name.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Phân loại thực thể</label>
                  <select 
                    {...register('mainOwner.type')}
                    className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                  >
                    <option value="company">Tổ chức Doanh nghiệp</option>
                    <option value="individual">Cá nhân (HNWI/UHNWI)</option>
                    <option value="fund">Quỹ tài chính</option>
                    <option value="group">Liên danh liên minh tập đoàn</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Mã số thuế / Giấy phép</label>
                  <input 
                    type="text" 
                    {...register('mainOwner.taxCode')}
                    placeholder="Mã số thuế"
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Tỷ lệ nắm giữ cổ phần gốc (%)</label>
                  <input 
                    type="number" 
                    {...register('mainOwner.ownership', { valueAsNumber: true })}
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg font-bold text-center"
                    min="0" max="100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Email liên lạc</label>
                  <input 
                    type="email" 
                    {...register('mainOwner.email')}
                    placeholder="contact@corporation.vn"
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">Số điện thoại</label>
                  <input 
                    type="text" 
                    {...register('mainOwner.phone')}
                    placeholder="028-3920XXXX"
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Co-Owners Builder */}
            <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-2xl bg-white dark:bg-slate-950/40 space-y-3">
              <span className="text-[10px] font-bold text-slate-450 uppercase flex justify-between tracking-wider">
                <span>ĐỒNG SỞ HỮU KHÁC / THÀNH VIÊN ĐẦU TƯ LIÊN DANH ({coOwnerFields.length})</span>
                <span className="text-[#0097A7] font-mono hover:underline cursor-pointer">Cấu trúc đa cổ đông</span>
              </span>

              <div className="grid grid-cols-4 gap-2">
                <input 
                  type="text" 
                  value={newCoOwner.name}
                  onChange={e => setNewCoOwner(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Họ tên đối tác..." 
                  className="col-span-2 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg"
                />
                <select 
                  value={newCoOwner.type} 
                  onChange={e => setNewCoOwner(prev => ({ ...prev, type: e.target.value as any }))}
                  className="px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg cursor-pointer"
                >
                  <option value="individual">Cá nhân</option>
                  <option value="company">Tổ chức pháp lý</option>
                  <option value="fund">Vốn đầu tư</option>
                </select>
                
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={newCoOwner.ownership || ''}
                    onChange={e => setNewCoOwner(prev => ({ ...prev, ownership: parseFloat(e.target.value) || 0 }))}
                    placeholder="% Sở hữu" 
                    className="w-full px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-center"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!newCoOwner.name) return;
                      appendCoOwner(newCoOwner);
                      setNewCoOwner({ name: '', type: 'individual', ownership: 0, investedAmount: 0 });
                    }}
                    className="p-1 px-3 bg-[#0097A7] text-white rounded-lg hover:bg-teal-600 transition-colors flex items-center"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {coOwnerFields.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-150 dark:border-slate-850 divide-y divide-slate-100 dark:divide-slate-850 max-h-36 overflow-y-auto">
                  {coOwnerFields.map((item: any, idx: number) => (
                    <div key={item.id} className="p-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{item.name}</p>
                        <p className="text-[10px] text-slate-450 uppercase font-mono tracking-wider">{item.type} • Sở hữu {item.ownership}%</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removeCoOwner(idx)} 
                        className="text-rose-500 hover:text-rose-600 transition-colors p-1"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Financial Assets & P&L Statement */}
        {activeTab === 'financial' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Phân khúc Nguồn Vốn & Kết cấu Kinh doanh (P&L)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tổng vốn đầu tư kế hoạch (VND) *</label>
                <input 
                  type="number" 
                  {...register('totalInvestment', { valueAsNumber: true })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 font-black text-amber-600"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono">Đã giải ngân thực tế (VND)</label>
                <input 
                  type="number" 
                  {...register('investedCapital', { valueAsNumber: true })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 font-mono text-emerald-600"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono">Vốn chưa giải ngân (VND)</label>
                <input 
                  type="number" 
                  {...register('outstandingCapital', { valueAsNumber: true })}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Revenue stream breakdown */}
              <div className="bg-slate-50/50 dark:bg-slate-900/10 border border-slate-200/85 dark:border-slate-800/80 p-4 rounded-2xl space-y-3">
                <span className="text-[10px] font-bold text-[#0097A7] uppercase tracking-wider block">Doanh thu phân mảnh (Revenue Streams)</span>
                
                <div className="space-y-2">
                  <div className="flex gap-2 items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Bán sản phẩm / Đầu ra chính</span>
                    <input 
                      type="number" 
                      {...register('revenueBreakdown.sales', { valueAsNumber: true })} 
                      className="w-32 px-2 py-1 text-right text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="flex gap-2 items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Cung cấp dịch vụ đi kèm</span>
                    <input 
                      type="number" 
                      {...register('revenueBreakdown.services', { valueAsNumber: true })} 
                      className="w-32 px-2 py-1 text-right text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="flex gap-2 items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Các doanh thu tài sản khác</span>
                    <input 
                      type="number" 
                      {...register('revenueBreakdown.other', { valueAsNumber: true })} 
                      className="w-32 px-2 py-1 text-right text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-xs font-black">
                    <span>TỔNG DOANH THU THU HOẠCH</span>
                    <span className="text-emerald-500 font-mono text-[13px]">{totalRevenueCalculated.toLocaleString()} VND</span>
                  </div>
                </div>
              </div>

              {/* Expense Breakdown breakdown */}
              <div className="bg-slate-50/50 dark:bg-slate-900/10 border border-slate-200/85 dark:border-slate-800/80 p-4 rounded-2xl space-y-2">
                <span className="text-[10px] font-bold text-[#0097A7] uppercase tracking-wider block">Yếu tố Chi phí vận hành & Tài chính (7 hạng mục)</span>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="space-y-1">
                    <label className="text-[9px] text-[#0097A7] uppercase font-bold">Lao động / Nhân sự</label>
                    <input type="number" {...register('expenseBreakdown.personnel', { valueAsNumber: true })} className="w-full px-2 py-1 border rounded" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-[#0097A7] uppercase font-bold">Vận hành lõi</label>
                    <input type="number" {...register('expenseBreakdown.operating', { valueAsNumber: true })} className="w-full px-2 py-1 border rounded" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-[#0097A7] uppercase font-bold">Marketing & Tiếp thị</label>
                    <input type="number" {...register('expenseBreakdown.marketing', { valueAsNumber: true })} className="w-full px-2 py-1 border rounded" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-[#0097A7] uppercase font-bold">Lãi suất vốn vay</label>
                    <input type="number" {...register('expenseBreakdown.interest', { valueAsNumber: true })} className="w-full px-2 py-1 border rounded" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-[#0097A7] uppercase font-bold">Khấu hao tài sản</label>
                    <input type="number" {...register('expenseBreakdown.depreciation', { valueAsNumber: true })} className="w-full px-2 py-1 border rounded" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-[#0097A7] uppercase font-bold">Thuế tài khóa</label>
                    <input type="number" {...register('expenseBreakdown.tax', { valueAsNumber: true })} className="w-full px-2 py-1 border rounded" />
                  </div>
                </div>

                <div className="border-t border-slate-200/60 pt-2 flex items-center justify-between text-xs font-black">
                  <span>TỔNG CHI PHÍ PHÁT SINH</span>
                  <span className="text-rose-500 font-mono text-[13px]">{totalExpensesCalculated.toLocaleString()} VND</span>
                </div>
              </div>
            </div>

            {/* Simulated target outcome metrics badge */}
            <div className="bg-gradient-to-r from-teal-550/10 via-teal-600/5 to-emerald-550/10 p-4 rounded-2xl border border-teal-500/10 space-y-2">
              <span className="text-[10px] font-extrabold text-[#0097A7] uppercase tracking-wider block">HIỆU QUẢ ĐẦU TƯ TỰ ĐỘNG KHẢO SÁT & HOÀN VỐN</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-xs">
                  <span className="block text-[9px] font-bold text-slate-450 uppercase">LỢI NHUẬN RÒNG</span>
                  <span className={`text-sm font-black font-mono leading-none ${netProfitCalculated >= 0 ? 'text-[#0097A7]' : 'text-rose-500'}`}>
                    {netProfitCalculated.toLocaleString()} đ
                  </span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-xs">
                  <span className="block text-[9px] font-bold text-slate-450 uppercase">BIÊN LỢI NHUẬN RÒNG</span>
                  <span className="text-sm font-black font-mono leading-none text-[#0097A7]">{marginCalculated.toFixed(2)}%</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-xs">
                  <span className="block text-[9px] font-bold text-slate-450 uppercase">TỔNG SUẤT ROI</span>
                  <span className="text-sm font-black font-mono leading-none text-[#0097A7]">{roiCalculated.toFixed(2)}%</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-xs">
                  <span className="block text-[9px] font-bold text-slate-450 uppercase">HOÀN VỐN (THÁNG)</span>
                  <div className="flex items-center justify-center gap-1">
                    <input 
                      type="number" 
                      {...register('paybackPeriod', { valueAsNumber: true })} 
                      className="w-12 text-center bg-transparent font-black font-mono text-sm border-b border-dashed border-[#0097A7] text-[#0097A7] focus:outline-none"
                    />
                    <span className="text-[10px] font-bold text-slate-400">thg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Evaluation & SWOT Analysis */}
        {activeTab === 'evaluation' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Đánh giá Phân tích SWOT & Chiến lược Đầu tư
            </h3>

            {/* Score Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-900/30 p-4 rounded-2xl">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span>Điểm tổng thể dự án</span>
                  <span className="text-[#0097A7]">{watch('overallScore')}/10</span>
                </div>
                <input type="range" {...register('overallScore', { valueAsNumber: true })} min="0" max="10" step="0.5" className="w-full accent-[#0097A7]" />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span>Định lượng Rủi ro lỗi</span>
                  <span className="text-amber-600">{watch('riskScore')}/10</span>
                </div>
                <input type="range" {...register('riskScore', { valueAsNumber: true })} min="0" max="10" step="0.5" className="w-full accent-amber-500" />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span>Trọng lực Tiềm năng phát triển</span>
                  <span className="text-[#0097A7]">{watch('potentialScore')}/10</span>
                </div>
                <input type="range" {...register('potentialScore', { valueAsNumber: true })} min="0" max="10" step="0.5" className="w-full accent-teal-500" />
              </div>
            </div>

            {/* SWOT Matrix arrays builder */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Strengths (S) */}
              <div className="bg-[#E0F2F1]/30 dark:bg-teal-950/10 p-3 rounded-xl border border-teal-500/10 space-y-2">
                <span className="text-[10px] font-black text-[#0097A7] uppercase block tracking-wider">💪 ĐIỂM MẠNH NỔI TRỘI (STRENGTHS)</span>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newStrength}
                    onChange={e => setNewStrength(e.target.value)}
                    placeholder="Nhập ưu thế..."
                    className="flex-1 px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!newStrength) return;
                      appendStrength(newStrength);
                      setNewStrength('');
                    }}
                    className="p-1 px-3 bg-[#0097A7] text-white text-xs rounded-lg font-bold"
                  >
                    Add
                  </button>
                </div>
                {strengthFields.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {strengthFields.map((field, idx) => (
                      <div key={field.id} className="flex justify-between items-center text-xs text-slate-600 bg-white/70 dark:bg-slate-900/60 p-1.5 rounded border border-teal-500/5">
                        <span className="truncate flex-1 font-medium">{watch(`strengths.${idx}` as any)}</span>
                        <button type="button" onClick={() => removeStrength(idx)} className="text-rose-500 hover:text-rose-700 font-bold p-0.5">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Weaknesses (W) */}
              <div className="bg-rose-500/5 p-3 rounded-xl border border-rose-500/10 space-y-2">
                <span className="text-[10px] font-black text-rose-600 uppercase block tracking-wider">⚠️ ĐIỂM YẾU HẠN CHẾ (WEAKNESSES)</span>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newWeakness}
                    onChange={e => setNewWeakness(e.target.value)}
                    placeholder="Nhập rào cản..."
                    className="flex-1 px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!newWeakness) return;
                      appendWeakness(newWeakness);
                      setNewWeakness('');
                    }}
                    className="p-1 px-3 bg-[#0097A7] text-white text-xs rounded-lg font-bold"
                  >
                    Add
                  </button>
                </div>
                {weaknessFields.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {weaknessFields.map((field, idx) => (
                      <div key={field.id} className="flex justify-between items-center text-xs text-slate-600 bg-white/70 dark:bg-slate-900/60 p-1.5 rounded border">
                        <span className="truncate flex-1 font-medium">{watch(`weaknesses.${idx}` as any)}</span>
                        <button type="button" onClick={() => removeWeakness(idx)} className="text-rose-500 hover:text-rose-700 font-bold p-0.5">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Opportunities (O) */}
              <div className="bg-[#E0F2F1]/30 dark:bg-teal-950/10 p-3 rounded-xl border border-teal-500/10 space-y-2">
                <span className="text-[10px] font-black text-teal-600 uppercase block tracking-wider">🚀 CƠ HỘI ĐỘT PHÁ (OPPORTUNITIES)</span>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newOpportunity}
                    onChange={e => setNewOpportunity(e.target.value)}
                    placeholder="Nhập cơ hội..."
                    className="flex-1 px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!newOpportunity) return;
                      appendOpportunity(newOpportunity);
                      setNewOpportunity('');
                    }}
                    className="p-1 px-3 bg-[#0097A7] text-white text-xs rounded-lg font-bold"
                  >
                    Add
                  </button>
                </div>
                {opportunityFields.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {opportunityFields.map((field, idx) => (
                      <div key={field.id} className="flex justify-between items-center text-xs text-slate-600 bg-white/70 dark:bg-slate-900/60 p-1.5 rounded border">
                        <span className="truncate flex-1 font-medium">{watch(`opportunities.${idx}` as any)}</span>
                        <button type="button" onClick={() => removeOpportunity(idx)} className="text-rose-500 hover:text-rose-700 font-bold p-0.5">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Threats (T) */}
              <div className="bg-rose-500/5 p-3 rounded-xl border border-rose-500/10 space-y-2">
                <span className="text-[10px] font-black text-rose-500 uppercase block tracking-wider">☠️ THÁCH THỨC ĐE DỌA (THREATS)</span>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newThreat}
                    onChange={e => setNewThreat(e.target.value)}
                    placeholder="Nhập thách thức..."
                    className="flex-1 px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border rounded-lg"
                  />
                  <button 
                    type="button" 
                    onClick={() => {
                      if (!newThreat) return;
                      appendThreat(newThreat);
                      setNewThreat('');
                    }}
                    className="p-1 px-3 bg-[#0097A7] text-white text-xs rounded-lg font-bold"
                  >
                    Add
                  </button>
                </div>
                {threatFields.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {threatFields.map((field, idx) => (
                      <div key={field.id} className="flex justify-between items-center text-xs text-slate-600 bg-white/70 dark:bg-slate-900/60 p-1.5 rounded border">
                        <span className="truncate flex-1 font-medium">{watch(`threats.${idx}` as any)}</span>
                        <button type="button" onClick={() => removeThreat(idx)} className="text-rose-500 hover:text-rose-700 font-bold p-0.5">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recommendation choice */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Khuyến nghị Hội đồng phân bổ</label>
                <select 
                  {...register('recommendation')}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 cursor-pointer"
                >
                  <option value="strong_buy">Strong Buy (Gia tăng giải ngân tối đa)</option>
                  <option value="buy">Buy (Mua tích lũy thêm)</option>
                  <option value="hold">Hold (Nắm giữ trung lập)</option>
                  <option value="sell">Sell (Khuyến nghị rút dần / giảm phơi nhiễm)</option>
                  <option value="strong_sell">Strong Sell (Thoái vốn lập tức)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Hành động cốt lõi (Action Plan)</label>
                <input 
                  type="text" 
                  {...register('actionPlan')}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2"
                  placeholder="Hồ sơ hành động chính cần triển khai..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Risk Level & Risk Factors */}
        {activeTab === 'risk' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Phân tích các Trọng số rủi ro tác động
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Mức độ rủi ro chung</label>
                <select 
                  {...register('riskLevel')}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer"
                >
                  <option value="low">Rủi ro Thập (Low)</option>
                  <option value="medium">Rủi ro Trung bình (Medium)</option>
                  <option value="high">Rủi ro Cao (High)</option>
                  <option value="critical">Rủi ro Chí mạng (Critical)</option>
                </select>
              </div>
            </div>

            {/* Slider vectors */}
            <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150-dark border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-450 uppercase block tracking-wider">ĐÁNH GIÁ 5 MẢNG PHÂN HỆ RỦI RO CHUYÊN SÂU (%)</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-550">
                    <span>Thị trường & Khách hàng</span>
                    <span>{watch('marketRisk')}%</span>
                  </div>
                  <input type="range" {...register('marketRisk', { valueAsNumber: true })} min="0" max="100" className="w-full accent-[#0097A7]" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-550">
                    <span>Tài chính & Thu thanh khoản</span>
                    <span>{watch('financialRisk')}%</span>
                  </div>
                  <input type="range" {...register('financialRisk', { valueAsNumber: true })} min="0" max="100" className="w-full accent-[#0097A7]" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-550">
                    <span>Vận hành & Kỹ thuật xây dựng</span>
                    <span>{watch('operationalRisk')}%</span>
                  </div>
                  <input type="range" {...register('operationalRisk', { valueAsNumber: true })} min="0" max="100" className="w-full accent-[#0097A7]" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-550">
                    <span>Pháp lý & Cấu trúc cổ đông</span>
                    <span>{watch('legalRisk')}%</span>
                  </div>
                  <input type="range" {...register('legalRisk', { valueAsNumber: true })} min="0" max="100" className="w-full accent-[#0097A7]" />
                </div>
              </div>
            </div>

            {/* Dynamic Risk Factors Array Builder */}
            <div className="bg-slate-50 dark:bg-slate-900/20 p-4 rounded-2xl border border-dashed border-slate-205 dark:border-slate-805 space-y-3">
              <span className="text-[10px] font-bold text-slate-450 uppercase block tracking-wider">Khai báo danh mục các rủi ro cụ thể & Giải pháp</span>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <input 
                  type="text" 
                  value={newRiskFactor.factor}
                  onChange={e => setNewRiskFactor(prev => ({ ...prev, factor: e.target.value }))}
                  placeholder="Yếu tố rủi ro tác động..." 
                  className="px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                />
                <input 
                  type="text" 
                  value={newRiskFactor.mitigation}
                  onChange={e => setNewRiskFactor(prev => ({ ...prev, mitigation: e.target.value }))}
                  placeholder="Giải pháp giảm thiểu..." 
                  className="px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                />
                <select 
                  value={newRiskFactor.impact} 
                  onChange={e => setNewRiskFactor(prev => ({ ...prev, impact: e.target.value as any }))}
                  className="px-2 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
                >
                  <option value="low">Tác động Thấp</option>
                  <option value="medium">Tác động Trung bình</option>
                  <option value="high">Tác động Cao</option>
                </select>
                <button 
                  type="button" 
                  onClick={() => {
                    if (!newRiskFactor.factor) return;
                    appendRiskFactor(newRiskFactor);
                    setNewRiskFactor({ factor: '', impact: 'medium', probability: 50, mitigation: '' });
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-black rounded-lg transition-colors cursor-pointer"
                >
                  <Plus size={13} /> Thêm rủi ro
                </button>
              </div>

              {riskFactorFields.length > 0 && (
                <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-150 divide-y divide-slate-100 max-h-36 overflow-y-auto">
                  {riskFactorFields.map((item: any, idx: number) => (
                    <div key={item.id} className="p-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{item.factor}</p>
                        <p className="text-[10px] text-slate-450">Mitigation: {item.mitigation} (Impact: <span className="uppercase text-amber-500 font-bold">{item.impact}</span>)</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removeRiskFactor(idx)} 
                        className="text-rose-500 hover:text-rose-650 p-1"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Linked Documents */}
        {activeTab === 'documents' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Đính kèm Tài liệu báo cáo dự án & Cung cấp liên kết
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input 
                type="text" 
                value={newDoc.name}
                onChange={e => setNewDoc(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Tên tài liệu đính kèm..." 
                className="col-span-2 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
              <button 
                type="button" 
                onClick={() => {
                  if (!newDoc.name) return;
                  appendDocument({
                    id: 'DOC-' + Math.floor(100 + Math.random() * 900),
                    name: newDoc.name,
                    type: newDoc.type,
                    fileUrl: newDoc.fileUrl,
                    uploadDate: new Date().toISOString().split('T')[0],
                    uploadedBy: user?.name || 'Administrator'
                  });
                  setNewDoc({ name: '', type: 'financial', fileUrl: 'https://cdn.assethub.com/files/report-temp.pdf' });
                }}
                className="bg-[#0097A7] text-white py-1.5 text-xs font-black rounded-lg hover:bg-teal-600 cursor-pointer"
              >
                <Plus size={13} className="inline mr-1" /> Thêm văn bản
              </button>
            </div>

            {documentFields.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200/60 divide-y divide-slate-100 dark:divide-slate-850">
                {documentFields.map((item: any, idx: number) => (
                  <div key={item.id} className="p-2 flex items-center justify-between text-xs font-medium">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="text-emerald-500" size={16} />
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-150">{item.name}</span>
                        <span className="block text-[9px] text-slate-400">Tải lên: {item.uploadDate} bởi {item.uploadedBy}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => removeDocument(idx)} className="text-rose-500 p-1 hover:bg-rose-50 rounded">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="border border-dashed border-slate-200/80 dark:border-slate-800 p-8 rounded-2xl text-center bg-slate-50/20 dark:bg-slate-900/10 flex flex-col items-center justify-center gap-1.5">
              <Upload size={24} className="text-[#0097A7] mb-1 animate-bounce" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Nhấp hoặc Kéo thả Báo cáo Tài chính đã kiểm toán tại đây</span>
              <span className="text-[10px] text-slate-400">PDF, Excel XLS, Word DocX tối đa 25MB</span>
            </div>
          </div>
        )}

        {/* Tab 7: Periodic Records / Quarters */}
        {activeTab === 'periodic' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-xs font-extrabold text-[#0097A7] uppercase tracking-wider border-b border-slate-100 dark:border-slate-900 pb-1">
              Báo cáo tài chính chi tiết qua các Chu kỳ / Quý
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-200/85">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-450 uppercase">Chu kỳ (Period)</label>
                <input 
                  type="text" 
                  value={newPeriodic.period} 
                  onChange={e => setNewPeriodic(prev => ({ ...prev, period: e.target.value }))}
                  placeholder="Q1/2026, H1/2026" 
                  className="w-full px-2 py-1 text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-450 uppercase">Doanh thu kỳ</label>
                <input 
                  type="number" 
                  value={newPeriodic.revenue || ''} 
                  onChange={e => setNewPeriodic(prev => ({ ...prev, revenue: parseFloat(e.target.value) || 0 }))}
                  placeholder="Doanh thu" 
                  className="w-full px-2 py-1 text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg text-right"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-450 uppercase">Chi phí kỳ</label>
                <input 
                  type="number" 
                  value={newPeriodic.expense || ''} 
                  onChange={e => setNewPeriodic(prev => ({ ...prev, expense: parseFloat(e.target.value) || 0 }))}
                  placeholder="Chi phí" 
                  className="w-full px-2 py-1 text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg text-right"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-450 uppercase">Ghi chú vận hành</label>
                <input 
                  type="text" 
                  value={newPeriodic.notes} 
                  onChange={e => setNewPeriodic(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Mô tả..." 
                  className="w-full px-2 py-1 text-xs bg-white dark:bg-slate-950 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex items-end">
                <button 
                  type="button" 
                  onClick={() => {
                    if (!newPeriodic.period) return;
                    appendReport({
                      ...newPeriodic,
                      date: new Date().toISOString().split('T')[0],
                      profit: newPeriodic.revenue - newPeriodic.expense
                    });
                    setNewPeriodic({ period: '', date: '', revenue: 0, expense: 0, profit: 0, notes: '' });
                  }}
                  className="w-full py-1 bg-[#0097A7] text-white font-bold text-xs rounded-lg hover:bg-teal-600 transition-colors cursor-pointer"
                >
                  Thêm kỳ
                </button>
              </div>
            </div>

            {reportFields.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-[11px] font-medium leading-normal">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-500 uppercase tracking-widest text-[9px] font-bold">
                    <tr>
                      <th className="p-3">Chu kỳ (Period)</th>
                      <th className="p-3 text-right">Doanh thu</th>
                      <th className="p-3 text-right">Chi phí</th>
                      <th className="p-3 text-right">Lợi nhuận</th>
                      <th className="p-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white dark:bg-slate-950 text-slate-700">
                    {reportFields.map((item, idx) => {
                      const computedPrf = (watch(`reports.${idx}.revenue` as any) || 0) - (watch(`reports.${idx}.expense` as any) || 0);
                      return (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                          <td className="p-3 font-bold text-[#0097A7]">{watch(`reports.${idx}.period` as any)}</td>
                          <td className="p-3 text-right font-mono font-bold text-slate-600">{(watch(`reports.${idx}.revenue` as any) || 0).toLocaleString()}đ</td>
                          <td className="p-3 text-right font-mono text-slate-650">{(watch(`reports.${idx}.expense` as any) || 0).toLocaleString()}đ</td>
                          <td className={`p-3 text-right font-mono font-extrabold ${computedPrf >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {computedPrf.toLocaleString()}đ
                          </td>
                          <td className="p-3 text-right">
                            <button type="button" onClick={() => removeReport(idx)} className="text-rose-500 hover:text-rose-700 p-1">
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DataForm>
  );
}
