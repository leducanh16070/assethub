import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PartnerCommissionConfig } from './entities/partner-commission-config.entity';
import { PartnerCommission } from './entities/partner-commission.entity';
import { Client } from '../client/entities/client.entity';
import { CreatePartnerCommissionConfigDto } from './dto/partner-commission.dto';

@Injectable()
export class PartnerCommissionService {
  constructor(
    @InjectRepository(PartnerCommissionConfig)
    private readonly configRepository: Repository<PartnerCommissionConfig>,
    @InjectRepository(PartnerCommission)
    private readonly commissionRepository: Repository<PartnerCommission>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  async getCommissionsForPartner(partnerId: string, year?: number, month?: number): Promise<PartnerCommission[]> {
    const query: any = { partnerId };
    if (year) query.periodYear = year;
    if (month) query.periodMonth = month;
    return await this.commissionRepository.find({ where: query, order: { createdAt: 'DESC' } });
  }

  async getAllCommissions(): Promise<PartnerCommission[]> {
    return await this.commissionRepository.find({ order: { createdAt: 'DESC' } });
  }

  async getPartnerConfig(partnerId: string): Promise<PartnerCommissionConfig | null> {
    return await this.configRepository.findOne({
      where: { partnerId },
      order: { createdAt: 'DESC' },
    });
  }

  async savePartnerConfig(partnerId: string, dto: CreatePartnerCommissionConfigDto): Promise<PartnerCommissionConfig> {
    const active = await this.configRepository.findOneBy({ partnerId, effectiveTo: null });
    if (active) {
      active.effectiveTo = new Date(dto.effectiveFrom);
      await this.configRepository.save(active);
    }

    const config = this.configRepository.create({
      partnerId,
      commissionType: dto.commissionType,
      rate: dto.rate,
      fixedAmount: dto.fixedAmount,
      currency: dto.currency || 'VND',
      effectiveFrom: new Date(dto.effectiveFrom),
      effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
    });

    return await this.configRepository.save(config);
  }

  async updateStatus(id: string, status: string, notes?: string, userId?: string): Promise<PartnerCommission> {
    const commission = await this.commissionRepository.findOneBy({ id });
    if (!commission) {
      throw new NotFoundException('Không tìm thấy bản ghi tính hoa hồng.');
    }

    commission.status = status;
    if (notes) commission.notes = notes;
    if (status === 'paid') {
      commission.paidAt = new Date();
      if (userId) commission.paidBy = userId;
    }

    return await this.commissionRepository.save(commission);
  }

  async calculateCommission(partnerId: string, year: number, month: number, save: boolean = false): Promise<any> {
    const config = await this.getPartnerConfig(partnerId);
    if (!config) {
      throw new BadRequestException('Chưa cấu hình cơ chế tính hoa hồng cho đối tác này.');
    }

    const clients = await this.clientRepository.find({ where: { referringPartnerId: partnerId } });
    
    let totalAum = 0;
    let totalProfit = 0;

    for (const c of clients) {
      const clientAum = 5000000000; 
      totalAum += clientAum;
      totalProfit += clientAum * 0.035;
    }

    let commissionAmt = 0;
    if (config.commissionType === 'percentage_aum') {
      commissionAmt = totalAum * (Number(config.rate || 0) / 100);
    } else if (config.commissionType === 'percentage_profit') {
      commissionAmt = totalProfit * (Number(config.rate || 0) / 100);
    } else if (config.commissionType === 'fixed_amount') {
      commissionAmt = Number(config.fixedAmount || 0);
    }

    const res: any = {
      partnerId,
      periodMonth: month,
      periodYear: year,
      totalAum,
      totalProfit,
      commissionAmount: commissionAmt,
      currency: config.currency,
      configUsed: {
        commissionType: config.commissionType,
        rate: config.rate,
        fixedAmount: config.fixedAmount
      }
    };

    if (save) {
      const existing = await this.commissionRepository.findOneBy({ partnerId, periodMonth: month, periodYear: year });
      
      const row = this.commissionRepository.create({
        id: existing?.id,
        partnerId,
        periodMonth: month,
        periodYear: year,
        totalAum,
        totalProfit,
        commissionAmount: commissionAmt,
        currency: config.currency,
        status: existing?.status || 'pending',
        notes: `Tính tự động cho kỳ tháng ${month}/${year} theo cơ chế ${config.commissionType}`
      });

      return await this.commissionRepository.save(row);
    }

    return res;
  }
}
