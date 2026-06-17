import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Req,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { SalaryCommissionService } from './salary-commission.service';
import { UpdateSalaryConfigDto, CreateCommissionConfigDto, RecordCommissionPaymentDto } from './dto/salary-commission.dto';

@Controller('staff')
export class SalaryCommissionController {
  constructor(private readonly service: SalaryCommissionService) {}

  @Get(':id/salary-config')
  async getSalaryConfig(
    @Param('id') id: string,
    @Req() req: Request
  ) {
    const userId = (req as any).user?.id || 'usr-admin';
    const userRole = (req as any).user?.role || 'admin';
    return this.service.getSalaryConfig(id, userId, userRole);
  }

  @Post(':id/salary-config')
  @HttpCode(HttpStatus.OK)
  async updateSalaryConfig(
    @Param('id') id: string,
    @Body() body: UpdateSalaryConfigDto,
    @Req() req: Request,
  ) {
    const userRole = (req as any).user?.role || 'admin';
    return this.service.updateSalaryConfig(id, body, userRole);
  }

  @Get(':id/commission-configs')
  async getCommissionConfigs(
    @Param('id') id: string,
    @Req() req: Request
  ) {
    const userId = (req as any).user?.id || 'usr-admin';
    const userRole = (req as any).user?.role || 'admin';
    return this.service.getCommissionConfigs(id, userId, userRole);
  }

  @Post(':id/commission-configs')
  async createCommissionConfig(
    @Param('id') id: string,
    @Body() body: CreateCommissionConfigDto,
    @Req() req: Request,
  ) {
    const userRole = (req as any).user?.role || 'admin';
    return this.service.createCommissionConfig(id, body, userRole);
  }

  @Delete('commission-configs/:configId')
  @HttpCode(HttpStatus.OK)
  async deleteCommissionConfig(
    @Param('configId') configId: string,
    @Req() req: Request,
  ) {
    const userRole = (req as any).user?.role || 'admin';
    return this.service.removeCommissionConfig(configId, userRole);
  }

  @Get(':id/commission-payments')
  async getCommissionPayments(
    @Param('id') id: string,
    @Req() req: Request
  ) {
    const userId = (req as any).user?.id || 'usr-admin';
    const userRole = (req as any).user?.role || 'admin';
    return this.service.getCommissionPayments(id, userId, userRole);
  }

  @Post(':id/commission-payments')
  async recordCommissionPayment(
    @Param('id') id: string,
    @Body() body: RecordCommissionPaymentDto,
    @Req() req: Request,
  ) {
    const uploaderId = (req as any).user?.id || 'usr-admin';
    const userRole = (req as any).user?.role || 'admin';
    return this.service.recordCommissionPayment(id, body, uploaderId, userRole);
  }

  @Delete('commission-payments/:paymentId')
  @HttpCode(HttpStatus.OK)
  async deleteCommissionPayment(
    @Param('paymentId') paymentId: string,
    @Req() req: Request,
  ) {
    const userRole = (req as any).user?.role || 'admin';
    return this.service.removeCommissionPayment(paymentId, userRole);
  }

  @Get(':id/commission-calculation')
  async calculateCommissions(
    @Param('id') id: string,
    @Query('period') period: string,
    @Req() req: Request
  ) {
    const userId = (req as any).user?.id || 'usr-admin';
    const userRole = (req as any).user?.role || 'admin';
    const targetPeriod = period || new Date().toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric' });
    return this.service.calculateCommissionsByPeriod(id, targetPeriod, userId, userRole);
  }
}
