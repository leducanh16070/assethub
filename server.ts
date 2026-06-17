import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import riskRouter from './routes/riskRoutes.js';
import { getPortfolioRiskMetrics } from './controllers/riskController.js';
import { PowerRankingService } from './src/services/PowerRankingService.ts';
import { ensureFontsExist, filterReportData, generateExcelReport, generatePdfReport, generateClientAssetPdfReport } from './services/exportService.ts';
import { sendNotificationEmail, verifySmtpConnection, getSMTPConfigDebugInfo, sendVerificationEmail } from './services/emailService.ts';
import fs from 'fs';
import multer from 'multer';
import sharp from 'sharp';

// Live in-memory mock database & security imports
import { db, User as DBUser, Project as DBProject, ProjectAssignment as DBProjectAssignment, Candidate as DBCandidate, AuditLog as DBAuditLog } from './services/db.ts';
import { requirePermission, filterByProject, tokenSessionMap, resolveUserFromRequest } from './middleware/rbac.ts';
import { logAction, autoAudit } from './services/auditService.ts';

// Legacy Type mappings for backward compatibility
type User = DBUser & { role: 'admin' | 'hr' | 'project_manager' | 'analyst' | 'viewer'; projects: string[] };
type Project = DBProject;
type ProjectAssignment = DBProjectAssignment;
type Candidate = DBCandidate;
type AuditLog = DBAuditLog & { userEmail: string; details: any };

// Helper to log action to audits
function logAudit(userId: string, action: string, targetType: string, targetId: string | undefined, details: any) {
  const matchedUser = db.users.find(u => u.id === userId);
  const matchedRole = matchedUser ? db.userRoles.find(ur => ur.userId === matchedUser.id) : null;
  const roleName = matchedRole ? db.roles.find(r => r.id === matchedRole.roleId)?.name : 'viewer';
  
  const log: any = {
    id: 'log-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
    userId: userId,
    userEmail: matchedUser ? matchedUser.email : 'system@assethub.com',
    userName: matchedUser ? matchedUser.name : 'System Scheduler',
    action: action,
    targetType: targetType,
    targetId: targetId,
    details: details || { description: `${matchedUser?.name || 'Hệ thống'} thực hiện ${action}` },
    createdAt: new Date().toISOString()
  };
  db.auditLogs.unshift(log);
}

// Multer & Storage config for internal Chat Attachments
const chatUploadsDir = path.join(process.cwd(), 'uploads', 'chat');
if (!fs.existsSync(chatUploadsDir)) {
  fs.mkdirSync(chatUploadsDir, { recursive: true });
}

const chatStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, chatUploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const uploadChatFile = multer({
  storage: chatStorage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB Max size
  fileFilter: (req, file, cb) => {
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.docx', '.xlsx', '.zip', '.txt', '.doc', '.xls', '.ppt', '.pptx'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedExts.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Định dạng file không được hỗ trợ để gửi trong đoạn chat. Chỉ hỗ trợ ảnh, PDF, tài liệu văn phòng (.docx, .xlsx) hoặc file nén .zip.'));
    }
  }
});

// Multer & Storage configuration for Employee Identity and Qualifications Documents
const docUploadsDir = path.join(process.cwd(), 'uploads', 'documents');
if (!fs.existsSync(docUploadsDir)) {
  fs.mkdirSync(docUploadsDir, { recursive: true });
}

const docStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, docUploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

const uploadDocFile = multer({
  storage: docStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB Max size
  fileFilter: (req, file, cb) => {
    const allowedExts = ['.jpg', '.jpeg', '.png', '.pdf', '.docx', '.doc', '.xlsx', '.xls'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedExts.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Định dạng file không được hỗ trợ. Chỉ hỗ trợ ảnh (JPG, PNG), tài liệu PDF, Word (.doc, .docx) hoặc Excel (.xls, .xlsx).'));
    }
  }
});

// Express app setup
async function startServer() {
  const app = express();
  const PORT = 3000;

  // Preload Vietnamese-friendly fonts
  ensureFontsExist().catch(err => {
    console.error('Error preloading fonts:', err);
  });

  // Middlewares
  app.use(express.json());

  // CORS and Headers
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-requester-id, requester-id');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // REST API Endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', datetime: new Date().toISOString() });
  });

  // ==================== REPRESENTATIVE CLIENT PORTAL ENDPOINTS ====================
  const requireClientAuth = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ error: 'Không tìm thấy token xác thực.' });
    }
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      return res.status(401).json({ error: 'Định dạng mã xác thực không hợp lệ.' });
    }
    const token = parts[1];
    
    let foundUserId: string | undefined;
    if (token.startsWith('jwt-mock-token-')) {
      const match = token.split('-');
      foundUserId = match[3] ? `${match[3]}-${match[4]}-${match[5]}` : 'usr-client-demo';
    } else {
      foundUserId = tokenSessionMap.get(token);
    }

    if (!foundUserId) {
      return res.status(401).json({ error: 'Phiên làm việc hết hạn hoặc token không hợp lệ.' });
    }

    const matchedUser = db.users.find(u => u.id === foundUserId);
    if (!matchedUser) {
      return res.status(401).json({ error: 'Người dùng không tồn tại.' });
    }

    req.clientId = 'client-demo';
    req.userId = matchedUser.id;
    next();
  };

  app.post('/api/client/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Thiếu email hoặc mật khẩu.' });
    }

    const matched = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!matched) {
      return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });
    }

    const userRoles = db.userRoles.filter(ur => ur.userId === matched.id);
    const resolvedRoles = userRoles.map(ur => db.roles.find(r => r.id === ur.roleId)?.name || 'viewer');
    
    if (!resolvedRoles.includes('client') && email !== 'client@demo.com') {
      return res.status(403).json({ error: 'Tài khoản không sở hữu quyền truy cập Client Portal.' });
    }

    const generatedToken = 'jwt-mock-token-' + matched.id + '-' + Math.random().toString(36).substring(2);
    tokenSessionMap.set(generatedToken, matched.id);

    res.json({
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: 'client',
      token: generatedToken,
      clientId: 'client-demo'
    });
  });

  app.get('/api/client/assets', requireClientAuth, (req, res) => {
    res.json([
      {
        id: 'ASSET-CLIENT-RE',
        name: 'Biệt Thự Biển - Sanctuary Hồ Tràm',
        type: 'Bất động sản',
        typeLabel: 'BẤT ĐỘNG SẢN',
        value: 32000000000,
        noi: 1600000000,
        loanBalance: 8000000000,
        ltv: 25.0,
        status: 'Sinh lời',
        statusColor: 'emerald',
        location: 'Xuyên Mộc, Bà Rịa - Vũng Tàu',
        riskLevel: 'Thấp',
        financials: {
          monthlyInflow: 180000000,
          monthlyOutflow: 30000000,
          netProfit: 150000000,
          netYield: 5.6
        }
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
        status: 'Sinh lời',
        statusColor: 'emerald',
        location: 'Hà Nội, Việt Nam',
        riskLevel: 'Thấp',
        financials: {
          monthlyInflow: 112500000,
          monthlyOutflow: 0,
          netProfit: 112500000,
          netYield: 9.0
        }
      }
    ]);
  });

  app.get('/api/client/assets/:id/pnl', requireClientAuth, (req, res) => {
    res.json([
      { month: '01/2026', revenue: 250000000, expense: 30000000, profit: 220000000, cashflow: 220000000 },
      { month: '02/2026', revenue: 260000000, expense: 32000000, profit: 228000000, cashflow: 228000000 },
      { month: '03/2026', revenue: 280000000, expense: 30000000, profit: 250000000, cashflow: 250000000 },
      { month: '04/2026', revenue: 292500000, expense: 30000000, profit: 262500000, cashflow: 262500000 },
      { month: '05/2026', revenue: 292500000, expense: 30000000, profit: 262500000, cashflow: 262500000 }
    ]);
  });

  app.get('/api/client/reports', requireClientAuth, (req, res) => {
    res.json({
      aum: 47000000000,
      aumGrowthPct: 8.5,
      profitCumulative: 1130000000,
      monthlyHistory: [
        { month: '01/2026', aum: 45000000000, profit: 332500000 },
        { month: '02/2026', aum: 45500000000, profit: 340500000 },
        { month: '03/2026', aum: 46200000000, profit: 362500000 },
        { month: '04/2026', aum: 47000000000, profit: 375000000 }
      ],
      allocation: [
        { category: 'REAL ESTATE', percentage: 68, value: 32000000000 },
        { category: 'EQUITIES', percentage: 32, value: 15000000000 }
      ]
    });
  });

  app.get('/api/client/profile', requireClientAuth, (req, res) => {
    res.json({
      id: 'client-demo',
      clientCode: 'CL-DEMO-99',
      fullName: 'Demo Client',
      email: 'client@demo.com',
      phone: '0901234567',
      address: '72 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh',
      industry: 'Đầu tư cá nhân',
      status: 'active',
      strategicGoals: 'Tích lũy tài sản ổn định và tối ưu dòng tiền thụ động dài hạn.',
      legalProfile: {
        birthdate: '01/01/1985',
        verificationStatus: 'Đã KYC (Cấp độ 3) - Ưu tiên',
        compliancePct: 100
      }
    });
  });

  app.put('/api/client/profile', requireClientAuth, (req, res) => {
    const dto = req.body;
    res.json({
      success: true,
      data: {
        id: 'client-demo',
        clientCode: 'CL-DEMO-99',
        fullName: dto.fullName || 'Demo Client',
        email: dto.email || 'client@demo.com',
        phone: dto.phone || '0901234567',
        address: dto.address || '72 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh',
        industry: dto.industry || 'Đầu tư cá nhân',
        status: 'active',
        strategicGoals: dto.strategicGoals || 'Tích lũy tài sản ổn định và tối ưu dòng tiền thụ động dài hạn.',
        legalProfile: {
          birthdate: '01/01/1985',
          verificationStatus: 'Đã KYC (Cấp độ 3) - Ưu tiên',
          compliancePct: 100
        }
      }
    });
  });


  // ==================== REPRESENTATIVE STAFF PORTAL ENDPOINTS ====================
  const requireStaffAuth = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ error: 'Không tìm thấy token xác thực nhân viên.' });
    }
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      return res.status(401).json({ error: 'Định dạng mã xác thực không hợp lệ.' });
    }
    const token = parts[1];
    
    let foundUserId: string | undefined;
    if (token.startsWith('jwt-mock-token-staff-')) {
      const match = token.split('-');
      foundUserId = match[4] ? `${match[4]}-${match[5]}-${match[6]}` : undefined;
    } else if (token.startsWith('jwt-mock-token-')) {
      const match = token.split('-');
      foundUserId = match[3] ? `${match[3]}-${match[4]}-${match[5]}` : undefined;
    } else {
      foundUserId = tokenSessionMap.get(token);
    }

    if (!foundUserId) {
      return res.status(401).json({ error: 'Phiên làm việc hết hạn hoặc token không hợp lệ.' });
    }

    const matchedUser = db.users.find(u => u.id === foundUserId);
    if (!matchedUser) {
      return res.status(401).json({ error: 'Nhân viên không tồn tại.' });
    }

    const userRoleObj = db.userRoles.find(ur => ur.userId === matchedUser.id);
    const roleId = userRoleObj ? userRoleObj.roleId : null;
    const matchedRole = roleId ? db.roles.find(r => r.id === roleId) : null;
    const roleName = matchedRole ? matchedRole.name : null;

    const allowedStaffRoles = ['admin', 'project_manager', 'analyst', 'compliance', 'hr', 'viewer'];
    if (!roleName || !allowedStaffRoles.includes(roleName)) {
      return res.status(403).json({ error: 'Không có quyền truy cập cổng thông tin nhân sự.' });
    }

    // Ensure staff profile exists for high-privileged roles accessing Staff portal
    if (['admin', 'hr', 'project_manager'].includes(roleName)) {
      let staffRecord = db.staff.find(s => s.email.toLowerCase() === matchedUser.email.toLowerCase());
      if (!staffRecord) {
        staffRecord = {
          id: `staff-${matchedUser.id}`,
          name: matchedUser.name,
          email: matchedUser.email,
          phone: '+84 901 234 567',
          role: roleName === 'admin' ? 'Quản trị viên' : roleName === 'hr' ? 'Quản lý nhân sự' : 'Quản lý dự án',
          department: roleName === 'admin' ? 'Ban Giám Đốc' : roleName === 'hr' ? 'Phòng Nhân Sự' : 'Phòng Dự Án',
          joinDate: '2023-01-01',
          cumulativeCommissions: 150000000,
          commissionOutstanding: 20000000,
          rating: 5,
          successRate: '100%',
          status: 'active',
          revenueProgress: 100,
          revenueTarget: '2,000,000,000',
          revenueCurrent: '2,200,000,000',
          commissionStructure: {
            baseRate: 3.5,
            bonusMilestones: [
              { target: 1000000000, rate: 0.5 },
              { target: 2000000000, rate: 1.0 }
            ]
          }
        };
        db.staff.push(staffRecord);
      }
    }

    req.userId = matchedUser.id;
    req.userRole = roleName;
    next();
  };

  app.post('/api/staff/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Thiếu email hoặc mật khẩu.' });
    }

    const matched = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!matched) {
      return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu.' });
    }

    const userRoleObj = db.userRoles.find(ur => ur.userId === matched.id);
    const roleId = userRoleObj ? userRoleObj.roleId : null;
    const matchedRole = roleId ? db.roles.find(r => r.id === roleId) : null;
    const roleName = matchedRole ? matchedRole.name : null;

    const allowedStaffRoles = ['project_manager', 'analyst', 'compliance', 'hr', 'viewer'];
    if (!roleName || !allowedStaffRoles.includes(roleName)) {
      return res.status(403).json({ error: 'Tài khoản không thuộc quyền nhân viên.' });
    }

    const token = `jwt-mock-token-staff-${matched.id}`;
    res.json({
      token,
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: roleName
    });
  });

  app.get('/api/staff/profile', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const staffRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ nhân viên trong hệ thống.' });
    }

    res.json({
      id: staffRecord.id,
      fullName: user.name,
      email: user.email,
      phone: staffRecord.phone || '+84 900 000 000',
      position: staffRecord.role || 'Chuyên viên',
      department: staffRecord.department || 'Bộ phận Vận hành',
      joinDate: staffRecord.joinDate || '2024-01-01',
      cumulativeCommissions: staffRecord.cumulativeCommissions || 0,
      commissionOutstanding: staffRecord.commissionOutstanding || 0,
      rating: staffRecord.rating || 5,
      successRate: staffRecord.successRate || '100%',
      kpi: staffRecord.revenueProgress ? `${staffRecord.revenueProgress}/100` : '90/100',
      revenueTarget: staffRecord.revenueTarget || 'N/A',
      revenueCurrent: staffRecord.revenueCurrent || 'N/A',
      commissionStructure: staffRecord.commissionStructure || {},
      roleType: req.userRole
    });
  });

  app.put('/api/staff/profile', requireStaffAuth, (req: any, res: any) => {
    const { phone, fullName } = req.body;
    
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const staffRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ nhân viên.' });
    }

    if (fullName) {
      user.name = fullName;
      staffRecord.name = fullName;
    }
    if (phone) {
      staffRecord.phone = phone;
    }

    res.json({
      success: true,
      data: {
        id: staffRecord.id,
        fullName: user.name,
        email: user.email,
        phone: staffRecord.phone,
        position: staffRecord.role,
        department: staffRecord.department,
        joinDate: staffRecord.joinDate,
        cumulativeCommissions: staffRecord.cumulativeCommissions,
        commissionOutstanding: staffRecord.commissionOutstanding,
        rating: staffRecord.rating,
        kpi: staffRecord.revenueProgress ? `${staffRecord.revenueProgress}/100` : '90/100',
        roleType: req.userRole
      }
    });
  });

  app.get('/api/staff/projects', requireStaffAuth, (req: any, res: any) => {
    const isProjectStaff = req.userRole === 'project_manager' || req.userRole === 'analyst';
    
    let assignedProjects = [];
    if (isProjectStaff) {
      const userAssignments = db.assignments.filter(a => a.userId === req.userId);
      const projectIds = userAssignments.map(a => a.projectId);
      
      assignedProjects = db.projects.filter(p => projectIds.includes(p.id)).map(p => {
        const assignment = userAssignments.find(a => a.projectId === p.id);
        const progressRaw = p.id === 'project-elysium' ? 78 : p.id === 'project-v-capital' ? 92 : 65;
        return {
          ...p,
          roleInProject: assignment ? assignment.roleInProject : req.userRole,
          progress: progressRaw
        };
      });
    } else {
      assignedProjects = db.projects.map(p => {
        const progressRaw = p.id === 'project-elysium' ? 78 : p.id === 'project-v-capital' ? 92 : 65;
        return {
          ...p,
          roleInProject: 'viewer',
          progress: progressRaw
        };
      });
    }

    res.json(assignedProjects);
  });

  app.get('/api/staff/projects/:id/tasks', requireStaffAuth, (req: any, res: any) => {
    const projectId = req.params.id;
    let mockTasks = [];
    
    if (projectId === 'project-v-capital') {
      mockTasks = [
        { id: 'tsk-v1', name: 'Thẩm định hồ sơ công ty thành viên NextGen FinTech', status: 'completed', dueDate: '15/06/2026' },
        { id: 'tsk-v2', name: 'Lập báo cáo lợi nhuận ròng quý 2 quỹ đầu tư', status: 'pending', dueDate: '25/06/2026' },
        { id: 'tsk-v3', name: 'Giải ngân đợt 2 cho chuỗi cung ứng nông sản xanh', status: 'pending', dueDate: '30/06/2026' }
      ];
    } else if (projectId === 'project-elysium') {
      mockTasks = [
        { id: 'tsk-e1', name: 'Chuẩn bị văn bản họp đại hội đồng gia tộc', status: 'completed', dueDate: '10/06/2026' },
        { id: 'tsk-e2', name: 'Đối soát kỹ thuật & Bảo hiểm siêu du thuyền Canary Wharf', status: 'completed', dueDate: '12/06/2026' },
        { id: 'tsk-e3', name: 'Thẩm định nợ đòn bẩy LTV Biệt thự Hồ Tràm', status: 'pending', dueDate: '22/06/2026' }
      ];
    } else {
      mockTasks = [
        { id: 'tsk-p1', name: 'Xem xét rủi ro pháp lý Penthouse Serenity', status: 'completed', dueDate: '05/06/2026' },
        { id: 'tsk-p2', name: 'Khảo sát thực địa Tài sản ủy thác NP Long Family', status: 'pending', dueDate: '28/06/2026' }
      ];
    }

    res.json(mockTasks);
  });

  app.get('/api/staff/dashboard', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const staffRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    const isLead = staffRecord?.is_team_lead || req.userRole === 'project_manager' || staffRecord?.can_manage_team;

    // Projects based on role
    let assignedProjects = [];
    const isProjectStaff = req.userRole === 'project_manager' || req.userRole === 'analyst' || req.userRole === 'compliance';
    
    if (isProjectStaff) {
      const userAssignments = db.assignments.filter(a => a.userId === req.userId);
      const projectIds = userAssignments.map(a => a.projectId);
      assignedProjects = db.projects.filter(p => projectIds.includes(p.id));
    } else {
      assignedProjects = db.projects;
    }

    const teamId = staffRecord?.team_id;
    let teamMembersCount = 0;
    if (teamId) {
      teamMembersCount = db.team_members.filter(tm => tm.team_id === teamId).length;
    }

    let pendingTasksCount = 0;
    let completedTasksCount = 0;
    
    assignedProjects.forEach(p => {
      if (p.id === 'project-v-capital') {
        pendingTasksCount += 2;
        completedTasksCount += 1;
      } else if (p.id === 'project-elysium') {
        pendingTasksCount += 1;
        completedTasksCount += 2;
      } else {
        pendingTasksCount += 1;
        completedTasksCount += 1;
      }
    });

    const statusDistribution = {
      active: assignedProjects.filter(p => p.status === 'active' || p.status === 'staged').length,
      completed: assignedProjects.filter(p => p.status === 'completed' || p.status === 'resolved').length,
      pending: assignedProjects.filter(p => p.status === 'pending' || p.status === 'hold').length,
    };

    const recentProjects = assignedProjects.slice(0, 3).map(p => {
      const progressRaw = p.id === 'project-elysium' ? 78 : p.id === 'project-v-capital' ? 92 : 65;
      return {
        id: p.id,
        code: p.code,
        name: p.name,
        status: p.status,
        progress: progressRaw
      };
    });

    res.json({
      projectCount: assignedProjects.length,
      teamMembersCount: isLead ? teamMembersCount : 0,
      pendingTasksCount,
      completedTasksCount,
      statusDistribution,
      recentProjects
    });
  });

  app.get('/api/staff/projects/:id', requireStaffAuth, (req: any, res: any) => {
    const projectId = req.params.id;
    const project = db.projects.find(p => p.id === projectId);
    if (!project) {
      return res.status(404).json({ error: 'Không tìm thấy dự án.' });
    }

    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Người dùng không hợp lệ.' });
    }
    const staffRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    const isTeamLead = staffRecord?.is_team_lead || staffRecord?.can_manage_team;

    // Fetch assignments for this project
    const projAssignments = db.assignments.filter(a => a.projectId === projectId);
    
    // Resolve member details
    const members = projAssignments.map(a => {
      const u = db.users.find(usr => usr.id === a.userId);
      const s = u ? db.staff.find(st => st.email.toLowerCase() === u.email.toLowerCase()) : null;
      return {
        id: s?.id || a.userId,
        userId: a.userId,
        name: s?.name || u?.name || 'Cộng tác viên ẩn danh',
        email: s?.email || u?.email || '',
        role: a.roleInProject,
        roleName: a.roleInProject === 'manager' ? 'PM / Điều phối' : a.roleInProject === 'analyst' ? 'Phân tích' : 'Hỗ trợ',
        phone: s?.phone || '+84 900 111 222',
        avatarBg: a.roleInProject === 'manager' ? 'bg-indigo-600' : 'bg-emerald-500'
      };
    });

    // Check permissions
    const userRoleInProject = projAssignments.find(a => a.userId === req.userId)?.roleInProject;
    const isProjectPM = userRoleInProject === 'manager' || req.userRole === 'project_manager';
    const canManage = isTeamLead || isProjectPM;

    const progressRaw = project.id === 'project-elysium' ? 78 : project.id === 'project-v-capital' ? 92 : 65;

    res.json({
      ...project,
      progress: progressRaw,
      roleInProject: userRoleInProject || 'viewer',
      canManage,
      members
    });
  });

  app.post('/api/staff/projects/:id/members', requireStaffAuth, (req: any, res: any) => {
    const projectId = req.params.id;
    const project = db.projects.find(p => p.id === projectId);
    if (!project) {
      return res.status(404).json({ error: 'Không tìm thấy dự án.' });
    }

    const user = db.users.find(u => u.id === req.userId);
    const staffRecord = user ? db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase()) : null;
    const isTeamLead = staffRecord?.is_team_lead || staffRecord?.can_manage_team;

    const projAssignments = db.assignments.filter(a => a.projectId === projectId);
    const userRoleInProject = projAssignments.find(a => a.userId === req.userId)?.roleInProject;
    const isProjectPM = userRoleInProject === 'manager' || req.userRole === 'project_manager';

    if (!isTeamLead && !isProjectPM) {
      return res.status(403).json({ error: 'Bạn không có quyền quản lý thành viên cho dự án này.' });
    }

    const { staffId, role } = req.body;
    if (!staffId) {
      return res.status(400).json({ error: 'Vui lòng cung cấp mã nhân viên.' });
    }

    const targetStaff = db.staff.find(s => s.id === staffId);
    if (!targetStaff) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên.' });
    }

    let targetUser = db.users.find(u => u.email.toLowerCase() === targetStaff.email.toLowerCase());
    if (!targetUser) {
      const mockUserId = 'usr-' + targetStaff.id.toLowerCase();
      targetUser = {
        id: mockUserId,
        name: targetStaff.name,
        email: targetStaff.email,
        password: 'pass123',
        status: 'active',
        role: 'analyst'
      } as any;
      db.users.push(targetUser);
    }

    const exists = db.assignments.some(a => a.projectId === projectId && a.userId === targetUser!.id);
    if (exists) {
      return res.status(400).json({ error: 'Nhân viên này đã được phân bổ vào dự án.' });
    }

    const newAssignment = {
      userId: targetUser.id,
      projectId,
      roleInProject: role || 'analyst',
      assignedAt: new Date().toISOString()
    };
    db.assignments.push(newAssignment);

    res.json({
      success: true,
      message: 'Thêm thành viên vào dự án thành công.',
      data: newAssignment
    });
  });

  app.put('/api/staff/projects/:id/members/:staffId/role', requireStaffAuth, (req: any, res: any) => {
    const projectId = req.params.id;
    const project = db.projects.find(p => p.id === projectId);
    if (!project) return res.status(404).json({ error: 'Không tìm thấy dự án.' });

    const user = db.users.find(u => u.id === req.userId);
    const staffRecord = user ? db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase()) : null;
    const isTeamLead = staffRecord?.is_team_lead || staffRecord?.can_manage_team;

    const projAssignments = db.assignments.filter(a => a.projectId === projectId);
    const userRoleInProject = projAssignments.find(a => a.userId === req.userId)?.roleInProject;
    const isProjectPM = userRoleInProject === 'manager' || req.userRole === 'project_manager';

    if (!isTeamLead && !isProjectPM) {
      return res.status(403).json({ error: 'Bạn không có quyền quản lý thành viên cho dự án này.' });
    }

    const { role } = req.body;
    if (!role) {
      return res.status(400).json({ error: 'Vui lòng cung cấp vai trò mới.' });
    }

    const staffId = req.params.staffId;
    const targetStaff = db.staff.find(s => s.id === staffId);
    let userId = staffId;
    if (targetStaff) {
      const u = db.users.find(usr => usr.email.toLowerCase() === targetStaff.email.toLowerCase());
      if (u) userId = u.id;
    }

    const assignment = db.assignments.find(a => a.projectId === projectId && (a.userId === userId || a.userId === staffId));
    if (!assignment) {
      return res.status(404).json({ error: 'Không tìm thấy sự phân bổ nhân viên trong dự án này.' });
    }

    assignment.roleInProject = role;
    res.json({
      success: true,
      message: 'Cập nhật vai trò thành công.'
    });
  });

  app.delete('/api/staff/projects/:id/members/:staffId', requireStaffAuth, (req: any, res: any) => {
    const projectId = req.params.id;
    const project = db.projects.find(p => p.id === projectId);
    if (!project) {
      return res.status(404).json({ error: 'Không tìm thấy dự án.' });
    }

    const user = db.users.find(u => u.id === req.userId);
    const staffRecord = user ? db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase()) : null;
    const isTeamLead = staffRecord?.is_team_lead || staffRecord?.can_manage_team;

    const projAssignments = db.assignments.filter(a => a.projectId === projectId);
    const userRoleInProject = projAssignments.find(a => a.userId === req.userId)?.roleInProject;
    const isProjectPM = userRoleInProject === 'manager' || req.userRole === 'project_manager';

    if (!isTeamLead && !isProjectPM) {
      return res.status(403).json({ error: 'Bạn không có quyền quản lý thành viên cho dự án này.' });
    }

    const staffId = req.params.staffId;
    const targetStaff = db.staff.find(s => s.id === staffId);
    let userId = staffId;
    if (targetStaff) {
      const u = db.users.find(usr => usr.email.toLowerCase() === targetStaff.email.toLowerCase());
      if (u) userId = u.id;
    }

    const prevLength = db.assignments.length;
    db.assignments = db.assignments.filter(a => !(a.projectId === projectId && (a.userId === userId || a.userId === staffId)));

    if (db.assignments.length === prevLength) {
      return res.status(404).json({ error: 'Không tìm thấy thành viên này trong dự án.' });
    }

    res.json({
      success: true,
      message: 'Xóa thành viên khỏi dự án tài sản thành công.'
    });
  });

  app.get('/api/staff/performance', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const staffRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ nhân viên.' });
    }

    const isTeamLead = staffRecord.is_team_lead || req.userRole === 'project_manager' || staffRecord.can_manage_team;
    const hasFullAccess = req.userRole === 'admin' || req.userRole === 'hr' || isTeamLead;

    let teamPerformance: any[] = [];
    if (hasFullAccess) {
      const teamId = staffRecord.team_id;
      if (teamId) {
        const links = db.team_members.filter(tm => tm.team_id === teamId);
        links.forEach(link => {
          const sRec = db.staff.find(s => s.id === link.staff_id);
          if (sRec) {
            teamPerformance.push({
              id: sRec.id,
              name: sRec.name,
              role: sRec.role,
              cumulativeCommissions: sRec.cumulativeCommissions || 0,
              commissionOutstanding: sRec.commissionOutstanding || 0,
              revenueProgress: sRec.revenueProgress || 0,
              revenueCurrent: sRec.revenueCurrent || 'N/A',
              revenueTarget: sRec.revenueTarget || 'N/A',
              successRate: sRec.successRate || '100%',
              isTeamLead: sRec.is_team_lead || false
            });
          }
        });
      } else if (req.userRole === 'admin' || req.userRole === 'hr') {
        db.staff.forEach(sRec => {
          if (!sRec.deletedAt) {
            teamPerformance.push({
              id: sRec.id,
              name: sRec.name,
              role: sRec.role,
              cumulativeCommissions: sRec.cumulativeCommissions || 0,
              commissionOutstanding: sRec.commissionOutstanding || 0,
              revenueProgress: sRec.revenueProgress || 0,
              revenueCurrent: sRec.revenueCurrent || 'N/A',
              revenueTarget: sRec.revenueTarget || 'N/A',
              successRate: sRec.successRate || '100%',
              isTeamLead: sRec.is_team_lead || false
            });
          }
        });
      }
    }

    const commissionHistory = [
      { date: '10/06/2026', asset: 'Biệt Thự Biển - Sanctuary Hồ Tràm', type: 'Duy trì hàng tháng', amount: 3500000, status: 'Hoàn tất' },
      { date: '05/06/2026', asset: 'Dự án Penthouse Serenity', type: 'Thưởng tái cấp vốn', amount: 8500000, status: 'Hoàn tất' },
      { date: '15/05/2026', asset: 'Quỹ đầu tư V-Capital', type: 'Thưởng hiệu suất năm', amount: 120000000, status: 'Hoàn tất' }
    ];

    res.json({
      cumulativeCommissions: staffRecord.cumulativeCommissions || 0,
      commissionOutstanding: staffRecord.commissionOutstanding || 0,
      rating: staffRecord.rating || 5,
      successRate: staffRecord.successRate || '100%',
      revenueProgress: staffRecord.revenueProgress || 90,
      revenueTarget: staffRecord.revenueTarget || 'N/A',
      revenueCurrent: staffRecord.revenueCurrent || 'N/A',
      isTeamLead: !!isTeamLead,
      userRole: req.userRole,
      teamPerformance,
      commissionHistory
    });
  });

  app.get('/api/staff/notifications', requireStaffAuth, (req: any, res: any) => {
    const internalNotices = [
      {
        id: 1,
        title: 'Cập nhật Quy chế tuân thủ kiểm duyệt AML năm 2026 mới',
        content: 'Ban Giám đốc đã ký ban hành quy chuẩn kiểm định nguồn gốc dòng vốn ủy thác (AML) áp dụng bắt buộc cho toàn bộ dự án đầu tư rủi ro lớn từ ngày 20/06/2026.',
        tag: 'PHÁP LÝ',
        time: 'Hôm nay, 10:00',
        sender: 'Ban Tuân Thủ & Compliance'
      },
      {
        id: 2,
        title: 'Kỳ đánh giá KPI & Thử thách thi đua Quý 2',
        content: 'Phòng Nhân sự bắt đầu khởi động chương trình bầu chọn "Cán bộ Tài phiệt của Năm" và đánh giá hiệu suất của các cán bộ tư vấn quản lý tài sản ủy thác gia tộc.',
        tag: 'NHÂN SỰ',
        time: 'Hôm qua, 16:30',
        sender: 'Phòng HR & L&D'
      },
      {
        id: 3,
        title: 'Bảo trì hệ thống Cơ sở dữ liệu Bảo mật HSM',
        content: 'Hệ thống hạ tầng Core Cụm Máy chủ dữ liệu sẽ tạm dừng khoảng 10 phút vào lúc 23:00 tối thứ Bảy để nâng cấp chứng chỉ mã hóa AES-256 nội bộ.',
        tag: 'KỸ THUẬT',
        time: '12/06/2026',
        sender: 'Bộ phận IT Security'
      }
    ];

    res.json(internalNotices);
  });

  app.get('/api/staff/team', requireStaffAuth, (req: any, res: any) => {
    // Keep this for backward compatibility if any component calls it
    const assignedStaffTeam = [
      { id: 'T1', name: 'Phạm Quốc Đạt', email: 'analyst@demo.com', role: 'Chuyên viên Phân tích Asset', status: 'Online', phone: '+84 944 555 666', avatarBg: 'bg-teal-500' },
      { id: 'T2', name: 'Lê Thị Hoài Thu', email: 'compliance@demo.com', role: 'Kiểm soát tuân thủ trưởng', status: 'Online', phone: '+84 909 888 111', avatarBg: 'bg-indigo-500' },
      { id: 'T3', name: 'Trần Minh Tuấn', email: 'tuan.tran@assethub.com', role: 'Môi giới BĐS Đối tác', status: 'Offline', phone: '+84 955 111 222', avatarBg: 'bg-amber-500' }
    ];
    res.json(assignedStaffTeam);
  });

  app.get('/api/staff/my-team', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const staffRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ nhân viên trong hệ thống.' });
    }

    const teamId = staffRecord.team_id;
    if (!teamId) {
      return res.status(404).json({ error: 'Nhân viên chưa được gán vào cấu trúc team nào.' });
    }

    const teamObj = db.teams.find(t => t.id === teamId);
    if (!teamObj) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin team.' });
    }

    const leadRecord = db.staff.find(s => s.id === teamObj.team_lead_id);
    const teamLead = leadRecord ? {
      id: leadRecord.id,
      fullName: leadRecord.name,
      position: leadRecord.role
    } : null;

    const links = db.team_members.filter(tm => tm.team_id === teamId);
    const members = links.map(link => {
      const sRec = db.staff.find(s => s.id === link.staff_id);
      if (!sRec) return null;
      return {
        id: sRec.id,
        fullName: sRec.name,
        position: sRec.role,
        role: sRec.roleType || 'member',
        isTeamLead: sRec.is_team_lead || false,
        joinedAt: link.joined_at
      };
    }).filter(m => m !== null);

    res.json({
      team: {
        id: teamObj.id,
        name: teamObj.name,
        department: teamObj.department
      },
      teamLead,
      members
    });
  });

  app.get('/api/staff/unassigned', requireStaffAuth, (req: any, res: any) => {
    const unassigned = db.staff.filter(s => !s.team_id);
    res.json(unassigned.map(s => ({
      id: s.id,
      fullName: s.name,
      position: s.role
    })));
  });

  app.post('/api/staff/team/members', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const leadRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!leadRecord || !leadRecord.is_team_lead) {
      return res.status(403).json({ error: 'Chỉ Trưởng nhóm (Team Lead) mới có quyền thêm thành viên.' });
    }

    const { staffId, role } = req.body;
    if (!staffId) {
      return res.status(400).json({ error: 'Thiếu mã nhân viên cần thêm.' });
    }

    const memberRecord = db.staff.find(s => s.id === staffId);
    if (!memberRecord) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên.' });
    }

    if (memberRecord.team_id) {
      return res.status(400).json({ error: 'Nhân viên đã thuộc về nhóm khác.' });
    }

    memberRecord.team_id = leadRecord.team_id;
    if (role) {
      memberRecord.role = role;
    }

    db.team_members.push({
      id: 'tm-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      team_id: leadRecord.team_id,
      staff_id: staffId,
      joined_at: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Thêm thành viên vào nhóm thành công.',
      data: {
        id: memberRecord.id,
        fullName: memberRecord.name,
        position: memberRecord.role
      }
    });
  });

  app.put('/api/staff/team/members/:memberId/role', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const leadRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!leadRecord || !leadRecord.is_team_lead) {
      return res.status(403).json({ error: 'Chỉ Trưởng nhóm (Team Lead) mới có quyền cập nhật chức vụ.' });
    }

    const { role } = req.body;
    if (!role) {
      return res.status(400).json({ error: 'Vui lòng cung cấp chức vụ mới.' });
    }

    const memberId = req.params.memberId;
    const memberRecord = db.staff.find(s => s.id === memberId);
    if (!memberRecord) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên.' });
    }

    if (memberRecord.team_id !== leadRecord.team_id) {
      return res.status(403).json({ error: 'Nhân viên này không thuộc team của bạn.' });
    }

    memberRecord.role = role;

    res.json({
      success: true,
      message: 'Cập nhật chức vụ thành viên thành công.',
      data: {
        id: memberRecord.id,
        fullName: memberRecord.name,
        position: memberRecord.role
      }
    });
  });

  app.delete('/api/staff/team/members/:memberId', requireStaffAuth, (req: any, res: any) => {
    const user = db.users.find(u => u.id === req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }

    const leadRecord = db.staff.find(s => s.email.toLowerCase() === user.email.toLowerCase());
    if (!leadRecord || !leadRecord.is_team_lead) {
      return res.status(403).json({ error: 'Chỉ Trưởng nhóm (Team Lead) mới có quyền xóa thành viên.' });
    }

    const memberId = req.params.memberId;
    if (memberId === leadRecord.id) {
      return res.status(400).json({ error: 'Bạn không thể tự xóa bản thân khỏi team.' });
    }

    const memberRecord = db.staff.find(s => s.id === memberId);
    if (!memberRecord) {
      return res.status(404).json({ error: 'Không tìm thấy thành viên.' });
    }

    if (memberRecord.team_id !== leadRecord.team_id) {
      return res.status(403).json({ error: 'Thành viên này không thuộc cùng team với bạn.' });
    }

    db.team_members = db.team_members.filter(tm => !(tm.team_id === leadRecord.team_id && tm.staff_id === memberId));
    memberRecord.team_id = null;
    memberRecord.is_team_lead = false;

    res.json({
      success: true,
      message: 'Xóa thành viên khỏi team thành công.'
    });
  });


  // ==================== STAFF IDENTIFIER DOCUMENTS MANAGEMENT ====================

  // Helper to extract authenticated user for documents management
  const getRequesterUser = (req: any) => {
    // 1. Try staff auth Bearer format
    const authHeader = req.headers['authorization'];
    if (authHeader) {
      const parts = authHeader.split(' ');
      if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
        const token = parts[1];
        if (token.startsWith('jwt-mock-token-staff-') || token.startsWith('jwt-mock-token-')) {
          const match = token.split('-');
          const isStaff = token.startsWith('jwt-mock-token-staff-');
          const staffUserId = isStaff 
            ? (match[4] ? `${match[4]}-${match[5]}-${match[6]}` : undefined)
            : (match[3] ? `${match[3]}-${match[4]}-${match[5]}` : undefined);
          const u = db.users.find(usr => usr.id === staffUserId);
          if (u) {
            const userRoleObj = db.userRoles.find(ur => ur.userId === u.id);
            const rObj = userRoleObj ? db.roles.find(r => r.id === userRoleObj.roleId) : null;
            return {
              id: u.id,
              name: u.name,
              email: u.email,
              role: rObj ? rObj.name : 'viewer',
              roles: rObj ? [rObj.name] : ['viewer']
            };
          }
        }
      }
    }
    // 2. Try platform RBAC resolution
    const platformUser = resolveUserFromRequest(req);
    if (platformUser) {
      return {
        id: platformUser.id,
        name: platformUser.name,
        email: platformUser.email,
        role: platformUser.role,
        roles: platformUser.roles
      };
    }
    return null;
  };

  // 1. GET list of documents for a staff member
  app.get(['/api/staff/:id/documents', '/staff/:id/documents'], (req: any, res: any) => {
    const staffId = req.params.id;
    let staffRecord = db.staff.find((s: any) => s.id === staffId);
    if (!staffRecord) {
      const user = db.users.find(u => u.id === staffId);
      if (user) {
        staffRecord = db.staff.find((s: any) => s.email.toLowerCase() === user.email.toLowerCase());
      }
    }

    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ nhân viên tương ứng.' });
    }

    const documents = db.staffDocuments.filter((d: any) => d.staff_id === staffRecord.id);
    res.json(documents);
  });

  // 2. POST upload file for a staff member
  app.post(['/api/staff/:id/documents', '/staff/:id/documents'], uploadDocFile.single('file'), (req: any, res: any) => {
    const staffId = req.params.id;
    let staffRecord = db.staff.find((s: any) => s.id === staffId);
    if (!staffRecord) {
      const user = db.users.find(u => u.id === staffId);
      if (user) {
        staffRecord = db.staff.find((s: any) => s.email.toLowerCase() === user.email.toLowerCase());
      }
    }

    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ nhân viên để tải lên tài liệu.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Vui lòng cung cấp tệp tin hợp lệ để tải lên.' });
    }

    const requester = getRequesterUser(req);
    const uploaderId = requester ? requester.id : 'system';
    const documentType = req.body.document_type || req.body.documentType || 'cccd';
    const cleanFilename = req.file.filename;
    const cleanFileUrl = `uploads/documents/${cleanFilename}`;

    const newDoc: any = {
      id: 'doc-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      staff_id: staffRecord.id,
      document_name: req.file.originalname,
      document_type: documentType,
      file_url: cleanFileUrl,
      file_size: req.file.size,
      uploaded_by: uploaderId,
      created_at: new Date().toISOString()
    };

    db.staffDocuments.push(newDoc);

    if (!staffRecord.documents) {
      staffRecord.documents = [];
    }
    const vietnameseTypeMap: any = {
      cccd: 'Căn cước công dân',
      degree: 'Bằng cấp',
      certificate: 'Chứng chỉ',
      resume: 'Sơ yếu lý lịch'
    };
    staffRecord.documents.push({
      id: newDoc.id,
      name: newDoc.document_name,
      type: vietnameseTypeMap[newDoc.document_type] || 'Tài liệu khác',
      size: `${(newDoc.file_size / (1024 * 1024)).toFixed(2)} MB`,
      fileUrl: `/api/staff/documents/${newDoc.id}/download`
    });

    logAudit(uploaderId, 'UPLOAD_STAFF_DOCUMENT', 'STAFF', staffRecord.id, {
      document_name: newDoc.document_name,
      document_type: newDoc.document_type
    });

    res.json({
      success: true,
      message: 'Tải lên tài liệu nhân viên thành công.',
      data: newDoc
    });
  });

  // 3. DELETE a document
  app.delete(['/api/staff/documents/:docId', '/staff/documents/:docId'], (req: any, res: any) => {
    const docId = req.params.docId;
    const docIndex = db.staffDocuments.findIndex((d: any) => d.id === docId);
    if (docIndex === -1) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu cần xóa.' });
    }

    const doc = db.staffDocuments[docIndex];
    const requester = getRequesterUser(req);
    const requesterRole = requester?.role || requester?.roles?.[0] || 'viewer';
    
    if (requesterRole !== 'admin' && requesterRole !== 'hr') {
      return res.status(403).json({ error: 'Bạn không có quyền xóa tài liệu của nhân sự (Yêu cầu tài khoản Admin hoặc HR).' });
    }

    const filePath = path.join(process.cwd(), doc.file_url);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.warn('Unable to delete physical file during document removal:', err);
      }
    }

    db.staffDocuments.splice(docIndex, 1);

    const staffRecord = db.staff.find((s: any) => s.id === doc.staff_id);
    if (staffRecord && staffRecord.documents) {
      staffRecord.documents = staffRecord.documents.filter((d: any) => d.id !== docId);
    }

    logAudit(requester?.id || 'system', 'DELETE_STAFF_DOCUMENT', 'STAFF', doc.staff_id, {
      document_name: doc.document_name,
      document_type: doc.document_type
    });

    res.json({
      success: true,
      message: 'Xóa tài liệu và đối kiểm thành công khỏi tệp lưu trữ.'
    });
  });

  // 4. GET download a document
  app.get(['/api/staff/documents/:docId/download', '/staff/documents/:docId/download'], (req: any, res: any) => {
    const docId = req.params.docId;
    const doc = db.staffDocuments.find((d: any) => d.id === docId);
    if (!doc) {
      return res.status(404).json({ error: 'Không tìm thấy tài liệu để tải xuống.' });
    }

    const filePath = path.join(process.cwd(), doc.file_url);
    if (fs.existsSync(filePath)) {
      return res.download(filePath, doc.document_name);
    } else {
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.document_name)}"`);
      res.setHeader('Content-Type', 'application/pdf');
      const docTypeLabel = doc.document_type === 'cccd' ? 'CAN CUOC CONG DAN' : doc.document_type === 'degree' ? 'BANG CAP CHUYEN MON' : doc.document_type === 'certificate' ? 'CHUNG CHI QUOC TE' : 'SO YEU LY LICH';
      const dummyPdf = `%PDF-1.4\n1 0 obj < < /Type /Catalog /Pages 2 0 R > > endobj\n2 0 obj < < /Type /Pages /Kids [3 0 R] /Count 1 > > endobj\n3 0 obj < < /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources < < /Font < /F1 4 0 R > > > /Contents 5 0 R > > endobj\n4 0 obj < < /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold > > endobj\n5 0 obj < < /Length 200 > > stream\nBT\n/F1 18 Tf\n80 700 Td\n(TAI LIEU NHAN SU BAO MAT: CO QUAN ASSET-HUB) Tj\n/F1 12 Tf\n0 -30 Td\n(Ten tai lieu: ${doc.document_name}) Tj\n0 -20 Td\n(Phan loai nghiep vu: ${docTypeLabel}) Tj\n0 -20 Td\n(Dinh danh ho so Staff: ${doc.staff_id}) Tj\n0 -20 Td\n(Ma file doc: ${doc.id}) Tj\n0 -20 Td\n(Ngay khoi tao: ${doc.created_at}) Tj\n0 -40 Td\n([DA XAC MINH VA LUU TRU AN TOAN KHONG TICH]) Tj\nET\nendstream\nendobj\nxref\n0 6\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000244 00000 n\n0000000318 00000 n\ntrailer < < /Size 6 /Root 1 0 R > >\nstartref\n590\n%%EOF`;
      return res.send(Buffer.from(dummyPdf));
    }
  });


  // ==================== STAFF FINANCE (SALARY & COMMISSIONS) MANAGEMENT ====================

  // 1. GET Salary Configuration for a specific staff member
  app.get('/api/staff/:id/salary-config', requirePermission('staff', 'read'), (req: any, res: any) => {
    const staffId = req.params.id;
    const userObj = (req as any).user;

    const staffRecord = db.staff.find(s => s.id === staffId && !s.deletedAt);
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin nhân viên.' });
    }

    const callerStaff = db.staff.find(s => s.email.toLowerCase() === userObj.email.toLowerCase());
    const isTeamLead = callerStaff?.is_team_lead || userObj.role === 'project_manager' || userObj.roles?.includes('project_manager');
    const hasFullAccess = userObj.role === 'admin' || userObj.role === 'hr' || userObj.roles?.includes('admin') || userObj.roles?.includes('hr') || isTeamLead;

    if (!hasFullAccess && staffRecord.email.toLowerCase() !== userObj.email.toLowerCase()) {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập thông tin lương của nhân sự khác.' });
    }

    let config = db.salaryConfigs.find(c => c.staff_id === staffId);
    
    // If not found, return empty fallback
    if (!config) {
      config = {
        id: 'sal-new-' + Math.random().toString(36).substring(4),
        staff_id: staffId,
        base_salary: 0,
        allowance: 0,
        effective_date: new Date().toISOString().split('T')[0]
      };
    }
    res.json(config);
  });

  // 2. SAVE/UPDATE Salary Configuration
  app.post('/api/staff/:id/salary-config', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res: any) => {
    const staffId = req.params.id;
    const { base_salary, allowance, effective_date } = req.body;

    let config = db.salaryConfigs.find(c => c.staff_id === staffId);
    const requester = getRequesterUser ? getRequesterUser(req) : null;
    const adminId = requester ? requester.id : 'usr-admin';

    if (config) {
      config.base_salary = Number(base_salary) || 0;
      config.allowance = Number(allowance) || 0;
      config.effective_date = effective_date || new Date().toISOString().split('T')[0];
    } else {
      config = {
        id: 'sal-gen-' + Math.random().toString(36).substring(4),
        staff_id: staffId,
        base_salary: Number(base_salary) || 0,
        allowance: Number(allowance) || 0,
        effective_date: effective_date || new Date().toISOString().split('T')[0]
      };
      db.salaryConfigs.push(config);
    }

    logAudit(adminId, 'UPDATE_STAFF_SALARY_CONFIG', 'STAFF', staffId, {
      base_salary: config.base_salary,
      allowance: config.allowance,
      effective_date: config.effective_date
    });

    res.json({
      success: true,
      message: 'Cấu hình lương nhân sự được cập nhật thành công.',
      data: config
    });
  });

  // 3. GET all Commission Configurations for a staff member
  app.get('/api/staff/:id/commission-configs', requirePermission('staff', 'read'), (req: any, res: any) => {
    const staffId = req.params.id;
    const userObj = (req as any).user;

    const staffRecord = db.staff.find(s => s.id === staffId && !s.deletedAt);
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin nhân viên.' });
    }

    const callerStaff = db.staff.find(s => s.email.toLowerCase() === userObj.email.toLowerCase());
    const isTeamLead = callerStaff?.is_team_lead || userObj.role === 'project_manager' || userObj.roles?.includes('project_manager');
    const hasFullAccess = userObj.role === 'admin' || userObj.role === 'hr' || userObj.roles?.includes('admin') || userObj.roles?.includes('hr') || isTeamLead;

    if (!hasFullAccess && staffRecord.email.toLowerCase() !== userObj.email.toLowerCase()) {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập cấu hình hoa hồng của nhân sự khác.' });
    }

    const configs = db.commissionConfigs.filter(c => c.staff_id === staffId);
    res.json(configs);
  });

  // 4. CREATE Commission Configuration
  app.post('/api/staff/:id/commission-configs', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res: any) => {
    const staffId = req.params.id;
    const { commission_rate, commission_type, target_amount, valid_from, valid_to } = req.body;

    const requester = getRequesterUser ? getRequesterUser(req) : null;
    const adminId = requester ? requester.id : 'usr-admin';

    const newConfig: any = {
      id: 'comm-conf-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      staff_id: staffId,
      commission_rate: Number(commission_rate) || 0,
      commission_type: commission_type || 'percent',
      target_amount: Number(target_amount) || 0,
      valid_from: valid_from || new Date().toISOString().split('T')[0],
      valid_to: valid_to || new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0]
    };

    db.commissionConfigs.push(newConfig);

    logAudit(adminId, 'CREATE_STAFF_COMMISSION_CONFIG', 'STAFF', staffId, {
      commission_rate: newConfig.commission_rate,
      commission_type: newConfig.commission_type,
      target_amount: newConfig.target_amount
    });

    res.json({
      success: true,
      message: 'Thiết lập chỉ tiêu hoa hồng mới thành công.',
      data: newConfig
    });
  });

  // 5. DELETE Commission Configuration
  app.delete('/api/staff/commission-configs/:configId', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res: any) => {
    const configId = req.params.configId;
    const index = db.commissionConfigs.findIndex(c => c.id === configId);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Không tìm thấy thiết lập hoa hồng yêu cầu.' });
    }

    const config = db.commissionConfigs[index];
    const requester = getRequesterUser ? getRequesterUser(req) : null;
    const adminId = requester ? requester.id : 'usr-admin';

    db.commissionConfigs.splice(index, 1);

    logAudit(adminId, 'DELETE_STAFF_COMMISSION_CONFIG', 'STAFF', config.staff_id, {
      config_id: configId,
      commission_rate: config.commission_rate,
      commission_type: config.commission_type
    });

    res.json({
      success: true,
      message: 'Xóa cấu hình hoa hồng thành công.'
    });
  });

  // 6. GET all Commission Payments for a staff member
  app.get('/api/staff/:id/commission-payments', requirePermission('staff', 'read'), (req: any, res: any) => {
    const staffId = req.params.id;
    const userObj = (req as any).user;

    const staffRecord = db.staff.find(s => s.id === staffId && !s.deletedAt);
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin nhân viên.' });
    }

    const callerStaff = db.staff.find(s => s.email.toLowerCase() === userObj.email.toLowerCase());
    const isTeamLead = callerStaff?.is_team_lead || userObj.role === 'project_manager' || userObj.roles?.includes('project_manager');
    const hasFullAccess = userObj.role === 'admin' || userObj.role === 'hr' || userObj.roles?.includes('admin') || userObj.roles?.includes('hr') || isTeamLead;

    if (!hasFullAccess && staffRecord.email.toLowerCase() !== userObj.email.toLowerCase()) {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập lịch sử thanh toán hoa hồng của nhân sự khác.' });
    }

    const payments = db.commissionPayments.filter(p => p.staff_id === staffId);
    res.json(payments);
  });

  // 7. RECORD Commission Payment
  app.post('/api/staff/:id/commission-payments', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res: any) => {
    const staffId = req.params.id;
    const { amount, period, notes } = req.body;

    const requester = getRequesterUser ? getRequesterUser(req) : null;
    const adminId = requester ? requester.id : 'usr-admin';

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Số tiền chi trả phải là giá trị dương.' });
    }

    if (!period) {
      return res.status(400).json({ error: 'Kỳ thanh toán (tháng/năm) không được bỏ trống.' });
    }

    const newPayment: any = {
      id: 'pay-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      staff_id: staffId,
      amount: Number(amount),
      period: period,
      paid_at: new Date().toISOString(),
      paid_by: adminId,
      notes: notes || ''
    };

    db.commissionPayments.push(newPayment);

    logAudit(adminId, 'RECORD_STAFF_COMMISSION_PAYMENT', 'STAFF', staffId, {
      amount: newPayment.amount,
      period: newPayment.period
    });

    res.json({
      success: true,
      message: 'Hạch toán chi trả hoa hồng chu kỳ thành công.',
      data: newPayment
    });
  });

  // 8. DELETE Commission Payment
  app.delete('/api/staff/commission-payments/:paymentId', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res: any) => {
    const paymentId = req.params.paymentId;
    const index = db.commissionPayments.findIndex(p => p.id === paymentId);

    if (index === -1) {
      return res.status(404).json({ error: 'Không tìm thấy hóa đơn chi trả quy định.' });
    }

    const payment = db.commissionPayments[index];
    const requester = getRequesterUser ? getRequesterUser(req) : null;
    const adminId = requester ? requester.id : 'usr-admin';

    db.commissionPayments.splice(index, 1);

    logAudit(adminId, 'DELETE_STAFF_COMMISSION_PAYMENT', 'STAFF', payment.staff_id, {
      payment_id: paymentId,
      amount: payment.amount,
      period: payment.period
    });

    res.json({
      success: true,
      message: 'Khấu trừ / Xóa lịch sử chi trả hoàn tất.'
    });
  });

  // 9. CALCULATE/CALCULATION Aggregate total calculations for staff
  app.get('/api/staff/:id/commission-calculation', requirePermission('staff', 'read'), (req: any, res: any) => {
    const staffId = req.params.id;
    const userObj = (req as any).user;

    const staffRecord = db.staff.find(s => s.id === staffId && !s.deletedAt);
    if (!staffRecord) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin nhân viên.' });
    }

    const callerStaff = db.staff.find(s => s.email.toLowerCase() === userObj.email.toLowerCase());
    const isTeamLead = callerStaff?.is_team_lead || userObj.role === 'project_manager' || userObj.roles?.includes('project_manager');
    const hasFullAccess = userObj.role === 'admin' || userObj.role === 'hr' || userObj.roles?.includes('admin') || userObj.roles?.includes('hr') || isTeamLead;

    if (!hasFullAccess && staffRecord.email.toLowerCase() !== userObj.email.toLowerCase()) {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập tính toán hoa hồng của nhân sự khác.' });
    }

    const targetPeriod = req.query.period || new Date().toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric' });

    const activeConfigs = db.commissionConfigs.filter(c => c.staff_id === staffId);
    
    // Sum of logged payments for this exact monthly/quarterly scale
    const paidSum = db.commissionPayments
      .filter(p => p.staff_id === staffId && p.period === targetPeriod)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    // Sum of overall payouts
    const allPaidSum = db.commissionPayments
      .filter(p => p.staff_id === staffId)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    // Calculate simulated sum of available commissions in scope
    let totalCalculated = 0;
    activeConfigs.forEach(c => {
      if (c.commission_type === 'percent') {
        // Mocking estimated business contribution based on targeted sales volume
        totalCalculated += (Number(c.target_amount) * Number(c.commission_rate)) / 100;
      } else {
        totalCalculated += Number(c.commission_rate);
      }
    });

    res.json({
      staff_id: staffId,
      period: targetPeriod,
      configs_applied_count: activeConfigs.length,
      total_calculated_commission: totalCalculated,
      payout_history_sum: paidSum,
      all_payouts_sum: allPaidSum,
      remaining_unpaid_commission: Math.max(0, totalCalculated - paidSum)
    });
  });


  // ==========================================
  // AUTOMATED COMMISSION RULES ENGINE & SOLVER
  // ==========================================

  // Helper to calculate single commission amount based on a rule
  function calculateCommissionAmount(rule: any, basisAmount: number): number {
    if (!rule || basisAmount <= 0) return 0;
    
    if (rule.calculation_method === 'percentage') {
      const percentage = parseFloat(rule.config?.percentage) || 1.0;
      return parseFloat((basisAmount * (percentage / 100)).toFixed(2));
    } 
    
    if (rule.calculation_method === 'tiered') {
      const tiers = rule.config?.tiers || [];
      if (!Array.isArray(tiers) || tiers.length === 0) return 0;
      
      // Sort tiers by minimum amount ascending
      const sorted = [...tiers].sort((a, b) => a.min - b.min);
      
      // Find the tier that this basisAmount belongs to, or the highest matching tier
      let matchedRate = 0;
      
      // Brackets tiering: the rate of the tier which basisAmount falls into
      const match = sorted.find(t => basisAmount >= t.min && (t.max === null || t.max === undefined || basisAmount <= t.max));
      if (match) {
        matchedRate = parseFloat(match.rate) || 0;
      } else {
        // Fallback: use rate of highest tier where basisAmount exceeds min
        const highestMatch = [...sorted].reverse().find(t => basisAmount >= t.min);
        if (highestMatch) {
          matchedRate = parseFloat(highestMatch.rate) || 0;
        } else {
          matchedRate = parseFloat(sorted[0].rate) || 0;
        }
      }
      return parseFloat((basisAmount * (matchedRate / 100)).toFixed(2));
    }
    
    if (rule.calculation_method === 'fixed') {
      return parseFloat(rule.config?.amount) || 0;
    }
    
    return 0;
  }

  // Helper to automatically generate calculations
  function runAutoCommissionCalculations(
    basisType: 'revenue' | 'profit' | 'aum',
    basisAmount: number,
    sourceLabel: string,
    dateStr: string,
    specificRecipientType?: 'staff' | 'partner',
    specificRecipientId?: string
  ) {
    if (basisAmount <= 0) return;

    // Convert date "YYYY-MM-DD" to "MM/YYYY"
    let period = '06/2026';
    if (dateStr) {
      const parts = dateStr.split('-');
      if (parts.length >= 2) {
        period = `${parts[1]}/${parts[0]}`;
      }
    }

    // Find rules active in date range and matching the basisType
    const activeRules = db.commissionRules.filter(r => {
      const isTypeMatch = r.type === basisType;
      let inRange = true;
      if (r.valid_from && r.valid_from > dateStr) inRange = false;
      if (r.valid_to && r.valid_to < dateStr) inRange = false;
      return isTypeMatch && inRange;
    });

    activeRules.forEach(rule => {
      if (specificRecipientType && rule.applicable_to !== specificRecipientType) {
        return;
      }

      let recipients: Array<{ id: string; name: string }> = [];
      if (rule.applicable_to === 'staff') {
        recipients = db.staff.filter((s: any) => !s.deletedAt).map((s: any) => ({ id: s.id, name: s.name }));
      } else {
        recipients = db.partners.map((p: any) => ({ id: p.id, name: p.name }));
      }

      if (specificRecipientId) {
        recipients = recipients.filter(r => r.id === specificRecipientId);
      }

      recipients.forEach(rec => {
        const calculated_amount = calculateCommissionAmount(rule, basisAmount);
        if (calculated_amount > 0) {
          const calcId = 'calc-' + Math.random().toString(36).substring(5);
          const recipientLabel = rule.applicable_to === 'staff' ? 'nhân sự' : 'đối tác';
          
          const newCalc = {
            id: calcId,
            rule_id: rule.id,
            recipient_id: rec.id,
            recipient_type: rule.applicable_to,
            period,
            basis_amount: basisAmount,
            calculated_amount,
            status: 'pending' as const,
            notes: `Tính toán hoa hồng tự động kỳ ${period} cho ${recipientLabel} ${rec.name} theo quy tắc "${rule.name}" (${rule.calculation_method}, gốc: ${basisAmount.toLocaleString()}đ, từ nguồn [${sourceLabel}]).`,
            created_at: new Date().toISOString()
          };

          db.commissionCalculations.push(newCalc);
        }
      });
    });
  }

  // 9.1 COMMISSION RULES ENDPOINTS
  app.get('/api/commissions/rules', requirePermission('staff', 'read'), (req, res) => {
    const { applicable_to, type } = req.query;
    let list = db.commissionRules;
    if (applicable_to) {
      list = list.filter(r => r.applicable_to === (applicable_to as string));
    }
    if (type) {
      list = list.filter(r => r.type === (type as string));
    }
    res.json(list);
  });

  app.post('/api/commissions/rules', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res) => {
    const { name, type, calculation_method, config, applicable_to, valid_from, valid_to } = req.body;
    
    if (!name || !type || !calculation_method || !applicable_to) {
      return res.status(400).json({ error: 'Thiếu các tham số bắt buộc.' });
    }

    const newRule = {
      id: 'rule-' + Math.random().toString(36).substring(5),
      name,
      type: type as 'revenue' | 'profit' | 'aum',
      calculation_method: calculation_method as 'percentage' | 'tiered' | 'fixed',
      config: config || {},
      applicable_to: applicable_to as 'staff' | 'partner',
      valid_from: valid_from || '2026-01-01',
      valid_to: valid_to || '2026-12-31'
    };

    db.commissionRules.push(newRule);
    res.status(201).json(newRule);
  });

  app.put('/api/commissions/rules/:id', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res) => {
    const { id } = req.params;
    const idx = db.commissionRules.findIndex(r => r.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy quy tắc hoa hồng.' });
    }

    const { name, type, calculation_method, config, applicable_to, valid_from, valid_to } = req.body;
    const updated = {
      ...db.commissionRules[idx],
      name: name || db.commissionRules[idx].name,
      type: type || db.commissionRules[idx].type,
      calculation_method: calculation_method || db.commissionRules[idx].calculation_method,
      config: config || db.commissionRules[idx].config,
      applicable_to: applicable_to || db.commissionRules[idx].applicable_to,
      valid_from: valid_from || db.commissionRules[idx].valid_from,
      valid_to: valid_to || db.commissionRules[idx].valid_to
    };

    db.commissionRules[idx] = updated;
    res.json(updated);
  });

  app.delete('/api/commissions/rules/:id', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res) => {
    const { id } = req.params;
    const idx = db.commissionRules.findIndex(r => r.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy quy tắc hoa hồng.' });
    }

    const rule = db.commissionRules[idx];
    db.commissionRules.splice(idx, 1);
    res.json({ success: true, message: `Đã xóa quy tắc hoa hồng [${rule.name}] thành công.` });
  });

  // 9.2 COMMISSION CALCULATIONS LOGS & RESULTS ENDPOINTS
  app.get('/api/commissions/calculations', requirePermission('staff', 'read'), (req, res) => {
    const { recipient_id, recipient_type, period, status } = req.query;
    let list = db.commissionCalculations;
    if (recipient_id) {
      list = list.filter(c => c.recipient_id === (recipient_id as string));
    }
    if (recipient_type) {
      list = list.filter(c => c.recipient_type === (recipient_type as string));
    }
    if (period) {
      list = list.filter(c => c.period === (period as string));
    }
    if (status) {
      list = list.filter(c => c.status === (status as string));
    }
    
    const result = list.map(c => {
      const rule = db.commissionRules.find(r => r.id === c.rule_id);
      let recipientName = c.recipient_id;
      if (c.recipient_type === 'staff') {
        const staffObj = db.staff.find((s: any) => s.id === c.recipient_id);
        if (staffObj) recipientName = staffObj.name;
      } else {
        const partnerObj = db.partners.find((s: any) => s.id === c.recipient_id);
        if (partnerObj) recipientName = partnerObj.name;
      }
      return {
        ...c,
        rule_name: rule ? rule.name : 'Quy tắc Không tìm thấy',
        rule_type: rule ? rule.type : '',
        rule_calculation_method: rule ? rule.calculation_method : '',
        recipient_name: recipientName
      };
    });
    res.json(result);
  });

  app.post('/api/commissions/calculations/:id/status', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const idx = db.commissionCalculations.findIndex(c => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy kết quả tính toán.' });
    }

    if (!['pending', 'approved', 'paid'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái chuyển đổi không hợp lệ. Chỉ chấp nhận pending, approved, paid.' });
    }

    db.commissionCalculations[idx].status = status;
    if (notes) {
      db.commissionCalculations[idx].notes = db.commissionCalculations[idx].notes + '\n' + notes;
    }
    
    if (status === 'paid') {
      const calcObj = db.commissionCalculations[idx];
      if (calcObj.recipient_type === 'staff') {
        const staffObj = db.staff.find((s: any) => s.id === calcObj.recipient_id);
        if (staffObj) {
          staffObj.cumulativeCommissions = (staffObj.cumulativeCommissions || 0) + calcObj.calculated_amount;
        }
      }
    }

    res.json(db.commissionCalculations[idx]);
  });

  app.post('/api/commissions/calculations/trigger', requirePermission('staff', 'update'), autoAudit('staff'), (req: any, res) => {
    const { type, amount, label, date, recipient_type, recipient_id } = req.body;
    
    if (!type || amount === undefined || !label) {
      return res.status(400).json({ error: 'Thiếu các tham số tính toán (type, amount, label).' });
    }

    const testDate = date || new Date().toISOString().split('T')[0];
    const initialCount = db.commissionCalculations.length;

    try {
      runAutoCommissionCalculations(
        type as 'revenue' | 'profit' | 'aum',
        parseFloat(amount) || 0,
        label,
        testDate,
        recipient_type as 'staff' | 'partner',
        recipient_id
      );

      const createdCount = db.commissionCalculations.length - initialCount;
      res.json({
        success: true,
        message: `Kích hoạt máy chủ giải thuật hoa hồng thành công. Đã tạo thêm [${createdCount}] bản ghi đối soát.`,
        createdCalculationsCount: createdCount
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Lỗi trong quá trình kích hoạt tính toán.' });
    }
  });


  // API to generate standalone client asset report (POST /reports/generate and POST /api/reports/generate)
  const generateClientReportHandler = async (req: any, res: any) => {
    const { clientId, fromDate, toDate } = req.body;
    if (!clientId) {
      return res.status(400).json({ error: 'Thiếu mã đối tác (clientId).' });
    }
    if (!fromDate || !toDate) {
      return res.status(400).json({ error: 'Thiếu khoảng thời gian báo cáo (fromDate / toDate).' });
    }

    try {
      const fileBuffer = await generateClientAssetPdfReport(clientId, fromDate, toDate);
      const filename = `bao-cao-tai-san-${clientId}-${Date.now()}.pdf`;

      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`);
      res.setHeader('Content-Length', fileBuffer.length.toString());
      res.send(fileBuffer);
    } catch (err: any) {
      console.error('Lỗi sinh báo cáo:', err);
      res.status(500).json({ error: `Không thể kết xuất báo cáo: ${err.message || err}` });
    }
  };

  app.post('/reports/generate', generateClientReportHandler);
  app.post('/api/reports/generate', generateClientReportHandler);


  app.post('/api/reports/export', async (req, res) => {
    const { reportType, format, filters, columns } = req.body;
    let userObj = resolveUserFromRequest(req);
    if (!userObj) {
      userObj = db.users.find(u => u.id === 'usr-admin') as any;
    }

    try {
      if (!reportType || !format) {
        return res.status(400).json({ error: 'Thiếu định dạng hoặc Phân hệ báo cáo mong muốn.' });
      }

      // Filter/Resolve data based on state filters
      const dataRows = filterReportData(reportType, filters);

      let fileExt = format === 'excel' ? 'xlsx' : format;
      let filename = `report-${reportType}-${Date.now()}.${fileExt}`;
      let fileBuffer: Buffer;
      let contentType = '';

      if (format === 'pdf') {
        fileBuffer = await generatePdfReport(reportType, dataRows, columns);
        contentType = 'application/pdf';
      } else if (format === 'excel') {
        fileBuffer = await generateExcelReport(reportType, dataRows, columns);
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      } else {
        return res.status(400).json({ error: 'Định dạng tệp không được hỗ trợ. Chỉ cho phép pdf hoặc excel.' });
      }

      // Log export action to security audits
      logAudit(userObj?.id || 'usr-admin', 'EXPORT_REPORT', reportType.toUpperCase(), undefined, {
        description: `Xuất thành công báo cáo ${reportType.toUpperCase()} (Định dạng: ${format.toUpperCase()}, số dòng: ${dataRows.length})`,
        filters
      });

      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`);
      res.setHeader('Content-Length', fileBuffer.length.toString());
      res.send(fileBuffer);
    } catch (err: any) {
      console.error('Lỗi khi xuất báo cáo:', err);
      res.status(500).json({ error: `Không thể kết xuất báo cáo: ${err.message || err}` });
    }
  });

  app.post('/api/auth/refresh', (req, res) => {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(400).json({ error: 'Thiếu refresh token.' });
    }
    const userObj = resolveUserFromRequest(req);
    const userId = userObj ? userObj.id : 'usr-admin';
    const newAccessToken = 'jwt-mock-token-' + userId + '-refreshed-' + Math.random().toString(36).substring(2);
    tokenSessionMap.set(newAccessToken, userId);
    res.json({
      access_token: newAccessToken,
      token: newAccessToken
    });
  });

  app.use('/api/risk', riskRouter);
  app.use('/api/clients/:clientId/risk', riskRouter);
  app.get('/api/portfolio/risk-metrics', getPortfolioRiskMetrics);

  // 1. Authentication Endpoints
  app.post('/api/auth/register', (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin đăng ký.' });
      }

      const exists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        return res.status(400).json({ error: 'Địa chỉ email này đã tồn tại trên hệ thống.' });
      }

      const userId = 'usr-' + Math.random().toString(36).substring(5);
      const newUser: any = {
        id: userId,
        name: name.trim(),
        email: email.trim(),
        password,
        status: 'inactive' as const,
        is_active: false,
        activated_at: null,
        failedLoginAttempts: 0,
        createdAt: new Date().toISOString()
      };

      db.users.push(newUser);

      // Assign default "viewer" role mapping
      const viewerRole = db.roles.find(r => r.name === 'viewer') || db.roles[db.roles.length - 1];
      if (viewerRole) {
        db.userRoles.push({
          userId,
          roleId: viewerRole.id,
          assignedAt: new Date().toISOString()
        });
      }

      // Generate verification code (6-digit OTP) valid for 15 minutes
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      db.emailVerifications.push({
        id: 'ev-' + Math.random().toString(36).substring(2),
        userId,
        code: otpCode,
        expiresAt,
        createdAt: new Date().toISOString()
      });

      // Send the activation email asynchronously
      sendVerificationEmail(email.trim(), name.trim(), otpCode).catch(err => {
        console.error(`❌ [Email] Failed to deliver registration verification email to ${email}:`, err);
      });

      // Record custom Registration Security Audit Log
      logAudit(userId, 'REGISTER', 'USER', userId, {
        description: `Người dùng tự đăng ký tài khoản (chưa kích hoạt): "${name}" (${email}). Mã OTP đã gửi.`,
        email
      });

      console.log(`👤 [Registration] Successfully registered new user (pending activation): ${name} (${email}) - OTP: ${otpCode}`);
      res.status(201).json({ 
        success: true, 
        message: 'Đăng ký tài khoản thành công. Vui lòng kiểm tra email để nhận mã xác thực kích hoạt sản phẩm.',
        email: email.toLowerCase()
      });
    } catch (err: any) {
      console.error('❌ Lỗi trong /api/auth/register:', err);
      res.status(500).json({ error: 'Lỗi máy chủ khi xử lý đăng ký tài khoản.' });
    }
  });

  // Verify email activation
  app.post('/api/auth/verify-email', (req, res) => {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        return res.status(400).json({ error: 'Vui lòng cung cấp email và mã xác thực OTP.' });
      }

      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (!user) {
        return res.status(400).json({ error: 'Không tìm thấy tài khoản người dùng cho email này.' });
      }

      if (user.is_active) {
        return res.status(400).json({ error: 'Tài khoản của bạn đã được kích hoạt trước đây.' });
      }

      const now = new Date().toISOString();
      const verificationIndex = db.emailVerifications.findIndex(ev => 
        ev.userId === user.id && 
        ev.code === code.trim() && 
        !ev.usedAt && 
        ev.expiresAt > now
      );

      if (verificationIndex === -1) {
        logAudit(user.id, 'VERIFY_FAILED', 'USER', user.id, {
          email,
          reason: 'Mã OTP không hợp lệ, đã sử dụng hoặc hết hạn'
        });
        return res.status(400).json({ error: 'Mã xác nhận không hợp lệ, đã được dùng, hoặc hết hạn sử dụng.' });
      }

      // Mark verification code as consumed
      db.emailVerifications[verificationIndex].usedAt = now;

      // Update user state to completely activated
      user.is_active = true;
      user.status = 'active';
      user.activated_at = now;

      logAudit(user.id, 'VERIFY_SUCCESS', 'USER', user.id, {
        description: `Người dùng xác thực thành công địa chỉ email: "${user.name}" (${user.email}).`
      });

      console.log(`✅ [Verification] Activated user ${user.name} (${user.email}) successfully.`);

      const token = 'token-' + Math.random().toString(36).substring(2);
      tokenSessionMap.set(token, user.id);

      const userRoles = db.userRoles.filter(ur => ur.userId === user.id);
      const resolvedRoles = userRoles.map(ur => db.roles.find(r => r.id === ur.roleId)?.name || 'viewer');
      const primaryRole = resolvedRoles[0] || 'viewer';

      res.status(200).json({
        success: true,
        message: 'Kích hoạt tài khoản thành công!Chào mừng bạn gia nhập hệ thống AssetHub.',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          status: user.status,
          role: primaryRole,
          is_active: true
        }
      });
    } catch (err: any) {
      console.error('❌ Lỗi trong /api/auth/verify-email:', err);
      res.status(500).json({ error: 'Gặp lỗi trong quá trình kích hoạt tài khoản.' });
    }
  });

  // Resend OTP Activation Code
  app.post('/api/auth/resend-verification', (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: 'Thiếu thông tin địa chỉ email gửi mã.' });
      }

      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (!user) {
        return res.status(400).json({ error: 'Không tìm thấy tài khoản người dùng tương ứng.' });
      }

      if (user.is_active) {
        return res.status(400).json({ error: 'Tài khoản của bạn đã được kích hoạt trước đó.' });
      }

      // Deactivate any existing unused codes
      db.emailVerifications = db.emailVerifications.map(ev => {
        if (ev.userId === user.id && !ev.usedAt) {
          return { ...ev, expiresAt: new Date().toISOString() };
        }
        return ev;
      });

      // Generate a new 6-digit OTP code
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      db.emailVerifications.push({
        id: 'ev-' + Math.random().toString(36).substring(2),
        userId: user.id,
        code: newOtp,
        expiresAt,
        createdAt: new Date().toISOString()
      });

      sendVerificationEmail(user.email, user.name, newOtp).catch(err => {
        console.error(`❌ [Email] Failed to resend verification email to ${user.email}:`, err);
      });

      logAudit(user.id, 'RESEND_CODE', 'USER', user.id, {
        description: `Gửi lại mã kích hoạt cho ${user.email}`
      });

      console.log(`✉️ [Verification] Resending verification code to ${user.email} -> OTP: ${newOtp}`);
      res.status(200).json({ 
        success: true, 
        message: 'Mã kích hoạt OTP mới đã được gửi thành công về hộp thư của bạn.' 
      });
    } catch (err: any) {
      console.error('❌ Lỗi trong /api/auth/resend-verification:', err);
      res.status(500).json({ error: 'Máy chủ gặp lỗi khi cấp lại mã OTP.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Thiếu email hoặc mật khẩu.' });
    }

    const matched = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!matched) {
      return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });
    }

    // Block unactivated account logins (Point 2.1, 3.3)
    if (matched.is_active === false) {
      return res.status(403).json({ 
        error: 'Tài khoản chưa được kích hoạt. Vui lòng hoàn tất kích hoạt bằng mã OTP đã gửi qua email.',
        unactivated: true,
        email: matched.email
      });
    }

    // Resolve matched roles
    const userRoles = db.userRoles.filter(ur => ur.userId === matched.id);
    const resolvedRoles = userRoles.map(ur => db.roles.find(r => r.id === ur.roleId)?.name || 'viewer');
    const primaryRole = resolvedRoles[0] || 'viewer';

    // Refresh dynamic list of projects from assignments table
    let assignedProjects: string[] = [];
    if (primaryRole === 'project_manager' || primaryRole === 'analyst') {
      const userAssignments = db.assignments.filter(a => a.userId === matched.id);
      assignedProjects = userAssignments.map(a => a.projectId);
    } else if (primaryRole === 'admin') {
      assignedProjects = db.projects.map(p => p.id);
    }

    const generatedToken = 'jwt-mock-token-' + matched.id + '-' + Math.random().toString(36).substring(2);
    // Register active session token mapping
    tokenSessionMap.set(generatedToken, matched.id);

    const resUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: primaryRole,
      token: generatedToken,
      projects: assignedProjects
    };

    // Log the successful login action
    logAudit(matched.id, 'LOGIN', 'USER', matched.id, {
      description: `Đăng nhập thành công hệ thống dưới quyền ${primaryRole.toUpperCase()}.`,
      ip: req.ip || '127.0.0.1',
      userAgent: req.headers['user-agent'] || 'Unknown'
    });

    res.json(resUser);
  });

  // ==================== GLOBAL SEARCH ENDPOINT ====================
  app.get('/api/search', (req, res) => {
    const query = ((req.query.q as string) || '').trim().toLowerCase();
    const limit = parseInt(req.query.limit as string) || 10;

    if (!query) {
      return res.json({
        clients: [],
        assets: [],
        staff: [],
        projects: [],
        contracts: []
      });
    }

    const clients = db.clients
      .filter(c => 
        (c.name || '').toLowerCase().includes(query) ||
        (c.code || '').toLowerCase().includes(query) ||
        (c.segment || '').toLowerCase().includes(query) ||
        (c.description || '').toLowerCase().includes(query) ||
        (c.strategicGoals || '').toLowerCase().includes(query)
      )
      .slice(0, limit)
      .map(c => ({ id: c.id, name: c.name, code: c.code, type: 'client' }));

    const assets = db.assets
      .filter(a => 
        (a.name || '').toLowerCase().includes(query) ||
        (a.id || '').toLowerCase().includes(query) ||
        (a.type || '').toLowerCase().includes(query) ||
        (a.location || '').toLowerCase().includes(query) ||
        (a.owner || '').toLowerCase().includes(query) ||
        (a.riskDetails || '').toLowerCase().includes(query)
      )
      .slice(0, limit)
      .map(a => ({ id: a.id, name: a.name, code: a.id, type: 'asset' }));

    const staff = db.staff
      .filter(s => 
        (s.name || '').toLowerCase().includes(query) ||
        (s.id || '').toLowerCase().includes(query) ||
        (s.role || '').toLowerCase().includes(query) ||
        (s.department || '').toLowerCase().includes(query) ||
        (s.email || '').toLowerCase().includes(query) ||
        (s.phone || '').toLowerCase().includes(query)
      )
      .slice(0, limit)
      .map(s => ({ id: s.id, name: s.name, code: s.id, type: 'staff' }));

    const projects = db.projects
      .filter(p => 
        (p.name || '').toLowerCase().includes(query) ||
        (p.id || '').toLowerCase().includes(query) ||
        (p.code || '').toLowerCase().includes(query) ||
        (p.description || '').toLowerCase().includes(query)
      )
      .slice(0, limit)
      .map(p => ({ id: p.id, name: p.name, code: p.code, type: 'project' }));

    const contracts = db.vault
      .filter(doc => 
        doc.type === 'Hợp đồng' && (
          (doc.name || '').toLowerCase().includes(query) ||
          (doc.id || '').toLowerCase().includes(query) ||
          (doc.subtype || '').toLowerCase().includes(query) ||
          (doc.relatedTo || '').toLowerCase().includes(query) ||
          (doc.description || '').toLowerCase().includes(query)
        )
      )
      .slice(0, limit)
      .map(doc => ({ id: doc.id, name: doc.name, code: doc.id, type: 'contract' }));

    res.json({
      clients,
      assets,
      staff,
      projects,
      contracts
    });
  });

  // ==================== INTERNAL CHAT ENDPOINTS ====================
  // 1. Get list of conversations for logged-in user (including all users as potential chat threads)
  app.get('/api/chat/conversations', (req, res) => {
    let userObj = resolveUserFromRequest(req);
    if (!userObj) {
      // friendly fallback for local testing
      userObj = db.users.find(u => u.id === 'usr-admin');
    }
    if (!userObj) {
      return res.status(401).json({ error: 'Chưa đăng nhập.' });
    }
    const currentUser = userObj;

    const conversations = db.users
      .filter(u => u.id !== currentUser.id)
      .map(otherUser => {
        const convoKey = [currentUser.id, otherUser.id].sort().join('--');
        const messages = db.chatMessages.filter(m => m.conversationId === convoKey);
        
        // Chronological sort
        messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        
        const otherUserRoles = db.userRoles.filter(ur => ur.userId === otherUser.id);
        const otherRoleName = otherUserRoles.map(ur => db.roles.find(r => r.id === ur.roleId)?.name).filter(Boolean)[0] || 'viewer';
        
        const initials = otherUser.name.split(' ').map(n => n[0] || '').join('').substring(0, 2).toUpperCase() || 'DM';
        
        // Distribute colorful styling for profile visuals
        const colors = [
          'bg-indigo-500 text-indigo-100',
          'bg-emerald-500 text-emerald-100',
          'bg-amber-500 text-amber-100',
          'bg-rose-500 text-rose-100',
          'bg-cyan-500 text-cyan-100'
        ];
        const colorIndex = Math.abs(otherUser.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % colors.length;
        const avatarColor = colors[colorIndex];

        const roleMap: Record<string, string> = {
          'admin': 'Quản trị viên (Admin)',
          'hr': 'Quản lý Nhân sự (HR)',
          'project_manager': 'Quản lý dự án (PM)',
          'analyst': 'Phân tích viên (Analyst)',
          'compliance': 'Tuân thủ (Compliance)',
          'viewer': 'Người xem (Viewer)'
        };
        const roleDisplay = roleMap[otherRoleName] || otherRoleName;

        const messagesWithAttachments = messages.map(msg => {
          const atts = db.chatAttachments.filter(att => att.messageId === msg.id);
          return {
            ...msg,
            sender: msg.senderId === currentUser.id ? 'me' : 'other',
            attachments: atts
          };
        });

        return {
          id: convoKey,
          otherUser: {
            id: otherUser.id,
            name: otherUser.name,
            email: otherUser.email
          },
          name: otherUser.name,
          role: roleDisplay,
          initials,
          avatarColor,
          status: otherUser.status === 'active' ? 'online' : 'away',
          messages: messagesWithAttachments
        };
      });

    // Sort: threads with messages first, and most recent messages first
    conversations.sort((a, b) => {
      const lastA = a.messages[a.messages.length - 1]?.createdAt || '';
      const lastB = b.messages[b.messages.length - 1]?.createdAt || '';
      return lastB.localeCompare(lastA);
    });

    res.json(conversations);
  });

  // 2. Get messages for a given conversation
  app.get('/api/chat/messages/:conversationId', (req, res) => {
    const { conversationId } = req.params;
    let userObj = resolveUserFromRequest(req);
    if (!userObj) {
      userObj = db.users.find(u => u.id === 'usr-admin');
    }
    if (!userObj) {
      return res.status(401).json({ error: 'Chưa đăng nhập.' });
    }
    const currentUser = userObj;

    const messages = db.chatMessages.filter(m => m.conversationId === conversationId);
    messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    const messagesWithAttachments = messages.map(msg => {
      const atts = db.chatAttachments.filter(att => att.messageId === msg.id);
      return {
        ...msg,
        sender: msg.senderId === currentUser.id ? 'me' : 'other',
        attachments: atts
      };
    });

    res.json(messagesWithAttachments);
  });

  // 3. Post a message (optionally associating attachmentIds)
  app.post('/api/chat/messages', (req, res) => {
    const { conversationId, content, attachmentIds } = req.body;
    let userObj = resolveUserFromRequest(req);
    if (!userObj) {
      userObj = db.users.find(u => u.id === 'usr-admin');
    }
    if (!userObj) {
      return res.status(401).json({ error: 'Chưa đăng nhập.' });
    }
    const currentUser = userObj;

    const now = new Date();
    const formattedTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const messageId = `msg-${Date.now()}-${Math.random().toString(36).substring(4)}`;

    const newMessage = {
      id: messageId,
      conversationId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderEmail: currentUser.email,
      content: (content || '').trim(),
      timestamp: formattedTime,
      createdAt: now.toISOString()
    };

    db.chatMessages.push(newMessage);

    // Bind dynamic attachments
    if (attachmentIds && Array.isArray(attachmentIds)) {
      attachmentIds.forEach(id => {
        const att = db.chatAttachments.find(a => a.id === id);
        if (att) {
          att.messageId = messageId;
        }
      });
    }

    const attachments = db.chatAttachments.filter(a => a.messageId === messageId);
    const resultMsg = {
      ...newMessage,
      sender: 'me',
      attachments
    };

    res.status(201).json(resultMsg);

    // Simulate replying action for simulation flow
    const parts = conversationId.split('--');
    const recipientId = parts.find(p => p !== currentUser.id);
    if (recipientId && recipientId !== 'usr-admin') {
      setTimeout(() => {
        const replyPool: Record<string, string[]> = {
          'usr-manager-1': [
            'Hệ thống đã nhận được tin nhắn và file hoàn chỉnh. Tôi đang xem qua đây.',
            'Cảm ơn! File báo cáo rất cụ thể. Tôi sẽ phản hồi lại ý kiến sau mười phút.',
            'Tôi đã tải và lưu file đính kèm này. Cảm ơn nhé!'
          ],
          'usr-analyst-1': [
            'Đã rõ thưa anh. Để em kiểm tra kỹ thông số rủi ro trong file mẫu em gửi.',
            'Em nhận được file rồi ạ. Em đang cập nhật thông tin này vào báo cáo phân tích.',
            'Dạ vâng sếp, em đang kiểm tra đối soát ngay đây!'
          ],
          'usr-hr': [
            'Cảm ơn anh. Tôi đã lưu tài liệu tuyển dụng/ứng viên này vào hệ thống của phòng HR.',
            'HS ứng phẩm rất tốt gởi trong tin nhắn này. Tôi sẽ gửi lịch phỏng vấn sớm nhất.',
            'Chào sếp, phòng HR đã ghi nhận đề xuất phân bổ nhân lượng này.'
          ]
        };

        const replies = replyPool[recipientId] || ['Tôi đã nhận được tin nhắn và tài liệu đính kèm.', 'Cảm ơn bạn đã phản hồi!', 'Ok, tôi đã thấy thông tin.'];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];

        const replyDate = new Date();
        const stamp = `${String(replyDate.getHours()).padStart(2, '0')}:${String(replyDate.getMinutes()).padStart(2, '0')}`;
        const replyId = `msg-reply-${Date.now()}-${Math.random().toString(36).substring(4)}`;

        const otherUserObj = db.users.find(u => u.id === recipientId);
        if (otherUserObj) {
          const autoReplyMsg = {
            id: replyId,
            conversationId,
            senderId: otherUserObj.id,
            senderName: otherUserObj.name,
            senderEmail: otherUserObj.email,
            content: randomReply,
            timestamp: stamp,
            createdAt: replyDate.toISOString()
          };
          db.chatMessages.push(autoReplyMsg);
        }
      }, 1500);
    }
  });

  // 4. File uploads for chat messages (Local storage served in backend)
  app.post('/api/chat/upload', (req, res) => {
    let userObj = resolveUserFromRequest(req);
    if (!userObj) {
      userObj = db.users.find(u => u.id === 'usr-admin');
    }
    if (!userObj) {
      return res.status(401).json({ error: 'Chưa đăng nhập.' });
    }

    uploadChatFile.single('file')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'Không tìm thấy file nào được gửi.' });
      }

      const file = req.file;
      const isImg = file.mimetype.startsWith('image/');
      const isDoc = file.mimetype.includes('pdf') ||
                   file.mimetype.includes('word') ||
                   file.mimetype.includes('document') ||
                   file.mimetype.includes('excel') ||
                   file.mimetype.includes('sheet') ||
                   file.mimetype.includes('powerpoint') ||
                   file.mimetype.includes('presentation');

      const fileType = isImg ? 'image' : (isDoc ? 'document' : 'other');
      const attachmentId = `att-${Date.now()}-${Math.random().toString(36).substring(4)}`;
      
      let thumbnailUrl: string | undefined = undefined;

      if (isImg) {
        const thumbFilename = `thumb-${file.filename}`;
        const thumbPath = path.join(chatUploadsDir, thumbFilename);
        try {
          // Sharp image resize with cover mapping
          await sharp(file.path)
            .resize(120, 120, { fit: 'cover' })
            .toFile(thumbPath);
          thumbnailUrl = `/api/chat/files/${thumbFilename}`;
        } catch (sharpError) {
          console.error('Sharp resizing failed, falling back to original attachment', sharpError);
          thumbnailUrl = `/api/chat/files/${file.filename}`;
        }
      }

      const newAttachment = {
        id: attachmentId,
        fileName: file.originalname,
        fileUrl: `/api/chat/files/${file.filename}`,
        fileSize: file.size,
        mimeType: file.mimetype,
        fileType: fileType as 'image' | 'document' | 'other',
        thumbnailUrl,
        createdAt: new Date().toISOString()
      };

      db.chatAttachments.push(newAttachment);
      res.status(201).json(newAttachment);
    });
  });

  // 5. Serving static attachments and thumbnails
  app.get('/api/chat/files/:filename', (req, res) => {
    const filePath = path.join(chatUploadsDir, req.params.filename);
    if (fs.existsSync(filePath)) {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      
      // Resolve correct Content-Type based on extension for reliable inline rendering
      const ext = path.extname(filePath).toLowerCase();
      let mimeType = 'application/octet-stream';
      if (ext === '.png') mimeType = 'image/png';
      else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
      else if (ext === '.gif') mimeType = 'image/gif';
      else if (ext === '.pdf') mimeType = 'application/pdf';
      else if (ext === '.txt') mimeType = 'text/plain';

      res.setHeader('Content-Type', mimeType);
      res.sendFile(filePath);
    } else {
      res.status(404).send('Không tìm thấy tệp tin được yêu cầu trên server.');
    }
  });

  // 6. Download files with formal downloads mapping
  app.get('/api/chat/download/:attachmentId', (req, res) => {
    const att = db.chatAttachments.find(a => a.id === req.params.attachmentId);
    if (!att) {
      return res.status(404).send('Không tìm thấy cấu hình file đính kèm này.');
    }
    const realFilename = path.basename(att.fileUrl);
    const filePath = path.join(chatUploadsDir, realFilename);
    
    if (fs.existsSync(filePath)) {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Content-Type', att.mimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(att.fileName)}"`);
      res.download(filePath, att.fileName);
    } else {
      res.status(404).send('Bản vật lý của file đính kèm không tồn tại trên server.');
    }
  });

  // 7. Serves thumbnails specifically
  app.get('/api/chat/thumbnail/:attachmentId', (req, res) => {
    const att = db.chatAttachments.find(a => a.id === req.params.attachmentId);
    if (!att) {
      return res.status(404).send('Không tìm thấy ảnh thu nhỏ.');
    }
    const realFilename = att.thumbnailUrl ? path.basename(att.thumbnailUrl) : path.basename(att.fileUrl);
    const filePath = path.join(chatUploadsDir, realFilename);
    
    if (fs.existsSync(filePath)) {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.sendFile(filePath);
    } else {
      res.status(404).send('Ảnh thu nhỏ đã bị xóa.');
    }
  });
  // =================================================================

  // 2. Candidate (HR) Endpoints - Secured via requirePermission
  // Get list of candidates
  app.get('/api/candidates', requirePermission('candidate', 'read'), (req, res) => {
    const { status } = req.query;
    const userObj = (req as any).user;
    let list = db.candidates;
    if (status) {
      list = list.filter(c => c.status === status);
    }

    logAudit(userObj.id, 'VIEW_CANDIDATES_LIST', 'CANDIDATE', undefined, {
      description: `Xem danh sách ứng viên (Filter status: ${status || 'tất cả'})`
    });

    res.json(list);
  });

  // Get single candidate detail
  app.get('/api/candidates/:id', requirePermission('candidate', 'read'), (req, res) => {
    const { id } = req.params;
    const userObj = (req as any).user;

    const candidate = db.candidates.find(c => c.id === id);
    if (!candidate) {
      return res.status(404).json({ error: 'Không tìm thấy ứng viên.' });
    }

    logAudit(userObj.id, 'VIEW_CANDIDATE_DETAIL', 'CANDIDATE', id, {
      description: `Xem thông tin chi tiết ứng viên: ${candidate.fullName}`
    });

    res.json(candidate);
  });

  // Approved Candidate -> Creates User
  app.post('/api/candidates/:id/approve', requirePermission('candidate', 'approve'), autoAudit('candidates'), (req, res) => {
    const { id } = req.params;
    const { role, projects } = req.body; // role: analyst or project_manager, projects: list of assigned projectids
    const userObj = (req as any).user;

    const candidateIndex = db.candidates.findIndex(c => c.id === id);
    if (candidateIndex === -1) {
      return res.status(404).json({ error: 'Không tìm thấy ứng viên.' });
    }

    const candidate = db.candidates[candidateIndex];
    if (candidate.status !== 'pending') {
      return res.status(400).json({ error: 'Ứng viên này đã được xử lý từ trước.' });
    }

    // Step 1: Update status of application
    db.candidates[candidateIndex] = {
      ...candidate,
      status: 'approved',
      processedBy: userObj.id,
      processedAt: new Date().toISOString()
    };

    // Step 2: Create user credentials
    const userId = 'usr-' + Math.random().toString(36).substring(5);
    const assignedProjects = Array.isArray(projects) ? projects : ['project-v-capital'];
    const tempPassword = 'pass' + Math.floor(Math.random() * 900 + 100);

    const newUser: any = {
      id: userId,
      name: candidate.fullName,
      email: candidate.email,
      password: tempPassword,
      status: 'active' as const,
      failedLoginAttempts: 0,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);

    // Register Role
    const resolvedRoleName = (role === 'project_manager' || role === 'analyst') ? role : 'analyst';
    const matchedRoleObj = db.roles.find(r => r.name === resolvedRoleName);
    if (matchedRoleObj) {
      db.userRoles.push({
        userId,
        roleId: matchedRoleObj.id,
        assignedBy: userObj.id,
        assignedAt: new Date().toISOString()
      });
    }

    // Step 3: Register assignments for the projects
    assignedProjects.forEach(projId => {
      db.assignments.push({
        userId: userId,
        projectId: projId,
        roleInProject: resolvedRoleName === 'project_manager' ? 'manager' : 'analyst',
        assignedBy: userObj.id,
        assignedAt: new Date().toISOString()
      });
    });

    // Step 4: Audit Log
    logAudit(userObj.id, 'APPROVE_CANDIDATE', 'CANDIDATE', id, {
      description: `Đã duyệt ứng viên ${candidate.fullName} lên chức danh ${role.toUpperCase()}. Đã gán các dự án: ${assignedProjects.join(', ')}.`,
      tempPassword: tempPassword,
      assignedUserId: userId
    });

    res.json({
      success: true,
      message: `Ứng viên đã được chấp nhận và lập tài khoản cho nhân sự thành công.`,
      user: {
        id: userId,
        name: newUser.name,
        email: newUser.email,
        password: tempPassword,
        role: resolvedRoleName
      }
    });
  });

  // Reject Candidate
  app.post('/api/candidates/:id/reject', requirePermission('candidate', 'reject'), autoAudit('candidates'), (req, res) => {
    const { id } = req.params;
    const { rejectionReason } = req.body;
    const userObj = (req as any).user;

    const candidateIndex = db.candidates.findIndex(c => c.id === id);
    if (candidateIndex === -1) {
      return res.status(404).json({ error: 'Không tìm thấy ứng viên.' });
    }

    const candidate = db.candidates[candidateIndex];

    db.candidates[candidateIndex] = {
      ...candidate,
      status: 'rejected',
      rejectionReason: rejectionReason || 'Chưa đáp ứng tiêu chí xét tuyển chuyên môn.',
      processedBy: userObj.id,
      processedAt: new Date().toISOString()
    };

    logAudit(userObj.id, 'REJECT_CANDIDATE', 'CANDIDATE', id, {
      description: `Từ chối hồ sơ ứng viên ${candidate.fullName}. Lý do: ${rejectionReason || 'Chưa đáp ứng tiêu chí.'}`
    });

    res.json({
      success: true,
      message: `Đã từ chối ứng viên thành công.`
    });
  });

  // 3. Project Management Endpoints (Requires proper asset permission mapping or project access checks)
  app.get('/api/projects', (req, res) => {
    const user = resolveUserFromRequest(req);
    
    if (!user) {
      return res.json(db.projects);
    }

    logAudit(user.id, 'VIEW_PROJECTS', 'PROJECT', undefined, {
      description: `Xem danh sách dự án ủy thác.`
    });

    if (user.roles.includes('admin')) {
      return res.json(db.projects);
    } else {
      const assignedIds = db.assignments.filter(a => a.userId === user.id).map(a => a.projectId);
      const filtered = db.projects.filter(p => assignedIds.includes(p.id));
      return res.json(filtered);
    }
  });

  app.post('/api/projects', requirePermission('asset', 'create'), (req, res) => {
    const { code, name, description, status, staffAssignments } = req.body;
    const userObj = (req as any).user;

    if (!name || !code) {
      return res.status(400).json({ error: 'Tên và mã dự án là bắt buộc.' });
    }

    const exists = db.projects.some(p => p.id === 'project-' + code.toLowerCase() || p.code === code);
    if (exists) {
      return res.status(400).json({ error: 'Mã dự án này đã tồn tại.' });
    }

    const newProject = {
      id: 'project-' + code.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      code,
      name,
      description: description || 'Dự án mới thành lập.',
      status: status || 'active',
      createdAt: new Date().toISOString()
    };

    db.projects.unshift(newProject);

    if (staffAssignments && Array.isArray(staffAssignments)) {
      staffAssignments.forEach(sa => {
        db.assignments.push({
          userId: sa.staffId,
          projectId: newProject.id,
          roleInProject: sa.roleInProject || 'analyst',
          assignedBy: userObj.id,
          assignedAt: new Date().toISOString()
        });

        db.projectAssignmentHistory.unshift({
          id: 'hist-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
          projectId: newProject.id,
          staffId: sa.staffId,
          partnerId: null,
          action: 'ADD',
          previousRole: null,
          newRole: sa.roleInProject || 'analyst',
          reason: 'Phân công ban đầu khi khởi tạo dự án.',
          changedBy: userObj.id,
          changedAt: new Date().toISOString()
        });
      });
    }

    logAudit(userObj.id, 'CREATE_PROJECT', 'PROJECT', newProject.id, {
      description: `Khởi tạo dự án mới: ${name} (${code})`
    });

    res.json(newProject);
  });

  // Create project assignments - Limit strictly to admin users via custom verification or admin perm
  app.get('/api/project-assignments', requirePermission('asset', 'create'), (req, res) => {
    const userObj = (req as any).user;
    if (userObj.roles.includes('admin')) {
      const fullList = db.assignments.map(a => {
        const staffUser = db.users.find(us => us.id === a.userId);
        const proj = db.projects.find(p => p.id === a.projectId);
        return {
          ...a,
          userName: staffUser ? staffUser.name : 'Nhân sự',
          userEmail: staffUser ? staffUser.email : '',
          projectName: proj ? proj.name : 'Dự án'
        };
      });
      return res.json(fullList);
    }
    res.json([]);
  });

  // Get project assignment histories
  app.get('/api/project-assignments/history', requirePermission('asset', 'create'), (req, res) => {
    const resolved = db.projectAssignmentHistory.map(h => {
      const project = db.projects.find(p => p.id === h.projectId);
      const staff = db.users.find(u => u.id === h.staffId);
      const partner = db.partners.find(pt => pt.id === h.partnerId);
      const actor = db.users.find(u => u.id === h.changedBy);
      return {
        ...h,
        projectName: project ? project.name : 'Dự án khác',
        staffName: staff ? staff.name : (partner ? partner.name : null),
        staffEmail: staff ? staff.email : (partner ? 'Đối tác bảo mật' : null),
        changedByName: actor ? actor.name : 'Hệ thống Admin'
      };
    });
    res.json(resolved);
  });

  app.post('/api/project-assignments', requirePermission('asset', 'create'), (req, res) => {
    const { userId, projectId, roleInProject, reason } = req.body;
    const userObj = (req as any).user;

    if (!userObj.roles.includes('admin') && !userObj.roles.includes('project_manager')) {
      return res.status(403).json({ error: 'Chỉ có Quản trị viên và Quản lý dự án mới có quyền gán dự án.' });
    }

    if (!userId || !projectId) {
      return res.status(400).json({ error: 'Thiếu parameters.' });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({ error: 'Yêu cầu điền lý do thay đổi phân công nhân sự.' });
    }

    const exists = db.assignments.some(a => a.userId === userId && a.projectId === projectId);
    if (exists) {
      return res.status(400).json({ error: 'Nhân sự đã được phân công dự án này.' });
    }

    const targetRole = roleInProject || 'analyst';

    db.assignments.push({
      userId,
      projectId,
      roleInProject: targetRole,
      assignedAt: new Date().toISOString()
    });

    // Record to project assignment history
    db.projectAssignmentHistory.unshift({
      id: 'hist-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      projectId,
      staffId: userId,
      partnerId: null,
      action: 'ADD',
      previousRole: null,
      newRole: targetRole,
      reason: reason.trim(),
      changedBy: userObj.id,
      changedAt: new Date().toISOString()
    });

    const staffUser = db.users.find(u => u.id === userId);
    const staffName = staffUser ? staffUser.name : 'Nhân viên';
    const proj = db.projects.find(p => p.id === projectId);
    const projName = proj ? proj.name : 'dự án';

    logAudit(userObj.id, 'ASSIGN_STAFF_PROJECT', 'PROJECT', projectId, {
      description: `Phân công nhân viên ${staffName} vào dự án ${projName} với vai trò ${targetRole.toUpperCase()}. Lý do: ${reason.trim()}`
    });

    res.json({ success: true, message: `Phân công dự án thành công.` });
  });

  // Edit staff role in project
  app.put('/api/project-assignments/:userId/:projectId', requirePermission('asset', 'create'), (req, res) => {
    const { userId, projectId } = req.params;
    const { roleInProject, reason } = req.body;
    const userObj = (req as any).user;

    if (!userObj.roles.includes('admin') && !userObj.roles.includes('project_manager')) {
      return res.status(403).json({ error: 'Chỉ có Quản trị viên và Quản lý dự án mới có quyền cập nhật phân công.' });
    }
    if (!roleInProject) {
      return res.status(400).json({ error: 'Mục tiêu vai trò mới không thể để trống.' });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({ error: 'Cung cấp lý do thay đổi vai trò là bắt buộc.' });
    }

    const assignment = db.assignments.find(a => a.userId === userId && a.projectId === projectId);
    if (!assignment) {
      return res.status(404).json({ error: 'Không tìm thấy phân công nhân sự tương ứng.' });
    }

    const prevRole = assignment.roleInProject;
    assignment.roleInProject = roleInProject;

    // Logging history
    db.projectAssignmentHistory.unshift({
      id: 'hist-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      projectId,
      staffId: userId,
      partnerId: null,
      action: 'UPDATE_ROLE',
      previousRole: prevRole,
      newRole: roleInProject,
      reason: reason.trim(),
      changedBy: userObj.id,
      changedAt: new Date().toISOString()
    });

    const staffUser = db.users.find(u => u.id === userId);
    const staffName = staffUser ? staffUser.name : 'Nhân viên';
    const proj = db.projects.find(p => p.id === projectId);
    const projName = proj ? proj.name : 'dự án';

    logAudit(userObj.id, 'UPDATE_ROLE_STAFF_PROJECT', 'PROJECT', projectId, {
      description: `Thay đổi vai trò nhân sự ${staffName} trong dự án ${projName} từ ${prevRole.toUpperCase()} sang ${roleInProject.toUpperCase()}. Lý do: ${reason.trim()}`
    });

    res.json({ success: true, message: 'Cập nhật vai trò thành công.' });
  });

  app.delete('/api/project-assignments/:userId/:projectId', requirePermission('asset', 'create'), (req, res) => {
    const { userId, projectId } = req.params;
    const reason = req.query.reason || req.body.reason || 'Sự điều chuyển phòng ban từ Quản trị viên.';
    const userObj = (req as any).user;

    if (!userObj.roles.includes('admin') && !userObj.roles.includes('project_manager')) {
      return res.status(403).json({ error: 'Chỉ có Quản trị viên và Quản lý dự án mới có quyền gỡ phân công.' });
    }

    const assignmentIndex = db.assignments.findIndex(a => a.userId === userId && a.projectId === projectId);
    if (assignmentIndex === -1) {
      return res.status(404).json({ error: 'Không tìm thấy phân công phù hợp.' });
    }

    const assignment = db.assignments[assignmentIndex];
    db.assignments.splice(assignmentIndex, 1);

    // Logging history
    db.projectAssignmentHistory.unshift({
      id: 'hist-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      projectId,
      staffId: userId,
      partnerId: null,
      action: 'REMOVE',
      previousRole: assignment.roleInProject,
      newRole: null,
      reason: typeof reason === 'string' ? reason.trim() : 'Sự điều chuyển phòng ban từ Quản trị viên.',
      changedBy: userObj.id,
      changedAt: new Date().toISOString()
    });

    const staffUser = db.users.find(u => u.id === userId);
    const staffName = staffUser ? staffUser.name : 'Nhân viên';
    const proj = db.projects.find(p => p.id === projectId);
    const projName = proj ? proj.name : 'Dự án';

    logAudit(userObj.id, 'REMOVE_STAFF_PROJECT', 'PROJECT', projectId, {
      description: `Gỡ bỏ phân công nhân viên ${staffName} khỏi dự án ${projName}. Lý do: ${reason}`
    });

    res.json({ success: true, message: `Đã rút phân nhiệm dự án của nhân viên.` });
  });

  // Project Handover Endpoint
  app.post('/api/projects/:projectId/handover', requirePermission('asset', 'create'), (req, res) => {
    const { projectId } = req.params;
    const { handoverToTeam, handoverToPartnerId, handoverNote } = req.body;
    const userObj = (req as any).user;

    if (!userObj.roles.includes('admin')) {
      return res.status(403).json({ error: 'Chỉ quản trị viên mới có quyền bàn giao dự án.' });
    }
    if (!handoverNote || !handoverNote.trim()) {
      return res.status(400).json({ error: 'Vui lòng cung cấp nội dung ghi chú (Biên bản bàn giao).' });
    }

    const project = db.projects.find(p => p.id === projectId);
    if (!project) {
      return res.status(404).json({ error: 'Không tìm thấy dự án được yêu cầu.' });
    }

    // Gán dữ liệu bàn giao (Handover properties)
    project.handoverToTeam = handoverToTeam || null;
    project.handoverToPartnerId = handoverToPartnerId || null;
    project.handoverNote = handoverNote.trim();
    project.handoverAt = new Date().toISOString();
    project.handoverBy = userObj.id;

    // Optional: flag assignments on this project as marked, or clean them as requested
    // "đối tác (partner) bên ngoài... đánh dấu là inactive" -> We can delete them from active list
    // but the history captures it. Let's delete current active staff assignments on this project
    // so they are marked as inactive / removed for clean UI.
    const originalAssignments = db.assignments.filter(a => a.projectId === projectId);
    db.assignments = db.assignments.filter(a => a.projectId !== projectId);

    originalAssignments.forEach(as => {
      db.projectAssignmentHistory.unshift({
        id: 'hist-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
        projectId,
        staffId: as.userId,
        partnerId: null,
        action: 'REMOVE',
        previousRole: as.roleInProject,
        newRole: null,
        reason: `Bàn giao dự án: Chuyển quyền quản lý sang ${handoverToTeam ? 'Team ' + handoverToTeam : 'Đối tác ngoài'}.`,
        changedBy: userObj.id,
        changedAt: new Date().toISOString()
      });
    });

    // Record history of the Handover action itself
    db.projectAssignmentHistory.unshift({
      id: 'hist-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      projectId,
      staffId: null,
      partnerId: handoverToPartnerId || null,
      action: 'HANDOVER',
      previousRole: null,
      newRole: null,
      reason: `Bàn giao dự án ${project.name} rẽ hướng sang: ${handoverToTeam ? 'Team ' + handoverToTeam : 'Đối tác liên thông'}. Ghi chú: ${handoverNote.trim()}`,
      changedBy: userObj.id,
      changedAt: new Date().toISOString()
    });

    const partnerName = handoverToPartnerId ? (db.partners.find(p => p.id === handoverToPartnerId)?.name || 'Đối tác ngoài') : '';

    logAudit(userObj.id, 'PROJECT_HANDOVER', 'PROJECT', projectId, {
      description: `Bàn giao dự án ${project.name} cho ${handoverToTeam ? 'Team ' + handoverToTeam : 'đối tác ' + partnerName}. Biên bản: ${handoverNote.trim()}`
    });

    res.json({ success: true, message: 'Bàn giao dự án hoàn tất.' });
  });

  // 4. Audit Log Viewer API - Compliance logs
  app.get('/api/audit-logs', requirePermission('audit', 'read'), (req, res) => {
    const { limit, action, search } = req.query;
    let logs = [...db.auditLogs];

    if (action && typeof action === 'string' && action !== 'all') {
      logs = logs.filter(l => l.action === action);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      logs = logs.filter(l => 
        (l.userName || '').toLowerCase().includes(q) || 
        (l.action || '').toLowerCase().includes(q)
      );
    }

    const maxLimit = limit ? parseInt(limit as string) : 100;
    res.json(logs.slice(0, maxLimit));
  });

  // Client-Side action tracker logging to server
  app.post('/api/audit-logs/log', (req, res) => {
    const { userId, action, targetType, targetId, details } = req.body;
    if (!userId || !action) {
      return res.status(400).json({ error: 'Thiếu tham số ghi log.' });
    }

    logAudit(userId, action, targetType || 'SYSTEM', targetId, details || {});
    res.json({ success: true });
  });

  // 5. Assets (Tài sản) CRUD Endpoints
  // Get list of assets with project filtering
  app.get('/api/assets', requirePermission('asset', 'read', { requireProjectAccess: true }), filterByProject(), (req, res) => {
    const filterCondition = (req as any).filterCondition;
    let list = db.assets.filter(item => !item.deletedAt);
    
    // Server-side project segregation logic
    if (filterCondition && filterCondition.project_id) {
      list = list.filter(item => {
        // Match project associations: either assigned to current project list or unassigned (general access)
        return !item.projectId || filterCondition.project_id.includes(item.projectId);
      });
    }

    const userObj = (req as any).user;
    logAudit(userObj.id, 'VIEW_ASSETS', 'ASSET', undefined, {
      description: 'Xem danh sách toàn bộ tài sản doanh nghiệp & gia tộc.'
    });

    res.json(list);
  });

  // Get single asset
  app.get('/api/assets/:id', requirePermission('asset', 'read', { requireProjectAccess: true }), (req, res) => {
    const userObj = (req as any).user;
    const item = db.assets.find(x => x.id === req.params.id && !x.deletedAt);
    if (!item) return res.status(404).json({ error: 'Không tìm thấy tài sản.' });

    logAudit(userObj.id, 'VIEW_ASSET_DETAIL', 'ASSET', req.params.id, {
      description: `Xem chi tiết tài sản: ${item.name}`
    });

    res.json(item);
  });

  // Create asset with backend-enforced financial audits
  app.post('/api/assets', requirePermission('asset', 'create', { requireProjectAccess: true }), autoAudit('assets'), (req, res) => {
    const userObj = (req as any).user;
    const { name, type, value, noi, loanBalance, collateralValue, ...rest } = req.body;
    const loanBal = parseFloat(loanBalance) || 0;
    const colVal = parseFloat(collateralValue) || value || 1; 
    const assetVal = parseFloat(value) || 0;
    const assetNoi = parseFloat(noi) || 0;

    // Financial calculations: LTV & DSCR formulas called on backend on save (guarantee integrity)
    const ltv = colVal > 0 ? (loanBal / colVal) * 100 : 0;
    const debtService = parseFloat(rest.debtService) || (loanBal * 0.08); 
    const dscr = debtService > 0 ? (assetNoi / debtService) : 1.5;

    const newAsset = {
      id: 'ASSET-' + Math.floor(Math.random() * 9000 + 1000) + '-VN',
      name,
      type: type || 'Bất động sản',
      typeLabel: (type || 'Bất động sản').toUpperCase(),
      value: assetVal,
      noi: assetNoi,
      loanBalance: loanBal,
      collateralValue: colVal,
      ltv: parseFloat(ltv.toFixed(2)),
      dscr: parseFloat(dscr.toFixed(2)),
      growth6M: parseFloat(rest.growth6M) || 5.0,
      status: rest.status || 'Sinh lời',
      statusColor: rest.statusColor || 'emerald',
      owner: rest.owner || 'Gia tộc Lê',
      ownerTaxId: rest.ownerTaxId || '0101XXXXXX',
      location: rest.location || 'Việt Nam',
      riskRating: rest.riskRating || 25,
      riskLevel: rest.riskLevel || 'Thấp',
      riskDetails: rest.riskDetails || 'Đã kiểm tra sơ bộ pháp lý.',
      legalVerified: true,
      financials: {
        monthlyInflow: Math.floor(assetVal * 0.005),
        monthlyOutflow: Math.floor(assetVal * 0.0005),
        netProfit: Math.floor(assetVal * 0.0045),
        netYield: parseFloat(rest.growth6M) || 5.2
      },
      team: rest.team || [
        { role: 'CHUYÊN VIÊN THEO DÕI', name: 'Lê Minh Anh', details: 'Senior Specialist', initials: 'MA', avatarBg: 'bg-teal-600' }
      ],
      vaultFiles: rest.vaultFiles || [],
      ...rest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj.id,
      updatedBy: userObj.id
    };

    db.assets.push(newAsset);

    logAudit(userObj.id, 'CREATE_ASSET', 'ASSET', newAsset.id, {
      description: `Tạo mới tài sản: ${name} (Trị giá: ${assetVal.toLocaleString()} VND. LTV: ${ltv.toFixed(1)}%, DSCR: ${dscr.toFixed(2)}x)`,
      body: req.body
    });

    res.json(newAsset);
  });

  // Update asset with formulas audit log
  app.put('/api/assets/:id', requirePermission('asset', 'update', { requireProjectAccess: true }), autoAudit('assets'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.assets.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy tài sản.' });

    const current = db.assets[idx];
    const { name, type, value, noi, loanBalance, collateralValue, ...rest } = req.body;

    const loanBal = loanBalance !== undefined ? parseFloat(loanBalance) : current.loanBalance;
    const colVal = collateralValue !== undefined ? parseFloat(collateralValue) : current.collateralValue;
    const assetVal = value !== undefined ? parseFloat(value) : current.value;
    const assetNoi = noi !== undefined ? parseFloat(noi) : current.noi;

    const ltv = colVal > 0 ? (loanBal / colVal) * 100 : 0;
    const debtService = parseFloat(rest.debtService) || (loanBal * 0.08); 
    const dscr = debtService > 0 ? (assetNoi / debtService) : 1.5;

    const updated = {
      ...current,
      name: name || current.name,
      type: type || current.type,
      typeLabel: (type || current.type || '').toUpperCase(),
      value: assetVal,
      noi: assetNoi,
      loanBalance: loanBal,
      collateralValue: colVal,
      ltv: parseFloat(ltv.toFixed(2)),
      dscr: parseFloat(dscr.toFixed(2)),
      ...rest,
      updatedAt: new Date().toISOString(),
      updatedBy: userObj.id
    };

    db.assets[idx] = updated;

    logAudit(userObj.id, 'UPDATE_ASSET', 'ASSET', current.id, {
      description: `Cập nhật tài sản: ${updated.name} (LTV: ${ltv.toFixed(1)}%, DSCR: ${dscr.toFixed(2)}x)`,
      body: req.body
    });

    res.json(updated);
  });

  // Soft Delete asset
  app.delete('/api/assets/:id', requirePermission('asset', 'delete', { requireProjectAccess: true }), autoAudit('assets'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.assets.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy tài sản.' });

    db.assets[idx].deletedAt = new Date().toISOString();

    logAudit(userObj.id, 'DELETE_ASSET', 'ASSET', req.params.id, {
      description: `Xóa tài sản (Soft Delete): ${db.assets[idx].name}`
    });

    res.json({ success: true, message: 'Đã xóa tài sản thành công.' });
  });

  // 5.0 Asset Valuation Endpoints
  app.post('/api/assets/:id/valuations', requirePermission('asset', 'update'), (req, res) => {
    const { id } = req.params;
    const userObj = (req as any).user || { id: 'usr-admin' };
    const { valuation_date, value, valuation_method, notes } = req.body;

    if (!valuation_date || value === undefined || !valuation_method) {
      return res.status(400).json({ error: 'Thiếu thông tin định giá (ngày định giá, giá trị hoặc phương pháp).' });
    }

    const asset = db.assets.find(x => x.id === id && !x.deletedAt);
    if (!asset) {
      return res.status(404).json({ error: 'Không tìm thấy tài sản.' });
    }

    const parsedValue = parseFloat(value) || 0;
    const newValuation = {
      id: 'val-' + Math.random().toString(36).substring(4),
      asset_id: id,
      valuation_date,
      value: parsedValue,
      valuation_method,
      notes: notes || '',
      created_by: userObj.id || 'usr-admin',
      created_at: new Date().toISOString()
    };

    // Calculate latest valuations to see if this is the newest
    const valuationsForAsset = db.assetValuations.filter(v => v.asset_id === id);
    const isNewest = valuationsForAsset.every(v => v.valuation_date <= valuation_date);

    db.assetValuations.push(newValuation);

    if (isNewest) {
      // Calculate growth difference if there was a previous valuation
      const sortedValuations = [...valuationsForAsset].sort((a, b) => b.valuation_date.localeCompare(a.valuation_date));
      const previousValuation = sortedValuations[0];
      
      if (previousValuation) {
        const changePercent = ((parsedValue - previousValuation.value) / previousValuation.value) * 100;
        asset.growth6M = parseFloat(changePercent.toFixed(2));
      }
      
      asset.value = parsedValue;
      asset.current_value = parsedValue;
    }

    // Auto calculate AUM-based commissions
    try {
      runAutoCommissionCalculations('aum', parsedValue, `Định giá mới Tài sản ${id} (${asset.name})`, valuation_date);
    } catch (e) {
      console.error('Trigger commission for valuation failed:', e);
    }

    logAudit(userObj.id || 'usr-admin', 'CREATE_VALUATION', 'ASSET', id, {
      description: `Thêm định giá mới tài sản: ${parsedValue.toLocaleString('vi-VN')} VND, Phương pháp: ${valuation_method}`
    });

    res.status(201).json(newValuation);
  });

  app.get('/api/assets/:id/valuations', requirePermission('asset', 'read'), (req, res) => {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    let list = db.assetValuations.filter(v => v.asset_id === id);

    if (startDate) {
      list = list.filter(v => v.valuation_date >= String(startDate));
    }
    if (endDate) {
      list = list.filter(v => v.valuation_date <= String(endDate));
    }

    // Sort ascending by valuation_date for chart
    list.sort((a, b) => a.valuation_date.localeCompare(b.valuation_date));

    // Calculate dynamic percentage change compared to prior valuation
    const result = list.map((val, idx) => {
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

    res.json(result);
  });

  app.get('/api/assets/:id/valuations/latest', requirePermission('asset', 'read'), (req, res) => {
    const { id } = req.params;
    const list = db.assetValuations.filter(v => v.asset_id === id);

    if (list.length === 0) {
      const asset = db.assets.find(x => x.id === id && !x.deletedAt);
      if (!asset) {
        return res.status(404).json({ error: 'Không tìm thấy tài sản.' });
      }
      return res.json({
        asset_id: id,
        value: asset.value,
        valuation_date: new Date().toISOString().split('T')[0],
        valuation_method: 'initial',
        notes: 'Giá trị khởi tạo',
        percent_change: 0
      });
    }

    // Sort descending to find the latest
    list.sort((a, b) => b.valuation_date.localeCompare(a.valuation_date));
    const latest = list[0];

    // Calculate transition from second latest
    let percentChange = 0;
    if (list.length > 1) {
      const secondLatest = list[1];
      if (secondLatest.value > 0) {
        percentChange = parseFloat((((latest.value - secondLatest.value) / secondLatest.value) * 100).toFixed(2));
      }
    }

    res.json({
      ...latest,
      percent_change: percentChange
    });
  });

  // --- CASHFLOW SCHEDULES & FORECAST APIS ---

  // 1. Get all cashflow schedules for a specific asset
  app.get('/api/assets/:id/cashflows', requirePermission('asset', 'read'), (req, res) => {
    const { id } = req.params;
    const list = db.cashflowSchedules.filter(c => c.asset_id === id);
    list.sort((a, b) => a.transaction_date.localeCompare(b.transaction_date));
    res.json(list);
  });

  // 2. Create a new cashflow schedule for a specific asset
  app.post('/api/assets/:id/cashflows', requirePermission('asset', 'update'), autoAudit('assets'), (req, res) => {
    const { id } = req.params;
    const { transaction_date, type, expected_amount, actual_amount, category, notes } = req.body;
    
    if (!transaction_date || !type || expected_amount === undefined || !category) {
      return res.status(400).json({ error: 'Thiếu các trường bắt buộc: transaction_date, type, expected_amount, category' });
    }
    
    const item = {
      id: 'cf-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      asset_id: id,
      transaction_date,
      type,
      expected_amount: Number(expected_amount),
      actual_amount: actual_amount !== undefined && actual_amount !== null && actual_amount !== '' ? Number(actual_amount) : null,
      category,
      notes: notes || ''
    };
    
    db.cashflowSchedules.push(item);
    res.status(201).json(item);
  });

  // 3. Update an existing cashflow schedule
  app.put('/api/assets/:assetId/cashflows/:id', requirePermission('asset', 'update'), autoAudit('assets'), (req, res) => {
    const { assetId, id } = req.params;
    const index = db.cashflowSchedules.findIndex(c => c.id === id && c.asset_id === assetId);
    if (index === -1) {
      return res.status(404).json({ error: 'Không tìm thấy lịch trình dòng tiền cần cập nhật.' });
    }
    
    const { transaction_date, type, expected_amount, actual_amount, category, notes } = req.body;
    
    if (transaction_date) db.cashflowSchedules[index].transaction_date = transaction_date;
    if (type) db.cashflowSchedules[index].type = type;
    if (expected_amount !== undefined) db.cashflowSchedules[index].expected_amount = Number(expected_amount);
    
    if (actual_amount !== undefined) {
      db.cashflowSchedules[index].actual_amount = actual_amount !== null && actual_amount !== '' ? Number(actual_amount) : null;
    }
    
    if (category) db.cashflowSchedules[index].category = category;
    if (notes !== undefined) db.cashflowSchedules[index].notes = notes;
    
    res.json(db.cashflowSchedules[index]);
  });

  // 4. Delete an existing cashflow schedule
  app.delete('/api/assets/:assetId/cashflows/:id', requirePermission('asset', 'delete'), autoAudit('assets'), (req, res) => {
    const { assetId, id } = req.params;
    const index = db.cashflowSchedules.findIndex(c => c.id === id && c.asset_id === assetId);
    if (index === -1) {
      return res.status(404).json({ error: 'Không tìm thấy lịch trình dòng tiền.' });
    }
    db.cashflowSchedules.splice(index, 1);
    res.json({ success: true, message: 'Đã xóa lịch trình dòng tiền thành công.' });
  });

  // 5. API calculation forecast for YYYY-MM
  app.get('/api/assets/:id/cashflows/forecast', requirePermission('asset', 'read'), (req, res) => {
    const { id } = req.params;
    const list = db.cashflowSchedules.filter(c => c.asset_id === id);
    
    const monthsMap = {};
    
    list.forEach(item => {
      const monthStr = item.transaction_date.substring(0, 7); // "YYYY-MM"
      if (!monthsMap[monthStr]) {
        monthsMap[monthStr] = {
          month: monthStr,
          expectedInflow: 0,
          actualInflow: 0,
          expectedOutflow: 0,
          actualOutflow: 0,
          netExpected: 0,
          netActual: 0
        };
      }
      
      const amtExp = Number(item.expected_amount) || 0;
      const amtAct = item.actual_amount !== null ? (Number(item.actual_amount) || 0) : null;
      
      if (item.type === 'inflow') {
        monthsMap[monthStr].expectedInflow += amtExp;
        if (amtAct !== null) {
          monthsMap[monthStr].actualInflow += amtAct;
        }
      } else {
        monthsMap[monthStr].expectedOutflow += amtExp;
        if (amtAct !== null) {
          monthsMap[monthStr].actualOutflow += amtAct;
        }
      }
    });
    
    const sortedMonths = Object.values(monthsMap).sort((a: any, b: any) => a.month.localeCompare(b.month));
    
    sortedMonths.forEach((m: any) => {
      m.netExpected = m.expectedInflow - m.expectedOutflow;
      m.netActual = m.actualInflow - m.actualOutflow;
    });
    
    res.json({
      byMonth: sortedMonths,
      asset_id: id
    });
  });

  // 6. API Compare Expected vs Actual by category
  app.get('/api/assets/:id/cashflows/comparison', requirePermission('asset', 'read'), (req, res) => {
    const { id } = req.params;
    const list = db.cashflowSchedules.filter(c => c.asset_id === id);
    
    const categoriesMap = {};
    
    list.forEach(item => {
      const cat = item.category || 'Khác';
      if (!categoriesMap[cat]) {
        categoriesMap[cat] = {
          category: cat,
          expectedInflow: 0,
          actualInflow: 0,
          expectedOutflow: 0,
          actualOutflow: 0,
          variance: 0
        };
      }
      
      const amtExp = Number(item.expected_amount) || 0;
      const amtAct = item.actual_amount !== null ? (Number(item.actual_amount) || 0) : null;
      
      if (item.type === 'inflow') {
        categoriesMap[cat].expectedInflow += amtExp;
        if (amtAct !== null) categoriesMap[cat].actualInflow += amtAct;
      } else {
        categoriesMap[cat].expectedOutflow += amtExp;
        if (amtAct !== null) categoriesMap[cat].actualOutflow += amtAct;
      }
    });
    
    const comparisonList = Object.values(categoriesMap);
    comparisonList.forEach((c: any) => {
      const inflowVar = c.actualInflow - c.expectedInflow;
      const outflowVar = c.expectedOutflow - c.actualOutflow;
      c.variance = inflowVar + outflowVar;
    });
    
    res.json({
      byCategory: comparisonList,
      asset_id: id
    });
  });

  // 7. General Consolidated Cashflow Dashboard for all clients
  app.get('/api/cashflows/dashboard', requirePermission('client', 'read'), (req, res) => {
    const result = db.clients.map(client => {
      let clientAssetIds: string[] = [];
      if (client.id === 'elysium') {
        clientAssetIds = ['ASSET-8829-VN'];
      } else if (client.id === 'phi-long' || client.id === 'gia-toc-le') {
        clientAssetIds = ['ASSET-3129-VN'];
      } else if (client.id === 'vinh-thinh') {
        clientAssetIds = [];
      }
      
      const schedules = db.cashflowSchedules.filter(c => clientAssetIds.includes(c.asset_id));
      
      let expectedInflow = 0;
      let actualInflow = 0;
      let expectedOutflow = 0;
      let actualOutflow = 0;
      
      schedules.forEach(item => {
        const exp = Number(item.expected_amount) || 0;
        const act = item.actual_amount !== null ? (Number(item.actual_amount) || 0) : 0;
        
        if (item.type === 'inflow') {
          expectedInflow += exp;
          actualInflow += act;
        } else {
          expectedOutflow += exp;
          actualOutflow += act;
        }
      });
      
      return {
        clientId: client.id,
        clientName: client.name,
        clientCode: client.code,
        assetsCount: clientAssetIds.length,
        cashflowsCount: schedules.length,
        totals: {
          expectedInflow,
          actualInflow,
          expectedOutflow,
          actualOutflow,
          netExpected: expectedInflow - expectedOutflow,
          netActual: actualInflow - actualOutflow
        }
      };
    });
    
    res.json(result);
  });

  // Financial math helper for IRR (Internal Rate of Return)
  function calculateBackendIrr(values: number[], guess = 0.1): number {
    const maxIterations = 1000;
    const precision = 1e-7;
    let r = guess;
    for (let i = 0; i < maxIterations; i++) {
      let npv = 0;
      let dNpv = 0;
      for (let j = 0; j < values.length; j++) {
        const factor = Math.pow(1 + r, j);
        npv += values[j] / factor;
        dNpv -= j * values[j] / (factor * (1 + r));
      }
      if (Math.abs(dNpv) < 1e-12) break;
      const nextR = r - npv / dNpv;
      if (Math.abs(nextR - r) < precision) {
        if (!isNaN(nextR) && isFinite(nextR)) {
          return nextR * 12; // Annualized from monthly rate
        }
      }
      r = nextR;
    }
    
    // Secant Method fallback
    let r0 = guess;
    let r1 = r0 + 0.05;
    for (let i = 0; i < 50; i++) {
      let npv0 = 0;
      let npv1 = 0;
      for (let j = 0; j < values.length; j++) {
        npv0 += values[j] / Math.pow(1 + r0, j);
        npv1 += values[j] / Math.pow(1 + r1, j);
      }
      if (Math.abs(npv1 - npv0) < 1e-12) break;
      const r_next = r1 - npv1 * (r1 - r0) / (npv1 - npv0);
      if (Math.abs(r_next - r1) < precision) {
        if (!isNaN(r_next) && isFinite(r_next)) {
          return r_next * 12; // Annualized from monthly rate
        }
      }
      r0 = r1;
      r1 = r_next;
    }

    // Fallback simple growth approximation
    try {
      const startValObj = Math.abs(values[0]);
      const endValObj = values[values.length - 1];
      const cashSum = values.slice(1, -1).reduce((s, x) => s + x, 0);
      const growth = (endValObj - startValObj + cashSum) / (startValObj || 1);
      const months = Math.max(1, values.length - 1);
      return (growth / months) * 12;
    } catch (e) {
      return 0.124; // fallback 12.4%
    }
  }

  // Calculate ROI for an asset over specific range
  function calculateROI(assetId: string, fromDateStr: string, toDateStr: string): number {
    const asset = db.assets.find(a => a.id === assetId);
    if (!asset) return 0;

    const vals = db.assetValuations
      .filter(v => v.asset_id === assetId)
      .sort((a,b) => a.valuation_date.localeCompare(b.valuation_date));

    if (vals.length === 0) {
      const growthRate = asset.growth6M || 12.4;
      return growthRate;
    }

    // Get starting valuation
    let startValObj = vals.find(v => v.valuation_date >= fromDateStr);
    if (!startValObj) startValObj = vals[0];

    // Get ending valuation
    let endValObj = [...vals].reverse().find(v => v.valuation_date <= toDateStr);
    if (!endValObj) endValObj = vals[vals.length - 1];

    const startingValue = startValObj?.value || asset.value;
    const endingValue = endValObj?.value || asset.value;

    const cashflows = db.monthlyPnL.filter(p => p.assetId === assetId && p.month >= fromDateStr && p.month <= toDateStr);
    const totalCashflow = cashflows.reduce((sum, c) => sum + (c.cashflow || 0), 0);

    if (startingValue <= 0) return 0;
    const roi = ((endingValue - startingValue + totalCashflow) / startingValue) * 100;
    return parseFloat(roi.toFixed(2));
  }

  // IRR calculation from DB structures
  function calculateIRR(assetId: string, fromDateStr: string, toDateStr: string): number {
    const asset = db.assets.find(a => a.id === assetId);
    if (!asset) return 12.4; // default rate

    const vals = db.assetValuations
      .filter(v => v.asset_id === assetId)
      .sort((a,b) => a.valuation_date.localeCompare(b.valuation_date));

    if (vals.length === 0) {
      return asset.growth6M ? parseFloat((asset.growth6M * 1.15).toFixed(2)) : 13.82;
    }

    // starting valuation
    let startValObj = vals.find(v => v.valuation_date >= fromDateStr);
    if (!startValObj) startValObj = vals[0];

    // ending valuation
    let endValObj = [...vals].reverse().find(v => v.valuation_date <= toDateStr);
    if (!endValObj) endValObj = vals[vals.length - 1];

    const startingValue = startValObj.value;
    const endingValue = endValObj.value;

    const cashflowsList = db.monthlyPnL
      .filter(p => p.assetId === assetId && p.month >= fromDateStr && p.month <= toDateStr)
      .sort((a,b) => a.month.localeCompare(b.month));

    const values: number[] = [];
    values.push(-startingValue);
    cashflowsList.forEach(c => {
      values.push(c.cashflow || 0);
    });
    values.push(endingValue);

    const irrResult = calculateBackendIrr(values);
    return parseFloat((irrResult * 100).toFixed(2));
  }

  function getPeriodStartDate(period: string): string {
    const pLower = period.toLowerCase();
    if (pLower === 'mtd') {
      return '2026-06-01';
    } else if (pLower === 'qtd') {
      return '2026-04-01';
    }
    return '2026-01-01'; // default ytd
  }

  // Asset return performance indices API
  app.get('/api/assets/:id/returns', requirePermission('asset', 'read'), (req, res) => {
    const { id } = req.params;
    const period = (req.query.period as string) || 'ytd';
    const asset = db.assets.find(a => a.id === id && !a.deletedAt);
    if (!asset) {
      return res.status(404).json({ error: 'Không tìm thấy tài sản.' });
    }

    const startDate = getPeriodStartDate(period);
    const currentDate = '2026-06-17'; // current local date as of runtime

    const ytdStart = '2026-01-01';
    const qtdStart = '2026-04-01';
    const mtdStart = '2026-06-01';

    // Calculate individual metrics
    const ytd = calculateROI(id, ytdStart, currentDate);
    const qtd = calculateROI(id, qtdStart, currentDate);
    const mtd = calculateROI(id, mtdStart, currentDate);
    const roi = calculateROI(id, '2026-01-01', currentDate); // standard all-time equivalent ROI
    const irrVal = calculateIRR(id, '2026-01-01', currentDate);

    const period_return = period === 'mtd' ? mtd : period === 'qtd' ? qtd : ytd;

    res.json({
      assetId: id,
      name: asset.name,
      ytd,
      qtd,
      mtd,
      roi,
      irr: irrVal,
      period,
      period_return
    });
  });

  // Client Portfolio Returns API aggregated
  app.get('/api/portfolio/returns', requirePermission('client', 'read'), (req, res) => {
    const clientId = (req.query.clientId as string) || 'elysium';
    const period = (req.query.period as string) || 'ytd';

    // Resolve client assets
    let assetIds: string[] = [];
    if (clientId === 'vinh-thinh') {
      assetIds = ['ASSET-3129-VN'];
    } else if (clientId === 'elysium' || clientId === 'gia-toc-vinh-cuu---elysium-' || clientId === 'gia-toc-vinh-cuu' || clientId === 'elysium-family') {
      assetIds = ['ASSET-8829-VN'];
    } else if (clientId === 'phi-long') {
      assetIds = ['ASSET-3129-VN', 'ASSET-8829-VN'];
    } else {
      assetIds = ['ASSET-8829-VN', 'ASSET-3129-VN'];
    }

    const currentDate = '2026-06-17';
    const ytdStart = '2026-01-01';
    const qtdStart = '2026-04-01';
    const mtdStart = '2026-06-01';
    const activeStart = getPeriodStartDate(period);

    // Calculate aggregate portfolios returns weighted by value
    const assetsBreakdown = assetIds.map(aid => {
      const dbAsset = db.assets.find(a => a.id === aid);
      const name = dbAsset ? dbAsset.name : aid;
      
      const vYTD = calculateROI(aid, ytdStart, currentDate);
      const vQTD = calculateROI(aid, qtdStart, currentDate);
      const vMTD = calculateROI(aid, mtdStart, currentDate);
      const vROI = calculateROI(aid, ytdStart, currentDate);
      const vIRR = calculateIRR(aid, ytdStart, currentDate);

      return {
        assetId: aid,
        name,
        ytd: vYTD,
        qtd: vQTD,
        mtd: vMTD,
        roi: vROI,
        irr: vIRR,
        value: dbAsset ? dbAsset.value : 0
      };
    });

    const totalValue = assetsBreakdown.reduce((sum, a) => sum + a.value, 0) || 1;

    // Portfolio aggregate weighted returns
    let portYtd = 0;
    let portQtd = 0;
    let portMtd = 0;
    let portRoi = 0;
    let portIrr = 0;

    assetsBreakdown.forEach(a => {
      const weight = a.value / totalValue;
      portYtd += a.ytd * weight;
      portQtd += a.qtd * weight;
      portMtd += a.mtd * weight;
      portRoi += a.roi * weight;
      portIrr += a.irr * weight;
    });

    res.json({
      clientId,
      period,
      ytd: parseFloat(portYtd.toFixed(2)),
      qtd: parseFloat(portQtd.toFixed(2)),
      mtd: parseFloat(portMtd.toFixed(2)),
      roi: parseFloat(portRoi.toFixed(2)),
      irr: parseFloat(portIrr.toFixed(2)),
      period_return: parseFloat((period === 'mtd' ? portMtd : period === 'qtd' ? portQtd : portYtd).toFixed(2)),
      assets: assetsBreakdown
    });
  });
  app.post('/api/assets/:assetId/pnl', requirePermission('asset', 'update'), (req, res) => {
    const { assetId } = req.params;
    const { month, revenue, expense, cashflow, notes } = req.body;

    if (!month) {
      return res.status(400).json({ error: 'Thiếu tháng báo cáo.' });
    }

    const parts = month.split('-');
    const normMonth = `${parts[0]}-${parts[1]}-01`;

    const exists = db.monthlyPnL.some(p => p.assetId === assetId && p.month === normMonth);
    if (exists) {
      return res.status(400).json({ error: `Báo cáo P&L cho tháng ${parts[0]}-${parts[1]} đã tồn tại.` });
    }

    const rev = parseFloat(revenue) || 0;
    const exp = parseFloat(expense) || 0;
    const cash = parseFloat(cashflow) || 0;
    const profit = rev - exp;

    const newPnl = {
      id: 'pnl-' + Math.random().toString(36).substring(5),
      assetId,
      month: normMonth,
      revenue: rev,
      expense: exp,
      profit,
      cashflow: cash,
      notes: notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.monthlyPnL.push(newPnl);

    // Auto trigger commissions calculations
    try {
      const assetObj = db.assets.find(a => a.id === assetId) || { name: 'Tài sản ' + assetId };
      runAutoCommissionCalculations('revenue', rev, `P&L Tháng ${month} của ${assetObj.name}`, normMonth);
      runAutoCommissionCalculations('profit', profit, `P&L Tháng ${month} của ${assetObj.name}`, normMonth);
    } catch (e) {
      console.error('Trigger commissions for P&L failed:', e);
    }

    res.json(newPnl);
  });

  app.get('/api/assets/:assetId/pnl', requirePermission('asset', 'read'), (req, res) => {
    const { assetId } = req.params;
    const { year } = req.query;

    let list = db.monthlyPnL.filter(p => p.assetId === assetId);

    if (year) {
      const yearStr = String(year);
      list = list.filter(p => p.month.startsWith(yearStr));
    }

    list.sort((a, b) => b.month.localeCompare(a.month));
    res.json(list);
  });

  app.get('/api/assets/:assetId/pnl/chart', requirePermission('asset', 'read'), (req, res) => {
    const { assetId } = req.params;
    let list = db.monthlyPnL.filter(p => p.assetId === assetId);

    list.sort((a, b) => a.month.localeCompare(b.month));
    res.json(list.slice(-12));
  });

  app.put('/api/assets/:assetId/pnl/:pnlId', requirePermission('asset', 'update'), (req, res) => {
    const { assetId, pnlId } = req.params;
    const { month, revenue, expense, cashflow, notes } = req.body;

    const idx = db.monthlyPnL.findIndex(p => p.id === pnlId && p.assetId === assetId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy báo cáo P&L.' });
    }

    const current = db.monthlyPnL[idx];

    if (month) {
      const parts = month.split('-');
      const normMonth = `${parts[0]}-${parts[1]}-01`;
      if (normMonth !== current.month) {
        const exists = db.monthlyPnL.some(p => p.assetId === assetId && p.month === normMonth && p.id !== pnlId);
        if (exists) {
          return res.status(400).json({ error: `Báo cáo P&L cho tháng ${parts[0]}-${parts[1]} đã tồn tại.` });
        }
        current.month = normMonth;
      }
    }

    if (revenue !== undefined) current.revenue = parseFloat(revenue) || 0;
    if (expense !== undefined) current.expense = parseFloat(expense) || 0;
    current.profit = current.revenue - current.expense; // Recalculate
    if (cashflow !== undefined) current.cashflow = parseFloat(cashflow) || 0;
    if (notes !== undefined) current.notes = notes;
    current.updatedAt = new Date().toISOString();

    res.json(current);
  });

  app.delete('/api/assets/:assetId/pnl/:pnlId', requirePermission('asset', 'delete'), (req, res) => {
    const { assetId, pnlId } = req.params;
    const idx = db.monthlyPnL.findIndex(p => p.id === pnlId && p.assetId === assetId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy báo cáo P&L.' });
    }

    db.monthlyPnL.splice(idx, 1);
    res.json({ success: true, message: 'Đã xóa báo cáo P&L hàng tháng.' });
  });

  // Assets Ownership Network Endpoints
  // GET /api/assets/:id/ownership
  app.get('/api/assets/:id/ownership', requirePermission('asset', 'read'), (req, res) => {
    const assetId = req.params.id;
    const assetExists = db.assets.some(x => x.id === assetId && !x.deletedAt);
    if (!assetExists) {
      return res.status(404).json({ error: 'Không tìm thấy tài sản.' });
    }

    const visitedLinkIds = new Set<string>();
    const results: any[] = [];
    
    function traverse(entityId: string) {
      const relatedLinks = db.ownershipNetwork.filter(link => 
        (link.parentEntityId === entityId || link.childEntityId === entityId) && 
        !visitedLinkIds.has(link.id)
      );
      
      for (const link of relatedLinks) {
        visitedLinkIds.add(link.id);
        results.push(link);
        
        if (link.parentEntityId !== entityId) {
          traverse(link.parentEntityId);
        }
        if (link.childEntityId !== entityId) {
          traverse(link.childEntityId);
        }
      }
    }
    
    traverse(assetId);
    res.json(results);
  });

  // POST /api/assets/:id/ownership
  app.post('/api/assets/:id/ownership', requirePermission('asset', 'update'), autoAudit('assets'), (req, res) => {
    const assetId = req.params.id;
    const assetExists = db.assets.some(x => x.id === assetId && !x.deletedAt);
    if (!assetExists) {
      return res.status(404).json({ error: 'Không tìm thấy tài sản.' });
    }

    const { parentEntityId, parentEntityType, childEntityId, childEntityType, ownershipPercentage, relationshipType, notes } = req.body;

    if (!parentEntityId || !parentEntityType || !childEntityId || !childEntityType || ownershipPercentage === undefined || !relationshipType) {
      return res.status(400).json({ error: 'Thiếu thông tin liên kết sở hữu.' });
    }

    const newLink = {
      id: 'own-link-' + Date.now(),
      parentEntityId,
      parentEntityType,
      childEntityId,
      childEntityType,
      ownershipPercentage: parseFloat(ownershipPercentage) || 0,
      relationshipType,
      notes: notes || '',
      createdAt: new Date().toISOString()
    };

    db.ownershipNetwork.push(newLink);
    res.status(201).json(newLink);
  });

  // PUT /api/assets/:id/ownership/:linkId
  app.put('/api/assets/:id/ownership/:linkId', requirePermission('asset', 'update'), autoAudit('assets'), (req, res) => {
    const { linkId } = req.params;
    const { ownershipPercentage, relationshipType, notes } = req.body;

    const link = db.ownershipNetwork.find(x => x.id === linkId);
    if (!link) {
      return res.status(404).json({ error: 'Không tìm thấy liên kết sở hữu.' });
    }

    if (ownershipPercentage !== undefined) {
      link.ownershipPercentage = parseFloat(ownershipPercentage) || 0;
    }
    if (relationshipType !== undefined) {
      link.relationshipType = relationshipType;
    }
    if (notes !== undefined) {
      link.notes = notes;
    }

    res.json(link);
  });

  // DELETE /api/assets/:id/ownership/:linkId
  app.delete('/api/assets/:id/ownership/:linkId', requirePermission('asset', 'update'), autoAudit('assets'), (req, res) => {
    const { linkId } = req.params;
    const idx = db.ownershipNetwork.findIndex(x => x.id === linkId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy liên kết sở hữu.' });
    }

    db.ownershipNetwork.splice(idx, 1);
    res.json({ success: true, message: 'Đã xóa liên kết sở hữu thành công.' });
  });

  // 6. Staff (Nhân sự) CRUD Endpoints
  // Get staff list
  app.get('/api/staff', requirePermission('staff', 'read'), (req, res) => {
    const userObj = (req as any).user;
    
    // Find caller's staff record to check is_team_lead status
    const callerStaff = db.staff.find(s => s.email.toLowerCase() === userObj.email.toLowerCase());
    const isTeamLead = callerStaff?.is_team_lead || userObj.role === 'project_manager' || userObj.roles?.includes('project_manager');
    const hasFullAccess = userObj.role === 'admin' || userObj.role === 'hr' || userObj.roles?.includes('admin') || userObj.roles?.includes('hr') || isTeamLead;

    let list = db.staff.filter(item => !item.deletedAt);
    if (!hasFullAccess) {
      list = list.filter(item => item.email.toLowerCase() === userObj.email.toLowerCase());
    }

    logAudit(userObj.id, 'VIEW_STAFF', 'STAFF', undefined, {
      description: 'Xem hồ sơ danh sách quan hệ nhân sự, hoa hồng môi giới & KPI.'
    });
    res.json(list);
  });

  // Get single staff detail
  app.get('/api/staff/:id', requirePermission('staff', 'read'), (req, res) => {
    const userObj = (req as any).user;
    const item = db.staff.find(x => x.id === req.params.id && !x.deletedAt);
    if (!item) return res.status(404).json({ error: 'Không tìm thấy nhân viên.' });

    // Check if user has permission to see other staff record details
    const callerStaff = db.staff.find(s => s.email.toLowerCase() === userObj.email.toLowerCase());
    const isTeamLead = callerStaff?.is_team_lead || userObj.role === 'project_manager' || userObj.roles?.includes('project_manager');
    const hasFullAccess = userObj.role === 'admin' || userObj.role === 'hr' || userObj.roles?.includes('admin') || userObj.roles?.includes('hr') || isTeamLead;

    if (!hasFullAccess && item.email.toLowerCase() !== userObj.email.toLowerCase()) {
      return res.status(403).json({ error: 'Bạn không có quyền xem thông tin của nhân sự khác.' });
    }

    logAudit(userObj.id, 'VIEW_STAFF_DETAIL', 'STAFF', req.params.id, {
      description: `Xem chi tiết nhân sự & hoa hồng: ${item.name}`
    });
    res.json(item);
  });

  // Create staff profile
  app.post('/api/staff', requirePermission('staff', 'create'), autoAudit('staff'), (req, res) => {
    const userObj = (req as any).user;
    const { name, role, department, email, phone, commissionRate, ...rest } = req.body;
    const rate = parseFloat(commissionRate) || 12;
    const newStaff = {
      id: 'ASSET-M' + Math.floor(Math.random() * 900 + 100),
      name,
      role: role || 'Chuyên viên',
      roleType: rest.roleType || 'specialist',
      department: department || 'Private Wealth',
      email: email || '',
      phone: phone || '',
      joinDate: new Date().toISOString().split('T')[0],
      cumulativeCommissions: 0,
      revenueProgress: rest.revenueProgress || 80,
      revenueTarget: rest.revenueTarget || '10B đ',
      revenueCurrent: rest.revenueCurrent || '8B đ',
      commissionStructure: {
        maintenanceFee: '1.0%',
        performanceBonus: rate + '%',
        kpiOverTarget: '3%',
        riskAppetite: 'Cân bằng',
        riskScore: 40
      },
      assetsManaged: [],
      logs: [],
      ...rest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj.id,
      updatedBy: userObj.id
    };
    db.staff.push(newStaff);

    logAudit(userObj.id, 'CREATE_STAFF', 'STAFF', newStaff.id, {
      description: `Tạo mới nhân viên: ${name} (Chức vụ: ${role}. Thiết lập hoa hồng: ${rate}%)`
    });

    res.json(newStaff);
  });

  // Update staff profile
  app.put('/api/staff/:id', requirePermission('staff', 'update'), autoAudit('staff'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.staff.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy nhân viên.' });

    const current = db.staff[idx];
    const { name, role, department, email, phone, commissionRate, ...rest } = req.body;

    const updated = {
      ...current,
      name: name || current.name,
      role: role || current.role,
      department: department || current.department,
      email: email || current.email,
      phone: phone || current.phone,
      ...rest,
      updatedAt: new Date().toISOString(),
      updatedBy: userObj.id
    };

    if (commissionRate !== undefined) {
      updated.commissionStructure = {
        ...current.commissionStructure,
        performanceBonus: commissionRate + '%'
      };
    }

    db.staff[idx] = updated;

    logAudit(userObj.id, 'UPDATE_STAFF', 'STAFF', current.id, {
      description: `Cập nhật thông tin nhân viên: ${updated.name}`
    });

    res.json(updated);
  });

  // Soft Delete staff
  app.delete('/api/staff/:id', requirePermission('staff', 'delete'), autoAudit('staff'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.staff.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy nhân viên.' });

    db.staff[idx].deletedAt = new Date().toISOString();

    logAudit(userObj.id, 'DELETE_STAFF', 'STAFF', req.params.id, {
      description: `Xóa nhân viên khỏi bộ phận (Soft Delete): ${db.staff[idx].name}`
    });

    res.json({ success: true, message: 'Xóa nhân sự thành công.' });
  });

  // 7. Clients (Khách hàng) CRUD Endpoints
  // Get clients list
  app.get('/api/clients', requirePermission('client', 'read'), (req, res) => {
    const userObj = (req as any).user;
    const list = db.clients.filter(item => !item.deletedAt);
    logAudit(userObj.id, 'VIEW_CLIENTS', 'CLIENT', undefined, {
      description: 'Xem danh sách toàn bộ khách hàng VIP & văn phòng gia tộc.'
    });
    res.json(list);
  });

  // Get client details
  app.get('/api/clients/:id', requirePermission('client', 'read'), (req, res) => {
    const userObj = (req as any).user;
    const item = db.clients.find(x => x.id === req.params.id && !x.deletedAt);
    if (!item) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' });

    logAudit(userObj.id, 'VIEW_CLIENT_DETAIL', 'CLIENT', req.params.id, {
      description: `Xem hồ sơ chi tiết đối tác VIP: ${item.name}`
    });
    res.json(item);
  });

  // Get client P&L (Consolidated monthly P&L of all assets belonging to this client)
  app.get('/api/clients/:clientId/pnl', requirePermission('client', 'read'), (req, res) => {
    const { clientId } = req.params;
    const userObj = (req as any).user;

    // Resolve client assets matching either database IDs or mock profiles
    let assetIds: string[] = [];
    if (clientId === 'vinh-thinh') {
      assetIds = ['ASSET-3129-VN'];
    } else if (clientId === 'elysium' || clientId === 'gia-toc-vinh-cuu---elysium-' || clientId === 'gia-toc-vinh-cuu' || clientId === 'elysium-family') {
      assetIds = ['ASSET-8829-VN'];
    } else if (clientId === 'phi-long') {
      assetIds = ['ASSET-3129-VN', 'ASSET-8829-VN'];
    } else {
      // Default fallback: return aggregate of standard available assets for simulation
      assetIds = ['ASSET-8829-VN', 'ASSET-3129-VN'];
    }

    // Filter P&L records for these group asset IDs
    const list = db.monthlyPnL.filter(p => assetIds.includes(p.assetId));

    // Consolidate list by month (YYYY-MM-01)
    const monthMap = new Map<string, {
      month: string;
      revenue: number;
      expense: number;
      profit: number;
      cashflow: number;
      notes: string[];
      assetsBreakdown: Record<string, { name: string, type: string, revenue: number, expense: number, profit: number, cashflow: number }>;
    }>();

    list.forEach(pnl => {
      const month = pnl.month;
      const asset = db.assets.find(a => a.id === pnl.assetId);
      const assetName = asset ? asset.name : (pnl.assetId === 'ASSET-8829-VN' ? 'The Penthouse - Heritage West Lake' : 'Biệt thự Lakeview Quận 2');
      const assetType = asset ? asset.type : 'Bất động sản';

      if (!monthMap.has(month)) {
        monthMap.set(month, {
          month,
          revenue: 0,
          expense: 0,
          profit: 0,
          cashflow: 0,
          notes: [],
          assetsBreakdown: {}
        });
      }

      const item = monthMap.get(month)!;
      item.revenue += pnl.revenue;
      item.expense += pnl.expense;
      item.profit += pnl.profit;
      item.cashflow += pnl.cashflow;
      if (pnl.notes) {
        item.notes.push(`${assetName}: ${pnl.notes}`);
      }
      item.assetsBreakdown[pnl.assetId] = {
        name: assetName,
        type: assetType,
        revenue: pnl.revenue,
        expense: pnl.expense,
        profit: pnl.profit,
        cashflow: pnl.cashflow
      };
    });

    const consolidated = Array.from(monthMap.values()).map(item => ({
      id: `client-pnl-${clientId}-${item.month}`,
      clientId,
      month: item.month,
      revenue: item.revenue,
      expense: item.expense,
      profit: item.profit,
      cashflow: item.cashflow,
      notes: item.notes.join(' | ') || 'Báo cáo hoạt động tự động',
      assetsBreakdown: item.assetsBreakdown
    }));

    consolidated.sort((a, b) => b.month.localeCompare(a.month));

    logAudit(userObj.id, 'VIEW_CLIENT_PNL', 'CLIENT', clientId, {
      description: `Xem báo cáo lãi lỗ P&L hợp nhất cho khách hàng: ${clientId}`
    });

    res.json(consolidated);
  });

  // Get Power Ranking for Client
  app.get('/api/clients/:clientId/power-ranking', requirePermission('client', 'read'), async (req, res) => {
    const { clientId } = req.params;
    const userObj = (req as any).user;
    const client = db.clients.find(x => x.id === clientId && !x.deletedAt);
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });

    try {
      const ranking = await PowerRankingService.getOwnershipPowerRanking(client);
      logAudit(userObj.id, 'VIEW_POWER_RANKING', 'CLIENT', clientId, {
        description: `Xem bảng xếp hạng thứ bậc quyền lực sở hữu cho khách hành: ${client.name}`
      });
      res.json(ranking);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Lỗi tính toán thứ bậc quyền lực.' });
    }
  });

  // Get Decision Makers for Client
  app.get('/api/clients/:clientId/decision-maker', requirePermission('client', 'read'), async (req, res) => {
    const { clientId } = req.params;
    const userObj = (req as any).user;
    const client = db.clients.find(x => x.id === clientId && !x.deletedAt);
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });

    try {
      const decisionHierarchy = await PowerRankingService.getDecisionMaker(client);
      logAudit(userObj.id, 'VIEW_DECISION_MAKERS', 'CLIENT', clientId, {
        description: `Xem cấu trúc ra quyết định phê duyệt cho khách hàng: ${client.name}`
      });
      res.json(decisionHierarchy);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Lỗi phân tích hội đồng quyết định.' });
    }
  });

  // Get Ultimate Beneficial Owner (UBO) for Client
  app.get('/api/clients/:clientId/ubo', requirePermission('client', 'read'), async (req, res) => {
    const { clientId } = req.params;
    const userObj = (req as any).user;
    const client = db.clients.find(x => x.id === clientId && !x.deletedAt);
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });

    try {
      const ubo = await PowerRankingService.getUltimateBeneficialOwner(client);
      logAudit(userObj.id, 'VIEW_CLIENT_UBO', 'CLIENT', clientId, {
        description: `Xem căn tính chủ sở hữu hưởng lợi cuối cùng UBO: ${client.name}`
      });
      res.json(ubo);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Lỗi xác nhận quyền hưởng lợi tối cao.' });
    }
  });

  // Get Representatives for Client
  app.get('/api/clients/:clientId/representatives', requirePermission('client', 'read'), (req, res) => {
    const { clientId } = req.params;
    const client = db.clients.find(x => x.id === clientId && !x.deletedAt);
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });
    res.json(client.representatives || []);
  });

  // Get Major Shareholders for Client
  app.get('/api/clients/:clientId/shareholders', requirePermission('client', 'read'), (req, res) => {
    const { clientId } = req.params;
    const client = db.clients.find(x => x.id === clientId && !x.deletedAt);
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });
    res.json(client.majorShareholders || []);
  });

  // Get Decision Making for Client
  app.get('/api/clients/:clientId/decision-making', requirePermission('client', 'read'), (req, res) => {
    const { clientId } = req.params;
    const client = db.clients.find(x => x.id === clientId && !x.deletedAt);
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });
    res.json(client.decisionMaking || {});
  });

  // Update Decision Making for Client
  app.put('/api/clients/:clientId/decision-making', requirePermission('client', 'update'), autoAudit('clients'), (req, res) => {
    const { clientId } = req.params;
    const idx = db.clients.findIndex(x => x.id === clientId && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });
    
    db.clients[idx].decisionMaking = req.body;
    res.json(db.clients[idx].decisionMaking);
  });

  // Helper to resolve client assets
  function getClientAssetIds(clientId: string): string[] {
    if (clientId === 'vinh-thinh' || clientId === 'VH-992-G') {
      return ['ASSET-3129-VN'];
    } else if (clientId === 'elysium' || clientId === 'gia-toc-vinh-cuu---elysium-' || clientId === 'gia-toc-vinh-cuu' || clientId === 'elysium-family') {
      return ['ASSET-8829-VN'];
    } else if (clientId === 'phi-long' || clientId === 'C-PILONG') {
      return ['ASSET-3129-VN', 'ASSET-8829-VN'];
    }
    // Fallback: search assets which are owned by this client
    const matchingAssets = db.assets.filter(a => a.owner?.toLowerCase().includes(clientId.toLowerCase()) || a.ownerTaxId === clientId);
    if (matchingAssets.length > 0) {
      return matchingAssets.map(a => a.id);
    }
    return ['ASSET-3129-VN', 'ASSET-8829-VN'];
  }

  // --- FEE CONFIGS ENDPOINTS ---
  // Get all fee configs for a client
  app.get('/api/clients/:clientId/fee-configs', requirePermission('client', 'read'), (req, res) => {
    const { clientId } = req.params;
    const configs = db.feeConfigs.filter(f => f.clientId === clientId);
    res.json(configs);
  });

  // Create or Update a fee config for a client
  app.post('/api/clients/:clientId/fee-configs', requirePermission('client', 'update'), autoAudit('clients'), (req, res) => {
    const { clientId } = req.params;
    const { id, assetType, feeRate, period, notes } = req.body;
    const userObj = (req as any).user || { id: 'usr-admin' };

    let config;
    if (id) {
      const idx = db.feeConfigs.findIndex(f => f.id === id);
      if (idx !== -1) {
        db.feeConfigs[idx] = {
          ...db.feeConfigs[idx],
          assetType: assetType || db.feeConfigs[idx].assetType,
          feeRate: parseFloat(feeRate) || db.feeConfigs[idx].feeRate,
          period: period || db.feeConfigs[idx].period,
          notes: notes !== undefined ? notes : db.feeConfigs[idx].notes,
        };
        config = db.feeConfigs[idx];
      }
    }

    if (!config) {
      const newConfig = {
        id: id || `fee-cfg-${Date.now()}-${Math.random().toString(36).substring(4)}`,
        clientId,
        assetType: assetType || 'Tất cả',
        feeRate: parseFloat(feeRate) || 1.5,
        period: period || 'annually',
        notes: notes || '',
        createdAt: new Date().toISOString()
      };
      db.feeConfigs.push(newConfig);
      config = newConfig;
    }

    logAudit(userObj.id, 'SAVE_FEE_CONFIG', 'CLIENT', clientId, {
      description: `Lưu cấu hình phí quản lý cho khách hàng ${clientId}: ${config.feeRate}% (${config.assetType})`
    });

    res.json(config);
  });

  // Delete a fee config
  app.delete('/api/clients/:clientId/fee-configs/:configId', requirePermission('client', 'update'), autoAudit('clients'), (req, res) => {
    const { clientId, configId } = req.params;
    const userObj = (req as any).user || { id: 'usr-admin' };

    const idx = db.feeConfigs.findIndex(f => f.id === configId && f.clientId === clientId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy cấu hình phí.' });
    }

    const removed = db.feeConfigs.splice(idx, 1)[0];

    logAudit(userObj.id, 'DELETE_FEE_CONFIG', 'CLIENT', clientId, {
      description: `Xóa cấu hình phí quản lý ${configId} cho khách hàng ${clientId}`
    });

    res.json({ success: true, removed });
  });

  // --- TAX CONFIGS ENDPOINTS ---
  // Get all tax configs
  app.get('/api/tax-configs', requirePermission('client', 'read'), (req, res) => {
    res.json(db.taxConfigs);
  });

  // Create or Update tax config
  app.post('/api/tax-configs', requirePermission('client', 'update'), autoAudit('clients'), (req, res) => {
    const { id, assetType, incomeType, taxRate, notes } = req.body;
    const userObj = (req as any).user || { id: 'usr-admin' };

    let config;
    if (id) {
      const idx = db.taxConfigs.findIndex(t => t.id === id);
      if (idx !== -1) {
        db.taxConfigs[idx] = {
          ...db.taxConfigs[idx],
          assetType: assetType || db.taxConfigs[idx].assetType,
          incomeType: incomeType || db.taxConfigs[idx].incomeType,
          taxRate: parseFloat(taxRate) || db.taxConfigs[idx].taxRate,
          notes: notes !== undefined ? notes : db.taxConfigs[idx].notes
        };
        config = db.taxConfigs[idx];
      }
    }

    if (!config) {
      const newConfig = {
        id: id || `tax-cfg-${Date.now()}-${Math.random().toString(36).substring(4)}`,
        assetType: assetType || 'Tất cả',
        incomeType: incomeType || 'Tất cả',
        taxRate: parseFloat(taxRate) || 10.0,
        notes: notes || '',
        createdAt: new Date().toISOString()
      };
      db.taxConfigs.push(newConfig);
      config = newConfig;
    }

    logAudit(userObj.id, 'SAVE_TAX_CONFIG', 'SYSTEM', undefined, {
      description: `Lưu cấu hình thuế: ${config.taxRate}% cho tài sản ${config.assetType} (${config.incomeType})`
    });

    res.json(config);
  });

  // Delete tax config
  app.delete('/api/tax-configs/:id', requirePermission('client', 'update'), autoAudit('clients'), (req, res) => {
    const { id } = req.params;
    const userObj = (req as any).user || { id: 'usr-admin' };

    const idx = db.taxConfigs.findIndex(t => t.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy cấu hình thuế.' });
    }

    const removed = db.taxConfigs.splice(idx, 1)[0];

    logAudit(userObj.id, 'DELETE_TAX_CONFIG', 'SYSTEM', undefined, {
      description: `Xóa cấu hình thuế ${id} cho tài sản ${removed.assetType}`
    });

    res.json({ success: true, removed });
  });

  // --- PERIODIC FEES & TAX REPORT CALCULATION SERVICE ---
  // Get fee and tax calculations by client and period
  app.get('/api/clients/:clientId/fees-tax-report', requirePermission('client', 'read'), (req, res) => {
    const { clientId } = req.params;
    const { period } = req.query; // Expects format YYYY-MM (e.g. 2026-05) or YYYY-MM-01, default '2026-05-01'
    const userObj = (req as any).user || { id: 'usr-admin' };

    const client = db.clients.find(c => c.id === clientId && !c.deletedAt) || db.clients[0];
    if (!client) return res.status(404).json({ error: 'Không tìm thấy thông tin khách hàng.' });

    // Format target period to match monthlyPnL 'YYYY-MM-01'
    let targetPeriod = '2026-05-01';
    if (typeof period === 'string' && period.trim().length > 0) {
      if (period.includes('/')) {
        const parts = period.split('/');
        if (parts.length === 2) {
          targetPeriod = `${parts[1]}-${parts[0].padStart(2, '0')}-01`;
        }
      } else if (period.match(/^\d{4}-\d{2}$/)) {
        targetPeriod = `${period}-01`;
      } else if (period.match(/^\d{4}-\d{2}-\d{2}$/)) {
        targetPeriod = period;
      }
    }

    const assetIds = getClientAssetIds(clientId);
    const clientAssets = db.assets.filter(a => assetIds.includes(a.id));

    // 1. Calculate management fee
    // Find active fee configs for this client. If none, generate standard default
    let feeConfigsToUse = db.feeConfigs.filter(f => f.clientId === clientId);
    if (feeConfigsToUse.length === 0) {
      feeConfigsToUse = [
        {
          id: 'fee-cfg-default',
          clientId,
          assetType: 'Tất cả',
          feeRate: 1.5,
          period: 'annually',
          notes: 'Phí quản lý tiêu chuẩn hệ thống.',
          createdAt: new Date().toISOString()
        }
      ];
    }

    const assetsAumSum = clientAssets.reduce((sum, a) => sum + (a.value || 0), 0);
    const totalAUM = assetsAumSum > 0 ? assetsAumSum : (client.aum || 0);

    const feeCalculations = feeConfigsToUse.map(cfg => {
      let basisAum = totalAUM;
      if (cfg.assetType && cfg.assetType !== 'Tất cả' && cfg.assetType !== 'All') {
        const matchingAssets = clientAssets.filter(a => a.type === cfg.assetType);
        if (matchingAssets.length > 0) {
          basisAum = matchingAssets.reduce((sum, a) => sum + (a.value || 0), 0);
        } else {
          basisAum = 0;
        }
      }

      if (basisAum === 0) {
        return {
          config: cfg,
          basisAum: 0,
          annualAmount: 0,
          monthlyAmount: 0
        };
      }

      const annualAmount = basisAum * (cfg.feeRate / 100);
      const monthlyAmount = annualAmount / 12;

      return {
        config: cfg,
        basisAum,
        annualAmount,
        monthlyAmount
      };
    });

    const totalFeeMonthly = feeCalculations.reduce((sum, item) => sum + item.monthlyAmount, 0);

    // 2. Fetch P&L and Calculate Tax
    const pnlRecords = db.monthlyPnL.filter(p => assetIds.includes(p.assetId) && p.month === targetPeriod);
    const taxCalculations = pnlRecords.map(pnl => {
      const asset = db.assets.find(a => a.id === pnl.assetId);
      const type = asset ? asset.type : 'Tất cả';

      const config = db.taxConfigs.find(t => t.assetType === type) || 
                     db.taxConfigs.find(t => t.assetType === 'Tất cả') || 
                     { id: 'default', taxRate: 10.0, notes: 'Mặc định hệ thống', assetType: 'Tất cả', incomeType: 'Tất cả' };

      const profitInput = pnl.profit || 0;
      const taxAmount = profitInput > 0 ? (profitInput * config.taxRate / 100) : 0;

      return {
        assetId: pnl.assetId,
        assetName: asset ? asset.name : 'Tài sản ẩn',
        assetType: type,
        period: pnl.month,
        revenue: pnl.revenue,
        expense: pnl.expense,
        profit: pnl.profit,
        taxRate: config.taxRate,
        taxAmount,
        notes: config.notes
      };
    });

    const totalTaxMonthly = taxCalculations.reduce((sum, t) => sum + t.taxAmount, 0);

    logAudit(userObj.id, 'VIEW_FEES_TAX_REPORT', 'CLIENT', clientId, {
      description: `Kết xuất báo cáo chi phí quản lý & ước tính thuế kỳ đầu tư ${targetPeriod} của đối tác VIP: ${client.name}`,
    });

    res.json({
      clientId,
      clientName: client.name,
      period: targetPeriod,
      aum: totalAUM,
      feeSummary: {
        configsCalculated: feeCalculations,
        totalMonthlyFee: totalFeeMonthly
      },
      taxSummary: {
        calculationsPerAsset: taxCalculations,
        totalMonthlyTax: totalTaxMonthly
      },
      consolidatedNet: (pnlRecords.reduce((sum, p) => sum + (p.profit || 0), 0) - totalFeeMonthly - totalTaxMonthly)
    });
  });

  // Create client
  app.post('/api/clients', requirePermission('client', 'create'), autoAudit('clients'), (req, res) => {
    const userObj = (req as any).user;
    const { name, code, segment, aum, description, ...rest } = req.body;
    
    // Auto-map from React Hook Form payload fields
    const finalName = name || req.body.fullName || 'Khách hàng mới';
    const finalCode = code || req.body.clientCode || 'KH-NEW';
    
    const clientAum = parseFloat(aum) || 1000000;
    const newClient = {
      id: finalName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: finalName,
      code: finalCode,
      segment: segment || 'HIGH NET WORTH',
      description: description || 'Khách hàng mới khai thác.',
      aum: clientAum,
      aumFormatted: `$${clientAum.toLocaleString()}`,
      aumGrowthPct: 5.0,
      allocation: {
        realEstate: 35,
        equities: 25,
        privateDebt: 20,
        alternatives: 10,
        liquidity: 10
      },
      allocationDetails: [
        { category: 'REAL ESTATE', percentage: 35, color: 'bg-teal-500' },
        { category: 'EQUITIES', percentage: 25, color: 'bg-emerald-500' },
        { category: 'PRIVATE DEBT', percentage: 20, color: 'bg-blue-500' },
        { category: 'ALTERNATIVES', percentage: 10, color: 'bg-amber-500' },
        { category: 'LIQUIDITY', percentage: 10, color: 'bg-slate-400' }
      ],
      systemicRisk: 'Trung Bình',
      liquidity30Days: '1.5M',
      targetVolatility: '±6.0%',
      riskSliderPosition: 50,
      riskText: 'Khấu vị rủi ro trung bình.',
      decisionMakers: [
        { name: 'Nguyễn Quốc Hùng', role: 'Đại diện ủy quyền', authority: 'Executor', initials: 'QH' }
      ],
      strategicGoals: 'Bảo toàn và gia tăng giá trị tài chính gia tộc.',
      subEntities: [],
      timeline: [
        { date: 'Hôm nay', title: 'Khởi tạo tài khoản hệ thống', type: 'meeting', description: 'Cấu hình hồ sơ khách hàng thành công.' }
      ],
      ownedAssets: [],
      legalProfile: {
        managerName: 'Chuyên viên AssetHub',
        birthdate: '01/01/1980',
        verificationStatus: 'Đã xác minh (KYC Lvl 2)',
        compliancePct: 100,
        associatedEntities: [],
        documents: []
      },
      ...rest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj.id,
      updatedBy: userObj.id
    };
    db.clients.push(newClient);

    logAudit(userObj.id, 'CREATE_CLIENT', 'CLIENT', newClient.id, {
      description: `Đăng ký hồ sơ khách hàng mới: ${name} (AUM cam kết: ${clientAum.toLocaleString()})`
    });

    res.json(newClient);
  });

  // Update client details
  app.put('/api/clients/:id', requirePermission('client', 'update'), autoAudit('clients'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.clients.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' });

    const current = db.clients[idx];
    const { name, code, segment, aum, description, ...rest } = req.body;

    const clientAum = aum !== undefined ? parseFloat(aum) : current.aum;

    const updated = {
      ...current,
      name: name || req.body.fullName || current.name,
      code: code || req.body.clientCode || current.code,
      segment: segment || current.segment,
      aum: clientAum,
      aumFormatted: `$${clientAum.toLocaleString()}`,
      description: description || current.description,
      ...rest,
      updatedAt: new Date().toISOString(),
      updatedBy: userObj.id
    };

    db.clients[idx] = updated;

    logAudit(userObj.id, 'UPDATE_CLIENT', 'CLIENT', current.id, {
      description: `Cập nhật hồ sơ khách hàng: ${updated.name}`
    });

    res.json(updated);
  });

  // Soft delete client
  app.delete('/api/clients/:id', requirePermission('client', 'delete'), autoAudit('clients'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.clients.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' });

    db.clients[idx].deletedAt = new Date().toISOString();

    logAudit(userObj.id, 'DELETE_CLIENT', 'CLIENT', req.params.id, {
      description: `Xóa hồ sơ khách hàng (Soft Delete): ${db.clients[idx].name}`
    });

    res.json({ success: true, message: 'Đã xóa hồ sơ khách hàng.' });
  });

  // 8. Partners (Đối tác) CRUD Endpoints
  app.get('/api/partners', requirePermission('asset', 'read'), (req, res) => {
    const userObj = (req as any).user;
    const list = db.partners.filter(item => !item.deletedAt);
    logAudit(userObj.id, 'VIEW_PARTNERS', 'PARTNER', undefined, {
      description: 'Xem danh sách của toàn bộ đối tác tài chính, công nghệ và pháp lý.'
    });
    res.json(list);
  });

  app.post('/api/partners', requirePermission('asset', 'create'), autoAudit('partners'), (req, res) => {
    const userObj = (req as any).user;
    const { name, type, email, phone, progress, project, ...rest } = req.body;
    const newPartner = {
      id: 'PT-' + Math.floor(Math.random() * 90 + 10),
      name,
      type: type || 'Kinh doanh',
      email: email || '',
      phone: phone || '',
      website: '',
      status: 'Đang hoạt động',
      project: project || 'Dự án mới',
      progress: parseInt(progress) || 50,
      description: rest.description || 'Đối tác uỷ thác và hợp tác mới.',
      ...rest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj.id,
      updatedBy: userObj.id
    };
    db.partners.push(newPartner);

    logAudit(userObj.id, 'CREATE_PARTNER', 'PARTNER', newPartner.id, {
      description: `Ghi nhận đối tác liên doanh mới: ${name} (Dự án góp mặt: ${newPartner.project})`
    });

    res.json(newPartner);
  });

  app.put('/api/partners/:id', requirePermission('asset', 'update'), autoAudit('partners'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.partners.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy đối tác.' });

    const current = db.partners[idx];
    const { name, type, email, phone, progress, project, ...rest } = req.body;

    const updated = {
      ...current,
      name: name || current.name,
      type: type || current.type,
      email: email || current.email,
      phone: phone || current.phone,
      project: project || current.project,
      progress: progress !== undefined ? parseInt(progress) : current.progress,
      ...rest,
      updatedAt: new Date().toISOString(),
      updatedBy: userObj.id
    };

    db.partners[idx] = updated;

    logAudit(userObj.id, 'UPDATE_PARTNER', 'PARTNER', current.id, {
      description: `Cập nhật thông tin đối tác: ${updated.name}`
    });

    res.json(updated);
  });

  app.delete('/api/partners/:id', requirePermission('asset', 'delete'), autoAudit('partners'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.partners.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy đối tác.' });

    db.partners[idx].deletedAt = new Date().toISOString();

    logAudit(userObj.id, 'DELETE_PARTNER', 'PARTNER', req.params.id, {
      description: `Xóa liên hệ đối tác (Soft Delete): ${db.partners[idx].name}`
    });

    res.json({ success: true, message: 'Đã xóa đối tác.' });
  });

  // Admin or accountant role guard helper for commissions
  function requireCommissionAccess(req: any, res: any, next: any) {
    if (process.env.ENABLE_MOCK_ADMIN === 'true') {
      return next();
    }
    const userObj = resolveUserFromRequest(req);
    if (!userObj) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const roles = userObj.roles || [userObj.role];
    if (roles.includes('admin') || roles.includes('accountant') || userObj.role === 'admin' || userObj.role === 'accountant') {
      return next();
    }
    return res.status(403).json({ error: 'Từ chối truy cập. Chỉ Admin hoặc Kế toán mới có quyền thực hiện tác vụ này.' });
  }

  // 8.5. Partner Commission (Hoa hồng đối tác) Endpoints
  // GET /api/admin/partners/:partnerId/commissions - Get computed commissions
  app.get('/api/admin/partners/:partnerId/commissions', requireCommissionAccess, (req, res) => {
    const { partnerId } = req.params;
    const { month, year } = req.query;
    let list = db.partnerCommissions.filter(c => c.partnerId === partnerId);
    if (month) {
      list = list.filter(c => c.periodMonth === parseInt(month as string));
    }
    if (year) {
      list = list.filter(c => c.periodYear === parseInt(year as string));
    }
    res.json(list);
  });

  // GET /api/admin/reports/commissions - General report of commissions
  app.get('/api/admin/reports/commissions', requireCommissionAccess, (req, res) => {
    res.json(db.partnerCommissions);
  });

  // GET /api/admin/partners/:partnerId/commission-config - Get partner configuration
  app.get('/api/admin/partners/:partnerId/commission-config', requireCommissionAccess, (req, res) => {
    const { partnerId } = req.params;
    const config = db.partnerCommissionConfigs.find(c => c.partnerId === partnerId && (!c.effectiveTo || new Date(c.effectiveTo) >= new Date()));
    res.json(config || null);
  });

  // POST /api/admin/partners/:partnerId/commission-config - Create/update configuration
  app.post('/api/admin/partners/:partnerId/commission-config', requireCommissionAccess, (req, res) => {
    const { partnerId } = req.params;
    const { commissionType, rate, fixedAmount, currency, effectiveFrom, effectiveTo } = req.body;

    // Expire old configurations
    db.partnerCommissionConfigs.forEach(c => {
      if (c.partnerId === partnerId && !c.effectiveTo) {
        c.effectiveTo = effectiveFrom || new Date().toISOString().split('T')[0];
      }
    });

    const newConfig = {
      id: 'cfg-' + Math.random().toString(36).substring(2, 9),
      partnerId,
      commissionType: commissionType || 'percentage_aum',
      rate: parseFloat(rate) || 0,
      fixedAmount: parseFloat(fixedAmount) || 0,
      currency: currency || 'VND',
      effectiveFrom: effectiveFrom || new Date().toISOString().split('T')[0],
      effectiveTo: effectiveTo || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.partnerCommissionConfigs.push(newConfig);
    res.json(newConfig);
  });

  // PUT /api/admin/commissions/:id/status - Update payment status of calculated commission record
  app.put('/api/admin/commissions/:id/status', requireCommissionAccess, (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    const userObj = (req as any).user || { id: 'usr-admin' };

    const idx = db.partnerCommissions.findIndex(c => c.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy bản ghi hoa hồng.' });

    db.partnerCommissions[idx] = {
      ...db.partnerCommissions[idx],
      status: status || 'paid',
      notes: notes || db.partnerCommissions[idx].notes,
      paidAt: status === 'paid' ? new Date().toISOString() : db.partnerCommissions[idx].paidAt,
      paidBy: status === 'paid' ? userObj.id : db.partnerCommissions[idx].paidBy
    };

    res.json(db.partnerCommissions[idx]);
  });

  // POST /api/admin/partners/:partnerId/commissions/calculate - Compute & trigger calculation
  app.post('/api/admin/partners/:partnerId/commissions/calculate', requireCommissionAccess, (req, res) => {
    const { partnerId } = req.params;
    const { month, year, save } = req.body;

    const pMonth = parseInt(month) || new Date().getMonth() + 1;
    const pYear = parseInt(year) || new Date().getFullYear();

    // Find config effective for this date
    let config = db.partnerCommissionConfigs.find(c => {
      if (c.partnerId !== partnerId) return false;
      const start = new Date(c.effectiveFrom);
      const end = c.effectiveTo ? new Date(c.effectiveTo) : null;
      const target = new Date(pYear, pMonth - 1, 15);
      return start <= target && (!end || end >= target);
    });

    if (!config) {
      config = db.partnerCommissionConfigs.find(c => c.partnerId === partnerId);
    }

    if (!config) {
      return res.status(400).json({ error: 'Không tìm thấy cấu hình hoa hồng nào đối với đối tác này.' });
    }

    // Find clients referred by this partner
    const referredClients = db.clients.filter(c => c.referringPartnerId === partnerId);
    let totalAum = 0;
    let totalProfit = 0;

    referredClients.forEach(client => {
      totalAum += client.aum || 0;

      const assetIds = client.id === 'vinh-thinh' ? ['ASSET-3129-VN'] :
                        (client.id === 'elysium' ? ['ASSET-8829-VN'] : ['ASSET-3129-VN', 'ASSET-8829-VN']);
      
      const targetMonthStr = `${pYear}-${String(pMonth).padStart(2, '0')}-01`;
      const clientPnLs = db.monthlyPnL.filter(p => assetIds.includes(p.assetId) && p.month === targetMonthStr);
      
      let clientProfit = 0;
      if (clientPnLs.length > 0) {
        clientProfit = clientPnLs.reduce((sum, p) => sum + (p.profit || 0), 0);
      } else {
        clientProfit = (client.aum || 0) * 0.035; // default mock
      }
      totalProfit += clientProfit;
    });

    // Compute commission according to formula
    let calculatedAmount = 0;
    if (config.commissionType === 'percentage_aum') {
      calculatedAmount = totalAum * ((config.rate || 0) / 100);
    } else if (config.commissionType === 'percentage_profit') {
      calculatedAmount = totalProfit * ((config.rate || 0) / 100);
    } else if (config.commissionType === 'fixed_amount') {
      calculatedAmount = config.fixedAmount || 0;
    }

    const calculatedResult = {
      partnerId,
      periodMonth: pMonth,
      periodYear: pYear,
      totalAum,
      totalProfit,
      commissionAmount: calculatedAmount,
      currency: config.currency || 'VND',
      configUsed: {
        commissionType: config.commissionType,
        rate: config.rate,
        fixedAmount: config.fixedAmount
      }
    };

    if (save === true || save === 'true') {
      const existingIdx = db.partnerCommissions.findIndex(c => c.partnerId === partnerId && c.periodMonth === pMonth && c.periodYear === pYear);
      
      const newCommission = {
        id: existingIdx !== -1 ? db.partnerCommissions[existingIdx].id : 'com-' + Math.random().toString(36).substring(2, 9),
        partnerId,
        periodMonth: pMonth,
        periodYear: pYear,
        totalAum,
        totalProfit,
        commissionAmount: calculatedAmount,
        currency: config.currency || 'VND',
        status: existingIdx !== -1 ? db.partnerCommissions[existingIdx].status : 'pending',
        notes: `Tính tự động cho kỳ tháng ${pMonth}/${pYear} theo cấu hình ${config.commissionType}`,
        createdAt: new Date().toISOString()
      };

      if (existingIdx !== -1) {
        db.partnerCommissions[existingIdx] = newCommission;
      } else {
        db.partnerCommissions.push(newCommission);
      }
      return res.json(newCommission);
    }

    res.json(calculatedResult);
  });

  // 9. Transactions (Giao dịch) CRUD Endpoints
  app.get('/api/transactions', requirePermission('asset', 'read'), (req, res) => {
    const userObj = (req as any).user;
    const list = db.transactions.filter(item => !item.deletedAt);
    logAudit(userObj.id, 'VIEW_TRANSACTIONS', 'TRANSACTION', undefined, {
      description: 'Xem sổ giao dịch, nguồn nhập ngân sách phát sinh và kết xuất P&L.'
    });
    res.json(list);
  });

  app.post('/api/transactions', requirePermission('asset', 'create'), autoAudit('transactions'), (req, res) => {
    const userObj = (req as any).user;
    const { type, projectOrAsset, amount, executor, notes, ...rest } = req.body;
    const valAmt = parseFloat(amount) || 0;
    const newTx = {
      id: 'TXN-ORD-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 900 + 100),
      date: new Date().toISOString().split('T')[0],
      type: type || 'expense',
      projectOrAsset: projectOrAsset || 'Dự án chung',
      amount: valAmt,
      status: 'Đã duyệt',
      executor: executor || 'Hệ thống',
      notes: notes || '',
      vatAmount: Math.floor(valAmt * 0.1),
      totalAmount: Math.floor(valAmt * 1.1),
      ...rest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj.id,
      updatedBy: userObj.id
    };
    db.transactions.push(newTx);

    // Auto-calculate commissions for new revenue transactions
    if (newTx.type === 'revenue') {
      try {
        runAutoCommissionCalculations('revenue', newTx.amount, `Giao dịch ${newTx.id} - ${newTx.projectOrAsset}`, newTx.date);
      } catch (e) {
        console.error('Trigger commission for revenue transaction failed:', e);
      }
    }

    logAudit(userObj.id, 'CREATE_TRANSACTION', 'TRANSACTION', newTx.id, {
      description: `Bổ sung giao dịch ${type === 'revenue' ? 'doanh thu' : 'chi phí'}: ${valAmt.toLocaleString()} VND (Dự án: ${newTx.projectOrAsset})`
    });

    res.json(newTx);
  });

  app.put('/api/transactions/:id', requirePermission('asset', 'update'), autoAudit('transactions'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.transactions.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy giao dịch.' });

    const current = db.transactions[idx];
    const { type, projectOrAsset, amount, executor, notes, ...rest } = req.body;

    const valAmt = amount !== undefined ? parseFloat(amount) : current.amount;

    const updated = {
      ...current,
      type: type || current.type,
      projectOrAsset: projectOrAsset || current.projectOrAsset,
      amount: valAmt,
      executor: executor || current.executor,
      notes: notes || current.notes,
      vatAmount: Math.floor(valAmt * 0.1),
      totalAmount: Math.floor(valAmt * 1.1),
      ...rest,
      updatedAt: new Date().toISOString(),
      updatedBy: userObj.id
    };

    db.transactions[idx] = updated;

    logAudit(userObj.id, 'UPDATE_TRANSACTION', 'TRANSACTION', current.id, {
      description: `Sửa thông tin giao dịch: ${updated.id} (${valAmt.toLocaleString()} VND)`
    });

    res.json(updated);
  });

  app.delete('/api/transactions/:id', requirePermission('asset', 'delete'), autoAudit('transactions'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.transactions.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy giao dịch.' });

    db.transactions[idx].deletedAt = new Date().toISOString();

    logAudit(userObj.id, 'DELETE_TRANSACTION', 'TRANSACTION', req.params.id, {
      description: `Xóa giao dịch (Soft Delete): ${db.transactions[idx].id}`
    });

    res.json({ success: true, message: 'Đã xóa giao dịch thành công.' });
  });

  // 10. Vault (Tài liệu / PDF) CRUD Endpoints
  app.get('/api/vault', requirePermission('asset', 'read'), (req, res) => {
    const userObj = (req as any).user;
    const list = db.vault.filter(item => !item.deletedAt);
    logAudit(userObj.id, 'VIEW_VAULT', 'VAULT', undefined, {
      description: 'Truy cập ổ dữ liệu bảo mật, xem chứng thư tài liệu gia tộc.'
    });
    res.json(list);
  });

  app.post('/api/vault', requirePermission('asset', 'create'), autoAudit('vault'), (req, res) => {
    const userObj = (req as any).user;
    const { name, type, subtype, relatedTo, description, ...rest } = req.body;
    const newDoc = {
      id: 'DOC-2026-' + Math.floor(Math.random() * 900 + 100),
      name: name || 'Document_New.pdf',
      type: type || 'Báo cáo',
      subtype: subtype || 'Báo cáo thường niên',
      relatedTo: relatedTo || 'Chung',
      uploadDate: new Date().toISOString().split('T')[0],
      size: '2.5 MB',
      status: rest.status || 'Đã ký',
      description: description || 'Tài liệu mật được tải lên hệ thống bảo mật.',
      isDeleted: false,
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      ...rest,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj.id,
      updatedBy: userObj.id
    };
    db.vault.push(newDoc);

    logAudit(userObj.id, 'UPLOAD_DOCUMENT', 'VAULT', newDoc.id, {
      description: `Tải lên tài liệu mới vào Két sắt: ${newDoc.name}`
    });

    res.json(newDoc);
  });

  app.put('/api/vault/:id', requirePermission('asset', 'update'), autoAudit('vault'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.vault.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy tài liệu.' });

    const current = db.vault[idx];
    const { name, type, subtype, relatedTo, description, ...rest } = req.body;

    const updated = {
      ...current,
      name: name || current.name,
      type: type || current.type,
      subtype: subtype || current.subtype,
      relatedTo: relatedTo || current.relatedTo,
      description: description || current.description,
      ...rest,
      updatedAt: new Date().toISOString(),
      updatedBy: userObj.id
    };

    db.vault[idx] = updated;

    logAudit(userObj.id, 'UPDATE_DOCUMENT', 'VAULT', current.id, {
      description: `Điều chỉnh thông tin tài liệu: ${updated.name}`
    });

    res.json(updated);
  });

  // Soft detele Document
  app.delete('/api/vault/:id', requirePermission('asset', 'delete'), autoAudit('vault'), (req, res) => {
    const userObj = (req as any).user;
    const idx = db.vault.findIndex(x => x.id === req.params.id && !x.deletedAt);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy tài liệu.' });

    db.vault[idx].deletedAt = new Date().toISOString();

    logAudit(userObj.id, 'DELETE_DOCUMENT', 'VAULT', req.params.id, {
      description: `Di chuyển tài liệu vào thùng rác (Soft Delete): ${db.vault[idx].name}`
    });

    res.json({ success: true, message: 'Đã xóa tài liệu thành công.' });
  });

  // Sổ P&L và Báo cáo chung
  app.get('/api/reports', requirePermission('asset', 'read'), (req, res) => {
    const activeTx = db.transactions.filter(t => !t.deletedAt);
    const revenue = activeTx.filter(t => t.type === 'revenue').reduce((sum, t) => sum + t.amount, 0);
    const expense = activeTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

    const reportsData = [
      { id: 'rep-01', name: 'Doanh thu Hợp nhất', value: revenue, type: 'revenue', updated: 'Hôm nay' },
      { id: 'rep-02', name: 'Chi phí Hoạt động', value: expense, type: 'expense', updated: 'Hôm nay' },
      { id: 'rep-03', name: 'Lợi nhuận ròng P&L', value: revenue - expense, type: 'profit', updated: 'Hôm nay' }
    ];
    res.json(reportsData);
  });

  // Dynamic live summary update calculations based on in-memory collections
  app.get('/api/dashboard/summary', requirePermission('asset', 'read'), (req, res) => {
    const activeAssets = db.assets.filter(a => !a.deletedAt);
    const sumAum = activeAssets.reduce((sum, a) => sum + (a.value || 0), 0);
    const averageGrowth = activeAssets.length > 0
      ? parseFloat((activeAssets.reduce((sum, a) => sum + (a.growth6M || 0), 0) / activeAssets.length).toFixed(1))
      : 12.4;

    const topAssets = activeAssets.slice(0, 3).map((a, idx) => ({
      id: a.id,
      name: a.name,
      type: a.typeLabel || a.type,
      value: a.value,
      performance: a.growth6M || 5.0,
      manager: a.team && a.team.length > 0 ? { name: a.team[0].name, initials: a.team[0].initials } : { name: 'Lê Minh Anh', initials: 'MA' },
      iconType: a.type === 'Bất động sản' ? 'building' : 'chart'
    }));

    res.json({
      totalAum: sumAum,
      growthPct: averageGrowth,
      riskIndex: 'medium',
      topAssets
    });
  });

  // Retrieve user lists for assignments manager
  app.get('/api/users/list', requirePermission('asset', 'read'), (req, res) => {
    res.json(db.users.map(u => {
      const userRoles = db.userRoles.filter(ur => ur.userId === u.id);
      const resolvedRoles = userRoles.map(ur => db.roles.find(r => r.id === ur.roleId)?.name || 'viewer');
      const primaryRole = resolvedRoles[0] || 'viewer';
      const userAssignments = db.assignments.filter(a => a.userId === u.id);
      const assignedProjects = userAssignments.map(a => a.projectId);

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: primaryRole,
        projects: assignedProjects
      };
    }));
  });

  // 11. Project Reports CRUD Endpoints
  app.get('/api/project_reports', (req, res) => {
    const list = db.project_reports || [];
    res.json(list);
  });

  app.get('/api/project_reports/:id', (req, res) => {
    const item = (db.project_reports || []).find(x => x.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Không tìm thấy báo cáo dự án.' });
    res.json(item);
  });

  app.post('/api/project_reports', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const newReport = {
      id: req.body.id || 'rep-' + Math.random().toString(36).substring(5),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userObj?.name || 'Lê Hoài Nam',
      ...req.body
    };
    if (!db.project_reports) db.project_reports = [];
    db.project_reports.push(newReport);
    res.json(newReport);
  });

  app.put('/api/project_reports/:id', (req, res) => {
    if (!db.project_reports) db.project_reports = [];
    const idx = db.project_reports.findIndex(x => x.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy báo cáo dự án.' });
    
    const updated = {
      ...db.project_reports[idx],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    db.project_reports[idx] = updated;
    res.json(updated);
  });

  app.delete('/api/project_reports/:id', (req, res) => {
    if (!db.project_reports) db.project_reports = [];
    const idx = db.project_reports.findIndex(x => x.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Không tìm thấy báo cáo dự án.' });
    
    db.project_reports.splice(idx, 1);
    res.json({ success: true, message: 'Đã xóa báo cáo dự án thành công.' });
  });

  // ==========================================
  // 12. Notification & Scheduler Endpoints & Diagnostics
  // ==========================================

  // Temporary endpoint to trigger a test notification email manually (Point 2, 5)
  app.post(['/api/test-notification', '/test-notification'], async (req, res) => {
    try {
      console.log(`✈️ [API] Test notification endpoint triggered via POST.`);
      const { title, content, email, name, type } = req.body;
      
      const targetEmail = email || req.query.email || 'test-recipient@example.com';
      const targetName = name || req.query.name || 'Người dùng Thử nghiệm (Tester)';
      const notifTitle = title || 'Thông báo Thử nghiệm Hệ thống AssetHub';
      const notifContent = content || 'Đây là nội dung của một thông báo thử nghiệm nhằm xác minh EmailService và SMTP hoạt động ổn định.';
      const notifType = type || 'info';

      const mockNotif = {
        id: 'notif-test-' + Date.now().toString(36),
        title: notifTitle,
        content: notifContent,
        type: notifType,
        createdAt: new Date().toISOString()
      };

      // Send mail using the exact schema
      const sent = await sendNotificationEmail(targetEmail, targetName, mockNotif);

      if (sent) {
        return res.json({
          success: true,
          message: `Thông báo thử nghiệm đã được kích hoạt thành công! Email đã được gửi đến: ${targetEmail}`,
          notification: mockNotif
        });
      } else {
        return res.status(500).json({
          success: false,
          message: `Gửi thông báo đến "${targetEmail}" thất bại. Vui lòng kiểm tra lại cấu hình SMTP.`,
          notification: mockNotif
        });
      }
    } catch (err: any) {
      console.error('❌ Lỗi trong endpoint /test-notification:', err);
      res.status(500).json({
        success: false,
        error: err.message || err
      });
    }
  });

  // Test connection or send test email (handles both /api/test-email and direct /test-email URLs)
  app.post(['/api/test-email', '/test-email'], async (req, res) => {
    try {
      console.log(`✈️ [API] Test email called with body:`, req.body);
      const targetEmail = req.body.to || req.query.to || 'test-recipient@example.com';
      
      const verification = await verifySmtpConnection();
      
      if (!verification.success) {
        return res.status(500).json({
          success: false,
          message: 'Khởi tạo kết nối SMTP thất bại. Xem chi tiết lỗi bên dưới.',
          verification,
          envConfig: getSMTPConfigDebugInfo()
        });
      }

      // If we have verified, do a SMTP test email send
      const testNotif = {
        id: 'test-email-' + Date.now(),
        title: 'Thử nghiệm kết nối SMTP thành công!',
        content: 'Đây là một email thử nghiệm tự động từ hệ thống AssetHub để xác nhận kết nối SMTP hoạt động chính xác với cấu hình của bạn.',
        type: 'success',
        createdAt: new Date().toISOString()
      };

      console.log(`✈️ [API] Connection OK, attempting to send test email to ${targetEmail}...`);
      const sent = await sendNotificationEmail(targetEmail, 'Người dùng thử nghiệm (Tester)', testNotif);
      
      if (sent) {
        return res.json({
          success: true,
          message: `Kết nối SMTP và gửi email thử nghiệm đến "${targetEmail}" thành công!`,
          verification,
          envConfig: getSMTPConfigDebugInfo()
        });
      } else {
        return res.status(500).json({
          success: false,
          message: `Xác nhận SMTP thành công nhưng Nodemailer từ chối gửi email đến "${targetEmail}".`,
          verification,
          envConfig: getSMTPConfigDebugInfo()
        });
      }
    } catch (err: any) {
      console.error('❌ Lỗi trong endpoint /test-email (POST):', err);
      res.status(500).json({
        success: false,
        error: err.message || err,
        stack: err.stack
      });
    }
  });

  // GET handler for convenient direct browser checks
  app.get(['/api/test-email', '/test-email'], async (req, res) => {
    try {
      console.log(`✈️ [API GET] Test email called with query:`, req.query);
      const targetEmail = (req.query.to as string) || 'test-recipient@example.com';
      
      const verification = await verifySmtpConnection();
      
      if (!verification.success) {
        return res.status(500).json({
          success: false,
          message: 'Khởi tạo kết nối SMTP thất bại.',
          verification,
          envConfig: getSMTPConfigDebugInfo()
        });
      }

      const testNotif = {
        id: 'test-email-' + Date.now(),
        title: 'Thử nghiệm kết nối SMTP (GET)!',
        content: 'Đây là một email thử nghiệm tự động kích hoạt bởi trình duyệt qua giao thức GET của AssetHub.',
        type: 'info',
        createdAt: new Date().toISOString()
      };

      const sent = await sendNotificationEmail(targetEmail, 'Người dùng Trình duyệt GET', testNotif);
      
      if (sent) {
        return res.json({
          success: true,
          message: `Kết nối và gửi thử nghiệm đến "${targetEmail}" thành công qua trình duyệt!`,
          verification,
          envConfig: getSMTPConfigDebugInfo()
        });
      } else {
        return res.status(500).json({
          success: false,
          message: `SMTP OK nhưng không gửi được tới "${targetEmail}".`,
          verification,
          envConfig: getSMTPConfigDebugInfo()
        });
      }
    } catch (err: any) {
      console.error('❌ Lỗi trong endpoint /test-email (GET):', err);
      res.status(500).json({
        success: false,
        error: err.message || err
      });
    }
  });

  // Create notification (Admin interface)
  app.post('/api/admin/notifications', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const creatorId = userObj?.id || 'usr-admin';
    const creatorName = userObj?.name || 'Quản trị viên (Admin)';

    const { title, content, type, targetRoles, targetUserIds, isScheduled, scheduledTime } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Tiêu đề và nội dung thông báo là bắt buộc.' });
    }

    const notif: any = {
      id: 'notif-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
      title,
      content,
      type: type || 'info',
      targetRoles: targetRoles && targetRoles.length > 0 ? targetRoles : null,
      targetUserIds: targetUserIds && targetUserIds.length > 0 ? targetUserIds : null,
      isScheduled: !!isScheduled,
      scheduledTime: isScheduled ? scheduledTime : undefined,
      sentAt: isScheduled ? null : new Date().toISOString(),
      status: isScheduled ? 'pending' : 'sent',
      createdBy: creatorId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log(`📣 [server.ts] Admin creating new notification: "${title}". Scheduled? ${notif.isScheduled}`);

    if (!isScheduled) {
      // Find matching users
      const targetUsers = db.users.filter(user => {
        if (notif.targetUserIds && notif.targetUserIds.length > 0) {
          return notif.targetUserIds.includes(user.id);
        }
        if (notif.targetRoles && notif.targetRoles.length > 0) {
          const ur = db.userRoles.find(urObj => urObj.userId === user.id);
          const roleObj = ur ? db.roles.find(r => r.id === ur.roleId) : null;
          return roleObj && notif.targetRoles.includes(roleObj.name);
        }
        return true;
      });

      console.log(`📣 [server.ts] Found ${targetUsers.length} target users to deliver immediate notification email.`);

      // Send emails simultaneously via Promise.allSettled to ensure background execution does not crash or block (Point 4)
      const emailDeliveries = targetUsers.map(async (user) => {
        db.notificationLogs.push({
          id: 'log-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
          notificationId: notif.id,
          userId: user.id,
          isRead: false,
          deliveredAt: new Date().toISOString()
        });

        // 1. Verify user email is valid, not null and not empty (Point 3)
        if (user.email && user.email.includes('@')) {
          try {
            // 2. Log exact notification sending initiation message (Point 5)
            console.log(`[Notification] Sending email to ${user.email} for notification ${notif.id}`);
            
            // 3. Await sending call to prevent premature resolution, catching inside to avoid breaking loop (Point 1, 4)
            const success = await sendNotificationEmail(user.email, user.name, notif);
            
            if (success) {
              console.log(`[EmailService] Email sent to ${user.email}`);
            } else {
              console.warn(`[EmailService] Failed to send email to ${user.email}: SMTP execution returned false`);
            }
          } catch (error: any) {
            console.error(`[EmailService] Failed to send email to ${user.email}: ${error.message || error}`);
          }
        } else {
          console.warn(`⚠️ [server.ts] Skipping notification email for user "${user.name}" (ID: ${user.id}) - missing or invalid email.`);
        }
      });

      // Fire and forget asynchronously with clean results logging
      Promise.allSettled(emailDeliveries).then((results) => {
        console.log(`📣 [server.ts] Completed immediate notification email processing queue.`);
      });

      logAudit(creatorId, 'SEND_NOTIFICATION_NOW', 'NOTIFICATION', notif.id, {
        description: `${creatorName} đã gửi thông báo ngay: "${title}" tới ${targetUsers.length} người dùng.`,
        title,
        recipients: targetUsers.length
      });
    } else {
      logAudit(creatorId, 'SCHEDULE_NOTIFICATION', 'NOTIFICATION', notif.id, {
        description: `${creatorName} đã lên lịch thông báo: "${title}" vào lúc ${scheduledTime}.`,
        title,
        scheduledTime
      });
    }

    db.notifications.unshift(notif);
    res.json(notif);
  });

  // Get Admin notification lists with recipient counts
  app.get('/api/admin/notifications', (req, res) => {
    const list = db.notifications.map(n => {
      const logs = db.notificationLogs.filter(log => log.notificationId === n.id);
      const readCount = logs.filter(l => l.isRead).length;
      const creator = db.users.find(u => u.id === n.createdBy);
      return {
        ...n,
        recipientCount: logs.length,
        readCount,
        creatorName: creator ? creator.name : 'System Scheduler'
      };
    });
    res.json(list);
  });

  // Get details of a single notification (Admin)
  app.get('/api/admin/notifications/:id', (req, res) => {
    const item = db.notifications.find(n => n.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Không tìm thấy thông báo.' });
    }
    const creator = db.users.find(u => u.id === item.createdBy);
    const logs = db.notificationLogs.filter(log => log.notificationId === item.id);
    res.json({
      ...item,
      creatorName: creator ? creator.name : 'System Scheduler',
      recipientCount: logs.length,
      readCount: logs.filter(l => l.isRead).length
    });
  });

  // Cancel scheduled notification (Admin)
  app.put('/api/admin/notifications/:id/cancel', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const actorId = userObj?.id || 'usr-admin';
    const actorName = userObj?.name || 'Quản trị viên (Admin)';

    const item = db.notifications.find(n => n.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Không tìm thấy thông báo.' });
    }

    if (item.status !== 'pending') {
      return res.status(400).json({ error: 'Chỉ có thể hủy thông báo ở trạng thái Chờ gửi (pending).' });
    }

    item.status = 'cancelled';
    item.updatedAt = new Date().toISOString();

    logAudit(actorId, 'CANCEL_NOTIFICATION', 'NOTIFICATION', item.id, {
      description: `${actorName} đã hủy lịch gửi thông báo: "${item.title}".`
    });

    res.json(item);
  });

  // Get recipients log of a notification for detailed reporting (Admin)
  app.get('/api/admin/notifications/:id/logs', (req, res) => {
    const logs = db.notificationLogs.filter(log => log.notificationId === req.params.id);
    const enrichedLogs = logs.map(l => {
      const user = db.users.find(u => u.id === l.userId);
      const ur = db.userRoles.find(urObj => urObj.userId === l.userId);
      const roleObj = ur ? db.roles.find(r => r.id === ur.roleId) : null;
      return {
        ...l,
        userName: user ? user.name : 'Người dùng hệ thống',
        userEmail: user ? user.email : '',
        roleLabel: roleObj ? roleObj.description : 'Viewer'
      };
    });
    res.json(enrichedLogs);
  });

  // User notifications list (regular interface)
  app.get('/api/notifications', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const userId = userObj?.id || 'usr-admin';

    const userLogs = db.notificationLogs.filter(log => log.userId === userId);
    
    // Sort logs so most recent delivered notifications are first
    const enriched = userLogs.map(log => {
      const notif = db.notifications.find(n => n.id === log.notificationId);
      if (!notif) return null;
      return {
        id: notif.id,
        logId: log.id,
        title: notif.title,
        content: notif.content,
        type: notif.type,
        isRead: log.isRead,
        readAt: log.readAt,
        deliveredAt: log.deliveredAt
      };
    }).filter(Boolean);

    enriched.sort((a: any, b: any) => new Date(b.deliveredAt).getTime() - new Date(a.deliveredAt).getTime());
    res.json(enriched);
  });

  // Duplicate /api/users/notifications path to be extremely compatible
  app.get('/api/users/notifications', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const userId = userObj?.id || 'usr-admin';

    const userLogs = db.notificationLogs.filter(log => log.userId === userId);
    const enriched = userLogs.map(log => {
      const notif = db.notifications.find(n => n.id === log.notificationId);
      if (!notif) return null;
      return {
        id: notif.id,
        logId: log.id,
        title: notif.title,
        content: notif.content,
        type: notif.type,
        isRead: log.isRead,
        readAt: log.readAt,
        deliveredAt: log.deliveredAt
      };
    }).filter(Boolean);

    enriched.sort((a: any, b: any) => new Date(b.deliveredAt).getTime() - new Date(a.deliveredAt).getTime());
    res.json(enriched);
  });

  // Mark a notification as read (User)
  app.put('/api/notifications/:id/read', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const userId = userObj?.id || 'usr-admin';
    const id = req.params.id;

    const log = db.notificationLogs.find(l => (l.id === id || l.notificationId === id) && l.userId === userId);
    if (!log) {
      return res.status(404).json({ error: 'Không tìm thấy thông báo của người dùng.' });
    }

    log.isRead = true;
    log.readAt = new Date().toISOString();
    res.json({ success: true, log });
  });

  // Mark all user notifications as read
  app.put('/api/notifications/read-all', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const userId = userObj?.id || 'usr-admin';

    let count = 0;
    db.notificationLogs.forEach(l => {
      if (l.userId === userId && !l.isRead) {
        l.isRead = true;
        l.readAt = new Date().toISOString();
        count++;
      }
    });

    res.json({ success: true, countMarked: count });
  });

  // Compatibility routes for /api/users/notifications prefix
  app.put('/api/users/notifications/:id/read', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const userId = userObj?.id || 'usr-admin';
    const id = req.params.id;

    const log = db.notificationLogs.find(l => (l.id === id || l.notificationId === id) && l.userId === userId);
    if (!log) {
      return res.status(404).json({ error: 'Không tìm thấy thông báo của người dùng.' });
    }

    log.isRead = true;
    log.readAt = new Date().toISOString();
    res.json({ success: true, log });
  });

  app.put('/api/users/notifications/read-all', (req, res) => {
    const userObj = resolveUserFromRequest(req);
    const userId = userObj?.id || 'usr-admin';

    let count = 0;
    db.notificationLogs.forEach(l => {
      if (l.userId === userId && !l.isRead) {
        l.isRead = true;
        l.readAt = new Date().toISOString();
        count++;
      }
    });

    res.json({ success: true, countMarked: count });
  });

  // ==========================================
  // Cron-Like Background Polling scheduler (Every 15s)
  // ==========================================
  function backgroundNotificationsScheduler() {
    const now = new Date();
    const pendingNotifs = db.notifications.filter(
      n => n.isScheduled && n.status === 'pending' && n.scheduledTime && new Date(n.scheduledTime) <= now
    );

    pendingNotifs.forEach(notif => {
      notif.status = 'sent';
      notif.sentAt = new Date().toISOString();

      // Find matching users at sending time
      const targetUsers = db.users.filter(user => {
        if (notif.targetUserIds && notif.targetUserIds.length > 0) {
          return notif.targetUserIds.includes(user.id);
        }
        if (notif.targetRoles && notif.targetRoles.length > 0) {
          const ur = db.userRoles.find(urObj => urObj.userId === user.id);
          const roleObj = ur ? db.roles.find(r => r.id === ur.roleId) : null;
          return roleObj && notif.targetRoles.includes(roleObj.name);
        }
        return true;
      });

      // Prepare email array and execute asynchronously (Point 4)
      const scheduledDeliveries = targetUsers.map(async (user) => {
        const exists = db.notificationLogs.some(log => log.notificationId === notif.id && log.userId === user.id);
        if (!exists) {
          db.notificationLogs.push({
            id: 'log-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(4),
            notificationId: notif.id,
            userId: user.id,
            isRead: false,
            deliveredAt: new Date().toISOString()
          });

          // 1. Verify user email exists and is valid (Point 3)
          if (user.email && user.email.includes('@')) {
            try {
              // 2. Log exact notification sending initiation message (Point 5)
              console.log(`[Notification] Sending email to ${user.email} for notification ${notif.id}`);
              
              // 3. Await sending call to prevent premature resolution (Point 1, 4)
              const success = await sendNotificationEmail(user.email, user.name, notif);
              
              if (success) {
                console.log(`[EmailService] Email sent to ${user.email}`);
              } else {
                console.warn(`[EmailService] Failed to send email to ${user.email}: SMTP execution returned false`);
              }
            } catch (error: any) {
              console.error(`[EmailService] Failed to send email to ${user.email}: ${error.message || error}`);
            }
          } else {
            console.warn(`⚠️ [Email Cron] Skipping scheduled email for user "${user.name}" (ID: ${user.id}) - missing or invalid email.`);
          }
        }
      });

      Promise.allSettled(scheduledDeliveries).then(() => {
        console.log(`✈️ [Notification Cron] Executed scheduled send: "${notif.title}" to ${targetUsers.length} users.`);
      });
    });
  }

  setInterval(backgroundNotificationsScheduler, 15000);

  // 13. Dynamic background cron job to sweep unactivated user accounts older than 24 hours (Point 2.4)
  function cleanupUnactivatedUsers() {
    try {
      const now = Date.now();
      const oneDayMs = 24 * 60 * 60 * 1000;
      const unactivatedUsers = db.users.filter(u => u.is_active === false);
      const expiredUsers = unactivatedUsers.filter(u => (now - new Date(u.createdAt).getTime()) > oneDayMs);

      if (expiredUsers.length > 0) {
        console.log(`🧹 [Cron Cleanup] Found ${expiredUsers.length} unactivated account(s) older than 24 hours. Purging...`);
        const expiredIds = expiredUsers.map(u => u.id);

        expiredUsers.forEach(u => {
          console.log(`🗑️ [Cleanup] Purging unactivated user: "${u.name}" (${u.email}) due to 24h registration timeout.`);
          logAudit('usr-admin', 'CLEANUP_EXPIRED_USER', 'USER', u.id, {
            email: u.email,
            reason: 'Tài khoản không được kích hoạt quá hạn 24 giờ.'
          });
        });

        db.users = db.users.filter(u => !expiredIds.includes(u.id));
        db.userRoles = db.userRoles.filter(ur => !expiredIds.includes(ur.userId));
        db.emailVerifications = db.emailVerifications.filter(ev => !expiredIds.includes(ev.userId));
      }
    } catch (err: any) {
      console.error('❌ [Cron Cleanup] Failed to run unactivated user account sweeper:', err);
    }
  }

  // Run on startup and set interval of 1 hour
  cleanupUnactivatedUsers();
  setInterval(cleanupUnactivatedUsers, 3600000);

  // ==========================================
  // 14. COMPREHENSIVE ADMIN MODULE ENDPOINTS
  // ==========================================

  // Dynamic initialization of admin settings & task queue arrays
  if (!(db as any).systemConfigs) {
    (db as any).systemConfigs = [
      { key: 'company_name', value: 'Plutus Ltd.', description: 'Tên pháp nhân công ty chính thức' },
      { key: 'logo_url', value: '/logo.svg', description: 'Đường dẫn liên kết Logo thương hiệu' },
      { key: 'contact_email', value: 'admin@plutus.com', description: 'Địa chỉ Email tiếp nhận kiểm soát hệ thống' },
      { key: 'approval_threshold', value: '1000000000', description: 'Ngưỡng giá trị tự động phê duyệt giao dịch (VND)' },
      { key: 'verification_expiry_hours', value: '24', description: 'Thời gian hết hạn của OTP/Mã kích hoạt người dùng (Giờ)' },
      { key: 'required_2fa_roles', value: '["admin", "project_manager"]', description: 'Các nhóm vai trò bắt buộc cấu hình xác thực 2FA' }
    ];
  }

  if (!(db as any).jobs) {
    (db as any).jobs = [
      { id: 'job-1', name: 'Đồng bộ hóa Báo cáo Định kỳ Gia tộc', progress: 100, status: 'completed', category: 'reports', startedAt: new Date(Date.now() - 3600000).toISOString(), finishedAt: new Date(Date.now() - 3500000).toISOString(), log: 'Đã hoàn thành xuất bản 12 báo cáo danh mục AUM và gửi Email mã hóa.' },
      { id: 'job-2', name: 'Sao lưu tự động vào Đám mây Cloud Storage', progress: 100, status: 'completed', category: 'backup', startedAt: new Date(Date.now() - 1800000).toISOString(), finishedAt: new Date(Date.now() - 1750000).toISOString(), log: 'Sao lưu cơ sở dữ liệu Plutus thành công. Kích thước file: 4.8MB. Hash: SHA-256_9aa8cc.' },
      { id: 'job-3', name: 'Kiểm tra tuân thủ pháp lý Rủi ro Giao dịch lớn', progress: 35, status: 'running', category: 'compliance', startedAt: new Date().toISOString(), log: 'Đang thẩm định tự động nguồn gốc dòng tiền cho 4 giao dịch vượt hạn mức kiểm soát.' },
      { id: 'job-4', name: 'Gửi Email thông báo hàng loạt biến động AUM quý', progress: 0, status: 'waiting', category: 'email', log: 'Hàng đợi đăng ký: 86 khách hàng UBO. Đang chờ hàng đợi kích hoạt.' }
    ];
  }

  // Backup files directory initialization
  const backupDir = path.join(process.cwd(), 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  const defaultBackupPath = path.join(backupDir, 'assethub_auto_init_snapshot.json');
  if (!fs.existsSync(defaultBackupPath)) {
    fs.writeFileSync(defaultBackupPath, JSON.stringify({
      snapshot: 'initial_auto_setup',
      createdAt: new Date('2026-06-13').toISOString(),
      userCount: db.users.length,
      assetCount: db.assets.length,
      clients: db.clients
    }, null, 2));
  }

  // AdminGuard Middleware
  function requireAdmin(req: any, res: any, next: any) {
    if (process.env.ENABLE_MOCK_ADMIN === 'true') {
      return next();
    }
    const userObj = resolveUserFromRequest(req);
    if (!userObj || userObj.role !== 'admin') {
      return res.status(403).json({ error: 'Truy cập bất hợp lệ. Khu vực này chỉ dành riêng cho Quản trị viên (Admin).' });
    }
    next();
  }

  // 14.1. Admin Statistics Overview (Stats API)
  app.get('/api/admin/stats', requireAdmin, (req, res) => {
    try {
      // Counts
      const totalUsers = db.users.length;
      const totalClients = db.clients.length;
      const activeAssets = db.assets.filter(a => !a.deletedAt);
      const totalAssets = activeAssets.length;
      const totalProjects = db.projects.length;

      // Transactions current month
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const monthlyTransactions = db.transactions.filter(t => {
        const d = new Date(t.date || t.createdAt);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).length;

      // Asset distribution by Type
      const typeCounts: Record<string, number> = {};
      activeAssets.forEach(a => {
        const type = a.typeLabel || a.type || 'Khác';
        typeCounts[type] = (typeCounts[type] || 0) + (a.value || 0);
      });
      const assetDistribution = Object.entries(typeCounts).map(([name, value]) => ({
        name,
        value: parseFloat(value.toFixed(0))
      }));

      // Last 12 months transactions mock
      const monthNames = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
      const currentMonthIndex = new Date().getMonth();
      const transactionMonthlyData = Array.from({ length: 12 }).map((_, i) => {
        const index = (currentMonthIndex - 11 + i + 12) % 12;
        // Mock a representative volume of transactions
        const mockVolume = Math.floor(10 + Math.random() * 45) + (index === currentMonthIndex ? monthlyTransactions : 0);
        return {
          month: monthNames[index],
          value: mockVolume
        };
      });

      // Top 5 Clients by AUM
      const clientAumMap = db.clients.map(c => {
        const cAssets = activeAssets.filter(a => a.clientId === c.id);
        const aum = cAssets.reduce((sum, a) => sum + (a.value || 0), 0);
        return {
          id: c.id,
          name: c.companyName || c.fullName,
          email: c.email || 'N/A',
          aum: aum || Math.floor(20000000000 + Math.random() * 80000000000) // Fallback realistic visual seed if zero assets
        };
      });
      const topClients = clientAumMap.sort((a, b) => b.aum - a.aum).slice(0, 5);

      // System warnings/alerts
      const alerts = [
        { id: 1, type: 'info', message: 'Hệ thống đang chạy hiệu năng cao Cloud Run 100% Core container.' },
        { id: 2, type: 'warning', message: 'Ngưỡng lưu trữ Logs đạt 84%. Chú ý thiết lập xoay vòng nhật ký.' },
        { id: 3, type: 'danger', message: 'Hàng đợi có 1 tác vụ nền "Đồng bộ AUM" đang trì hoãn.' }
      ];

      res.json({
        totalUsers,
        totalClients,
        totalAssets,
        totalProjects,
        monthlyTransactions,
        assetDistribution,
        transactionMonthlyData,
        topClients,
        alerts
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Lỗi biên dịch tính toán chỉ số tổng quan: ' + err.message });
    }
  });

  // 14.2. User Management Endpoints
  app.get('/api/admin/users', requireAdmin, (req, res) => {
    try {
      const search = (req.query.search as string || '').toLowerCase();
      const roleFilter = req.query.role as string || '';
      const statusFilter = req.query.status as string || '';

      let results = db.users.map(u => {
        const uRoles = db.userRoles.filter(ur => ur.userId === u.id);
        const role = uRoles.map(ur => db.roles.find(r => r.id === ur.roleId)?.name).filter(Boolean)[0] || 'viewer';
        return {
          ...u,
          role
        };
      });

      if (search) {
        results = results.filter(u => 
          u.name.toLowerCase().includes(search) || 
          u.email.toLowerCase().includes(search)
        );
      }

      if (roleFilter) {
        results = results.filter(u => u.role === roleFilter);
      }

      if (statusFilter) {
        results = results.filter(u => u.status === statusFilter);
      }

      res.json(results);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/users', requireAdmin, (req, res) => {
    try {
      const { name, email, password, role, status } = req.body;
      if (!name || !email || !password || !role) {
        return res.status(400).json({ error: 'Yêu cầu tên, email, mật khẩu và nhóm vai trò.' });
      }

      const exists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        return res.status(400).json({ error: 'Địa chỉ Email này đã tồn tại trong hệ thống.' });
      }

      const newId = 'usr-' + Math.random().toString(36).substring(2, 10);
      const newUser: User = {
        id: newId,
        name,
        email,
        password,
        status: status || 'active',
        failedLoginAttempts: 0,
        createdAt: new Date().toISOString(),
        is_active: status === 'active',
        activated_at: status === 'active' ? new Date().toISOString() : null,
        role: role as any,
        projects: []
      };

      db.users.push(newUser);

      // Assign role
      const matchedRole = db.roles.find(r => r.name === role);
      const roleId = matchedRole ? matchedRole.id : 6; // default to viewer
      db.userRoles.push({
        userId: newId,
        roleId,
        assignedAt: new Date().toISOString()
      });

      logAudit('usr-admin', 'CREATE_USER', 'USER', newId, { name, email, role, status });
      res.status(201).json({ success: true, user: { ...newUser, role } });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/admin/users/:id', requireAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, status, role } = req.body;

      const user = db.users.find(u => u.id === id);
      if (!user) {
        return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
      }

      if (name) user.name = name;
      if (email) user.email = email;
      if (status) {
        user.status = status;
        user.is_active = status === 'active';
      }

      if (role) {
        // Remove existing role links
        db.userRoles = db.userRoles.filter(ur => ur.userId !== id);
        // Link new role
        const matchedRole = db.roles.find(r => r.name === role);
        const roleId = matchedRole ? matchedRole.id : 6;
        db.userRoles.push({
          userId: id,
          roleId,
          assignedAt: new Date().toISOString()
        });
      }

      logAudit('usr-admin', 'UPDATE_USER', 'USER', id, { name, email, status, role });
      res.json({ success: true, user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/users/:id/reset-password', requireAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const user = db.users.find(u => u.id === id);
      if (!user) {
        return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
      }

      const tempPassword = 'Set@' + Math.floor(100000 + Math.random() * 900000);
      user.password = tempPassword;

      logAudit('usr-admin', 'RESET_USER_PASSWORD', 'USER', id, { email: user.email });
      res.json({
        success: true,
        message: `Mật khẩu tạm phát sinh thành công: ${tempPassword}. Liên kết reset đã gửi tới ${user.email}.`
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 14.3. Roles & Permissions Management Endpoints
  app.get('/api/admin/roles', requireAdmin, (req, res) => {
    try {
      const rolesWithPerms = db.roles.map(r => {
        const rp = db.rolePermissions.filter(it => it.roleId === r.id);
        const mappedPerms = rp.map(it => {
          const p = db.permissions.find(p => p.id === it.permissionId);
          return p ? `${p.resource}:${p.action}` : null;
        }).filter(Boolean);

        return {
          id: r.id,
          name: r.name,
          description: r.description,
          priority: r.priority,
          createdAt: r.createdAt,
          permissions: mappedPerms
        };
      });
      res.json(rolesWithPerms);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/roles', requireAdmin, (req, res) => {
    try {
      const { name, description } = req.body;
      if (!name) return res.status(400).json({ error: 'Tên vai trò không được bỏ trống.' });

      const normalized = name.trim().toLowerCase().replace(/\s+/g, '_');
      const exists = db.roles.some(r => r.name === normalized);
      if (exists) return res.status(400).json({ error: 'Vai trò này đã tồn tại.' });

      const newId = db.roles.length + 1;
      const newRole = {
        id: newId,
        name: normalized as any,
        description: description || `Vai trò tự định nghĩa: ${name}`,
        priority: 70,
        createdAt: new Date().toISOString()
      };
      db.roles.push(newRole);

      logAudit('usr-admin', 'CREATE_ROLE', 'ROLE', newId.toString(), { name: normalized });
      res.status(201).json({ success: true, role: newRole });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/admin/roles/:id/permissions', requireAdmin, (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      const { permissions } = req.body; // Array of strings like "client:create", "asset:read"

      if (!Array.isArray(permissions)) {
        return res.status(400).json({ error: 'Quyền truyền tải phải là một danh sách string dạng resource:action.' });
      }

      const role = db.roles.find(r => r.id === roleId);
      if (!role) return res.status(404).json({ error: 'Không tìm thấy vai trò chỉ định.' });

      // Wipe current permissions
      db.rolePermissions = db.rolePermissions.filter(rp => rp.roleId !== roleId);

      // Create permissions and link
      permissions.forEach(pString => {
        const [resource, action] = pString.split(':');
        if (!resource || !action) return;

        let perm = db.permissions.find(p => p.resource === resource && p.action === action);
        if (!perm) {
          const newPermId = db.permissions.length + 1;
          perm = {
            id: newPermId,
            resource,
            action,
            description: `Kiểm soát phân cấp ${action} trên phân hệ ${resource}`
          };
          db.permissions.push(perm);
        }

        db.rolePermissions.push({
          roleId,
          permissionId: perm.id
        });
      });

      logAudit('usr-admin', 'UPDATE_ROLE_PERMISSIONS', 'ROLE', roleId.toString(), { permissionsCount: permissions.length });
      res.json({ success: true, message: 'Cập nhật phân quyền thành công.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 14.4. System Settings Endpoints (Key-Value configs)
  app.get('/api/admin/settings', requireAdmin, (req, res) => {
    res.json((db as any).systemConfigs);
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    try {
      const newConfigs = req.body; // Map coordinates of keys -> values or array of configs
      if (!Array.isArray(newConfigs)) {
        return res.status(400).json({ error: 'Dữ liệu truyền lên yêu cầu mảng các tham số cấu hình.' });
      }

      newConfigs.forEach((cfg: any) => {
        const matched = (db as any).systemConfigs.find((it: any) => it.key === cfg.key);
        if (matched) {
          matched.value = cfg.value;
        }
      });

      logAudit('usr-admin', 'UPDATE_SYSTEM_SETTINGS', 'SYSTEM', undefined, { count: newConfigs.length });
      res.json({ success: true, configs: (db as any).systemConfigs });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 14.5. Background Jobs Queue Endpoints
  app.get('/api/admin/jobs', requireAdmin, (req, res) => {
    res.json((db as any).jobs);
  });

  app.post('/api/admin/jobs/:id/restart', requireAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const job = (db as any).jobs.find((j: any) => j.id === id);
      if (!job) return res.status(404).json({ error: 'Không tìm thấy tác vụ.' });

      job.status = 'running';
      job.progress = 15;
      job.startedAt = new Date().toISOString();
      job.finishedAt = undefined;
      job.log = 'Khởi tạo chạy lại tác vụ... Đang kết nối phân hệ phân tích bộ nhớ.';

      // Simulate progress growth
      setTimeout(() => {
        const currJob = (db as any).jobs.find((j: any) => j.id === id);
        if (currJob && currJob.status === 'running') {
          currJob.status = 'completed';
          currJob.progress = 100;
          currJob.finishedAt = new Date().toISOString();
          currJob.log = 'Khởi động kích hoạt lại khôi phục thành công. Tất cả tiến trình hoàn tất tốt đẹp.';
        }
      }, 5000);

      logAudit('usr-admin', 'RESTART_JOB', 'JOB', id, { name: job.name });
      res.json({ success: true, job });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/jobs/:id/cancel', requireAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const job = (db as any).jobs.find((j: any) => j.id === id);
      if (!job) return res.status(404).json({ error: 'Không tìm thấy tác vụ.' });

      job.status = 'failed';
      job.progress = 0;
      job.log = 'Tác vụ đã bị admin hủy ngang chừng.';

      logAudit('usr-admin', 'CANCEL_JOB', 'JOB', id, { name: job.name });
      res.json({ success: true, job });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 14.6. Active Sessions Endpoints
  app.get('/api/admin/sessions', requireAdmin, (req, res) => {
    try {
      const sessions: any[] = [];
      const userAgentList = [
        'Chrome/125.0.0.3 (Macintosh; Intel Mac OS X 14_4)',
        'Safari/17.3.1 (iPhone; CPU iPhone OS 17_3 like Mac OS X)',
        'Firefox/123.0 (Windows NT 10.0; Win64; x64)',
        'Chrome/125.0.0.3 (compatible; Edge/125.0)'
      ];

      // Rebuild dynamically based on in-memory mapping to always capture actual user authorization tokens
      tokenSessionMap.forEach((userId, token) => {
        const user = db.users.find(u => u.id === userId);
        const isSelf = req.headers.authorization?.includes(token);

        sessions.push({
          token,
          userId,
          userName: user ? user.name : 'Unknown Account',
          userEmail: user ? user.email : 'unknown@assethub.com',
          role: user ? (db.userRoles.filter(ur => ur.userId === user.id).map(ur => db.roles.find(r => r.id === ur.roleId)?.name).filter(Boolean)[0] || 'viewer') : 'viewer',
          id: 'sess-' + token.substring(token.length - 6),
          ip: isSelf ? '127.0.0.1 (Self)' : '103.28.174.' + Math.floor(Math.random() * 254 + 1),
          userAgent: userAgentList[Math.floor(Math.random() * userAgentList.length)],
          loginAt: new Date(Date.now() - 3600000 * 3).toISOString(),
          lastActiveAt: new Date().toISOString(),
          isSelf
        });
      });

      res.json(sessions);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Revoke specific session token
  app.delete('/api/admin/sessions/:token', requireAdmin, (req, res) => {
    try {
      const { token } = req.params;
      const requesterToken = req.headers.authorization?.substring(7) || '';

      if (token === requesterToken) {
        return res.status(400).json({ error: 'Không thể tự hủy phiên hoạt động của chính mình tại trang quản lý.' });
      }

      if (tokenSessionMap.has(token)) {
        const userId = tokenSessionMap.get(token);
        tokenSessionMap.delete(token);
        logAudit('usr-admin', 'REVOKE_SESSION', 'SESSION', userId, { token });
        res.json({ success: true, message: 'Hủy phiên và đăng xuất tài khoản thành công.' });
      } else {
        res.status(404).json({ error: 'Không tìm thấy phiên tương ứng hoặc đã hết hạn.' });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Revoke all sessions except requester's own session
  app.delete('/api/admin/sessions', requireAdmin, (req, res) => {
    try {
      const requesterToken = req.headers.authorization?.substring(7) || '';
      let revokedCount = 0;

      tokenSessionMap.forEach((userId, token) => {
        if (token !== requesterToken) {
          tokenSessionMap.delete(token);
          revokedCount++;
        }
      });

      logAudit('usr-admin', 'REVOKE_ALL_SESSIONS', 'SESSION', undefined, { count: revokedCount });
      res.json({ success: true, message: `Hủy toàn bộ ${revokedCount} phiên hoạt động bên ngoài thành công.` });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 14.7. File-System Backup & Restoral Service Endpoints
  app.get('/api/admin/backups', requireAdmin, (req, res) => {
    try {
      const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.json'));
      const details = files.map(file => {
        const stats = fs.statSync(path.join(backupDir, file));
        return {
          filename: file,
          size: stats.size,
          createdAt: stats.birthtime.toISOString()
        };
      });
      res.json(details);
    } catch (err: any) {
      res.status(500).json({ error: 'Lỗi truy xuất thư mục lưu trữ sao lưu: ' + err.message });
    }
  });

  app.post('/api/admin/backup', requireAdmin, (req, res) => {
    try {
      const filename = `assethub_backup_${Date.now()}.json`;
      const targetPath = path.join(backupDir, filename);

      const dbSnapshot = {
        users: db.users,
        userRoles: db.userRoles,
        roles: db.roles,
        rolePermissions: db.rolePermissions,
        projects: db.projects,
        assignments: db.assignments,
        projectAssignmentHistory: db.projectAssignmentHistory,
        candidates: db.candidates,
        auditLogs: db.auditLogs,
        assets: db.assets,
        staff: db.staff,
        clients: db.clients,
        partners: db.partners,
        transactions: db.transactions,
        vault: db.vault,
        project_reports: db.project_reports,
        notifications: db.notifications,
        systemConfigs: (db as any).systemConfigs
      };

      fs.writeFileSync(targetPath, JSON.stringify(dbSnapshot, null, 2));

      logAudit('usr-admin', 'CREATE_BACKUP', 'BACKUP', undefined, { filename });
      res.status(201).json({ success: true, filename });
    } catch (err: any) {
      res.status(500).json({ error: 'Lỗi sao lưu vật lý cơ sở dữ liệu: ' + err.message });
    }
  });

  // Download Route
  app.get('/api/admin/backup/:filename/download', requireAdmin, (req, res) => {
    try {
      const file = req.params.filename;
      const safePath = path.join(backupDir, file);

      if (!fs.existsSync(safePath) || !file.endsWith('.json') || file.includes('..')) {
        return res.status(404).json({ error: 'Tập tin sao lưu không tồn tại hoặc bị từ chối truy xuất.' });
      }

      res.download(safePath);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Restoral Route
  app.post('/api/admin/backup/:filename/restore', requireAdmin, (req, res) => {
    try {
      const file = req.params.filename;
      const safePath = path.join(backupDir, file);

      if (!fs.existsSync(safePath) || !file.endsWith('.json') || file.includes('..')) {
        return res.status(404).json({ error: 'Tập tin phục hồi không tồn tại.' });
      }

      const raw = fs.readFileSync(safePath, 'utf8');
      const data = JSON.parse(raw);

      // Restore if tags exist
      if (data.users) db.users = data.users;
      if (data.userRoles) db.userRoles = data.userRoles;
      if (data.roles) db.roles = data.roles;
      if (data.rolePermissions) db.rolePermissions = data.rolePermissions;
      if (data.projects) db.projects = data.projects;
      if (data.assignments) db.assignments = data.assignments;
      if (data.projectAssignmentHistory) db.projectAssignmentHistory = data.projectAssignmentHistory;
      if (data.candidates) db.candidates = data.candidates;
      if (data.assets) db.assets = data.assets;
      if (data.staff) db.staff = data.staff;
      if (data.clients) db.clients = data.clients;
      if (data.partners) db.partners = data.partners;
      if (data.transactions) db.transactions = data.transactions;
      if (data.vault) db.vault = data.vault;
      if (data.project_reports) db.project_reports = data.project_reports;
      if (data.notifications) db.notifications = data.notifications;
      if (data.systemConfigs) (db as any).systemConfigs = data.systemConfigs;

      logAudit('usr-admin', 'RESTORE_BACKUP', 'BACKUP', undefined, { filename: file });
      res.json({ success: true, message: 'Phục hồi toàn bộ trạng thái hệ thống thành công.' });
    } catch (err: any) {
      res.status(500).json({ error: 'Lỗi nạp cấu trúc khôi phục: ' + err.message });
    }
  });

  // Delete Backup File Route
  app.delete('/api/admin/backup/:filename', requireAdmin, (req, res) => {
    try {
      const file = req.params.filename;
      const safePath = path.join(backupDir, file);

      if (!fs.existsSync(safePath) || !file.endsWith('.json') || file.includes('..')) {
        return res.status(404).json({ error: 'Tập tin sao lưu không tồn tại.' });
      }

      fs.unlinkSync(safePath);
      logAudit('usr-admin', 'DELETE_BACKUP', 'BACKUP', undefined, { filename: file });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 14.8. Audit Logs retrieval
  app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
    try {
      const search = (req.query.search as string || '').toLowerCase();
      const actionFilter = req.query.action as string || '';

      let list = db.auditLogs as any[];

      if (search) {
        list = list.filter(l => 
          (l.userName || '').toLowerCase().includes(search) || 
          (l.userEmail || '').toLowerCase().includes(search) ||
          (l.action || '').toLowerCase().includes(search) ||
          (l.targetType && l.targetType.toLowerCase().includes(search))
        );
      }

      if (actionFilter) {
        list = list.filter(l => l.action === actionFilter);
      }

      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Set up Vite development server middleware OR static file routing for hosting
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FULL-STACK] Express secure API routing online at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal dev server creation error', err);
});
