// src/config/menu.config.ts

export interface CompanyChildItem {
  path: string;
  name: string;
  parent: string;
  adminOnly?: boolean;
}

export interface MenuItemConfig {
  icon: string;
  name: string;
  path: string;
  children?: (string | CompanyChildItem)[];
  adminOnly?: boolean;
  readOnly?: boolean;
}

export interface RoleMenuConfig {
  dashboard?: MenuItemConfig;
  customers?: MenuItemConfig;
  company?: MenuItemConfig;
  [key: string]: MenuItemConfig | undefined;
}

export const MENU_CONFIG: Record<string, RoleMenuConfig> = {
  admin: {
    dashboard: {
      icon: 'LayoutDashboard',
      name: 'Dashboard',
      path: '/dashboard',
      children: ['/dashboard/aum', '/dashboard/financial']
    },
    customers: {
      icon: 'Users',
      name: 'Khách hàng',
      path: '/clients',
      children: [
        '/clients',
        '/clients/representatives',
        '/clients/decision-making',
        '/clients/power-diagram',
        '/assets',
        '/clients/pnl',
        '/assets/ownership',
        '/assets/influence-network',
        '/ownership/network',
        '/ownership/power-matrix',
        '/clients/:clientId/risk'
      ]
    },
    internal: {
      icon: 'Building2',
      name: 'Nội bộ',
      path: '/internal',
      children: [
        // Staff
        { path: '/staff', name: 'Danh sách nhân sự', parent: 'staff' },
        { path: '/staff/new', name: 'Thêm nhân sự mới', parent: 'staff' },
        { path: '/staff-assignments', name: 'Phân công nhân sự', parent: 'staff' },
        // Partners
        { path: '/partners/list', name: 'Tất cả đối tác', parent: 'partners' },
        { path: '/partners/add', name: 'Thêm đối tác mới', parent: 'partners' },
        { path: '/partners/projects', name: 'Dự án chung', parent: 'partners' },
        // Reports
        { path: '/reports/project-reports', name: 'Báo cáo dự án', parent: 'reports' },
        { path: '/reports/financial-deep', name: 'Báo cáo tài chính', parent: 'reports' },
        { path: '/reports/revenue-cost', name: 'Doanh thu & chi phí', parent: 'reports' },
        { path: '/reports/portfolio', name: 'Hợp nhất danh mục', parent: 'reports' },
        { path: '/reports/ownership-report', name: 'Báo cáo sở hữu', parent: 'reports' },
        // Vault
        { path: '/vault/all', name: 'Tất cả tài liệu', parent: 'vault' },
        { path: '/vault/contracts', name: 'Hợp đồng', parent: 'vault' },
        { path: '/vault/financial', name: 'Chứng từ tài chính', parent: 'vault' },
        { path: '/vault/reports', name: 'Báo cáo lưu trữ', parent: 'vault' },
        { path: '/vault/trash', name: 'Thùng rác', parent: 'vault' },
        // Transactions
        { path: '/transactions/history', name: 'Lịch sử giao dịch', parent: 'transactions' },
        { path: '/transactions/add-expense', name: 'Thêm chi phí', parent: 'transactions' },
        { path: '/transactions/add-revenue', name: 'Thêm doanh thu', parent: 'transactions' },
        // HR (Candidates)
        { path: '/candidates/list', name: 'Quản lý ứng viên', parent: 'hr', adminOnly: true },
        // Admin System
        { path: '/admin/dashboard', name: 'Tổng quan Admin', parent: 'admin', adminOnly: true },
        { path: '/admin/users', name: 'Quản lý Người dùng', parent: 'admin', adminOnly: true },
        { path: '/admin/roles', name: 'Quyền & Phân vai trò', parent: 'admin', adminOnly: true },
        { path: '/admin/settings', name: 'Cấu hình hệ thống', parent: 'admin', adminOnly: true },
        { path: '/admin/sessions', name: 'Nhật ký phiên đăng nhập', parent: 'admin', adminOnly: true },
        { path: '/admin/jobs', name: 'Tác vụ hàng đợi', parent: 'admin', adminOnly: true },
        { path: '/admin/backup', name: 'Sao lưu & Phục hồi', parent: 'admin', adminOnly: true },
        { path: '/admin/audit-logs', name: 'Nhật ký Audit Log', parent: 'admin', adminOnly: true },
        { path: '/admin/notifications', name: 'Cài đặt thông báo', parent: 'admin', adminOnly: true }
      ]
    }
  },
  
  hr: {
    dashboard: {
      icon: 'LayoutDashboard',
      name: 'Dashboard',
      path: '/dashboard',
      children: ['/dashboard/aum', '/dashboard/financial']
    },
    internal: {
      icon: 'Building2',
      name: 'Nội bộ',
      path: '/internal',
      children: [
        { path: '/staff', name: 'Danh sách nhân sự', parent: 'staff' },
        { path: '/staff/new', name: 'Thêm nhân sự mới', parent: 'staff' },
        { path: '/candidates/list', name: 'Quản lý ứng viên', parent: 'hr' }
      ]
    }
  },
  
  project_manager: {
    dashboard: {
      icon: 'LayoutDashboard',
      name: 'Dashboard',
      path: '/dashboard',
      children: ['/dashboard/aum', '/dashboard/financial']
    },
    customers: {
      icon: 'Users',
      name: 'Khách hàng',
      path: '/clients',
      children: [
        '/clients',
        '/assets'
      ]
    },
    internal: {
      icon: 'Building2',
      name: 'Nội bộ',
      path: '/internal',
      children: [
        { path: '/reports/project-reports', name: 'Báo cáo dự án', parent: 'reports' },
        { path: '/reports/portfolio', name: 'Hợp nhất danh mục', parent: 'reports' }
      ]
    }
  },
  
  analyst: {
    dashboard: {
      icon: 'LayoutDashboard',
      name: 'Dashboard',
      path: '/dashboard',
      children: ['/dashboard/aum', '/dashboard/financial']
    },
    customers: {
      icon: 'Users',
      name: 'Khách hàng',
      path: '/clients',
      children: [
        '/clients',
        '/clients/representatives',
        '/clients/decision-making',
        '/clients/power-diagram',
        '/assets',
        '/clients/pnl',
        '/assets/ownership',
        '/assets/influence-network',
        '/ownership/network',
        '/ownership/power-matrix',
        '/clients/:clientId/risk'
      ]
    },
    internal: {
      icon: 'Building2',
      name: 'Nội bộ',
      path: '/internal',
      children: [
        { path: '/reports/project-reports', name: 'Báo cáo dự án', parent: 'reports' },
        { path: '/reports/portfolio', name: 'Hợp nhất danh mục', parent: 'reports' }
      ]
    }
  },
  
  compliance: {
    dashboard: {
      icon: 'LayoutDashboard',
      name: 'Dashboard',
      path: '/dashboard',
      children: ['/dashboard/aum', '/dashboard/financial']
    },
    customers: {
      icon: 'Users',
      name: 'Khách hàng',
      path: '/clients',
      children: [
        '/clients',
        '/clients/representatives',
        '/clients/decision-making',
        '/clients/power-diagram',
        '/ownership/network',
        '/ownership/power-matrix',
        '/clients/:clientId/risk'
      ]
    },
    internal: {
      icon: 'Building2',
      name: 'Nội bộ',
      path: '/internal',
      children: [
        { path: '/audit-logs', name: 'Audit Log', parent: 'admin' }
      ]
    }
  },
  
  viewer: {
    dashboard: {
      icon: 'LayoutDashboard',
      name: 'Dashboard',
      path: '/dashboard',
      children: ['/dashboard/aum', '/dashboard/financial']
    }
  }
};

export const PATH_LABELS: Record<string, string> = {
  // Top-Level Parent Categories (using precise user Vietnamese request)
  'dashboard': 'Dashboard',
  'customers': 'Khách hàng',
  'internal': 'Nội bộ',

  // Sub Categories inside Company section
  'staff': 'Nhân sự',
  'risk': 'Quản lý rủi ro & Treasury',
  'partners': 'Đối tác',
  'transactions': 'Giao dịch',
  'vault': 'Vault / Két',
  'reports': 'Báo cáo công ty',
  'admin': 'Quản trị',

  // Dashboard Children
  '/dashboard': 'Dashboard',
  '/dashboard/aum': 'Tổng quan AUM',
  '/dashboard/financial': 'Tài chính tổng hợp',
  
  // Clients / Assets Children
  '/clients': 'Danh sách khách hàng',
  '/clients/new': 'Đăng ký khách hàng mới',
  '/clients/list': 'Danh sách khách hàng (bản cũ)',
  '/clients/detail': 'Dashboard khách hàng (chi tiết)',
  '/clients/legal': 'Hồ sơ pháp lý',
  '/clients/decision': 'Cấu trúc ra quyết định',
  '/clients/representatives': 'Người đại diện & Cổ đông',
  '/clients/decision-making': 'Cấu trúc ra quyết định',
  '/clients/power-diagram': 'Sơ đồ quyền lực',
  '/assets': 'Quản lý tài sản',
  '/clients/pnl': 'P&L',
  '/assets/new': 'Khởi tạo tài sản mới',
  '/assets/ownership': 'Cấu trúc sở hữu tài sản',
  '/assets/influence-network': 'Mạng lưới ảnh hưởng',
  '/ownership/network': 'Mạng lưới sở hữu',
  '/ownership/power-matrix': 'Ma trận quyền lực',
  '/reports/client-center': 'Báo cáo khách hàng',
  '/reports/ownership-report': 'Báo cáo sở hữu',
  '/reports/project-reports': 'Báo cáo dự án',
  
  // Staff Children
  '/staff': 'Danh sách nhân sự',
  '/staff/new': 'Thêm nhân sự mới',
  '/staff-assignments': 'Điều phối & Phân công',
  '/staff/list': 'Danh sách nhân sự (bản cũ)',
  '/staff/detail': 'Hồ sơ chi tiết',
  '/staff/add': 'Thêm nhân sự (bản cũ)',
  '/staff/commission': 'Lịch sử hoa hồng',
  '/staff/performance': 'Báo cáo hiệu suất',

  // Ownership Children
  '/ownership': 'Cấu trúc sở hữu',
  '/ownership/map': 'Sơ đồ sở hữu',
  
  // Risk Children
  '/clients/:clientId/risk': 'Rủi ro & Treasury',
  '/risk/dashboard': 'Tổng quan rủi ro',
  '/risk/treasury': 'Treasury & Dòng tiền',
  '/risk/obligations': 'Danh sách nghĩa vụ',
  '/risk/covenants': 'Điều khoản cam kết',
  '/risk/exposure': 'Phân tích phơi nhiễm',
  '/risk/simulation': 'Mô phỏng Stress-test',
  '/risk/collateral': 'Tài sản đảm bảo',
  '/clients/:clientId/risk/dashboard': 'Tổng quan rủi ro',
  '/clients/:clientId/risk/treasury': 'Treasury & Dòng tiền',
  '/clients/:clientId/risk/obligations': 'Danh sách nghĩa vụ',
  '/clients/:clientId/risk/covenants': 'Điều khoản cam kết',
  '/clients/:clientId/risk/exposure': 'Phân tích phơi nhiễm',
  '/clients/:clientId/risk/simulation': 'Mô phỏng Stress-test',
  '/clients/:clientId/risk/collateral': 'Tài sản đảm bảo',
  
  // Vault Children
  '/vault/all': 'Tất cả tài liệu',
  '/vault/contracts': 'Hợp đồng',
  '/vault/financial': 'Chứng từ tài chính',
  '/vault/reports': 'Báo cáo lưu trữ',
  '/vault/trash': 'Thùng rác',
  
  // Partners Children
  '/partners/list': 'Tất cả đối tác',
  '/partners/add': 'Thêm đối tác mới',
  '/partners/projects': 'Dự án chung',
  
  // Transactions Children
  '/transactions/add-expense': 'Thêm chi phí',
  '/transactions/add-revenue': 'Thêm doanh thu',
  '/transactions/history': 'Lịch sử giao dịch',
  
  // HR / Operational / Admin Children
  '/candidates/list': 'Quản lý ứng viên',
  '/audit-logs': 'Audit Log',
  '/admin/dashboard': 'Tổng quan Admin',
  '/admin/users': 'Quản lý Người dùng',
  '/admin/roles': 'Quyền & Phân vai trò',
  '/admin/settings': 'Cấu hình hệ thống',
  '/admin/sessions': 'Nhật ký phiên đăng nhập',
  '/admin/jobs': 'Tác vụ hàng đợi',
  '/admin/backup': 'Sao lưu & Phục hồi',
  '/admin/audit-logs': 'Nhật ký Audit Log',
  '/admin/notifications': 'Cài đặt thông báo',
  '/notifications': 'Hộp thư thông báo'
};

export interface NavMetadata {
  id: string;
  navigatePath?: string;
  isStateBased?: boolean;
}

export const NAV_METADATA: Record<string, NavMetadata> = {
  // Dashboard Settings
  '/dashboard/aum': { id: 'dashboard-aum', isStateBased: true },
  '/dashboard/financial': { id: 'dashboard-financial', isStateBased: true },

  // Clients Settings
  '/clients': { id: 'clients-list', navigatePath: '/clients' },
  '/clients/new': { id: 'clients-new', navigatePath: '/clients/new' },
  '/clients/list': { id: 'clients-list', navigatePath: '/clients' },
  '/clients/detail': { id: 'clients-detail', navigatePath: '/clients/detail/vinh-thinh' },
  '/clients/legal': { id: 'clients-legal', navigatePath: '/clients/legal/vinh-thinh' },
  '/clients/decision': { id: 'clients-decision', navigatePath: '/clients/decision/vinh-thinh' },
  '/clients/representatives': { id: 'clients-representatives', navigatePath: '/clients/representatives' },
  '/clients/decision-making': { id: 'clients-decision-making', navigatePath: '/clients/decision-making' },
  '/clients/power-diagram': { id: 'clients-power-diagram', navigatePath: '/clients/power-diagram' },
  '/clients/pnl': { id: 'clients-pnl', navigatePath: '/clients/pnl' },

  // Assets Settings (Client Assets Page)
  '/assets': { id: 'assets-list', navigatePath: '/assets' },
  '/assets/new': { id: 'assets-new', navigatePath: '/assets/new' },
  '/assets/ownership': { id: 'assets-ownership', navigatePath: '/assets/ownership' },
  '/assets/influence-network': { id: 'assets-influence-network', navigatePath: '/assets/influence-network' },

  // Ownership Settings
  '/ownership': { id: 'ownership-map', navigatePath: '/ownership' },
  '/ownership/map': { id: 'ownership-map', navigatePath: '/ownership/map' },
  '/ownership/network': { id: 'ownership-network', navigatePath: '/ownership/network' },
  '/ownership/power-matrix': { id: 'ownership-power-matrix', navigatePath: '/ownership/power-matrix' },

  // Risk Settings
  '/clients/:clientId/risk': { id: 'risk-module', navigatePath: '/clients/:clientId/risk' },
  '/risk/dashboard': { id: 'risk-dashboard', navigatePath: '/risk/dashboard' },
  '/risk/treasury': { id: 'risk-treasury', navigatePath: '/risk/treasury' },
  '/risk/obligations': { id: 'risk-obligations', navigatePath: '/risk/obligations' },
  '/risk/covenants': { id: 'risk-covenants', navigatePath: '/risk/covenants' },
  '/risk/exposure': { id: 'risk-exposure', navigatePath: '/risk/exposure' },
  '/risk/simulation': { id: 'risk-simulation', navigatePath: '/risk/simulation' },
  '/risk/collateral': { id: 'risk-collateral', navigatePath: '/risk/collateral' },
  '/clients/:clientId/risk/dashboard': { id: 'risk-dashboard', navigatePath: '/clients/:clientId/risk/dashboard' },
  '/clients/:clientId/risk/treasury': { id: 'risk-treasury', navigatePath: '/clients/:clientId/risk/treasury' },
  '/clients/:clientId/risk/obligations': { id: 'risk-obligations', navigatePath: '/clients/:clientId/risk/obligations' },
  '/clients/:clientId/risk/covenants': { id: 'risk-covenants', navigatePath: '/clients/:clientId/risk/covenants' },
  '/clients/:clientId/risk/exposure': { id: 'risk-exposure', navigatePath: '/clients/:clientId/risk/exposure' },
  '/clients/:clientId/risk/simulation': { id: 'risk-simulation', navigatePath: '/clients/:clientId/risk/simulation' },
  '/clients/:clientId/risk/collateral': { id: 'risk-collateral', navigatePath: '/clients/:clientId/risk/collateral' },

  // Vault Settings
  '/vault/all': { id: 'vault-all', navigatePath: '/vault/all' },
  '/vault/contracts': { id: 'vault-contracts', navigatePath: '/vault/contracts' },
  '/vault/financial': { id: 'vault-financial', navigatePath: '/vault/financial' },
  '/vault/reports': { id: 'vault-reports', navigatePath: '/vault/reports' },
  '/vault/trash': { id: 'vault-trash', navigatePath: '/vault/trash' },

  // Partners Settings
  '/partners/list': { id: 'partners-list', navigatePath: '/partners/list' },
  '/partners/add': { id: 'partners-add', navigatePath: '/partners/add' },
  '/partners/projects': { id: 'partners-projects', navigatePath: '/partners/projects' },

  // Transactions Settings
  '/transactions/history': { id: 'transactions-history', navigatePath: '/transactions/history' },
  '/transactions/add-expense': { id: 'transactions-add-expense', navigatePath: '/transactions/add-expense' },
  '/transactions/add-revenue': { id: 'transactions-add-revenue', navigatePath: '/transactions/add-revenue' },

  // Company Reports Settings
  '/reports/project-reports': { id: 'reports-project-reports', navigatePath: '/reports/project-reports' },
  '/reports/financial-deep': { id: 'reports-financial-deep', navigatePath: '/reports/financial-deep' },
  '/reports/revenue-cost': { id: 'reports-revenue-cost', navigatePath: '/reports/revenue-cost' },
  '/reports/portfolio': { id: 'reports-portfolio', navigatePath: '/reports/portfolio' },
  '/reports/client-center': { id: 'reports-client-center', navigatePath: '/reports/client-center' },
  '/reports/ownership-report': { id: 'reports-ownership-report', navigatePath: '/reports/ownership-report' },

  // Candidates / HR Settings
  '/candidates/list': { id: 'candidates', navigatePath: '/candidates' },
  '/audit-logs': { id: 'audit-logs', navigatePath: '/audit-logs' },
  '/admin/dashboard': { id: 'admin-dashboard', navigatePath: '/admin/dashboard' },
  '/admin/users': { id: 'admin-users', navigatePath: '/admin/users' },
  '/admin/roles': { id: 'admin-roles', navigatePath: '/admin/roles' },
  '/admin/settings': { id: 'admin-settings', navigatePath: '/admin/settings' },
  '/admin/sessions': { id: 'admin-sessions', navigatePath: '/admin/sessions' },
  '/admin/jobs': { id: 'admin-jobs', navigatePath: '/admin/jobs' },
  '/admin/backup': { id: 'admin-backup', navigatePath: '/admin/backup' },
  '/admin/audit-logs': { id: 'admin-audit-logs', navigatePath: '/admin/audit-logs' },
  '/admin/notifications': { id: 'admin-notifications', navigatePath: '/admin/notifications' },
  '/notifications': { id: 'user-notifications', navigatePath: '/notifications' }
};
