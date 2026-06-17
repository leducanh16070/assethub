import { Controller, Post, Get, Put, Body, Param, Request, UseGuards, UnauthorizedException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { StaffAuthGuard } from '../../common/guards/staff-auth.guard';

@Controller('staff')
export class StaffAuthController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  async login(@Body() body: any) {
    const { email, password } = body;
    if (!email || !password) {
      throw new UnauthorizedException('Thiếu email hoặc mật khẩu.');
    }

    const demoStaff = [
      { email: 'manager@demo.com', role: 'project_manager', name: 'Trần Lê Minh Hoàng', id: 'usr-staff-manager' },
      { email: 'analyst@demo.com', role: 'analyst', name: 'Phạm Quốc Đạt', id: 'usr-staff-analyst' },
      { email: 'compliance@demo.com', role: 'compliance', name: 'Lê Thị Hoài Thu', id: 'usr-staff-compliance' },
      { email: 'hr@demo.com', role: 'hr', name: 'Ngô Thị Hồng Nhung', id: 'usr-staff-hr' },
      { email: 'viewer@demo.com', role: 'viewer', name: 'Vũ Hoàng Long', id: 'usr-staff-viewer' }
    ];

    const matched = demoStaff.find(s => s.email.toLowerCase() === email.toLowerCase());

    if (matched && password === '123456') {
      const payload = {
        sub: matched.id,
        id: matched.id,
        name: matched.name,
        email: matched.email,
        roles: [matched.role],
        role: matched.role,
        staffId: matched.id
      };

      const secret = this.configService.get<string>('JWT_SECRET') || 'default_secret_for_signing_tokens';
      const token = await this.jwtService.signAsync(payload, {
        secret,
        expiresIn: '24h'
      });

      return {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        token
      };
    }

    throw new UnauthorizedException('Tài khoản hoặc mật khẩu không chính xác.');
  }
}

@Controller('staff')
@UseGuards(StaffAuthGuard)
export class StaffPortalController {
  private mockStaffRecords = [
    {
      id: 'STAFF-MGR01',
      fullName: 'Trần Lê Minh Hoàng',
      email: 'manager@demo.com',
      phone: '+84 911 223 344',
      position: 'Quản lý Dự án Trung cấp',
      department: 'Phòng Điều hành Dự án (PMO)',
      joinDate: '2023-01-10',
      cumulativeCommissions: 145000000,
      commissionOutstanding: 12000000,
      rating: 5,
      successRate: '94.5%',
      kpi: '88/100',
      revenueTarget: '20B đ',
      revenueCurrent: '17.6B đ',
      commissionStructure: {
        maintenanceFee: '0.5%',
        performanceBonus: '8%',
        kpiOverTarget: '3%',
        riskAppetite: 'Tăng trưởng - Cân Bằng',
        riskScore: 45
      }
    },
    {
      id: 'STAFF-ANA02',
      fullName: 'Phạm Quốc Đạt',
      email: 'analyst@demo.com',
      phone: '+84 944 555 666',
      position: 'Chuyên viên Phân tích Asset',
      department: 'Phòng Nghiên cứu & Phân tích cơ hội',
      joinDate: '2024-03-01',
      cumulativeCommissions: 65000000,
      commissionOutstanding: 5000000,
      rating: 4,
      successRate: '91.2%',
      kpi: '90/100',
      revenueTarget: '10B đ',
      revenueCurrent: '9.0B đ',
      commissionStructure: {
        maintenanceFee: '0.3%',
        performanceBonus: '5%',
        kpiOverTarget: '2%',
        riskAppetite: 'Phòng thủ - Thận trọng',
        riskScore: 15
      }
    },
    {
      id: 'STAFF-CMP03',
      fullName: 'Lê Thị Hoài Thu',
      email: 'compliance@demo.com',
      phone: '+84 909 888 111',
      position: 'Trưởng ban Kiểm soát tuân thủ',
      department: 'Ban Pháp chế & Kiểm soát rủi ro',
      joinDate: '2022-11-20',
      cumulativeCommissions: 0,
      commissionOutstanding: 0,
      rating: 5,
      successRate: '100%',
      kpi: '100/100',
      revenueTarget: 'Kế hoạch kiểm soát',
      revenueCurrent: 'Hoàn thành 100%',
      commissionStructure: {
        maintenanceFee: 'Lương cố định',
        performanceBonus: 'Thưởng quý',
        kpiOverTarget: 'Thưởng tuân thủ',
        riskAppetite: 'Nghiêm ngặt',
        riskScore: 5
      }
    },
    {
      id: 'STAFF-HR04',
      fullName: 'Ngô Thị Hồng Nhung',
      email: 'hr@demo.com',
      phone: '+84 922 444 888',
      position: 'Chuyên viên Nhân sự & Tuyển dụng',
      department: 'Phòng Nhân sự & Đào tạo',
      joinDate: '2023-06-15',
      cumulativeCommissions: 0,
      commissionOutstanding: 0,
      rating: 4,
      successRate: '92%',
      kpi: '95/100',
      revenueTarget: 'Tuyển dụng & Đào tạo',
      revenueCurrent: 'Hoàn thành 95%',
      commissionStructure: {
        maintenanceFee: 'Lương cố định',
        performanceBonus: 'Thưởng KPI vị trí',
        kpiOverTarget: 'Thưởng tuyển dụng xuất sắc',
        riskAppetite: 'Chính trực',
        riskScore: 10
      }
    },
    {
      id: 'STAFF-VIW05',
      fullName: 'Vũ Hoàng Long',
      email: 'viewer@demo.com',
      phone: '+84 977 123 987',
      position: 'Cộng tác viên Phân tích Thử việc',
      department: 'Bộ phận Quan sát & Kiến tập',
      joinDate: '2025-05-15',
      cumulativeCommissions: 0,
      commissionOutstanding: 0,
      rating: 3,
      successRate: '80%',
      kpi: '50/100',
      revenueTarget: '5B đ',
      revenueCurrent: '2.5B đ',
      commissionStructure: {
        maintenanceFee: '0.1%',
        performanceBonus: '2%',
        kpiOverTarget: '1%',
        riskAppetite: 'Quan sát & Học hỏi',
        riskScore: 30
      }
    }
  ];

  @Get('profile')
  async getProfile(@Request() req: any) {
    const userEmail = req.user.email;
    const record = this.mockStaffRecords.find(s => s.email.toLowerCase() === userEmail.toLowerCase());
    
    if (!record) {
      throw new NotFoundException('Không tìm thấy hồ sơ nhân viên.');
    }

    return {
      ...record,
      roleType: req.userRole
    };
  }

  @Put('profile')
  async updateProfile(@Request() req: any, @Body() body: any) {
    const userEmail = req.user.email;
    const record = this.mockStaffRecords.find(s => s.email.toLowerCase() === userEmail.toLowerCase());

    if (!record) {
      throw new NotFoundException('Không tìm thấy dữ liệu nhân viên.');
    }

    if (body.phone) {
      record.phone = body.phone;
    }
    if (body.fullName) {
      record.fullName = body.fullName;
    }

    return {
      success: true,
      data: {
        ...record,
        roleType: req.userRole
      }
    };
  }

  @Get('projects')
  async getProjects(@Request() req: any) {
    const role = req.userRole;

    const allProjects = [
      { id: 'project-v-capital', code: 'PROJ-VCAP', name: 'Quỹ đầu tư V-Capital', description: 'Quản lý dòng tiền, tài sản & đối tác thuộc khối quỹ đầu tư mạo hiểm V-Capital.', status: 'active', progress: 92, roleInProject: 'viewer' },
      { id: 'project-elysium', code: 'PROJ-ELYSIUM', name: 'Dự án Elysium Trust', description: 'Dự án ủy thác gia tộc, quản lý biệt thự Canary Wharf và siêu du thuyền.', status: 'active', progress: 78, roleInProject: 'viewer' },
      { id: 'project-phi-long', code: 'PROJ-PHILONG', name: 'Dự án NP Long Family', description: 'Quản lý danh mục đầu tư cá nhân, Penthouse Serenity và trái phiếu rủi ro.', status: 'active', progress: 65, roleInProject: 'viewer' }
    ];

    if (role === 'project_manager') {
      return allProjects.filter(p => p.id !== 'project-v-capital').map(p => ({
        ...p,
        roleInProject: 'manager'
      }));
    } else if (role === 'analyst') {
      return allProjects.filter(p => p.id === 'project-elysium').map(p => ({
        ...p,
        roleInProject: 'analyst'
      }));
    }

    return allProjects;
  }

  @Get('projects/:id/tasks')
  async getProjectTasks(@Param('id') projectId: string) {
    if (projectId === 'project-v-capital') {
      return [
        { id: 'tsk-v1', name: 'Thẩm định hồ sơ công ty thành viên NextGen FinTech', status: 'completed', dueDate: '15/06/2026' },
        { id: 'tsk-v2', name: 'Lập báo cáo lợi nhuận ròng quý 2 quỹ đầu tư', status: 'pending', dueDate: '25/06/2026' },
        { id: 'tsk-v3', name: 'Giải ngân đợt 2 cho chuỗi cung ứng nông sản xanh', status: 'pending', dueDate: '30/06/2026' }
      ];
    } else if (projectId === 'project-elysium') {
      return [
        { id: 'tsk-e1', name: 'Chuản bị văn bản họp đại hội đồng gia tộc', status: 'completed', dueDate: '10/06/2026' },
        { id: 'tsk-e2', name: 'Đối soát kỹ thuật & Bảo hiểm siêu du thuyền Canary Wharf', status: 'completed', dueDate: '12/06/2026' },
        { id: 'tsk-e3', name: 'Thẩm định nợ đòn bẩy LTV Biệt thự Hồ Tràm', status: 'pending', dueDate: '22/06/2026' }
      ];
    } else {
      return [
        { id: 'tsk-p1', name: 'Xem xét rủi ro pháp lý Penthouse Serenity', status: 'completed', dueDate: '05/06/2026' },
        { id: 'tsk-p2', name: 'Khảo sát thực địa Tài sản ủy thác NP Long Family', status: 'pending', dueDate: '28/06/2026' }
      ];
    }
  }

  @Get('performance')
  async getPerformance(@Request() req: any) {
    const userEmail = req.user.email;
    const record = this.mockStaffRecords.find(s => s.email.toLowerCase() === userEmail.toLowerCase());

    if (!record) {
      throw new NotFoundException('Không tìm thấy thực thể nhân viên.');
    }

    return {
      cumulativeCommissions: record.cumulativeCommissions,
      commissionOutstanding: record.commissionOutstanding,
      rating: record.rating,
      successRate: record.successRate,
      revenueProgress: record.fullName === 'Trần Lê Minh Hoàng' ? 88 : record.fullName === 'Phạm Quốc Đạt' ? 90 : 100,
      revenueTarget: record.revenueTarget,
      revenueCurrent: record.revenueCurrent,
      commissionHistory: [
        { date: '10/06/2026', asset: 'Biệt Thự Biển - Sanctuary Hồ Tràm', type: 'Duy trì hàng tháng', amount: 3500000, status: 'Hoàn tất' },
        { date: '05/06/2026', asset: 'Dự án Penthouse Serenity', type: 'Thưởng tái cấp vốn', amount: 8500000, status: 'Hoàn tất' },
        { date: '15/05/2026', asset: 'Quỹ đầu tư V-Capital', type: 'Thưởng hiệu suất năm', amount: 120000000, status: 'Hoàn tất' }
      ]
    };
  }

  @Get('notifications')
  async getNotifications() {
    return [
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
  }

  @Get('team')
  async getTeam(@Request() req: any) {
    if (req.userRole !== 'project_manager') {
      throw new ForbiddenException('Chỉ Project Manager mới có quyền xem thông tin team dự án.');
    }

    return [
      { id: 'T1', name: 'Phạm Quốc Đạt', email: 'analyst@demo.com', role: 'Chuyên viên Phân tích Asset', status: 'Online', phone: '+84 944 555 666', avatarBg: 'bg-teal-500' },
      { id: 'T2', name: 'Lê Thị Hoài Thu', email: 'compliance@demo.com', role: 'Kiểm soát tuân thủ trưởng', status: 'Online', phone: '+84 909 888 111', avatarBg: 'bg-indigo-500' },
      { id: 'T3', name: 'Trần Minh Tuấn', email: 'tuan.tran@assethub.com', role: 'Môi giới BĐS Đối tác', status: 'Offline', phone: '+84 955 111 222', avatarBg: 'bg-amber-500' }
    ];
  }

  @Get('my-team')
  async getMyTeam(@Request() req: any) {
    // Standard mock structure matching our DB seed for backward compatibility or direct calls
    return {
      team: {
        id: 'team-pmo-analyst',
        name: 'Phòng Điều hành & Phân tích',
        department: 'Phòng Điều hành Dự án & Phân tích (PMO)'
      },
      teamLead: {
        id: 'STAFF-MGR01',
        fullName: 'Trần Lê Minh Hoàng',
        position: 'Quản lý Dự án Trung cấp'
      },
      members: [
        { id: 'STAFF-MGR01', fullName: 'Trần Lê Minh Hoàng', position: 'Quản lý Dự án Trung cấp', role: 'project_manager', isTeamLead: true, joinedAt: '2025-01-10' },
        { id: 'STAFF-ANA02', fullName: 'Phạm Quốc Đạt', position: 'Chuyên viên Phân tích Asset', role: 'analyst', isTeamLead: false, joinedAt: '2025-01-10' },
        { id: 'STAFF-VIW05', fullName: 'Vũ Hoàng Long', position: 'Cộng tác viên Phân tích Thử việc', role: 'viewer', isTeamLead: false, joinedAt: '2025-05-15' }
      ]
    };
  }
}
