import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request, 
  UseInterceptors
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuditInterceptor } from '../audit/audit.interceptor';
import { PartnerCommissionService } from './partner-commission.service';
import { 
  CreatePartnerCommissionConfigDto, 
  CalculateCommissionDto, 
  UpdateCommissionStatusDto 
} from './dto/partner-commission.dto';

@ApiTags('Partner Commission (Quản lý và tính toán hoa hồng đối tác liên doanh)')
@ApiBearerAuth('JWT-Auth')
@UseGuards(JwtAuthGuard)
@UseInterceptors(AuditInterceptor)
@Controller('admin')
export class PartnerCommissionController {
  constructor(
    private readonly commissionService: PartnerCommissionService
  ) {}

  @ApiOperation({ summary: 'Lấy danh sách hoa hồng đã tính cho đối tác' })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @Get('partners/:partnerId/commissions')
  async getCommissions(
    @Param('partnerId') partnerId: string,
    @Query('year') year?: number,
    @Query('month') month?: number
  ) {
    return await this.commissionService.getCommissionsForPartner(partnerId, year ? Number(year) : undefined, month ? Number(month) : undefined);
  }

  @ApiOperation({ summary: 'Báo cáo tổng hợp hoa hồng' })
  @Get('reports/commissions')
  async getCommissionReport() {
    return await this.commissionService.getAllCommissions();
  }

  @ApiOperation({ summary: 'Lấy cấu hình hoa hồng hiện tại' })
  @Get('partners/:partnerId/commission-config')
  async getCommissionConfig(@Param('partnerId') partnerId: string) {
    return await this.commissionService.getPartnerConfig(partnerId);
  }

  @ApiOperation({ summary: 'Tạo hoặc cập nhật cấu hình hoa hồng cho đối tác' })
  @Post('partners/:partnerId/commission-config')
  async saveCommissionConfig(
    @Param('partnerId') partnerId: string,
    @Body() dto: CreatePartnerCommissionConfigDto
  ) {
    return await this.commissionService.savePartnerConfig(partnerId, dto);
  }

  @ApiOperation({ summary: 'Cập nhật trạng thái thanh toán hoặc hủy của hoa hồng' })
  @Put('commissions/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateCommissionStatusDto,
    @Request() req
  ) {
    const userId = req.user?.id;
    return await this.commissionService.updateStatus(id, dto.status, dto.notes, userId);
  }

  @ApiOperation({ summary: 'Tính toán hoa hồng cho kỳ tháng/năm' })
  @Post('partners/:partnerId/commissions/calculate')
  async calculate(
    @Param('partnerId') partnerId: string,
    @Body() dto: CalculateCommissionDto,
    @Query('save') save?: string
  ) {
    const shouldSave = save === 'true' || save === '';
    return await this.commissionService.calculateCommission(partnerId, Number(dto.year), Number(dto.month), shouldSave);
  }
}
