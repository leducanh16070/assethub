import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from './services/api';
import { useAuth } from './context/AuthContext';
import { AnimatePresence } from 'motion/react';

// Staff Portal Imports
import { StaffLogin } from './pages/staff/StaffLogin';
import { StaffLayout } from './pages/staff/StaffLayout';
import { StaffDashboard } from './pages/staff/StaffDashboard';
import { StaffProjects } from './pages/staff/StaffProjects';
import { StaffPerformance as StaffPerformancePortalPage } from './pages/staff/StaffPerformance';
import { StaffProfile } from './pages/staff/StaffProfile';
import { StaffNotifications } from './pages/staff/StaffNotifications';
import { StaffTeam } from './pages/staff/StaffTeam';
import { StaffProjectDetail } from './pages/staff/StaffProjectDetail';

import { Login } from './modules/auth/Login';
import { Register } from './modules/auth/Register';
import { VerifyEmail } from './modules/auth/VerifyEmail';
import { PrivateRoute } from './modules/auth/PrivateRoute';
import { PageTransition } from './components/PageTransition';
import { DashboardSkeleton, TableSkeleton } from './components/SkeletonLoader';
import { ScrollReveal } from './components/ScrollReveal';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AUMChart, CashflowCard } from './components/ChartSection';
import { SummaryStats } from './components/SummaryStats';
import { AssetTable } from './components/AssetTable';
import { FooterWidgets } from './components/FooterWidgets';
import { DashboardFinancial } from './components/DashboardFinancial';

// Import Asset Management Module subcomponents
import { AssetList } from './components/AssetList';
import { AssetForm } from './components/AssetForm';
import { AssetFluctuation } from './components/AssetFluctuation';
import { AssetDetail } from './components/AssetDetail';
import { AssetExploitation } from './components/AssetExploitation';
import { AssetPL } from './components/AssetPL';
import { AssetOwnership } from './components/AssetOwnership';
import { mockDetailedAssets, DetailedAsset } from './components/assetData';

// Import Staff Module subcomponents and mock data
import { StaffList } from './modules/staff/StaffList';
import { StaffForm } from './modules/staff/StaffForm';
import { StaffDetail } from './modules/staff/StaffDetail';
import { StaffAdd } from './modules/staff/StaffAdd';
import { CommissionHistory } from './modules/staff/CommissionHistory';
import { PerformanceReport } from './modules/staff/PerformanceReport';
import { mockStaffMembers, mockCommissionPayments, StaffMember, CommissionPayment } from './mock/staffData';

// Import Client Module subcomponents
import { ClientLayout } from './modules/clients/ClientLayout';
import { ClientList } from './modules/clients/ClientList';
import { ClientForm } from './modules/clients/ClientForm';
import { ClientDetail } from './modules/clients/ClientDetail';
import { ClientLegal } from './modules/clients/ClientLegal';
import { ClientDecision } from './modules/clients/ClientDecision';

// Import Reports Module components
import { ReportLayout } from './modules/reports/ReportLayout';
import { StaffPerformance } from './modules/reports/StaffPerformance';
import { PortfolioReport } from './modules/reports/PortfolioReport';
import { ClientReportCenter } from './modules/reports/ClientReportCenter';
import { FinancialDeepReport } from './modules/reports/FinancialDeepReport';
import { RevenueCostReport } from './modules/reports/RevenueCostReport';
import ProjectReportList from './modules/reports/ProjectReportList';
import { DemoViewer } from './components/demo/DemoViewer';

// Import New Components
import { RepresentativesShareholders } from './modules/clients/RepresentativesShareholders';
import { DecisionMakingStructure } from './modules/clients/DecisionMakingStructure';
import { PowerDiagram } from './modules/clients/PowerDiagram';
import { ClientPnL } from './modules/clients/ClientPnL';
import { AssetOwnershipStructure } from './modules/assets/AssetOwnershipStructure';
import { InfluenceNetwork } from './modules/assets/InfluenceNetwork';
import { OwnershipNetwork } from './modules/ownership/OwnershipNetwork';
import { PowerMatrix } from './modules/ownership/PowerMatrix';
import { OwnershipReport } from './modules/reports/OwnershipReport';

// Import Risk Module components
import { RiskModule } from './modules/risk/RiskModule';
import { ClientRiskModule } from './modules/clients/ClientRiskModule';

// Import Vault Module components
import { VaultLayout } from './modules/vault/VaultLayout';
import { AllDocuments } from './modules/vault/AllDocuments';
import { Contracts } from './modules/vault/Contracts';
import { FinancialVouchers } from './modules/vault/FinancialVouchers';
import { StoredReports } from './modules/vault/StoredReports';
import { Trash } from './modules/vault/Trash';

// Import Partners Module components
import { PartnersLayout, PartnerList, AddPartner, Projects, PartnerReport, PartnerCommissionsPage } from './modules/partners';

// Import Transactions Module components
import { TransactionsLayout, AddExpense, AddRevenue, TransactionHistory } from './modules/transactions';

// Import operational RBAC management components
import { CandidateManagement } from './components/CandidateManagement';
import { StaffAssignments } from './components/StaffAssignments';
import { AuditLogViewer } from './components/AuditLogViewer';

// Import Notification & Scheduling Module components
import { NotificationDashboard } from './modules/admin/notifications/NotificationDashboard';
import { UserNotifications } from './pages/UserNotifications';

// Import Admin modules
import AdminDashboard from './modules/admin/AdminDashboard';
import UserManagement from './modules/admin/UserManagement';
import RolePermissions from './modules/admin/RolePermissions';
import SystemSettings from './modules/admin/SystemSettings';
import SessionsManagement from './modules/admin/SessionsManagement';
import JobQueue from './modules/admin/JobQueue';
import BackupRestore from './modules/admin/BackupRestore';
import AuditLogs from './modules/admin/AuditLogs';

// Database Mocking Models
import { 
  mockAssets, 
  mockAUMData, 
  mockCashflowData, 
  mockSummaryStats 
} from './data';

import { checkBackendHealth } from './services/healthService';
import { OfflineBanner } from './components/common/OfflineBanner';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeMenu, setActiveMenu] = useState('dashboard-aum');
  const [showDemo, setShowDemo] = useState(false);

  const handleImportDemoOnDashboard = async (data: any) => {
    try {
      for (const p of data.projects) {
        let standardType = 'other';
        if (p.type === 'Private Equity') standardType = 'private_equity';
        else if (p.type === 'Real Estate') standardType = 'real_estate';
        else if (p.type === 'Infrastructure') standardType = 'infrastructure';

        let standardStatus = 'planning';
        if (p.status === 'Đang hoạt động') standardStatus = 'operating';
        else if (p.status === 'Hoàn thành') standardStatus = 'exited';
        else if (p.status === 'Đang triển khai') standardStatus = 'execution';

        const payload = {
          id: p.id,
          projectCode: p.code,
          projectName: p.name,
          projectType: standardType,
          projectStatus: standardStatus,
          totalInvestment: p.investment,
          investedCapital: p.investment,
          totalRevenue: p.revenue,
          netProfit: p.profit,
          roi: p.roi,
          mainOwner: {
            name: p.owner,
            type: 'company',
            ownership: 100,
            taxCode: '0319989911',
            address: 'Tòa nhà Alpha Office, Quận 1, TP. HCM',
            phone: '+84 28 3825 1234',
            email: 'contact@alphacapital.vn'
          },
          coOwners: [],
          riskLevel: p.roi < 0 ? 'high' : 'medium',
          riskFactors: [],
          createdBy: 'Lê Hoài Nam',
          description: `Báo cáo phân tích đầu tư dự án ${p.name} thuộc tệp dữ liệu mẫu mẫu Alpha Capital.`
        };

        await fetch('/api/project_reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      setShowDemo(false);
      navigate('/reports/project-reports');
    } catch (err) {
      console.error('Lỗi khi nạp dữ liệu dạo của bộ:', err);
    }
  };

  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [showOfflineBanner, setShowOfflineBanner] = useState(true);
  
  // Custom Asset State to support adding new items dynamically
  const [assetsState, setAssetsState] = useState<DetailedAsset[]>(mockDetailedAssets);
  const [selectedDetailedAssetId, setSelectedDetailedAssetId] = useState<string>('ASSET-8829-VN');

  // Custom Staff States for live modifications
  const [staffList, setStaffList] = useState<StaffMember[]>(mockStaffMembers);
  const [commissionPayments, setCommissionPayments] = useState<CommissionPayment[]>(mockCommissionPayments);
  
  // Theme state synced with localStorage
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return true; // Default to luxury dark mode
  });

  // Dynamic dashboard states loaded from Backend API
  const [apiStatus, setApiStatus] = useState<'success' | 'loading' | 'fallback'>('loading');
  const [isPageLoading, setIsPageLoading] = useState(true);

  useEffect(() => {
    setIsPageLoading(true);
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 450); // Snappy high-end 450ms loading simulation
    return () => clearTimeout(timer);
  }, [location.pathname, activeMenu]);

  const [dashboardData, setDashboardData] = useState<{
    totalAum: number;
    growthPct: number;
    riskIndex: 'safe' | 'medium' | 'high';
    riskScore: number;
    assets: typeof mockAssets;
  }>({
    totalAum: mockSummaryStats.totalAUM,
    growthPct: mockSummaryStats.aumGrowth,
    riskIndex: mockSummaryStats.riskIndex,
    riskScore: mockSummaryStats.riskScore,
    assets: mockAssets
  });

  // Sync theme selection to document element and document body for persistent full-page background color
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.body.style.backgroundColor = '#030712'; // Slate 950
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc'; // Slate 50
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Synchronizers
  const loadDashboardData = async () => {
    setApiStatus('loading');
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        setIsOfflineMode(true);
        setApiStatus('fallback');
        setDashboardData({
          totalAum: mockSummaryStats.totalAUM,
          growthPct: mockSummaryStats.aumGrowth,
          riskIndex: mockSummaryStats.riskIndex,
          riskScore: mockSummaryStats.riskScore,
          assets: mockAssets
        });
        return;
      }

      const uId = user ? user.id : 'usr-admin';
      const response = await api.get(`/dashboard/summary?requesterId=${uId}`);
      const data = response.data;
      if (data) {
        const receivedTotalAum = typeof data.totalAum === 'number' ? data.totalAum : mockSummaryStats.totalAUM;
        const receivedGrowthPct = typeof data.growthPct === 'number' ? data.growthPct : mockSummaryStats.aumGrowth;
        const receivedRiskIndex = (data.riskIndex === 'safe' || data.riskIndex === 'medium' || data.riskIndex === 'high') ? data.riskIndex : mockSummaryStats.riskIndex;
        
        let calculatedRiskScore = mockSummaryStats.riskScore;
        if (receivedRiskIndex === 'safe') calculatedRiskScore = 18;
        else if (receivedRiskIndex === 'medium') calculatedRiskScore = 55;
        else if (receivedRiskIndex === 'high') calculatedRiskScore = 85;

        let receivedAssets = mockAssets;
        if (Array.isArray(data.topAssets)) {
          receivedAssets = data.topAssets.map((a: any, index: number) => ({
            id: a.id || `api-asset-${index}`,
            name: a.name || `Tài sản ${index + 1}`,
            type: a.type || 'Đầu tư liên kết',
            value: typeof a.value === 'number' ? a.value : 100000,
            performance: typeof a.performance === 'number' ? a.performance : 5.0,
            manager: {
              name: (a.manager && a.manager.name) || 'Chuyên viên AssetHub',
              initials: (a.manager && a.manager.initials) || 'AH'
            },
            iconType: a.iconType || 'building'
          }));
        }

        setDashboardData({
          totalAum: receivedTotalAum,
          growthPct: receivedGrowthPct,
          riskIndex: receivedRiskIndex,
          riskScore: calculatedRiskScore,
          assets: receivedAssets
        });
        setApiStatus('success');
        setIsOfflineMode(false);
      }
    } catch (error: any) {
      console.warn('Relative fullstack backend is not currently online. Falling back to local offline financial engine for visual previews.', error.message);
      setIsOfflineMode(true);
      setApiStatus('fallback');
      
      const cached = localStorage.getItem('cache_dashboard_summary');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setDashboardData(parsed);
        } catch (e) {}
      }
    }
  };

  const loadAssets = async () => {
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        setIsOfflineMode(true);
        setAssetsState(mockDetailedAssets);
        return;
      }
      const uId = user ? user.id : 'usr-admin';
      const res = await api.get(`/assets?requesterId=${uId}`);
      if (Array.isArray(res.data)) {
        setAssetsState(res.data);
        setIsOfflineMode(false);
        localStorage.setItem('cache_assets', JSON.stringify(res.data));
      }
    } catch (err) {
      console.warn("Failed loading live assets state", err);
      setIsOfflineMode(true);
      const cached = localStorage.getItem('cache_assets');
      if (cached) {
        try {
          setAssetsState(JSON.parse(cached));
        } catch (e) {}
      } else {
        setAssetsState(mockDetailedAssets);
      }
    }
  };

  const loadStaff = async () => {
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        setIsOfflineMode(true);
        setStaffList(mockStaffMembers);
        return;
      }
      const uId = user ? user.id : 'usr-admin';
      const res = await api.get(`/staff?requesterId=${uId}`);
      if (Array.isArray(res.data)) {
        setStaffList(res.data);
        setIsOfflineMode(false);
        localStorage.setItem('cache_staff', JSON.stringify(res.data));
      }
    } catch (err) {
      console.warn("Failed loading staff state", err);
      setIsOfflineMode(true);
      const cached = localStorage.getItem('cache_staff');
      if (cached) {
        try {
          setStaffList(JSON.parse(cached));
        } catch (e) {}
      } else {
        setStaffList(mockStaffMembers);
      }
    }
  };

  useEffect(() => {
    loadDashboardData();
    loadAssets();
    loadStaff();
  }, [user]);

  // Asset CRUD Handlers
  const handleAddAsset = async (newAssetData: any) => {
    if (!user) return;
    try {
      await api.post('/assets', {
        ...newAssetData,
        requesterId: user.id
      });
      await loadAssets();
      await loadDashboardData();
    } catch (err) {
      console.error("Failed creating asset via API", err);
    }
  };

  const handleUpdateAsset = async (id: string, updatedData: any) => {
    if (!user) return;
    try {
      await api.put(`/assets/${id}`, {
        ...updatedData,
        requesterId: user.id
      });
      await loadAssets();
      await loadDashboardData();
    } catch (err) {
      console.error("Failed updating asset via API", err);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    if (!user) return;
    try {
      await api.delete(`/assets/${id}?requesterId=${user.id}`);
      await loadAssets();
      await loadDashboardData();
    } catch (err) {
      console.error("Failed deleting asset", err);
    }
  };

  // Construct composite stats incorporating both live API values and mock secondary configurations
  const statsToSend = {
    ...mockSummaryStats,
    totalAUM: dashboardData.totalAum,
    aumGrowth: dashboardData.growthPct,
    riskIndex: dashboardData.riskIndex,
    riskScore: dashboardData.riskScore
  };

  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/verify-email';
  const staffPortalPaths = [
    '/staff/login',
    '/staff/dashboard',
    '/staff/projects',
    '/staff/team',
    '/staff/performance',
    '/staff/profile',
    '/staff/notifications'
  ];
  const isStaffRoute = staffPortalPaths.some(path => location.pathname === path || location.pathname.startsWith(path + '/'));

  if (isStaffRoute) {
    return (
      <Routes>
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/staff" element={<StaffLayout />}>
          <Route index element={<Navigate to="/staff/dashboard" replace />} />
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="projects" element={<StaffProjects />} />
          <Route path="projects/:id" element={<StaffProjectDetail />} />
          <Route path="team" element={<StaffTeam />} />
          <Route path="performance" element={<StaffPerformancePortalPage />} />
          <Route path="profile" element={<StaffProfile />} />
          <Route path="notifications" element={<StaffNotifications />} />
          <Route path="*" element={<Navigate to="/staff/dashboard" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/staff/login" replace />} />
      </Routes>
    );
  }

  if (isAuthRoute) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-white flex font-sans selection:bg-[#0097A7] selection:text-white transition-colors duration-250">
      {/* 1. Left docked navigation Sidebar */}
      <Sidebar 
        currentActive={activeMenu} 
        onNavigate={(menuId) => setActiveMenu(menuId)} 
      />

      {/* 2. Right Canvas Content Container */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen transition-all duration-350">
        
        {/* Main Content Pane */}
        <main className="flex-grow p-6 md:p-10 pt-0 md:pt-0 max-w-7xl mx-auto w-full flex flex-col justify-between">
          <div>
            {/* Top Corporate search controls & notifications header with adaptive props */}
            <Header 
              title={
                location.pathname.startsWith('/staff') ? 'Quản lý Nhân sự'
                : location.pathname.startsWith('/clients') ? 'Thông tin Đối tác & Khách hàng'
                : location.pathname.startsWith('/reports') ? 'Trung tâm Báo cáo Doanh nghiệp'
                : location.pathname.startsWith('/risk') ? 'Hệ thống Quản trị Rủi ro'
                : location.pathname.startsWith('/vault') ? 'Kho Lưu trữ Tài liệu Bảo mật'
                : location.pathname.startsWith('/partners') ? 'Quản lý Mạng lưới Đối tác'
                : location.pathname.startsWith('/transactions') ? 'Chi tiết Nhật ký Giao dịch'
                : activeMenu === 'dashboard-financial' || activeMenu === 'financial'
                ? 'Báo cáo Tài chính Tổng hợp' 
                : activeMenu === 'dashboard-aum' || activeMenu === 'dashboard'
                ? 'Tổng quan Tài sản AUM' 
                : activeMenu === 'assets-list'
                ? 'Danh mục Quản lý Tài sản'
                : activeMenu === 'assets-fluctuation'
                ? 'Định giá & Biến động Thị trường'
                : activeMenu === 'assets-detail'
                ? 'Đánh giá Chi tiết & Rủi ro'
                : activeMenu === 'assets-exploitation'
                ? 'Khai thác & Dự phóng Dòng tiền'
                : activeMenu === 'assets-pl'
                ? 'Quản lý Phân tích P&L'
                : activeMenu === 'assets-ownership'
                ? 'Cấu trúc Sở hữu tài sản'
                : `${activeMenu.toUpperCase()} • ASSETHUB`
              } 
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              apiStatus={apiStatus}
            />

            <OfflineBanner visible={isOfflineMode && showOfflineBanner} onDismiss={() => setShowOfflineBanner(false)} />

            {/* Custom Interactive Module Router - Renders UI with AnimatePresence transitions */}
            <AnimatePresence mode="wait">
              {isPageLoading ? (
                <PageTransition key="skeleton-loader-view">
                  {activeMenu === 'dashboard-aum' || activeMenu === 'dashboard' || activeMenu === 'dashboard-financial' || activeMenu === 'financial' ? (
                    <DashboardSkeleton />
                  ) : (
                    <TableSkeleton rows={6} />
                  )}
                </PageTransition>
              ) : (
                <PageTransition key={location.pathname + '-' + activeMenu}>
                  <Routes>
                    {/* Simplified Root Redirects */}
                         {/* Staff Routes - Gated to Admin / HR */}
              <Route path="/staff" element={<PrivateRoute allowedRoles={['admin', 'hr']}><StaffList staffList={staffList} onReload={loadStaff} /></PrivateRoute>} />
              <Route path="/staff/list" element={<PrivateRoute allowedRoles={['admin', 'hr']}><StaffList staffList={staffList} onReload={loadStaff} /></PrivateRoute>} />
              <Route path="/staff/new" element={
                <PrivateRoute allowedRoles={['admin', 'hr']}>
                  <StaffForm 
                    onClose={() => navigate('/staff')} 
                    onSuccess={() => {
                      loadStaff();
                      navigate('/staff');
                    }}
                  />
                </PrivateRoute>
              } />
              <Route path="/staff/detail/:id" element={<PrivateRoute allowedRoles={['admin']}><StaffDetail staffList={staffList} /></PrivateRoute>} />
              <Route path="/staff/add" element={<PrivateRoute allowedRoles={['admin']}><StaffAdd onAddStaff={(newStaff) => setStaffList([newStaff, ...staffList])} /></PrivateRoute>} />
              <Route path="/staff/commission-history" element={<PrivateRoute allowedRoles={['admin']}><CommissionHistory paymentsList={commissionPayments} /></PrivateRoute>} />
              <Route path="/staff/performance-report" element={<PrivateRoute allowedRoles={['admin']}><PerformanceReport staffList={staffList} /></PrivateRoute>} />

              {/* Clients Routes - Gated to Admin, PM, Analyst */}
              <Route path="/clients" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}><ClientList /></PrivateRoute>} />
              <Route path="/clients/list" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}><ClientList /></PrivateRoute>} />
              <Route path="/clients/representatives" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst', 'compliance']}><RepresentativesShareholders /></PrivateRoute>} />
              <Route path="/clients/decision-making" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst', 'compliance']}><DecisionMakingStructure /></PrivateRoute>} />
              <Route path="/clients/power-diagram" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst', 'compliance']}><PowerDiagram /></PrivateRoute>} />
              <Route path="/clients/pnl" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}><ClientPnL /></PrivateRoute>} />
              <Route path="/clients/new" element={
                <PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}>
                  <ClientForm onClose={() => navigate('/clients')} onSuccess={() => navigate('/clients')} />
                </PrivateRoute>
              } />
              <Route path="/clients" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}><ClientLayout /></PrivateRoute>}>
                <Route path="detail/:id" element={<ClientDetail />} />
                <Route path="legal/:id" element={<ClientLegal />} />
                <Route path="decision/:id" element={<ClientDecision />} />
              </Route>

              {/* Assets Routes - Gated to Admin, PM, Analyst */}
              <Route path="/assets" element={
                <PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}>
                  <AssetList 
                    darkMode={darkMode} 
                    onSelectSubView={(viewId, assetId) => {
                      setActiveMenu(viewId);
                      if (assetId) setSelectedDetailedAssetId(assetId);
                    }}
                    assetsState={assetsState}
                    onReload={loadAssets}
                    onAddAsset={handleAddAsset}
                    onUpdateAsset={handleUpdateAsset}
                    onDeleteAsset={handleDeleteAsset}
                  />
                </PrivateRoute>
              } />
              <Route path="/assets/new" element={
                <PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}>
                  <AssetForm 
                    onClose={() => navigate('/assets')} 
                    onSuccess={() => {
                      loadAssets();
                      navigate('/assets');
                    }} 
                  />
                </PrivateRoute>
              } />
              <Route path="/assets/ownership" element={
                <PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}>
                  <AssetOwnershipStructure />
                </PrivateRoute>
              } />
              <Route path="/assets/influence-network" element={
                <PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}>
                  <InfluenceNetwork />
                </PrivateRoute>
              } />

               {/* Ownership Structure Route */}
              <Route path="/ownership" element={
                <PrivateRoute allowedRoles={['admin', 'compliance', 'analyst']}>
                  <AssetOwnership darkMode={darkMode} />
                </PrivateRoute>
              } />
              <Route path="/ownership/map" element={
                <PrivateRoute allowedRoles={['admin', 'compliance', 'analyst']}>
                  <AssetOwnership darkMode={darkMode} />
                </PrivateRoute>
              } />
              <Route path="/ownership/network" element={
                <PrivateRoute allowedRoles={['admin', 'compliance', 'analyst']}>
                  <OwnershipNetwork />
                </PrivateRoute>
              } />
              <Route path="/ownership/power-matrix" element={
                <PrivateRoute allowedRoles={['admin', 'compliance', 'analyst']}>
                  <PowerMatrix />
                </PrivateRoute>
              } />

              {/* Reports (Báo cáo) Routes - Gated to Admin, PM, Analyst */}
              <Route path="/reports" element={<PrivateRoute allowedRoles={['admin', 'project_manager', 'analyst']}><ReportLayout /></PrivateRoute>}>
                <Route index element={<Navigate to="staff-performance" replace />} />
                <Route path="staff-performance" element={<StaffPerformance />} />
                <Route path="portfolio" element={<PortfolioReport />} />
                <Route path="client-center" element={<ClientReportCenter />} />
                <Route path="financial-deep" element={<FinancialDeepReport />} />
                <Route path="revenue-cost" element={<RevenueCostReport />} />
                <Route path="project-reports" element={<ProjectReportList />} />
                <Route path="ownership-report" element={<OwnershipReport />} />
              </Route>

              {/* Risk (Quản lý rủi ro) Routes - Gated to Admin */}
              <Route path="/risk/*" element={<PrivateRoute allowedRoles={['admin']}><RiskModule /></PrivateRoute>} />
              <Route path="/clients/:clientId/risk" element={<PrivateRoute allowedRoles={['admin']}><Navigate to="dashboard" replace /></PrivateRoute>} />
              <Route path="/clients/:clientId/risk/:tab" element={<PrivateRoute allowedRoles={['admin']}><ClientRiskModule /></PrivateRoute>} />

              {/* Vault (Kho tài liệu) Routes - Gated to Admin */}
              <Route path="/vault" element={<PrivateRoute allowedRoles={['admin']}><VaultLayout /></PrivateRoute>}>
                <Route index element={<Navigate to="all" replace />} />
                <Route path="all" element={<AllDocuments />} />
                <Route path="contracts" element={<Contracts />} />
                <Route path="financial" element={<FinancialVouchers />} />
                <Route path="reports" element={<StoredReports />} />
                <Route path="trash" element={<Trash />} />
              </Route>

              {/* Partners (Đối tác) Routes - Gated to Admin */}
              <Route path="/partners" element={<PrivateRoute allowedRoles={['admin']}><PartnersLayout /></PrivateRoute>}>
                <Route index element={<Navigate to="list" replace />} />
                <Route path="list" element={<PartnerList />} />
                <Route path="add" element={<AddPartner />} />
                <Route path="projects" element={<Projects />} />
                <Route path="reports" element={<PartnerReport />} />
                <Route path="commissions" element={<PartnerCommissionsPage />} />
              </Route>

              {/* Transactions (Giao dịch) Routes - Gated to Admin */}
              <Route path="/transactions" element={<PrivateRoute allowedRoles={['admin']}><TransactionsLayout /></PrivateRoute>}>
                <Route index element={<Navigate to="history" replace />} />
                <Route path="history" element={<TransactionHistory />} />
                <Route path="add-expense" element={<AddExpense />} />
                <Route path="add-revenue" element={<AddRevenue />} />
              </Route>

              {/* Special HR / Operational System Routes */}
              <Route path="/candidates" element={<PrivateRoute allowedRoles={['admin', 'hr']}><CandidateManagement /></PrivateRoute>} />
              <Route path="/staff-assignments" element={<PrivateRoute allowedRoles={['admin', 'project_manager']}><StaffAssignments /></PrivateRoute>} />
              <Route path="/audit-logs" element={<PrivateRoute allowedRoles={['admin']}><AuditLogViewer /></PrivateRoute>} />

              {/* Admin Module Routes */}
              <Route path="/admin/dashboard" element={<PrivateRoute allowedRoles={['admin']}><AdminDashboard /></PrivateRoute>} />
              <Route path="/admin/users" element={<PrivateRoute allowedRoles={['admin']}><UserManagement /></PrivateRoute>} />
              <Route path="/admin/roles" element={<PrivateRoute allowedRoles={['admin']}><RolePermissions /></PrivateRoute>} />
              <Route path="/admin/settings" element={<PrivateRoute allowedRoles={['admin']}><SystemSettings /></PrivateRoute>} />
              <Route path="/admin/sessions" element={<PrivateRoute allowedRoles={['admin']}><SessionsManagement /></PrivateRoute>} />
              <Route path="/admin/jobs" element={<PrivateRoute allowedRoles={['admin']}><JobQueue /></PrivateRoute>} />
              <Route path="/admin/backup" element={<PrivateRoute allowedRoles={['admin']}><BackupRestore /></PrivateRoute>} />
              <Route path="/admin/audit-logs" element={<PrivateRoute allowedRoles={['admin']}><AuditLogs /></PrivateRoute>} />

              {/* Notification System Routes */}
              <Route path="/admin/notifications" element={<PrivateRoute allowedRoles={['admin']}><NotificationDashboard /></PrivateRoute>} />
              <Route path="/notifications" element={<PrivateRoute allowedRoles={['admin', 'hr', 'project_manager', 'analyst', 'compliance', 'viewer']}><UserNotifications /></PrivateRoute>} />

              {/* Wildcard Fallback: State-based Dashboards & Assets Modules */}
              <Route path="*" element={
                activeMenu === 'dashboard-financial' || activeMenu === 'financial' ? (
                  <DashboardFinancial darkMode={darkMode} />
                ) : activeMenu === 'dashboard-aum' || activeMenu === 'dashboard' ? (
                  <div className="space-y-6">
                    {/* Badge Demo */}
                    <div className="bg-blue-50 dark:bg-blue-950/40 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-blue-100 dark:border-blue-900/30">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">🎯</span>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-350">
                          Xem ngay báo cáo demo của <strong className="font-extrabold text-slate-900 dark:text-white">Alpha Capital Partners</strong> để tham khảo cấu trúc báo cáo đầu tư
                        </p>
                      </div>
                      <button 
                        onClick={() => setShowDemo(true)} 
                        className="text-[#0097A7] dark:text-teal-400 text-xs font-bold underline hover:no-underline transition cursor-pointer self-end sm:self-auto whitespace-nowrap"
                      >
                        Xem demo →
                      </button>
                    </div>
                    
                    {/* FIRST GRID ROW: Total AUM line curve + Risk index level charts */}
                    <ScrollReveal>
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left component: AUM Trend Composed Chart (Spans 2/3) */}
                        <div className="lg:col-span-2">
                          <AUMChart 
                            aumData={mockAUMData} 
                            totalAum={dashboardData.totalAum}
                            growthPct={dashboardData.growthPct}
                            darkMode={darkMode}
                          />
                        </div>

                        {/* Right component: Risk and asset allocation gauges (Spans 1/3) */}
                        <div className="lg:col-span-1">
                          <SummaryStats stats={statsToSend} />
                        </div>
                      </div>
                    </ScrollReveal>

                    {/* SECOND GRID ROW: High Performance Assets List + Cashflow Panel */}
                    <ScrollReveal delay={0.1}>
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left component: Asset grid catalog with custom performance (Spans 2/3) */}
                        <div className="lg:col-span-2">
                          <AssetTable assets={dashboardData.assets} />
                        </div>

                        {/* Right component: 6-month numerical cashflow block (Spans 1/3) */}
                        <div className="lg:col-span-1">
                          <CashflowCard cashflowData={mockCashflowData} darkMode={darkMode} />
                        </div>
                      </div>
                    </ScrollReveal>

                    {/* THIRD GRID ROW: Bottom footer widgets */}
                    <ScrollReveal delay={0.2}>
                      <FooterWidgets />
                    </ScrollReveal>

                  </div>
                ) : activeMenu === 'assets' || activeMenu === 'assets-list' ? (
                  <AssetList 
                    darkMode={darkMode} 
                    onSelectSubView={(viewId, assetId) => {
                      setActiveMenu(viewId);
                      if (assetId) setSelectedDetailedAssetId(assetId);
                    }}
                    assetsState={assetsState}
                    onReload={loadAssets}
                    onAddAsset={handleAddAsset}
                    onUpdateAsset={handleUpdateAsset}
                    onDeleteAsset={handleDeleteAsset}
                  />
                ) : activeMenu === 'assets-fluctuation' ? (
                  <AssetFluctuation darkMode={darkMode} assetsState={assetsState} />
                ) : activeMenu === 'assets-detail' ? (
                  <AssetDetail 
                    darkMode={darkMode} 
                    selectedAssetId={selectedDetailedAssetId}
                    onBack={() => setActiveMenu('assets-list')} 
                    assetsState={assetsState}
                    onSelectSubView={(viewId, assetId) => {
                      setActiveMenu(viewId);
                      if (assetId) setSelectedDetailedAssetId(assetId);
                    }}
                  />
                ) : activeMenu === 'assets-exploitation' ? (
                  <AssetExploitation darkMode={darkMode} />
                ) : activeMenu === 'assets-pl' ? (
                  <AssetPL darkMode={darkMode} />
                ) : activeMenu === 'assets-ownership' ? (
                  <AssetOwnership darkMode={darkMode} />
                ) : (
                  /* Non-dashboard sub-view placeholders */
                  <div className="flex flex-col items-center justify-center p-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl min-h-[500px] text-center transition-colors duration-250">
                    <div className="w-16 h-16 rounded-2xl bg-[#0097A7]/10 flex items-center justify-center text-[#0097A7] mb-6 animate-pulse">
                      <svg viewBox="0 0 24 24" className="w-8 h-8 fill-none stroke-current stroke-2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 uppercase tracking-wide">
                      Phân mục &ldquo;{activeMenu}&rdquo; đang kết nối
                    </h2>
                    <p className="text-slate-550 dark:text-slate-400 text-sm max-w-md leading-relaxed">
                      Giao diện dữ liệu chi tiết cho mục này đang được triển khai đồng bộ bảo mật. Vui lòng quay lại menu <strong className="text-[#0097A7]">Tài sản</strong> hoặc <strong className="text-[#0097A7]">Dashboard</strong> để lựa chọn phân tích dữ liệu mong muốn.
                    </p>
                  </div>
                )
              } />
                  </Routes>
                </PageTransition>
              )}
            </AnimatePresence>
          </div>

          {/* 3. Footer branding section with replaced corporate tags */}
          <footer className="mt-16 pt-6 border-t border-slate-200 dark:border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            <span>© 2026 PLUTUS. ALL RIGHTS RESERVED.</span>
            
            <div className="flex items-center gap-6">
              <a href="#legal" className="hover:text-slate-900 dark:hover:text-white transition-colors duration-200">LEGAL</a>
              <a href="#privacy" className="hover:text-slate-900 dark:hover:text-white transition-colors duration-200">PRIVACY POLICY</a>
              <a href="#terms" className="hover:text-slate-900 dark:hover:text-white transition-colors duration-200">TERMS OF SERVICE</a>
            </div>
          </footer>
        </main>
      </div>
    </div>
    
    {showDemo && (
      <DemoViewer 
        onClose={() => setShowDemo(false)} 
        onImport={handleImportDemoOnDashboard} 
      />
    )}
    </PrivateRoute>
  );
}
