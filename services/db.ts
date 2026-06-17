// services/db.ts
import { ROLE_PERMISSIONS, RoleName } from '../src/config/permissions.ts';

// 1. Interfaces matching the migration PostgreSQL tables
export interface Role {
  id: number;
  name: RoleName;
  description: string;
  priority: number;
  createdAt: string;
}

export interface Permission {
  id: number;
  resource: string;
  action: string;
  description: string;
}

export interface RolePermission {
  roleId: number;
  permissionId: number;
}

export interface User {
  id: string; // UUID mock
  name: string;
  email: string;
  password?: string;
  status: 'active' | 'inactive' | 'locked';
  lastLoginAt?: string;
  failedLoginAttempts: number;
  createdAt: string;
  is_active?: boolean;
  activated_at?: string | null;
}

export interface EmailVerification {
  id: string; // UUID mock or randomized ID
  userId: string;
  code: string; // 6-digit OTP code or customized verification token
  expiresAt: string;
  createdAt: string;
  usedAt?: string | null;
}

export interface UserRole {
  userId: string;
  roleId: number;
  assignedBy?: string;
  assignedAt: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  status: 'active' | 'archived';
  createdBy?: string;
  createdAt: string;
  // Bàn giao mở rộng (Handover support)
  handoverToTeam?: string | null;
  handoverToPartnerId?: string | null;
  handoverNote?: string | null;
  handoverAt?: string | null;
  handoverBy?: string | null;
}

export interface ProjectAssignmentHistory {
  id: string;
  projectId: string;
  staffId: string | null;
  partnerId: string | null;
  action: 'ADD' | 'REMOVE' | 'UPDATE_ROLE' | 'HANDOVER';
  previousRole?: 'manager' | 'analyst' | string | null;
  newRole?: 'manager' | 'analyst' | string | null;
  reason: string;
  changedBy: string; // ID của admin thực hiện thay đổi
  changedAt: string;
}

export interface ProjectAssignment {
  userId: string;
  projectId: string;
  roleInProject: 'manager' | 'analyst';
  assignedBy?: string;
  assignedAt: string;
}

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  cvUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  appliedAt: string;
  processedBy?: string;
  processedAt?: string;
}

export interface AuditLog {
  id: string; // BIGINT mock
  userId?: string;
  userName?: string;
  action: string;
  resource?: string;
  resourceId?: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  targetRoles: string[] | null;
  targetUserIds: string[] | null;
  isScheduled: boolean;
  scheduledTime?: string;
  sentAt?: string | null;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationLog {
  id: string;
  notificationId: string;
  userId: string;
  isRead: boolean;
  readAt?: string | null;
  deliveredAt: string;
}

export interface MessageAttachment {
  id: string;
  messageId?: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  fileType: 'image' | 'document' | 'other';
  thumbnailUrl?: string; // Base64 thumbnail or standard URL for images
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string; // Stable key: [uid1, uid2].sort().join('--')
  senderId: string;
  senderName: string;
  senderEmail: string;
  content: string;
  timestamp: string;      // e.g., "09:20"
  createdAt: string;      // ISO datetimestamp
}

export interface StaffDocument {
  id: string;
  staff_id: string;
  document_name: string;
  document_type: 'cccd' | 'degree' | 'certificate' | 'resume';
  file_url: string;
  file_size: number;
  uploaded_by: string;
  created_at: string;
}

export interface SalaryConfig {
  id: string;
  staff_id: string;
  base_salary: number;
  allowance: number;
  effective_date: string;
}

export interface FeeConfig {
  id: string;
  clientId: string;
  assetType: string;
  feeRate: number;
  period: 'monthly' | 'quarterly' | 'annually';
  notes: string;
  createdAt: string;
}

export interface TaxConfig {
  id: string;
  assetType: string;
  incomeType: string;
  taxRate: number;
  notes: string;
  createdAt: string;
}

export interface CommissionConfig {
  id: string;
  staff_id: string;
  commission_rate: number; // percentage (e.g. 10 means 10%)
  commission_type: 'fixed' | 'percent';
  target_amount: number;
  valid_from: string;
  valid_to: string;
}

export interface CommissionPayment {
  id: string;
  staff_id: string;
  amount: number;
  period: string; // e.g. "06/2026"
  paid_at: string;
  paid_by: string;
  notes: string;
}

export interface AssetValuation {
  id: string;
  asset_id: string;
  valuation_date: string;
  value: number;
  valuation_method: string;
  notes: string;
  created_by: string;
  created_at: string;
}

export interface CommissionRule {
  id: string;
  name: string;
  type: 'revenue' | 'profit' | 'aum';
  calculation_method: 'percentage' | 'tiered' | 'fixed';
  config: any; // e.g., { percentage: 2.5 } or { tiers: Array<{ min: number, max: number | null, rate: number }> } or { amount: 5000000 }
  applicable_to: 'staff' | 'partner';
  valid_from: string;
  valid_to: string;
}

export interface CommissionCalculation {
  id: string;
  rule_id: string;
  recipient_id: string;
  recipient_type: 'staff' | 'partner';
  period: string; // e.g., "06/2026"
  basis_amount: number;
  calculated_amount: number;
  status: 'pending' | 'approved' | 'paid';
  notes: string;
  created_at: string;
}

export interface CashflowSchedule {
  id: string;
  asset_id: string;
  transaction_date: string; // YYYY-MM-DD
  type: 'inflow' | 'outflow';
  expected_amount: number;
  actual_amount: number | null;
  category: string;
  notes: string;
}

// 2. Mock Relations Data
export const db = {
  roles: [] as Role[],
  permissions: [] as Permission[],
  rolePermissions: [] as RolePermission[],
  users: [] as User[],
  userRoles: [] as UserRole[],
  projects: [] as Project[],
  assignments: [] as ProjectAssignment[], // linked to project_assignments
  projectAssignmentHistory: [] as ProjectAssignmentHistory[], // Lịch sử gán phân nhiệm
  candidates: [] as Candidate[],
  auditLogs: [] as AuditLog[],
  assets: [] as any[],
  staff: [] as any[],
  staffDocuments: [] as StaffDocument[],
  salaryConfigs: [] as SalaryConfig[],
  commissionConfigs: [] as CommissionConfig[],
  commissionPayments: [] as CommissionPayment[],
  clients: [] as any[],
  partners: [] as any[],
  partnerCommissionConfigs: [] as any[],
  partnerCommissions: [] as any[],
  transactions: [] as any[],
  vault: [] as any[],
  project_reports: [] as any[],
  monthlyPnL: [] as any[],
  notifications: [] as Notification[],
  notificationLogs: [] as NotificationLog[],
  chatMessages: [] as ChatMessage[],
  chatAttachments: [] as MessageAttachment[],
  emailVerifications: [] as EmailVerification[],
  teams: [] as any[],
  team_members: [] as any[],
  assetValuations: [] as AssetValuation[],
  commissionRules: [] as CommissionRule[],
  commissionCalculations: [] as CommissionCalculation[],
  cashflowSchedules: [] as CashflowSchedule[],
  feeConfigs: [] as FeeConfig[],
  taxConfigs: [] as TaxConfig[],
  ownershipNetwork: [] as any[]
};

// 3. Auto-populate mock relational tables on module load
function initializeMockDatabase() {
  // Roles Seed
  const roleDefs: Array<{ name: RoleName; priority: number; desc: string }> = [
    { name: 'admin', priority: 10, desc: 'Toàn quyền quản trị hệ thống' },
    { name: 'hr', priority: 20, desc: 'Quản lý nhân sự và ứng viên' },
    { name: 'project_manager', priority: 30, desc: 'Quản lý dự án, có thể sửa dữ liệu' },
    { name: 'analyst', priority: 40, desc: 'Phân tích viên, chỉ xem và xuất báo cáo' },
    { name: 'compliance', priority: 50, desc: 'Kiểm soát tuân thủ, xem audit log' },
    { name: 'viewer', priority: 60, desc: 'Chỉ xem dashboard tổng quan' },
    { name: 'client', priority: 70, desc: 'Khách hàng ủy thác đầu tư' }
  ];

  roleDefs.forEach((rd, index) => {
    db.roles.push({
      id: index + 1,
      name: rd.name,
      description: rd.desc,
      priority: rd.priority,
      createdAt: new Date('2025-01-01').toISOString()
    });
  });

  // Permissions & Role Permissions Seed
  let permId = 1;
  Object.entries(ROLE_PERMISSIONS).forEach(([roleName, perms]) => {
    const roleId = db.roles.find(r => r.name === roleName)?.id || 1;
    
    perms.forEach(([resource, action]) => {
      // Find or create permission
      let perm = db.permissions.find(p => p.resource === resource && p.action === action);
      if (!perm) {
        perm = {
          id: permId++,
          resource,
          action,
          description: `Quyền ${action} trên phân hệ ${resource}`
        };
        db.permissions.push(perm);
      }

      // Assign to role
      db.rolePermissions.push({
        roleId,
        permissionId: perm.id
      });
    });
  });

  // Initial Mock Users Seed
  const usersSeed = [
    { id: 'usr-admin', name: 'Quản trị viên (Admin)', email: 'admin@assethub.com', password: 'admin123', status: 'active' as const, role: 'admin' as RoleName },
    { id: 'usr-hr', name: 'Nhân sự Trung cấp (HR)', email: 'hr@assethub.com', password: 'hr123', status: 'active' as const, role: 'hr' as RoleName },
    { id: 'usr-manager-1', name: 'Quản lý Minh Hoàng', email: 'manager1@assethub.com', password: 'pass123', status: 'active' as const, role: 'project_manager' as RoleName },
    { id: 'usr-analyst-1', name: 'Phân tích viên Quốc Trần', email: 'analyst1@assethub.com', password: 'pass123', status: 'active' as const, role: 'analyst' as RoleName },
    { id: 'usr-viewer-1', name: 'Người xem Tổng quan', email: 'viewer1@assethub.com', password: 'pass123', status: 'active' as const, role: 'viewer' as RoleName },
    { id: 'usr-staff-manager', name: 'Trần Lê Minh Hoàng', email: 'manager@demo.com', password: '123456', status: 'active' as const, role: 'project_manager' as RoleName },
    { id: 'usr-staff-analyst', name: 'Phạm Quốc Đạt', email: 'analyst@demo.com', password: '123456', status: 'active' as const, role: 'analyst' as RoleName },
    { id: 'usr-staff-compliance', name: 'Lê Thị Hoài Thu', email: 'compliance@demo.com', password: '123456', status: 'active' as const, role: 'compliance' as RoleName },
    { id: 'usr-staff-hr', name: 'Ngô Thị Hồng Nhung', email: 'hr@demo.com', password: '123456', status: 'active' as const, role: 'hr' as RoleName },
    { id: 'usr-staff-viewer', name: 'Vũ Hoàng Long', email: 'viewer@demo.com', password: '123456', status: 'active' as const, role: 'viewer' as RoleName },
    
    // Dedicated Bank Demo Accounts (Vietnam Bank Presentation Draft)
    { id: 'usr-demo-admin', name: 'PLUTUS Administrator', email: 'admin@demo.com', password: '123456', status: 'active' as const, role: 'admin' as RoleName },
    { id: 'usr-demo-team-lead', name: 'PLUTUS Team Leader', email: 'team_lead@demo.com', password: '123456', status: 'active' as const, role: 'project_manager' as RoleName },
    { id: 'usr-demo-client', name: 'PLUTUS Demo Client', email: 'client@demo.com', password: '123456', status: 'active' as const, role: 'client' as RoleName }
  ];

  usersSeed.forEach(u => {
    db.users.push({
      id: u.id,
      name: u.name,
      email: u.email,
      password: u.password,
      status: u.status,
      failedLoginAttempts: 0,
      createdAt: new Date('2025-01-01').toISOString(),
      is_active: true,
      activated_at: new Date('2025-01-01').toISOString()
    });

    const rId = db.roles.find(r => r.name === u.role)?.id || 6;
    db.userRoles.push({
      userId: u.id,
      roleId: rId,
      assignedAt: new Date('2025-01-01').toISOString()
    });
  });

  // Projects Seed
  db.projects.push(
    {
      id: 'project-v-capital',
      code: 'PROJ-VCAP',
      name: 'Quỹ đầu tư V-Capital',
      description: 'Quản lý dòng tiền, tài sản & đối tác thuộc khối quỹ đầu tư mạo hiểm V-Capital.',
      status: 'active',
      createdAt: new Date('2025-01-10').toISOString()
    },
    {
      id: 'project-elysium',
      code: 'PROJ-ELYSIUM',
      name: 'Dự án Elysium Trust',
      description: 'Dự án ủy thác gia tộc, quản lý biệt thự Canary Wharf và siêu du thuyền.',
      status: 'active',
      createdAt: new Date('2025-02-15').toISOString()
    },
    {
      id: 'project-phi-long',
      code: 'PROJ-PHILONG',
      name: 'Dự án NP Long Family',
      description: 'Quản lý danh mục đầu tư cá nhân, Penthouse Serenity và trái phiếu rủi ro.',
      status: 'active',
      createdAt: new Date('2025-03-20').toISOString()
    }
  );

  // Project Assignments Seed
  db.assignments.push(
    {
      userId: 'usr-manager-1',
      projectId: 'project-v-capital',
      roleInProject: 'manager',
      assignedAt: new Date('2025-01-12').toISOString()
    },
    {
      userId: 'usr-analyst-1',
      projectId: 'project-v-capital',
      roleInProject: 'analyst',
      assignedAt: new Date('2025-01-15').toISOString()
    },
    {
      userId: 'usr-staff-manager',
      projectId: 'project-elysium',
      roleInProject: 'manager',
      assignedAt: new Date('2025-02-18').toISOString()
    },
    {
      userId: 'usr-staff-manager',
      projectId: 'project-phi-long',
      roleInProject: 'manager',
      assignedAt: new Date('2025-03-22').toISOString()
    },
    {
      userId: 'usr-staff-analyst',
      projectId: 'project-elysium',
      roleInProject: 'analyst',
      assignedAt: new Date('2025-02-20').toISOString()
    }
  );

  // Candidates Seed
  db.candidates.push(
    {
      id: 'cand-1',
      fullName: 'Phạm Minh Đức',
      email: 'duc.pham@gmail.com',
      phone: '0912345678',
      cvUrl: 'https://assethub.com/cvs/pham-minh-duc.pdf',
      status: 'pending',
      appliedAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString()
    },
    {
      id: 'cand-2',
      fullName: 'Lê Thị Thảo',
      email: 'thao.le@yahoo.com',
      phone: '0987654321',
      cvUrl: 'https://assethub.com/cvs/le-thi-thao.pdf',
      status: 'pending',
      appliedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
    },
    {
      id: 'cand-3',
      fullName: 'Nguyễn Hoàng Nam',
      email: 'nam.nguyen@outlook.com',
      phone: '0901234567',
      cvUrl: 'https://assethub.com/cvs/nguyen-hoang-nam.pdf',
      status: 'approved',
      appliedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
      processedBy: 'usr-admin',
      processedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'cand-4',
      fullName: 'Trần Thu Trang',
      email: 'trang.tran@gmail.com',
      phone: '0934567890',
      cvUrl: 'https://assethub.com/cvs/tran-thu-trang.pdf',
      status: 'rejected',
      rejectionReason: 'Kỹ năng phân tích tài chính chưa đáp ứng yêu cầu của Quỹ V-Capital.',
      appliedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
      processedBy: 'usr-hr',
      processedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
    }
  );

  // Audit Logs Seed
  db.auditLogs.push(
    {
      id: '1',
      userId: 'usr-admin',
      userName: 'Quản trị viên (Admin)',
      action: 'LOGIN',
      resource: 'auth',
      resourceId: undefined,
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      createdAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString()
    }
  );

  // Assets Seed
  db.assets.push(
    {
      id: 'ASSET-8829-VN',
      name: 'The Penthouse - Heritage West Lake',
      type: 'Bất động sản',
      typeLabel: 'BẤT ĐỘNG SẢN',
      value: 142500000000,
      noi: 8760000000,
      loanBalance: 40000000000,
      collateralValue: 142500000000,
      ltv: 28.07,
      dscr: 2.19,
      growth6M: 12.4,
      status: 'Sinh lời',
      statusColor: 'emerald',
      owner: 'Elysium Holding Corp.',
      ownerTaxId: '0102XXXXXX',
      location: 'Quận Tây Hồ, Hà Nội, Việt Nam',
      riskRating: 24,
      riskLevel: 'Thấp',
      riskLevelColor: 'emerald',
      riskDetails: 'Tài sản có tính thanh khoản cao tại khu vực trung tâm. Rủi ro pháp lý đã được thẩm định 100%. Biến động thị trường thứ cấp thấp.',
      legalVerified: true,
      occupancyRate: 95,
      financials: {
        monthlyInflow: 850000000,
        monthlyOutflow: 120000000,
        netProfit: 730000000,
        netYield: 6.1
      },
      team: [
        { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Lê Minh Hoàng', details: 'HOA HỒNG 0.5%', initials: 'MH', avatarBg: 'bg-teal-500' }
      ],
      vaultFiles: [
        { id: 'v-1', name: 'Hợp đồng mua bán', updatedAt: '12/01/2024', size: '14.2 MB', type: 'pdf' }
      ]
    },
    {
      id: 'ASSET-3129-VN',
      name: 'Biệt thự Lakeview Quận 2',
      type: 'Bất động sản',
      typeLabel: 'BẤT ĐỘNG SẢN',
      value: 45000000000,
      noi: 2580000000,
      loanBalance: 15000000000,
      collateralValue: 45000000000,
      ltv: 33.33,
      dscr: 1.72,
      growth6M: 8.5,
      status: 'Sinh lời',
      statusColor: 'emerald',
      owner: 'Gia tộc Lê',
      ownerTaxId: '0103XXXXXX',
      location: 'Khu đô thị Lakeview City, Quận 2, TP. Hồ Chí Minh',
      riskRating: 18,
      riskLevel: 'Thấp',
      riskLevelColor: 'emerald',
      riskDetails: 'Hạ tầng giao thông kết nối hoàn thiện, pháp lý minh bạch hoàn chỉnh.',
      legalVerified: true,
      occupancyRate: 88,
      financials: {
        monthlyInflow: 250000000,
        monthlyOutflow: 35000000,
        netProfit: 215000000,
        netYield: 5.7
      },
      team: [
        { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Lê Minh Tuấn', details: 'HOA HỒNG 0.5%', initials: 'MT', avatarBg: 'bg-indigo-500' }
      ]
    },
    {
      id: 'ASSET-CLIENT-RE',
      name: 'Biệt Thự Biển - Sanctuary Hồ Tràm',
      type: 'Bất động sản',
      typeLabel: 'BẤT ĐỘNG SẢN',
      value: 32000000000,
      noi: 1600000000,
      loanBalance: 8000000000,
      collateralValue: 32000000000,
      ltv: 25.0,
      dscr: 1.85,
      growth6M: 10.2,
      status: 'Sinh lời',
      statusColor: 'emerald',
      owner: 'Tập đoàn Phi Long',
      ownerTaxId: '0104XXXXXX',
      location: 'Xuyên Mộc, Bà Rịa - Vũng Tàu, Việt Nam',
      riskRating: 20,
      riskLevel: 'Thấp',
      riskLevelColor: 'emerald',
      riskDetails: 'Bất động sản nghỉ dưỡng sở hữu vị trí đắc địa mặt biển Hồ Tràm. Dòng tiền khai thác ổn định qua các mùa.',
      legalVerified: true,
      occupancyRate: 78,
      financials: {
        monthlyInflow: 180000000,
        monthlyOutflow: 30000000,
        netProfit: 150000000,
        netYield: 5.6
      },
      team: [
        { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Lê Minh Anh', details: 'HOA HỒNG 0.5%', initials: 'MA', avatarBg: 'bg-teal-500' }
      ]
    },
    {
      id: 'ASSET-CLIENT-EQ',
      name: 'Danh mục Trái phiếu SSI Corporate',
      type: 'Chứng khoán',
      typeLabel: 'CHỨNG KHOÁN',
      value: 15000000000,
      noi: 1350000000,
      loanBalance: 0,
      ltv: 0.0,
      collateralValue: 15000000000,
      dscr: 3.5,
      growth6M: 6.8,
      status: 'Sinh lời',
      statusColor: 'emerald',
      owner: 'Tập đoàn Phi Long',
      ownerTaxId: '0105XXXXXX',
      location: 'Hà Nội, Việt Nam',
      riskRating: 15,
      riskLevel: 'Thấp',
      riskLevelColor: 'emerald',
      riskDetails: 'Danh mục trái phiếu doanh nghiệp thuộc nhóm VN30 với mức độ an toàn cao nhất, lãi suất cố định kỳ hạn 2 năm.',
      legalVerified: true,
      occupancyRate: 100,
      financials: {
        monthlyInflow: 112500000,
        monthlyOutflow: 0,
        netProfit: 112500000,
        netYield: 9.0
      },
      team: [
        { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Lâm Trần Anh', details: 'HOA HỒNG 0.5%', initials: 'LA', avatarBg: 'bg-green-500' }
      ]
    },
    {
      id: 'ASSET-ECO-TECH',
      name: 'Dự án Năng lượng xanh EcoTech',
      type: 'Năng lượng tái tạo',
      typeLabel: 'NĂNG LƯỢNG',
      value: 60000000000,
      noi: 4800000000,
      loanBalance: 20000000000,
      collateralValue: 60000000000,
      ltv: 33.33,
      dscr: 1.95,
      growth6M: 14.5,
      status: 'Sinh lời',
      statusColor: 'emerald',
      owner: 'Tập đoàn Phi Long',
      ownerTaxId: '0106XXXXXX',
      location: 'Khu công nghệ cao Hoà Lạc, Hà Nội, Việt Nam',
      riskRating: 25,
      riskLevel: 'Trung bình',
      riskLevelColor: 'amber',
      riskDetails: 'Hệ thống năng lượng sinh học kết hợp điện mặt trời mái nhà công nghiệp. Hợp đồng mua bán điện 10 năm cố định giá.',
      legalVerified: true,
      occupancyRate: 98,
      financials: {
        monthlyInflow: 400000000,
        monthlyOutflow: 80000000,
        netProfit: 320000000,
        netYield: 8.0
      },
      team: [
        { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Nguyễn Thu Thảo', details: 'HOA HỒNG 0.5%', initials: 'TT', avatarBg: 'bg-yellow-500' }
      ]
    }
  );

  // Staff Seed
  db.staff.push(
    {
      id: 'ASSET-M101',
      name: 'Lê Minh Anh',
      role: 'Chuyên viên Cao cấp',
      roleType: 'specialist',
      department: 'Private Equity & Real Estate',
      email: 'minhanh.le@aesthetiq.com',
      phone: '+84 901 234 567',
      joinDate: '2022-04-15',
      cumulativeCommissions: 285500000,
      revenueProgress: 85,
      revenueTarget: '25B đ',
      revenueCurrent: '20.8B đ',
      rating: 5,
      aumManaged: '$35.2M',
      successRate: '95.8%',
      commissionStructure: {
        maintenanceFee: '1.0%',
        performanceBonus: '12%',
        kpiOverTarget: '4%',
        riskAppetite: 'Thận trọng - Bền vững',
        riskScore: 25
      },
      assetsManaged: [],
      logs: []
    },
    {
      id: 'ASSET-S102',
      name: 'Lâm Trần Anh',
      role: 'Senior Asset Specialist',
      roleType: 'specialist',
      department: 'Private Equity & Real Estate',
      email: 'anh.lam@aesthetiq.com',
      phone: '+84 945 999 888',
      joinDate: '2021-10-01',
      cumulativeCommissions: 672000000,
      revenueProgress: 98,
      revenueTarget: '50B đ',
      revenueCurrent: '49.1B đ',
      rating: 5,
      aumManaged: '$42.8M',
      successRate: '98.2%',
      commissionStructure: {
        maintenanceFee: '1.2%',
        performanceBonus: '15%',
        kpiOverTarget: '5%',
        riskAppetite: 'Thận trọng - Tăng trưởng',
        riskScore: 40
      },
      assetsManaged: [],
      logs: []
    },
    {
      id: 'ASSET-M1105',
      name: 'Nguyễn Thu Thảo',
      role: 'Lead Relationship Manager',
      roleType: 'manager',
      department: 'High Net Wealth Advisory',
      email: 'thao.nguyen@aesthetiq.com',
      phone: '+84 905 555 444',
      joinDate: '2021-02-18',
      cumulativeCommissions: 450000000,
      revenueProgress: 95,
      revenueTarget: '30B đ',
      revenueCurrent: '28.5B đ',
      rating: 5,
      aumManaged: '$52.0M',
      successRate: '96.5%',
      commissionStructure: {
        maintenanceFee: '1.5%',
        performanceBonus: '18%',
        kpiOverTarget: '5%',
        riskAppetite: 'Đột phá - Tăng trưởng',
        riskScore: 70
      },
      assetsManaged: [],
      logs: []
    },
    {
      id: 'ASSET-M102',
      name: 'Phạm Thảo Vy',
      role: 'Quản lý Dự án (PM)',
      roleType: 'manager',
      department: 'Project Management Office',
      email: 'vy.pham@aesthetiq.com',
      phone: '+84 908 666 777',
      joinDate: '2022-09-01',
      cumulativeCommissions: 412000000,
      revenueProgress: 92,
      revenueTarget: '40B đ',
      revenueCurrent: '36.8B đ',
      rating: 5,
      aumManaged: '$28.9M',
      successRate: '97.5%',
      commissionStructure: {
        maintenanceFee: '1.1%',
        performanceBonus: '14%',
        kpiOverTarget: '4.5%',
        riskAppetite: 'Rất thận trọng',
        riskScore: 15
      },
      assetsManaged: [],
      logs: []
    },
    {
      id: 'STAFF-MGR01',
      name: 'Trần Lê Minh Hoàng',
      role: 'Quản lý Dự án Trung cấp',
      roleType: 'project_manager',
      department: 'Phòng Điều hành Dự án (PMO)',
      email: 'manager@demo.com',
      phone: '+84 911 223 344',
      joinDate: '2023-01-10',
      cumulativeCommissions: 145000000,
      commissionOutstanding: 12000000,
      revenueProgress: 88,
      revenueTarget: '20B đ',
      revenueCurrent: '17.6B đ',
      rating: 5,
      aumManaged: '520B đ',
      successRate: '94.5%',
      commissionStructure: {
        maintenanceFee: '0.5%',
        performanceBonus: '8%',
        kpiOverTarget: '3%',
        riskAppetite: 'Tăng trưởng - Cân Bằng',
        riskScore: 45
      },
      assetsManaged: [
        { id: 'asset-elysium', name: 'Biệt Thự Biển - Sanctuary Hồ Tràm', value: 25000000000 },
        { id: 'asset-philong-pent', name: 'Siêu lâu đài Thành Thắng', value: 35000000000 }
      ],
      logs: []
    },
    {
      id: 'STAFF-ANA02',
      name: 'Phạm Quốc Đạt',
      role: 'Chuyên viên Phân tích Asset',
      roleType: 'analyst',
      department: 'Phòng Nghiên cứu & Phân tích cơ hội',
      email: 'analyst@demo.com',
      phone: '+84 944 555 666',
      joinDate: '2024-03-01',
      cumulativeCommissions: 65000000,
      commissionOutstanding: 5000000,
      revenueProgress: 90,
      revenueTarget: '10B đ',
      revenueCurrent: '9.0B đ',
      rating: 4,
      aumManaged: '210B đ',
      successRate: '91.2%',
      commissionStructure: {
        maintenanceFee: '0.3%',
        performanceBonus: '5%',
        kpiOverTarget: '2%',
        riskAppetite: 'Phòng thủ - Thận trọng',
        riskScore: 15
      },
      assetsManaged: [
        { id: 'asset-elysium', name: 'Biệt Thự Biển - Sanctuary Hồ Tràm', value: 25000000000 }
      ],
      logs: []
    },
    {
      id: 'STAFF-CMP03',
      name: 'Lê Thị Hoài Thu',
      role: 'Trưởng ban Kiểm soát tuân thủ',
      roleType: 'compliance',
      department: 'Ban Pháp chế & Kiểm soát rủi ro',
      email: 'compliance@demo.com',
      phone: '+84 909 888 111',
      joinDate: '2022-11-20',
      cumulativeCommissions: 0,
      commissionOutstanding: 0,
      revenueProgress: 100,
      revenueTarget: 'Kế hoạch kiểm soát',
      revenueCurrent: 'Hoàn thành 100%',
      rating: 5,
      aumManaged: '0 đ',
      successRate: '100%',
      commissionStructure: {
        maintenanceFee: 'Lương cố định',
        performanceBonus: 'Thưởng quý',
        kpiOverTarget: 'Thưởng tuân thủ',
        riskAppetite: 'Nghiêm ngặt',
        riskScore: 5
      },
      assetsManaged: [],
      logs: []
    },
    {
      id: 'STAFF-HR04',
      name: 'Ngô Thị Hồng Nhung',
      role: 'Chuyên viên Nhân sự & Tuyển dụng',
      roleType: 'hr',
      department: 'Phòng Nhân sự & Đào tạo',
      email: 'hr@demo.com',
      phone: '+84 922 444 888',
      joinDate: '2023-06-15',
      cumulativeCommissions: 0,
      commissionOutstanding: 0,
      revenueProgress: 95,
      revenueTarget: 'Tuyển dụng & Đào tạo',
      revenueCurrent: 'Hoàn thành 95%',
      rating: 4,
      aumManaged: '0 đ',
      successRate: '92%',
      commissionStructure: {
        maintenanceFee: 'Lương cố định',
        performanceBonus: 'Thưởng KPI vị trí',
        kpiOverTarget: 'Thưởng tuyển dụng xuất sắc',
        riskAppetite: 'Chính trực',
        riskScore: 10
      },
      assetsManaged: [],
      logs: []
    },
    {
      id: 'STAFF-VIW05',
      name: 'Vũ Hoàng Long',
      role: 'Cộng tác viên Phân tích Thử việc',
      roleType: 'viewer',
      department: 'Bộ phận Quan sát & Kiến tập',
      email: 'viewer@demo.com',
      phone: '+84 977 123 987',
      joinDate: '2025-05-15',
      cumulativeCommissions: 0,
      commissionOutstanding: 0,
      revenueProgress: 50,
      revenueTarget: '5B đ',
      revenueCurrent: '2.5B đ',
      rating: 3,
      aumManaged: '50B đ',
      successRate: '80%',
      commissionStructure: {
        maintenanceFee: '0.1%',
        performanceBonus: '2%',
        kpiOverTarget: '1%',
        riskAppetite: 'Quan sát & Học hỏi',
        riskScore: 30
      },
      assetsManaged: [],
      logs: []
    }
  );

  // Clients Seed (Exactly 3 High-Value Clients)
  db.clients.push({
    id: 'vinh-thinh',
    name: 'Tập đoàn Vĩnh Thịnh',
    code: 'VH-992-G',
    referringPartnerId: 'PT-01',
    segment: 'ULTRA HIGH NET WORTH',
    description: 'Phân khúc khách hàng tổ chức đa ngành. Trọng tâm đầu tư vào bất động sản cao cấp.',
    aum: 412850000,
    aumFormatted: '$412,850,000',
    aumGrowthPct: 12.4,
    allocation: {
      realEstate: 40,
      equities: 25,
      privateDebt: 15,
      alternatives: 12,
      liquidity: 8
    },
    allocationDetails: [
      { category: 'REAL ESTATE', percentage: 40, color: 'bg-teal-500' },
      { category: 'EQUITIES', percentage: 25, color: 'bg-emerald-500' }
    ],
    systemicRisk: 'Trung Bình',
    liquidity30Days: '14.2M',
    targetVolatility: '±8.5%',
    riskSliderPosition: 80,
    riskText: 'Danh mục hiện tại đang nghiêng về tăng trưởng mạnh.',
    decisionMakers: [
      { name: 'Nguyễn Lâm', role: 'Chủ tịch Hội đồng', authority: 'Veto Power', initials: 'NL' }
    ],
    strategicGoals: 'Tập trung tích lũy tài sản dài hạn thông qua hạ tầng năng lượng tái tạo.',
    subEntities: [],
    timeline: [
      { date: 'Hôm nay', title: 'Khởi tạo tài khoản hệ thống', type: 'meeting', description: 'Cấu hình hồ sơ khách hàng thành công.' }
    ],
    ownedAssets: [],
    legalProfile: {
      managerName: 'Nguyễn Quốc Lâm',
      birthdate: '15/09/1970',
      verificationStatus: 'Đã xác minh (KYC Lvl 3)',
      compliancePct: 90
    }
  }, {
    id: 'elysium',
    name: 'Tập đoàn Elysium',
    code: 'EY-881-A',
    referringPartnerId: 'PT-01',
    segment: 'ULTRA HIGH NET WORTH',
    description: 'Tập đoàn đầu tư gia sản Elysium Holding Corp chuyên phân bổ bất động sản nghỉ dưỡng mặt biển và cổ phiếu thuộc nhóm VN30.',
    aum: 320000000,
    aumFormatted: '$320,000,000',
    aumGrowthPct: 15.2,
    allocation: {
      realEstate: 60,
      equities: 20,
      privateDebt: 10,
      alternatives: 5,
      liquidity: 5
    },
    allocationDetails: [
      { category: 'REAL ESTATE', percentage: 60, color: 'bg-teal-500' },
      { category: 'EQUITIES', percentage: 20, color: 'bg-emerald-500' }
    ],
    systemicRisk: 'Thấp',
    liquidity30Days: '22.5M',
    targetVolatility: '±9.2%',
    riskSliderPosition: 75,
    riskText: 'Chuyên biệt tối ưu hóa giá trị tài sản gắn kết gia đình sinh lợi nhuận.',
    decisionMakers: [
      { name: 'Bà Lê Diệu', role: 'Đại diện gia tộc', authority: 'Full Authority', initials: 'LD' }
    ],
    strategicGoals: 'Quản trị bảo toàn vốn gia sản bền vững kết hợp chu trình đóng góp ESG xã hội.',
    subEntities: [],
    timeline: [
      { date: 'Hôm nay', title: 'Thiết đặt hạn mức đầu tư mới', type: 'meeting', description: 'Đã phê duyệt điều lệ phân phối danh mục.' }
    ],
    ownedAssets: [],
    legalProfile: {
      managerName: 'Lê Diệu Linh',
      birthdate: '25/11/1982',
      verificationStatus: 'Đã KYC (Cấp độ 3) - Ưu tiên',
      compliancePct: 100
    }
  }, {
    id: 'client-demo',
    name: 'Tập đoàn Phi Long',
    code: 'PL-725-D',
    referringPartnerId: 'PT-02',
    segment: 'HIGH NET WORTH',
    description: 'Tập đoàn Phi Long nổi tiếng trong mảng sản xuất công nghiệp và chuỗi năng lượng sạch, hiện đang mở rộng ủy thác đầu tư dài hạn.',
    aum: 155000000,
    aumFormatted: '$155,000,000',
    aumGrowthPct: 9.8,
    allocation: {
      realEstate: 10,
      equities: 15,
      privateDebt: 50,
      alternatives: 20,
      liquidity: 5
    },
    allocationDetails: [
      { category: 'PRIVATE DEBT', percentage: 50, color: 'bg-indigo-500' },
      { category: 'ALTERNATIVES', percentage: 20, color: 'bg-amber-500' }
    ],
    systemicRisk: 'Trung Bình',
    liquidity30Days: '8.4M',
    targetVolatility: '±6.0%',
    riskSliderPosition: 45,
    riskText: 'Phong cách đầu tư cân bằng, ưu tiên công trái phiếu và năng lượng sinh thái.',
    decisionMakers: [
      { name: 'Ông Phi Long', role: 'Chủ tịch Sáng lập', authority: 'Veto & Approve', initials: 'PL' }
    ],
    strategicGoals: 'Chuyển đổi gia sản năng lượng sạch kết hợp dòng tiền trái tức định kỳ.',
    subEntities: [],
    timeline: [
      { date: 'Hôm nay', title: 'Thu hoạch trái tức chu kỳ', type: 'meeting', description: 'Hệ thống tự động phân phối lợi nhuận trái phiếu 112.5 triệu VND.' }
    ],
    ownedAssets: [],
    legalProfile: {
      managerName: 'Trịnh Phi Long',
      birthdate: '01/01/1985',
      verificationStatus: 'Đã xác định KYC Đầy đủ',
      compliancePct: 100
    }
  });

  // Partners Seed
  db.partners.push(
    {
      id: 'PT-01',
      name: 'Swiss Capital Group',
      type: 'Tài chính',
      email: 'contact@swiss-capital.ch',
      phone: '+41 22 789 2200',
      website: 'https://swiss-capital.ch',
      status: 'Đang hoạt động',
      project: 'Quản lý Quỹ Hưu trí G2',
      progress: 88,
      description: 'Đối tác Tài chính Quốc tế, chuyên quản lý các danh mục tài sản hưu trí gửi gắm toàn cầu.'
    },
    {
      id: 'PT-02',
      name: 'Nexus Quantum',
      type: 'Công nghệ',
      email: 'dev@nexus-q.io',
      phone: '+1 (415) 555-0192',
      website: 'https://nexus-quantum.io',
      status: 'Đang hoạt động',
      project: 'Tích hợp Vi Lạnh A1',
      progress: 95,
      description: 'Đối tác Công nghệ Blockchain, phát triển hạ tầng đám mây dạng phân tán.'
    }
  );

  // Partner Commission Configs Seed
  db.partnerCommissionConfigs.push(
    {
      id: 'cfg-pt-01',
      partnerId: 'PT-01',
      commissionType: 'percentage_aum', // percentage_aum, percentage_profit, fixed_amount
      rate: 0.5, // 0.5%
      fixedAmount: 0,
      currency: 'VND',
      effectiveFrom: '2025-01-01',
      effectiveTo: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'cfg-pt-02',
      partnerId: 'PT-02',
      commissionType: 'percentage_profit',
      rate: 10.0, // 10% profit
      fixedAmount: 0,
      currency: 'VND',
      effectiveFrom: '2025-01-01',
      effectiveTo: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  // Partner Commissions Seed
  db.partnerCommissions.push(
    {
      id: 'com-001',
      partnerId: 'PT-01',
      periodMonth: 5,
      periodYear: 2026,
      totalAum: 412850000,
      totalProfit: 12500000,
      commissionAmount: 2064250, // 412850000 * 0.005
      currency: 'VND',
      status: 'paid',
      paidAt: '2026-06-05T10:00:00.000Z',
      paidBy: 'usr-admin',
      notes: 'Thanh toán hoa hồng định kỳ tháng 5/2026 cho Swiss Capital Group',
      createdAt: '2026-06-01T08:00:00.000Z'
    }
  );

  // Fee Configs Seed
  db.feeConfigs.push(
    {
      id: 'fee-cfg-001',
      clientId: 'vinh-thinh',
      assetType: 'Tất cả',
      feeRate: 1.5, // 1.5% annually
      period: 'annually',
      notes: 'Phí quản lý tiêu chuẩn áp dụng cho Tập đoàn Vĩnh Thịnh.',
      createdAt: '2025-01-01T00:00:00.000Z'
    },
    {
      id: 'fee-cfg-002',
      clientId: 'elysium',
      assetType: 'Bất động sản',
      feeRate: 2.0, // 2.0% annually
      period: 'annually',
      notes: 'Phí ủy thác quản lý bất động sản cao cấp gia tộc.',
      createdAt: '2025-01-01T00:00:00.000Z'
    },
    {
      id: 'fee-cfg-003',
      clientId: 'phi-long',
      assetType: 'Tất cả',
      feeRate: 1.8, // 1.8% annually
      period: 'annually',
      notes: 'Phí ủy thác toàn diện danh mục phi long.',
      createdAt: '2025-01-01T00:00:00.000Z'
    }
  );

  // Tax Configs Seed
  db.taxConfigs.push(
    {
      id: 'tax-cfg-001',
      assetType: 'Bất động sản',
      incomeType: 'Vận hành',
      taxRate: 10.0, // 10%
      notes: 'Thuế suất thuế thu nhập doanh nghiệp từ hoạt động cho thuê và vận hành BĐS.',
      createdAt: '2025-01-01T00:00:00.000Z'
    },
    {
      id: 'tax-cfg-002',
      assetType: 'Chứng khoán',
      incomeType: 'Cổ tức',
      taxRate: 5.0, // 5%
      notes: 'Thuế thu nhập cá nhân/doanh nghiệp áp dụng đối với cổ tức nhận được từ danh mục cổ phiếu.',
      createdAt: '2025-01-01T00:00:00.000Z'
    },
    {
      id: 'tax-cfg-003',
      assetType: 'Năng lượng tái tạo',
      incomeType: 'Vận hành',
      taxRate: 10.0, // 10%
      notes: 'Thuế suất ưu đãi đối với hoạt động sản xuất năng lượng tái tạo.',
      createdAt: '2025-01-01T00:00:00.000Z'
    },
    {
      id: 'tax-cfg-004',
      assetType: 'Tất cả',
      incomeType: 'Tất cả',
      taxRate: 20.0, // 20%
      notes: 'Thuế thu nhập doanh nghiệp tiêu chuẩn áp dụng cho các dòng thu nhập thông thường khác.',
      createdAt: '2025-01-01T00:00:00.000Z'
    }
  );

  // Transactions Seed
  db.transactions.push(
    {
      id: 'TXN-ORD-2026-001',
      date: '2026-05-18',
      type: 'revenue',
      projectOrAsset: 'The Heritage Tower',
      amount: 15500000000,
      status: 'Đã duyệt',
      executor: 'Nguyễn Văn A',
      notes: 'Tiền thuê văn phòng định kỳ quý 2 sàn tầng 15 & 16.'
    },
    {
      id: 'TXN-ORD-2026-002',
      date: '2026-05-20',
      type: 'expense',
      projectOrAsset: 'Global Equity Fund II',
      amount: 3500000000,
      status: 'Đã duyệt',
      executor: 'Nguyễn Văn A',
      notes: 'Chi phí vận hành và phí quản lý tháng 5.'
    }
  );

  // Vault Seed
  db.vault.push(
    {
      id: 'DOC-2026-001',
      name: 'SPA_Geneva_Penthouse_Final.pdf',
      type: 'Hợp đồng',
      subtype: 'Mua bán nhà đất',
      relatedTo: 'Bất động sản Châu Âu',
      uploadDate: '2026-05-23',
      size: '4.2 MB',
      status: 'Đã ký',
      description: 'Hợp đồng chuyển nhượng quyền sở hữu căn hộ Penthouse cao cấp Geneva Thụy Sĩ.'
    }
  );

  // Project Reports Seed
  db.project_reports.push(
    {
      id: 'rep-vinhthinh',
      projectCode: 'PRJ-VT2-RESORT',
      projectName: 'Khu du lịch sinh thái Vĩnh Thịnh Giai đoạn 2',
      projectType: 'real_estate',
      projectStatus: 'operating',
      startDate: '2024-01-15',
      expectedEndDate: '2030-12-31',
      description: 'Xây dựng khu nghỉ dưỡng sinh thái, villa cao cấp kết hợp trung tâm tổ chức hội nghị và chăm sóc sức khoẻ tiêu chuẩn quốc tế.',
      location: 'Vĩnh Tường, Vĩnh Phúc',
      sector: 'Bất động sản nghỉ dưỡng',
      mainOwner: {
        name: 'Vinh Thinh Land JSC',
        type: 'company',
        taxCode: '010123567-009',
        address: 'Tòa nhà V-Capital, Cầu Giấy, Hà Nội',
        phone: '024-3990-2211',
        email: 'investor@vinhthinhland.vn',
        ownership: 75
      },
      coOwners: [
        { name: 'Quỹ Đô thị bền vững V-EF', type: 'fund', ownership: 20, investedAmount: 150000000000 },
        { name: 'Lê Minh Anh (HNW)', type: 'individual', ownership: 5, investedAmount: 37500000000 }
      ],
      legalRepresentative: {
        name: 'Nguyễn Văn Thịnh',
        position: 'Tổng giám đốc',
        phone: '0912.888.777',
        email: 'thinh.nv@vinhthinhland.vn'
      },
      totalInvestment: 750000000000,
      investedCapital: 620000000000,
      outstandingCapital: 130000000000,
      totalRevenue: 280000000000,
      revenueBreakdown: { sales: 210000000000, services: 55000000000, other: 15000000000 },
      totalExpenses: 195000000000,
      expenseBreakdown: { operating: 110000000000, personnel: 45000000000, marketing: 15000000000, interest: 10000000000, depreciation: 12000000000, tax: 3000000000, other: 0 },
      grossProfit: 170000000000,
      operatingProfit: 95000000000,
      netProfit: 85000000000,
      profitMargin: 30.36,
      roi: 11.33,
      irr: 14.5,
      paybackPeriod: 48,
      overallScore: 8.5,
      riskScore: 3.5,
      potentialScore: 9,
      strengths: ['Vị trí đắc địa ven sông Hồng', 'Đầy đủ giấy phép xây dựng', 'Thương hiệu uy tín đã hiện hữu'],
      weaknesses: ['Vốn đầu tư ban đầu lớn', 'Thời gian xây dựng kéo dài do thời tiết'],
      opportunities: ['Nhu cầu nghỉ dưỡng vùng ven tăng vọt sau dịch', 'Sắp hoàn thiện cao tốc liên kết vùng'],
      threats: ['Lạm phát chi phí nguyên vật liệu sắt thép', 'Cạnh tranh từ các dự án Hoà Bình'],
      recommendation: 'strong_buy',
      actionPlan: 'Ưu tiên đẩy nhanh tiến độ bàn giao phân khu biệt thự ven hồ trong Quý 3/2026.',
      riskLevel: 'medium',
      riskFactors: [
        { factor: 'Biến động lãi suất vay', impact: 'medium', probability: 40, mitigation: 'Cố định biên độ lãi suất kỳ hạn 3 năm' }
      ],
      marketRisk: 30,
      financialRisk: 45,
      operationalRisk: 35,
      legalRisk: 10,
      regulatoryRisk: 15,
      documents: [
        { id: 'doc-1', name: 'Giấy chứng nhận QSDĐ Số VT-992288.pdf', type: 'legal', fileUrl: 'https://cdn.example.com/srv', uploadDate: '2024-02-01', uploadedBy: 'Phòng Pháp chế' }
      ],
      reports: [
        { period: 'Q1/2026', date: '2026-03-31', revenue: 85000000000, expense: 58000000000, profit: 27000000000, notes: 'Doanh thu bàn giao đợt 1 phân khu Sunshine' },
        { period: 'Q2/2026', date: '2026-06-30', revenue: 95000000000, expense: 62000000000, profit: 33000000000, notes: 'Vận hành thương mại ổn định phân khu ẩm thực ven hồ' }
      ],
      createdBy: 'Lê Hoài Nam',
      createdAt: '2024-01-20T10:00:00Z',
      updatedAt: '2026-05-30T09:12:00Z'
    },
    {
      id: 'rep-startup-ecotech',
      projectCode: 'PRJ-VE-ECOTECH',
      projectName: 'Startup Công nghệ Xanh EcoTech Solutions',
      projectType: 'startup',
      projectStatus: 'planning',
      startDate: '2025-05-01',
      expectedEndDate: '2031-12-31',
      description: 'Phát triển giải pháp xử lý nước thải sinh hoạt và công nghiệp ứng dụng công nghệ lọc sinh học thông minh tuần hoàn khép kín.',
      location: 'Khu công nghệ cao Hoà Lạc, Hà Nội',
      sector: 'Môi trường / Công nghệ sinh học',
      mainOwner: {
        name: 'EcoTech Group Global',
        type: 'company',
        taxCode: '0319985533',
        address: 'Tòa nhà TechHub, Thảo Điền, TP. Thủ Đức',
        phone: '028-7300-8888',
        email: 'founders@ecotech.global',
        ownership: 60
      },
      coOwners: [
        { name: 'Quỹ sáng chế xanh GreenCap', type: 'fund', ownership: 30, investedAmount: 45000000000 },
        { name: 'Sáng lập viên Nguyễn Tuấn Kiệt', type: 'individual', ownership: 10, investedAmount: 15000000000 }
      ],
      legalRepresentative: {
        name: 'Nguyễn Tuấn Kiệt',
        position: 'CEO / Đồng sáng lập',
        phone: '0909.111.444',
        email: 'kiet.nguyen@ecotech.global'
      },
      totalInvestment: 150000000000,
      investedCapital: 60000000000,
      outstandingCapital: 90000000000,
      totalRevenue: 35000000000,
      revenueBreakdown: { sales: 25000000000, services: 10000000000, other: 0 },
      totalExpenses: 42000000000,
      expenseBreakdown: { operating: 15000000000, personnel: 18000000000, marketing: 6000000000, interest: 0, depreciation: 3000000000, tax: 0, other: 0 },
      grossProfit: 10000000000,
      operatingProfit: -7000000000,
      netProfit: -7000000000,
      profitMargin: -20.0,
      roi: -4.67,
      irr: 22.0,
      paybackPeriod: 60,
      overallScore: 7.2,
      riskScore: 7.5,
      potentialScore: 9.5,
      strengths: ['Công nghệ độc quyền được cấp bằng sáng chế EU', 'Hỗ trợ chính phủ cho mảng môi trường tốt'],
      weaknesses: ['Thị trường Việt Nam còn mới, thói quen khó thay đổi', 'Hao hụt dòng tiền R&D thời kỳ đầu'],
      opportunities: ['Chính sách bắt buộc xử lý nước thải chuẩn bị ban hành', 'Xu hướng ESG toàn cầu của các tập đoàn FDI'],
      threats: ['Cạnh tranh từ các thiết bị lọc giá rẻ nhập khẩu Trung Quốc'],
      recommendation: 'hold',
      actionPlan: 'Hoàn thiện vận hành thử nghiệm tại 2 nhà máy thí điểm ở Bình Dương để lấy dữ liệu chào thầu.',
      riskLevel: 'high',
      riskFactors: [
        { factor: 'Rủi ro công nghệ trục trặc kỹ thuật', impact: 'high', probability: 30, mitigation: 'Lắp đặt song song cảm biến đo kiểm độc lập' }
      ],
      marketRisk: 70,
      financialRisk: 80,
      operationalRisk: 60,
      legalRisk: 40,
      regulatoryRisk: 25,
      documents: [],
      reports: [
        { period: 'Q1/2026', date: '2026-03-31', revenue: 15000000000, expense: 20000000000, profit: -5000000000, notes: 'Lắp ráp hệ thống R&D đợt 2' }
      ],
      createdBy: 'Nguyễn Minh Hoàng',
      createdAt: '2025-05-10T14:00:00Z',
      updatedAt: '2026-05-25T11:22:00Z'
    }
  );

  // Monthly PNL Seed (12 months for 5 assets - complete 6 months history)
  const assetsToSeed = [
    { id: 'ASSET-8829-VN', baseRev: 850000000, baseExp: 120000000, baseCash: 730000000 },
    { id: 'ASSET-3129-VN', baseRev: 250000000, baseExp: 45000000, baseCash: 200000000 },
    { id: 'ASSET-CLIENT-RE', baseRev: 180000000, baseExp: 30000000, baseCash: 150000000 },
    { id: 'ASSET-CLIENT-EQ', baseRev: 112500000, baseExp: 0, baseCash: 112500000 },
    { id: 'ASSET-ECO-TECH', baseRev: 400000000, baseExp: 80000000, baseCash: 320000000 }
  ];

  for (let i = 0; i < 11; i++) {
    const year = i < 6 ? 2025 : 2026;
    const monthIndex = i < 6 ? (7 + i) : (1 + i - 6);
    const monthStr = `${year}-${monthIndex.toString().padStart(2, '0')}-01`;

    assetsToSeed.forEach((a) => {
      const ratio = 1 + (i * 0.015); 
      const revenue = Math.round(a.baseRev * ratio);
      const expense = Math.round(a.baseExp * (1 + (i * 0.005)));
      const profit = revenue - expense;
      const cashflow = Math.round(a.baseCash * ratio);

      db.monthlyPnL.push({
        id: `pnl-${a.id}-${year}-${monthIndex}`,
        assetId: a.id,
        month: monthStr,
        revenue,
        expense,
        profit,
        cashflow,
        notes: `Báo cáo hoạt động tự động kết xuất kỳ tháng ${monthIndex}/${year}.`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });
  }

  // Seeding initial notifications
  const initialNotifications: Notification[] = [
    {
      id: 'notif-1',
      title: 'Chào mừng đến với hệ thống Plutus',
      content: 'Hệ thống quản lý tài sản Plutus đã được nâng cấp lên phiên bản v2.0 với nhiều tính năng mới hỗ trợ theo dõi rủi ro và treasury.',
      type: 'success',
      targetRoles: null,
      targetUserIds: null,
      isScheduled: false,
      status: 'sent',
      sentAt: new Date('2026-06-05T08:00:00Z').toISOString(),
      createdBy: 'usr-admin',
      createdAt: new Date('2026-06-05T08:00:00Z').toISOString(),
      updatedAt: new Date('2026-06-05T08:00:00Z').toISOString()
    },
    {
      id: 'notif-2',
      title: 'Nhắc nhở cập nhật thông tin cam kết (Covenants)',
      content: 'Yêu cầu các Quản lý Dự án rà soát lại thông tin điều khoản cam kết đối với các dự án đang quản lý trước kỳ báo cáo cuối tháng.',
      type: 'warning',
      targetRoles: ['project_manager', 'analyst'],
      targetUserIds: null,
      isScheduled: false,
      status: 'sent',
      sentAt: new Date('2026-06-06T09:30:00Z').toISOString(),
      createdBy: 'usr-admin',
      createdAt: new Date('2026-06-06T09:30:00Z').toISOString(),
      updatedAt: new Date('2026-06-06T09:30:00Z').toISOString()
    },
    {
      id: 'notif-3',
      title: 'Lịch bảo trì hệ thống định kỳ',
      content: 'Hệ thống sẽ tạm ngưng hoạt động trong vòng 15 phút từ 23:45 hôm nay để cập nhật kỹ thuật. Vui lòng hoàn tất công việc trước thời gian này.',
      type: 'info',
      targetRoles: null,
      targetUserIds: null,
      isScheduled: true,
      scheduledTime: new Date(Date.now() + 5 * 60000).toISOString(), // 5 mins from now
      status: 'pending',
      createdBy: 'usr-admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  db.notifications.push(...initialNotifications);

  // Seeding notification logs for existing active users for completed notifications
  db.users.forEach(user => {
    // Send notif-1 to everyone
    db.notificationLogs.push({
      id: `log-notif-1-${user.id}`,
      notificationId: 'notif-1',
      userId: user.id,
      isRead: user.id === 'usr-admin', // Admin already read it, others unread
      readAt: user.id === 'usr-admin' ? new Date('2026-06-05T08:05:00Z').toISOString() : null,
      deliveredAt: new Date('2026-06-05T08:00:00Z').toISOString()
    });

    // Send notif-2 to project_managers and analysts
    const userRoleObj = db.userRoles.find(ur => ur.userId === user.id);
    const roleName = userRoleObj ? db.roles.find(r => r.id === userRoleObj.roleId)?.name : 'viewer';
    if (roleName === 'project_manager' || roleName === 'analyst' || roleName === 'admin') {
      db.notificationLogs.push({
        id: `log-notif-2-${user.id}`,
        notificationId: 'notif-2',
        userId: user.id,
        isRead: false,
        deliveredAt: new Date('2026-06-06T09:30:00Z').toISOString()
      });
    }
  });

  // Gieo mầm dữ liệu lịch sử phân công ban đầu (Seeding projectAssignmentHistory)
  db.projectAssignmentHistory.push(
    {
      id: 'hist-vcap-pm1',
      projectId: 'project-v-capital',
      staffId: 'usr-pm',
      partnerId: null,
      action: 'ADD',
      previousRole: null,
      newRole: 'manager',
      reason: 'Phân công quản lý trưởng phụ trách tối ưu danh mục đầu tư.',
      changedBy: 'usr-admin',
      changedAt: new Date('2026-05-10T08:00:00Z').toISOString()
    },
    {
      id: 'hist-vcap-analyst1',
      projectId: 'project-v-capital',
      staffId: 'usr-analyst',
      partnerId: null,
      action: 'ADD',
      previousRole: null,
      newRole: 'analyst',
      reason: 'Nhân sự phân tích kỳ cựu phục vụ rà soát báo cáo tài chính ESG.',
      changedBy: 'usr-admin',
      changedAt: new Date('2026-05-12T10:30:00Z').toISOString()
    }
  );

  // Seed Initial Chat Messages
  db.chatMessages.push(
    {
      id: 'seed-msg-1',
      conversationId: 'usr-admin--usr-manager-1',
      senderId: 'usr-manager-1',
      senderName: 'Quản lý Minh Hoàng',
      senderEmail: 'manager1@assethub.com',
      content: 'Chào anh, em đã hoàn thành rà soát danh mục AUM của dự án V-Capital rồi ạ.',
      timestamp: '09:15',
      createdAt: new Date('2026-06-09T09:15:00Z').toISOString()
    },
    {
      id: 'seed-msg-2',
      conversationId: 'usr-admin--usr-manager-1',
      senderId: 'usr-admin',
      senderName: 'Quản trị viên (Admin)',
      senderEmail: 'admin@assethub.com',
      content: 'Cảm ơn Minh Hoàng. Số liệu đối soát với ngân hàng giám sát khớp cả chứ?',
      timestamp: '09:20',
      createdAt: new Date('2026-06-09T09:20:00Z').toISOString()
    },
    {
      id: 'seed-msg-3',
      conversationId: 'usr-admin--usr-manager-1',
      senderId: 'usr-manager-1',
      senderName: 'Quản lý Minh Hoàng',
      senderEmail: 'manager1@assethub.com',
      content: 'Dạ hoàn toàn khớp anh ạ. Em gửi anh phác thảo để anh xem trước khi duyệt nhé.',
      timestamp: '09:22',
      createdAt: new Date('2026-06-09T09:22:00Z').toISOString()
    },
    {
      id: 'seed-msg-4',
      conversationId: 'usr-admin--usr-analyst-1',
      senderId: 'usr-analyst-1',
      senderName: 'Phân tích viên Quốc Trần',
      senderEmail: 'analyst1@assethub.com',
      content: 'Chào sếp, em vừa rà soát lại phương án định giá tài sản của dự án Elysium Trust.',
      timestamp: '10:10',
      createdAt: new Date('2026-06-09T10:10:00Z').toISOString()
    },
    {
      id: 'seed-msg-5',
      conversationId: 'usr-admin--usr-analyst-1',
      senderId: 'usr-admin',
      senderName: 'Quản trị viên (Admin)',
      senderEmail: 'admin@assethub.com',
      content: 'Kế hoạch chi tiết thế nào em? Có hồ sơ đính kèm không?',
      timestamp: '10:15',
      createdAt: new Date('2026-06-09T10:15:00Z').toISOString()
    },
    {
      id: 'seed-msg-6',
      conversationId: 'usr-admin--usr-analyst-1',
      senderId: 'usr-analyst-1',
      senderName: 'Phân tích viên Quốc Trần',
      senderEmail: 'analyst1@assethub.com',
      content: 'Dạ có, em xin gửi bản phân tích đính kèm dưới đây để sếp tiện theo dõi.',
      timestamp: '10:17',
      createdAt: new Date('2026-06-09T10:17:00Z').toISOString()
    }
  );

  // Seed Teams
  db.teams.push(
    {
      id: 'team-pmo-analyst',
      name: 'Phòng Điều hành & Phân tích',
      department: 'Phòng Điều hành Dự án & Phân tích (PMO)',
      team_lead_id: 'STAFF-MGR01', // Trần Lê Minh Hoàng
      createdAt: new Date('2025-01-10').toISOString()
    },
    {
      id: 'team-compliance-legal',
      name: 'Ban Kiểm soát & Pháp chế',
      department: 'Pháp chế & Kiểm soát rủi ro',
      team_lead_id: 'STAFF-CMP03', // Lê Thị Hoài Thu
      createdAt: new Date('2025-01-15').toISOString()
    }
  );

  // Seed Team Members links
  db.team_members.push(
    { id: 'tm-1', team_id: 'team-pmo-analyst', staff_id: 'STAFF-MGR01', joined_at: new Date('2025-01-10').toISOString() },
    { id: 'tm-2', team_id: 'team-pmo-analyst', staff_id: 'STAFF-ANA02', joined_at: new Date('2025-01-10').toISOString() },
    { id: 'tm-3', team_id: 'team-pmo-analyst', staff_id: 'STAFF-VIW05', joined_at: new Date('2025-05-15').toISOString() },
    { id: 'tm-4', team_id: 'team-pmo-analyst', staff_id: 'ASSET-S102', joined_at: new Date('2025-01-10').toISOString() },
    { id: 'tm-5', team_id: 'team-compliance-legal', staff_id: 'STAFF-CMP03', joined_at: new Date('2025-01-15').toISOString() },
    { id: 'tm-6', team_id: 'team-compliance-legal', staff_id: 'ASSET-M101', joined_at: new Date('2025-01-15').toISOString() },
    { id: 'tm-7', team_id: 'team-compliance-legal', staff_id: 'STAFF-HR04', joined_at: new Date('2025-01-15').toISOString() }
  );

  // Update staff records with is_team_lead and team_id flags
  db.staff.forEach(s => {
    if (s.id === 'STAFF-MGR01') {
      s.is_team_lead = true;
      s.can_manage_team = true;
      s.team_id = 'team-pmo-analyst';
    } else if (s.id === 'STAFF-ANA02' || s.id === 'STAFF-VIW05' || s.id === 'ASSET-S102') {
      s.is_team_lead = false;
      s.can_manage_team = false;
      s.team_id = 'team-pmo-analyst';
    } else if (s.id === 'STAFF-CMP03') {
      s.is_team_lead = true;
      s.can_manage_team = true;
      s.team_id = 'team-compliance-legal';
    } else if (s.id === 'ASSET-M101' || s.id === 'STAFF-HR04') {
      s.is_team_lead = false;
      s.can_manage_team = false;
      s.team_id = 'team-compliance-legal';
    } else {
      s.is_team_lead = false;
      s.can_manage_team = false;
      s.team_id = null;
    }
  });

  // Seed default staff documents
  db.staffDocuments.push(
    {
      id: 'doc-seed-1',
      staff_id: 'ASSET-M101',
      document_name: 'Căn Cước Công Dân_Lê Minh Anh.pdf',
      document_type: 'cccd',
      file_url: 'uploads/documents/doc-seed-1.pdf',
      file_size: 1420512, // 1.35 MB
      uploaded_by: 'usr-admin',
      created_at: new Date('2026-06-10T08:15:00Z').toISOString()
    },
    {
      id: 'doc-seed-2',
      staff_id: 'ASSET-M101',
      document_name: 'Bằng Thạc Sĩ QTKD_Lê Minh Anh.pdf',
      document_type: 'degree',
      file_url: 'uploads/documents/doc-seed-2.pdf',
      file_size: 2850400, // 2.7 MB
      uploaded_by: 'usr-admin',
      created_at: new Date('2026-06-11T14:30:22Z').toISOString()
    },
    {
      id: 'doc-seed-3',
      staff_id: 'STAFF-MGR01',
      document_name: 'Sơ yếu lý lịch_Trần Lê Minh Hoàng.pdf',
      document_type: 'resume',
      file_url: 'uploads/documents/doc-seed-3.pdf',
      file_size: 4500120, // 4.29 MB
      uploaded_by: 'usr-admin',
      created_at: new Date('2026-06-12T09:00:00Z').toISOString()
    }
  );

  // Synchronize documents field in staff for backward compatibility / listing
  db.staff.forEach(s => {
    const docs = db.staffDocuments.filter(d => d.staff_id === s.id);
    s.documents = docs.map(d => ({
      id: d.id,
      name: d.document_name,
      type: d.document_type === 'cccd' ? 'Căn cước công dân' : d.document_type === 'degree' ? 'Bằng cấp' : d.document_type === 'certificate' ? 'Chứng chỉ' : 'Sơ yếu lý lịch',
      size: `${(d.file_size / (1024 * 1024)).toFixed(2)} MB`,
      fileUrl: `/api/staff/documents/${d.id}/download`
    }));
  });

  // Seed default salaries & commissions configs
  db.salaryConfigs.push(
    {
      id: 'sal-1',
      staff_id: 'ASSET-M101',
      base_salary: 18500000, // 18.5M VND
      allowance: 2500000,    // 2.5M VND
      effective_date: '2026-01-01'
    },
    {
      id: 'sal-2',
      staff_id: 'STAFF-MGR01',
      base_salary: 32000000, // 32M VND
      allowance: 5000000,    // 5M VND
      effective_date: '2026-01-01'
    },
    {
      id: 'sal-3',
      staff_id: 'STAFF-ANA02',
      base_salary: 15000000, // 15M VND
      allowance: 1500000,    // 1.5M VND
      effective_date: '2026-03-01'
    }
  );

  db.commissionConfigs.push(
    {
      id: 'comm-conf-1',
      staff_id: 'ASSET-M101',
      commission_rate: 3.5, // 3.5% commission
      commission_type: 'percent',
      target_amount: 500000000, // Target sales: 500M VND
      valid_from: '2026-01-01',
      valid_to: '2026-12-31'
    },
    {
      id: 'comm-conf-2',
      staff_id: 'STAFF-MGR01',
      commission_rate: 1.5, // 1.5% team-lead or manager commission
      commission_type: 'percent',
      target_amount: 1500000000, // Target sales: 1.5B VND
      valid_from: '2026-01-01',
      valid_to: '2026-12-31'
    },
    {
      id: 'comm-conf-3',
      staff_id: 'ASSET-M101',
      commission_rate: 1500000, // 1.5M fixed reward
      commission_type: 'fixed',
      target_amount: 200000000, // Target sales: 200M VND
      valid_from: '2026-05-01',
      valid_to: '2026-05-31'
    }
  );

  db.commissionPayments.push(
    {
      id: 'pay-1',
      staff_id: 'ASSET-M101',
      amount: 12500000, // 12.5M VND commission payout
      period: '05/2026',
      paid_at: '2026-06-05T10:00:00Z',
      paid_by: 'usr-admin',
      notes: 'Thanh toán hoa hồng dự án đạt chỉ tiêu doanh số tháng 5/2026'
    },
    {
      id: 'pay-2',
      staff_id: 'STAFF-MGR01',
      amount: 22500000, // 22.5M VND commission payout
      period: '05/2026',
      paid_at: '2026-06-05T10:30:00Z',
      paid_by: 'usr-admin',
      notes: 'Thanh toán hoa hồng dẫn dắt đội ngũ P&L PMO tháng 5/2026'
    },
    {
      id: 'pay-3',
      staff_id: 'ASSET-M101',
      amount: 8500000,
      period: '04/2026',
      paid_at: '2026-05-05T09:15:00Z',
      paid_by: 'usr-admin',
      notes: 'Quyết toán hoa hồng tích lũy tháng 4/2026'
    }
  );

  db.assetValuations.push(
    {
      id: 'val-1',
      asset_id: 'ASSET-8829-VN',
      valuation_date: '2026-01-31',
      value: 135000000000,
      valuation_method: 'market',
      notes: 'Định giá định kỳ đầu năm 2026 dựa trên giá thị trường thứ cấp.',
      created_by: 'usr-admin',
      created_at: '2026-01-31T17:00:00Z'
    },
    {
      id: 'val-2',
      asset_id: 'ASSET-8829-VN',
      valuation_date: '2026-03-31',
      value: 139000000000,
      valuation_method: 'appraised',
      notes: 'Định giá thẩm định quý 1/2026 từ đối tác liên kết Savills.',
      created_by: 'usr-admin',
      created_at: '2026-03-31T17:00:00Z'
    },
    {
      id: 'val-3',
      asset_id: 'ASSET-8829-VN',
      valuation_date: '2026-06-15',
      value: 142500000000,
      valuation_method: 'market',
      notes: 'Định giá cập nhật giữa năm theo thị trường giao dịch căn hộ cao cấp bàn giao.',
      created_by: 'usr-admin',
      created_at: '2026-06-15T17:00:00Z'
    },
    {
      id: 'val-4',
      asset_id: 'ASSET-3129-VN',
      valuation_date: '2026-02-28',
      value: 42000000000,
      valuation_method: 'market',
      notes: 'Báo cáo định giá thị trường khu vực Quận 2.',
      created_by: 'usr-admin',
      created_at: '2026-02-28T17:00:00Z'
    },
    {
      id: 'val-5',
      asset_id: 'ASSET-3129-VN',
      valuation_date: '2026-05-30',
      value: 45000000000,
      valuation_method: 'appraised',
      notes: 'Thẩm định giá cập nhật điều chỉnh theo giá hạ tầng thông tuyến.',
      created_by: 'usr-admin',
      created_at: '2026-05-30T17:00:00Z'
    }
  );

  // Seed default templates/rules for automated commission rules calculations
  db.commissionRules.push(
    {
      id: 'rule-staff-rev-tiered',
      name: 'Hoa hồng Doanh thu Bậc thang (Nhân sự)',
      type: 'revenue',
      calculation_method: 'tiered',
      applicable_to: 'staff',
      config: {
        tiers: [
          { min: 0, max: 1000000000, rate: 1.0 }, // 1% cho dưới 1 tỷ
          { min: 1000000000, max: 10000000000, rate: 2.0 }, // 2% từ 1 tỷ đến 10 tỷ
          { min: 10000000000, max: null, rate: 3.5 } // 3.5% trên 10 tỷ
        ]
      },
      valid_from: '2026-01-01',
      valid_to: '2026-12-31'
    },
    {
      id: 'rule-staff-prof-pct',
      name: 'Hoa hồng % Lợi nhuận Khai thác (Nhân sự Co-partner)',
      type: 'profit',
      calculation_method: 'percentage',
      applicable_to: 'staff',
      config: {
        percentage: 10.0 // 10%
      },
      valid_from: '2026-01-01',
      valid_to: '2026-12-31'
    },
    {
      id: 'rule-partner-aum-pct',
      name: 'Phí Liên kết Ủy thác AUM Định kỳ (Đối tác Ngoại)',
      type: 'aum',
      calculation_method: 'percentage',
      applicable_to: 'partner',
      config: {
        percentage: 0.5 // 0.5% AUM năm hóa hoặc quy đổi
      },
      valid_from: '2026-01-01',
      valid_to: '2026-12-31'
    },
    {
      id: 'rule-partner-prof-tiered',
      name: 'Hoa hồng Lợi nhuận Bậc thang Ủy thác (Đối tác)',
      type: 'profit',
      calculation_method: 'tiered',
      applicable_to: 'partner',
      config: {
        tiers: [
          { min: 0, max: 500000000, rate: 5.0 }, // 5% lợi chu kỳ dưới 500tr
          { min: 500000000, max: null, rate: 12.0 } // 12% lợi nhuận trên 500tr
        ]
      },
      valid_from: '2026-01-01',
      valid_to: '2026-12-31'
    }
  );

  db.commissionCalculations.push(
    {
      id: 'calc-1',
      rule_id: 'rule-staff-prof-pct',
      recipient_id: 'ASSET-M101',
      recipient_type: 'staff',
      period: '05/2026',
      basis_amount: 250000000, // 250.000.000 VND profit
      calculated_amount: 25000000, // 25.000.000 VND
      status: 'paid',
      notes: 'Hệ thống tự động kết chuyển 10% lợi nhuận khai thác khu căn hộ cho thuê hạng A',
      created_at: '2026-06-01T08:00:00Z'
    },
    {
      id: 'calc-2',
      rule_id: 'rule-staff-rev-tiered',
      recipient_id: 'ASSET-M101',
      recipient_type: 'staff',
      period: '06/2026',
      basis_amount: 15500000000, // 15.5 tỷ
      calculated_amount: 542500000,
      status: 'pending',
      notes: 'Hệ thống tự động tính hoa hồng bậc cao nhất 3.5% do đạt doanh số bàn giao kỷ lục > 10 tỷ',
      created_at: '2026-06-17T02:00:00Z'
    },
    {
      id: 'calc-3',
      rule_id: 'rule-partner-aum-pct',
      recipient_id: 'PT-01',
      recipient_type: 'partner',
      period: '05/2026',
      basis_amount: 412850000,
      calculated_amount: 2064250,
      status: 'paid',
      notes: 'Đối soát hoa hồng tự động định kỳ tháng 5/2026 theo AUM của khách hàng Elysium ủy thác.',
      created_at: '2026-06-01T08:00:00Z'
    },
    {
      id: 'calc-4',
      rule_id: 'rule-partner-aum-pct',
      recipient_id: 'PT-01',
      recipient_type: 'partner',
      period: '06/2026',
      basis_amount: 450000000,
      calculated_amount: 2250000,
      status: 'approved',
      notes: 'Đối soát tạm tính tháng 6/2026 dựa trên số dư quản lý ngày 15/6.',
      created_at: '2026-06-16T18:00:00Z'
    },
    {
      id: 'calc-5',
      rule_id: 'rule-partner-prof-tiered',
      recipient_id: 'PT-02',
      recipient_type: 'partner',
      period: '05/2026',
      basis_amount: 800000000, // 800tr lợi nhuận
      calculated_amount: 96000000, // 12% bậc 2
      status: 'paid',
      notes: 'Lũy tiến lợi nhuận dự án Tích hợp Vi Lạnh A1 hoàn thành giai đoạn 1.',
      created_at: '2026-06-01T10:00:00Z'
    }
  );

  // Cashflow Schedules Seed
  db.cashflowSchedules.push(
    {
      id: 'cf-1',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-03-10',
      type: 'inflow',
      expected_amount: 850000000,
      actual_amount: 850000000,
      category: 'Doanh thu cho thuê',
      notes: 'Tiền thuê căn hộ Penthouse tháng 3'
    },
    {
      id: 'cf-2',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-03-15',
      type: 'outflow',
      expected_amount: 120000000,
      actual_amount: 115000000,
      category: 'Chi phí vận hành',
      notes: 'Phí quản lý dọn dẹp bảo dưỡng'
    },
    {
      id: 'cf-3',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-04-10',
      type: 'inflow',
      expected_amount: 850000000,
      actual_amount: 850000000,
      category: 'Doanh thu cho thuê',
      notes: 'Tiền thuê căn hộ Penthouse tháng 4'
    },
    {
      id: 'cf-4',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-04-15',
      type: 'outflow',
      expected_amount: 120000000,
      actual_amount: 130000000,
      category: 'Bảo trì',
      notes: 'Sửa chữa đột xuất điều hòa nhiệt độ Penthouse'
    },
    {
      id: 'cf-5',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-05-10',
      type: 'inflow',
      expected_amount: 850000000,
      actual_amount: 850000000,
      category: 'Doanh thu cho thuê',
      notes: 'Tiền thuê căn hộ Penthouse tháng 5'
    },
    {
      id: 'cf-6',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-05-15',
      type: 'outflow',
      expected_amount: 120000000,
      actual_amount: 120000000,
      category: 'Chi phí vận hành',
      notes: 'Phí dịch vụ Heritage'
    },
    {
      id: 'cf-7',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-06-10',
      type: 'inflow',
      expected_amount: 850000000,
      actual_amount: 850000000,
      category: 'Doanh thu cho thuê',
      notes: 'Tiền thuê căn hộ Penthouse tháng 6 thực tế'
    },
    {
      id: 'cf-8',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-06-15',
      type: 'outflow',
      expected_amount: 120000000,
      actual_amount: 121000000,
      category: 'Chi phí vận hành',
      notes: 'Chi phí quản lý Heritage West Lake'
    },
    {
      id: 'cf-9',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-07-10',
      type: 'inflow',
      expected_amount: 850000000,
      actual_amount: null,
      category: 'Doanh thu cho thuê',
      notes: 'Tiền thuê Penthouse dự kiến tháng 7'
    },
    {
      id: 'cf-10',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-07-15',
      type: 'outflow',
      expected_amount: 120000000,
      actual_amount: null,
      category: 'Chi phí vận hành',
      notes: 'Phí dịch vụ dự kiến Heritage tháng 7'
    },
    {
      id: 'cf-11',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-08-10',
      type: 'inflow',
      expected_amount: 850000000,
      actual_amount: null,
      category: 'Doanh thu cho thuê',
      notes: 'Tiền thuê Penthouse dự kiến tháng 8'
    },
    {
      id: 'cf-12',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-08-15',
      type: 'outflow',
      expected_amount: 120000000,
      actual_amount: null,
      category: 'Chi phí vận hành',
      notes: 'Phí dịch vụ dự kiến Heritage tháng 8'
    },
    {
      id: 'cf-13',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-09-10',
      type: 'inflow',
      expected_amount: 900000000,
      actual_amount: null,
      category: 'Doanh thu cho thuê',
      notes: 'Dự kiến tiền thuê tăng nâng cấp điều khoản Penthouse'
    },
    {
      id: 'cf-14',
      asset_id: 'ASSET-8829-VN',
      transaction_date: '2026-09-15',
      type: 'outflow',
      expected_amount: 130000000,
      actual_amount: null,
      category: 'Chi phí vận hành',
      notes: 'Phí vận hành dự thảo tăng khu Heritage West Lake'
    },
    {
      id: 'cf-15',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-03-20',
      type: 'inflow',
      expected_amount: 250000000,
      actual_amount: 245000000,
      category: 'Doanh thu cho thuê',
      notes: 'Doanh thu thuê Lakeview biệt thự tháng 3'
    },
    {
      id: 'cf-16',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-03-25',
      type: 'outflow',
      expected_amount: 45000000,
      actual_amount: 45000000,
      category: 'Chi phí vận hành',
      notes: 'Phí dịch vụ cảnh quan'
    },
    {
      id: 'cf-17',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-04-20',
      type: 'inflow',
      expected_amount: 250000005,
      actual_amount: 250000000,
      category: 'Doanh thu cho thuê',
      notes: 'Doanh thu thuê biệt thự Lakeview tháng 4'
    },
    {
      id: 'cf-18',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-04-25',
      type: 'outflow',
      expected_amount: 45000000,
      actual_amount: 52000000,
      category: 'Bảo trì',
      notes: 'Chống thấm tường đứng Lakeview'
    },
    {
      id: 'cf-19',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-05-20',
      type: 'inflow',
      expected_amount: 250000000,
      actual_amount: 250000000,
      category: 'Doanh thu cho thuê',
      notes: 'Doanh thu thuê biệt thự Lakeview tháng 5'
    },
    {
      id: 'cf-20',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-05-25',
      type: 'outflow',
      expected_amount: 45000000,
      actual_amount: 45000000,
      category: 'Chi phí vận hành',
      notes: 'Phí dịch vụ cảnh quan tháng 5'
    },
    {
      id: 'cf-21',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-06-20',
      type: 'inflow',
      expected_amount: 250000000,
      actual_amount: null,
      category: 'Doanh thu cho thuê',
      notes: 'Dự phòng thu Lakeview tháng 6'
    },
    {
      id: 'cf-22',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-06-25',
      type: 'outflow',
      expected_amount: 45000000,
      actual_amount: null,
      category: 'Chi phí vận hành',
      notes: 'Phí dự báo dịch vụ cảnh quan'
    },
    {
      id: 'cf-23',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-07-20',
      type: 'inflow',
      expected_amount: 250000000,
      actual_amount: null,
      category: 'Doanh thu cho thuê',
      notes: 'Dự kiến thu hồi thuê Lakeview tháng 7'
    },
    {
      id: 'cf-24',
      asset_id: 'ASSET-3129-VN',
      transaction_date: '2026-07-25',
      type: 'outflow',
      expected_amount: 45000000,
      actual_amount: null,
      category: 'Chi phí vận hành',
      notes: 'Chi hoạt cảnh tháng 7'
    }
  );

  // Ownership Network Seed (3 clients linked to 5 assets)
  db.ownershipNetwork.push(
    {
      id: 'own-link-1',
      parentEntityId: 'vinh-thinh',
      parentEntityType: 'client',
      childEntityId: 'ASSET-8829-VN',
      childEntityType: 'asset',
      ownershipPercentage: 75.0,
      relationshipType: 'owns',
      notes: 'Sở hữu cổ phần chi phối trực tiếp.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'own-link-2',
      parentEntityId: 'vinh-thinh',
      parentEntityType: 'client',
      childEntityId: 'ASSET-3129-VN',
      childEntityType: 'asset',
      ownershipPercentage: 60.0,
      relationshipType: 'owns',
      notes: 'Góp vốn đầu tư dự án giai đoạn 2.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'own-link-3',
      parentEntityId: 'elysium',
      parentEntityType: 'client',
      childEntityId: 'ASSET-8829-VN',
      childEntityType: 'asset',
      ownershipPercentage: 25.0,
      relationshipType: 'owns',
      notes: 'Đồng sở hữu đầu tư cao cấp Heritage West Lake.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'own-link-4',
      parentEntityId: 'client-demo',
      parentEntityType: 'client',
      childEntityId: 'ASSET-CLIENT-RE',
      childEntityType: 'asset',
      ownershipPercentage: 100.0,
      relationshipType: 'owns',
      notes: 'Sở hữu toàn diện biệt thự Sanctuary Hồ Tràm.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'own-link-5',
      parentEntityId: 'client-demo',
      parentEntityType: 'client',
      childEntityId: 'ASSET-CLIENT-EQ',
      childEntityType: 'asset',
      ownershipPercentage: 100.0,
      relationshipType: 'owns',
      notes: 'Toàn quyền nắm giữ danh mục trái phiếu SSI.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'own-link-6',
      parentEntityId: 'client-demo',
      parentEntityType: 'client',
      childEntityId: 'ASSET-ECO-TECH',
      childEntityType: 'asset',
      ownershipPercentage: 80.0,
      relationshipType: 'owns',
      notes: 'Góp vốn chi phối dự án năng lượng xanh EcoTech.',
      createdAt: new Date().toISOString()
    }
  );
}

// Perform load
initializeMockDatabase();
