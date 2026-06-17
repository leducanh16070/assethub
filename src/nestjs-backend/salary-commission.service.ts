import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { SalaryConfig } from './entities/salary-config.entity';
import { CommissionConfig } from './entities/commission-config.entity';
import { CommissionPayment } from './entities/commission-payment.entity';
import { UpdateSalaryConfigDto, CreateCommissionConfigDto, RecordCommissionPaymentDto } from './dto/salary-commission.dto';

@Injectable()
export class SalaryCommissionService {
  private salaryConfigs: SalaryConfig[] = [];
  private commissionConfigs: CommissionConfig[] = [];
  private commissionPayments: CommissionPayment[] = [];

  private authorizeRead(staffId: string, currentUserId: string, currentUserRole: string) {
    const isTeamLead = currentUserRole === 'team_lead' || currentUserRole === 'project_manager';
    const hasFullAccess = currentUserRole === 'admin' || currentUserRole === 'hr' || isTeamLead;
    if (!hasFullAccess && currentUserId !== staffId) {
      throw new ForbiddenException('Bạn không có quyền truy cập thông tin nhân sự và hoa hồng của người khác.');
    }
  }

  // 1. Get or create default salary config for staff
  async getSalaryConfig(staffId: string, currentUserId?: string, currentUserRole?: string): Promise<SalaryConfig> {
    if (currentUserId && currentUserRole) {
      this.authorizeRead(staffId, currentUserId, currentUserRole);
    }
    
    let config = this.salaryConfigs.find(s => s.staffId === staffId);
    if (!config) {
      config = new SalaryConfig();
      config.id = 'sal-' + Math.random().toString(36).substring(4);
      config.staffId = staffId;
      config.baseSalary = 0;
      config.allowance = 0;
      config.effectiveDate = new Date().toISOString().split('T')[0];
      config.createdAt = new Date();
      config.updatedAt = new Date();
      this.salaryConfigs.push(config);
    }
    return config;
  }

  // 2. Save/Update salary config
  async updateSalaryConfig(
    staffId: string,
    dto: UpdateSalaryConfigDto,
    currentUserRole: string,
  ): Promise<SalaryConfig> {
    if (currentUserRole !== 'admin' && currentUserRole !== 'hr') {
      throw new ForbiddenException('Bạn không có quyền thiết lập lương nhân sự.');
    }

    const config = await this.getSalaryConfig(staffId);
    config.baseSalary = dto.baseSalary;
    config.allowance = dto.allowance;
    config.effectiveDate = dto.effectiveDate;
    config.updatedAt = new Date();

    return config;
  }

  // 3. Get all commission configs for staff
  async getCommissionConfigs(staffId: string, currentUserId?: string, currentUserRole?: string): Promise<CommissionConfig[]> {
    if (currentUserId && currentUserRole) {
      this.authorizeRead(staffId, currentUserId, currentUserRole);
    }
    return this.commissionConfigs.filter(c => c.staffId === staffId);
  }

  // 4. Create commission config
  async createCommissionConfig(
    staffId: string,
    dto: CreateCommissionConfigDto,
    currentUserRole: string,
  ): Promise<CommissionConfig> {
    if (currentUserRole !== 'admin' && currentUserRole !== 'hr') {
      throw new ForbiddenException('Bạn không có quyền thiết lập hoa hồng cho nhân viên.');
    }

    const config = new CommissionConfig();
    config.id = 'comm-conf-' + Math.random().toString(36).substring(4);
    config.staffId = staffId;
    config.commissionRate = dto.commissionRate;
    config.commissionType = dto.commissionType;
    config.targetAmount = dto.targetAmount;
    config.validFrom = dto.validFrom;
    config.validTo = dto.validTo;
    config.createdAt = new Date();
    config.updatedAt = new Date();

    this.commissionConfigs.push(config);
    return config;
  }

  // 5. Delete commission config
  async removeCommissionConfig(id: string, currentUserRole: string): Promise<{ success: boolean }> {
    if (currentUserRole !== 'admin' && currentUserRole !== 'hr') {
      throw new ForbiddenException('Bạn không có quyền xóa thiết lập hoa hồng.');
    }

    const index = this.commissionConfigs.findIndex(c => c.id === id);
    if (index === -1) {
      throw new NotFoundException('Không tìm thấy cấu hình hoa hồng chỉ định.');
    }

    this.commissionConfigs.splice(index, 1);
    return { success: true };
  }

  // 6. Get payments history
  async getCommissionPayments(staffId: string, currentUserId?: string, currentUserRole?: string): Promise<CommissionPayment[]> {
    if (currentUserId && currentUserRole) {
      this.authorizeRead(staffId, currentUserId, currentUserRole);
    }
    return this.commissionPayments.filter(p => p.staffId === staffId);
  }

  // 7. Pay commission (log payment)
  async recordCommissionPayment(
    staffId: string,
    dto: RecordCommissionPaymentDto,
    paidBy: string,
    currentUserRole: string,
  ): Promise<CommissionPayment> {
    if (currentUserRole !== 'admin' && currentUserRole !== 'hr') {
      throw new ForbiddenException('Bạn không có quyền chi trả hoa hồng.');
    }

    if (dto.amount <= 0) {
      throw new BadRequestException('Số tiền chi trả phải lớn hơn 0.');
    }

    const pay = new CommissionPayment();
    pay.id = 'pay-' + Math.random().toString(36).substring(4);
    pay.staffId = staffId;
    pay.amount = dto.amount;
    pay.period = dto.period;
    pay.notes = dto.notes || '';
    pay.paidBy = paidBy;
    pay.paidAt = new Date();

    this.commissionPayments.push(pay);
    return pay;
  }

  // 8. Delete commission payment record
  async removeCommissionPayment(paymentId: string, currentUserRole: string): Promise<{ success: boolean }> {
    if (currentUserRole !== 'admin' && currentUserRole !== 'hr') {
      throw new ForbiddenException('Bạn không có quyền xóa lịch sử chi trả hoa hồng.');
    }

    const index = this.commissionPayments.findIndex(p => p.id === paymentId);
    if (index === -1) {
      throw new NotFoundException('Không tìm thấy hóa đơn chi trả này.');
    }

    this.commissionPayments.splice(index, 1);
    return { success: true };
  }

  // 9. API tính tổng hoa hồng theo kỳ của nhân sự (Commission calculator)
  async calculateCommissionsByPeriod(
    staffId: string, 
    period: string, 
    currentUserId?: string, 
    currentUserRole?: string
  ): Promise<{
    staffId: string;
    period: string;
    configsAppliedCount: number;
    totalCalculatedCommission: number;
    payoutHistorySum: number;
    remainingUnpaidCommission: number;
  }> {
    if (currentUserId && currentUserRole) {
      this.authorizeRead(staffId, currentUserId, currentUserRole);
    }

    const activeConfigs = this.commissionConfigs.filter(
      c => c.staffId === staffId
    );

    const paidSum = this.commissionPayments
      .filter(p => p.staffId === staffId && p.period === period)
      .reduce((sum, p) => sum + Number(p.amount), 0);

    // Dynamic valuation simulation
    let calculated = 0;
    activeConfigs.forEach(c => {
      if (c.commissionType === 'percent') {
        // Assume sales generated for calculation purposes equals the sales target
        calculated += (Number(c.targetAmount) * Number(c.commissionRate)) / 100;
      } else {
        calculated += Number(c.commissionRate);
      }
    });

    return {
      staffId,
      period,
      configsAppliedCount: activeConfigs.length,
      totalCalculatedCommission: calculated,
      payoutHistorySum: paidSum,
      remainingUnpaidCommission: Math.max(0, calculated - paidSum),
    };
  }
}
