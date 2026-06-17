import { Controller, Get, Query, UseGuards, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';
import { Response } from 'express';

@ApiTags('Audit Logs (Nhật ký Hệ Thống)')
@ApiBearerAuth('JWT-Auth')
@Controller('audit')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @RequirePermission('audit', 'read')
  @ApiOperation({ summary: 'Truy vấn lịch sử nhật ký hệ thống (Audit Logs) phân trang' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Số lượng dòng lấy ra' })
  @ApiQuery({ name: 'skip', required: false, type: Number, description: 'Số lượng dòng bỏ qua' })
  @ApiQuery({ name: 'action', required: false, type: String, description: 'Lọc chi tiết hành vi' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Lọc chi tiết mã người dùng' })
  @ApiResponse({ status: 200, description: 'Trả về mảng audit_logs và tổng số dòng.' })
  async getLogs(
    @Query('limit') limit = 100,
    @Query('skip') skip = 0,
    @Query('action') action?: string,
    @Query('userId') userId?: string,
  ) {
    const [logs, total] = await this.auditService.findAll(Number(limit), Number(skip), action, userId);
    return { logs, total };
  }

  @Get('export')
  @RequirePermission('audit', 'export')
  @ApiOperation({ summary: 'Kết xuất và tải xuống toàn bộ nhật ký hệ thống CSV Compliance' })
  @ApiResponse({ status: 200, description: 'Khởi chạy tập tin CSV tải xuống directly.' })
  async exportCsv(@Res() res: Response) {
    const csvContent = await this.auditService.exportCsv();
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=assethub_audit_logs_${Date.now()}.csv`);
    
    // Add UTF-8 BOM byte marker to avoid excel vietnamese font corruption
    res.write(Buffer.from('\uFEFF')); 
    return res.end(csvContent);
  }
}
