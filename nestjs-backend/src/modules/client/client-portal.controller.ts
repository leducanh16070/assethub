import { Controller, Post, Get, Put, Body, Param, Request, UseGuards, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClientAuthGuard } from '../../common/guards/client-auth.guard';

@Controller('client')
export class ClientAuthController {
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

    if (email === 'client@demo.com' && password === '123456') {
      const payload = {
        id: 'usr-client-demo',
        name: 'Demo Client',
        email: 'client@demo.com',
        roles: ['client'],
        role: 'client',
        clientId: 'client-demo'
      };

      const secret = this.configService.get<string>('JWT_SECRET') || 'default_secret_for_signing_tokens';
      const token = await this.jwtService.signAsync(payload, {
        secret,
        expiresIn: '24h'
      });

      return {
        id: 'usr-client-demo',
        name: 'Demo Client',
        email: 'client@demo.com',
        role: 'client',
        token,
        clientId: 'client-demo'
      };
    }

    throw new UnauthorizedException('Tài khoản hoặc mật khẩu không chính xác.');
  }
}

@Controller('client')
@UseGuards(ClientAuthGuard)
export class ClientAssetController {
  @Get('assets')
  async getAssets() {
    return [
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
    ];
  }

  @Get('assets/:id/pnl')
  async getAssetPnL(@Param('id') id: string) {
    return [
      { month: '01/2026', revenue: 250000000, expense: 30000000, profit: 220000000, cashflow: 220000000 },
      { month: '02/2026', revenue: 260000000, expense: 32000000, profit: 228000000, cashflow: 228000000 },
      { month: '03/2026', revenue: 280000000, expense: 30000000, profit: 250000000, cashflow: 250000000 },
      { month: '04/2026', revenue: 292500000, expense: 30000000, profit: 262500000, cashflow: 262500000 },
      { month: '05/2026', revenue: 292500000, expense: 30000000, profit: 262500000, cashflow: 262500000 }
    ];
  }
}

@Controller('client')
@UseGuards(ClientAuthGuard)
export class ClientReportController {
  @Get('reports')
  async getReports() {
    return {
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
    };
  }
}

@Controller('client')
@UseGuards(ClientAuthGuard)
export class ClientProfileController {
  @Get('profile')
  async getProfile() {
    return {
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
    };
  }

  @Put('profile')
  async updateProfile(@Body() dto: any) {
    return {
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
    };
  }
}
