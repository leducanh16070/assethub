import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RiskService } from './risk.service';
import { SimulateStressDto } from './risk.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';

@ApiTags('Risk Management & Simulations (Quản trị Rủi Ro & Giả Lập)')
@ApiBearerAuth('JWT-Auth')
@Controller('risk')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  @Get('dashboard')
  @RequirePermission('risk', 'read')
  @ApiOperation({ summary: 'Lấy các chỉ số tổng hợp rủi ro tài chính (VaR, DSCR, LTV...)' })
  @ApiResponse({ status: 200, description: 'Báo cáo tổng hợp số liệu danh mục.' })
  async getDashboard() {
    return await this.riskService.getRiskSummary();
  }

  @Get('exposure-matrix')
  @RequirePermission('risk', 'read')
  @ApiOperation({ summary: 'Lọc và xuất ra ma trận tập trung rủi ro theo phân nhóm' })
  async getExposureMatrix() {
    return await this.riskService.getExposureMatrix();
  }

  @Post('simulate')
  @RequirePermission('risk', 'simulate')
  @ApiOperation({ summary: 'Mô phỏng tác động khủng hoảng hệ thống vĩ mô (Stress-Testing)' })
  @ApiResponse({ status: 201, description: 'Phân tích giả lập tác động.' })
  async simulate(@Body() dto: SimulateStressDto) {
    return await this.riskService.simulateStress(dto);
  }
}
