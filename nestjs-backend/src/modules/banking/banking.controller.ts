import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BankingService } from './banking.service';
import { InitiateTransferDto } from './banking.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';

@ApiTags('Banking Core Integrations (Cổng Kết Nối Ngân Hàng)')
@ApiBearerAuth('JWT-Auth')
@Controller('banking')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class BankingController {
  constructor(private readonly bankingService: BankingService) {}

  @Get('balance')
  @RequirePermission('banking', 'read')
  @ApiOperation({ summary: 'Truy vấn số dư thực tế khả dụng trên sổ ngân hàng (Vietcombank, Techcombank)' })
  @ApiResponse({ status: 200, description: 'Báo cáo danh sách tài khoản liên kết và số dư.' })
  async getBalance() {
    return await this.bankingService.getBalances();
  }

  @Post('transfer')
  @RequirePermission('banking', 'transfer')
  @ApiOperation({ summary: 'Thực hiện lệnh chuyển khoản khối lượng lớn liên ngân hàng (Có truy quét chốt sổ)' })
  @ApiResponse({ status: 201, description: 'Lệnh thanh toán hoàn tất quyết toán.' })
  async transfer(@Request() req, @Body() dto: InitiateTransferDto) {
    const userId = req.user.id;
    return await this.bankingService.initiateTransfer(dto, userId);
  }
}
