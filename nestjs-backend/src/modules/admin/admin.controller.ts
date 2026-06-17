import { Controller, Get, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Mock Operational Admin Panel (Bảng Quản Trị Hệ Thống)')
@ApiBearerAuth('JWT-Auth')
@Controller('admin')
export class AdminController {
  constructor(private readonly configService: ConfigService) {}

  private checkMockDisabled() {
    const isMockEnabled = this.configService.get<string>('ENABLE_MOCK_ADMIN') === 'true';
    if (!isMockEnabled) {
      throw new HttpException(
        'Hành động bị từ chối: Mock Admin Mode đang không hoạt động (ENABLE_MOCK_ADMIN !== true). Vui lòng cấu hình biến môi trường để chạy thử nghiệm.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  @Get('stats')
  @ApiOperation({ summary: 'Truy vấn thống kê tổng quan quản trị (Stats overview)' })
  @ApiResponse({ status: 200, description: 'Đồng bộ hóa giữ liệu thống kê thành công.' })
  async getStats() {
    this.checkMockDisabled();

    return {
      totalClients: 42,
      totalAssets: 156,
      totalStaff: 28,
      totalProjects: 12,
      transactionsThisMonth: 3400000000,
      assetDistribution: [
        { type: 'real_estate', count: 45, totalValue: 125000000000 },
        { type: 'equity', count: 38, totalValue: 84000000000 },
        { type: 'bond', count: 12, totalValue: 30000000000 },
        { type: 'infrastructure', count: 7, totalValue: 55000000000 },
      ],
      monthlyTransactions: [
        { month: '2024-01', totalAmount: 1800000000, count: 23 },
        { month: '2024-02', totalAmount: 2100000000, count: 28 },
        { month: '2024-03', totalAmount: 1950000000, count: 24 },
        { month: '2024-04', totalAmount: 2300000000, count: 29 },
        { month: '2024-05', totalAmount: 2500000000, count: 32 },
        { month: '2024-06', totalAmount: 3000000000, count: 35 },
        { month: '2024-07', totalAmount: 2800000000, count: 30 },
        { month: '2024-08', totalAmount: 3100000000, count: 33 },
        { month: '2024-09', totalAmount: 3400000000, count: 38 },
        { month: '2024-10', totalAmount: 3200000000, count: 36 },
        { month: '2024-11', totalAmount: 3500000000, count: 40 },
        { month: '2024-12', totalAmount: 3800000000, count: 42 },
      ],
      topClientsByAUM: [
        { id: '1', name: 'Tập đoàn Vĩnh Thịnh', aum: 412850000000 },
        { id: '2', name: 'Quỹ ABC', aum: 234000000000 },
        { id: '3', name: 'Công ty Cổ phần Đầu tư Hưng Vĩ', aum: 195000000000 },
        { id: '4', name: 'Bà Nguyễn Thị Mai', aum: 112800000000 },
        { id: '5', name: 'Nhóm khách hàng Gia tộc họ Vũ', aum: 9800000000 },
      ],
      systemAlerts: [],
    };
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Truy vấn danh sách phiên hoạt động đang chạy của hệ thống' })
  @ApiResponse({ status: 200, description: 'Lấy danh mục phiên hoạt động thành công.' })
  async getSessions() {
    this.checkMockDisabled();
    return { sessions: [] };
  }

  @Get('jobs')
  @ApiOperation({ summary: 'Truy vấn danh sách tiến trình tác vụ chạy nền đang lập lịch hàng đợi' })
  @ApiResponse({ status: 200, description: 'Danh mục hàng đợi tác vụ.' })
  async getJobs() {
    this.checkMockDisabled();
    return { jobs: [] };
  }

  @Get('backup')
  @ApiOperation({ summary: 'Truy vấn danh mục lưu trữ file sao lưu hệ thống vật lý' })
  @ApiResponse({ status: 200, description: 'Danh sách các file sao lưu dự phòng.' })
  async getBackup() {
    this.checkMockDisabled();
    return { backups: [] };
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Phân trang truy vấn danh mục Audit log lịch sử tác động hệ thống' })
  @ApiResponse({ status: 200, description: 'Truy hồi nhật ký giám sát thành công.' })
  async getAuditLogs(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    this.checkMockDisabled();
    return {
      data: [],
      total: 0,
      page: Number(page) || 1,
      limit: Number(limit) || 10,
    };
  }

  @Get('settings')
  @ApiOperation({ summary: 'Lấy cấu hình hệ thống hiện tại dạng key-value' })
  @ApiResponse({ status: 200, description: 'Cập nhật cấu hình trả về thành công.' })
  async getSettings() {
    this.checkMockDisabled();
    return {
      settings: {
        approval_threshold: 50000000,
        session_timeout: 3600,
        system_maintenance: false,
        allowed_api_ips: ['*'],
        require_2fa_on_admin: true,
      },
    };
  }
}
