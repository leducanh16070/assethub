import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { AssetMonthlyPNL } from '../asset-monthly-pnl.entity';
import { Asset } from '../asset.entity';
import { CreateAssetPnlDto, UpdateAssetPnlDto } from '../dto/asset-pnl.dto';

@Injectable()
export class AssetPnlService {
  constructor(
    @InjectRepository(AssetMonthlyPNL)
    private readonly pnlRepository: Repository<AssetMonthlyPNL>,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
  ) {}

  /**
   * Helper to verify if dynamic asset exists
   */
  private async findAsset(assetId: string): Promise<Asset> {
    const asset = await this.assetRepository.findOne({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException(`Không tìm thấy tài sản với ID: ${assetId}`);
    }
    return asset;
  }

  /**
   * Create Monthly PNL record
   */
  async create(assetId: string, dto: CreateAssetPnlDto): Promise<AssetMonthlyPNL> {
    await this.findAsset(assetId);

    // Normalize date to YYYY-MM-01
    const parts = dto.month.split('-');
    const normalizedMonthStr = `${parts[0]}-${parts[1]}-01`;
    const normalizedMonth = new Date(normalizedMonthStr);

    // Check if record for this asset and month already exists
    const existing = await this.pnlRepository.findOne({
      where: { assetId, month: normalizedMonth }
    });
    if (existing) {
      throw new BadRequestException(`Báo cáo P&L cho tháng ${parts[0]}-${parts[1]} đã tồn tại.`);
    }

    const profit = dto.revenue - dto.expense;

    const pnl = this.pnlRepository.create({
      assetId,
      month: normalizedMonth,
      revenue: dto.revenue,
      expense: dto.expense,
      profit,
      cashflow: dto.cashflow,
      notes: dto.notes,
    });

    return await this.pnlRepository.save(pnl);
  }

  /**
   * Get PNL by year
   */
  async findByYear(assetId: string, year?: number): Promise<AssetMonthlyPNL[]> {
    await this.findAsset(assetId);

    const qb = this.pnlRepository.createQueryBuilder('pnl')
      .where('pnl.assetId = :assetId', { assetId })
      .orderBy('pnl.month', 'DESC');

    if (year) {
      const startDate = `${year}-01-01`;
      const endDate = `${year}-12-31`;
      qb.andWhere('pnl.month BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    return await qb.getMany();
  }

  /**
   * Update PNL record
   */
  async update(assetId: string, pnlId: string, dto: UpdateAssetPnlDto): Promise<AssetMonthlyPNL> {
    await this.findAsset(assetId);

    const pnl = await this.pnlRepository.findOne({ where: { id: pnlId, assetId } });
    if (!pnl) {
      throw new NotFoundException(`Không tìm thấy bản ghi P&L với ID: ${pnlId} thuộc tài sản này.`);
    }

    if (dto.month) {
      const parts = dto.month.split('-');
      const normalizedMonthStr = `${parts[0]}-${parts[1]}-01`;
      const normalizedMonth = new Date(normalizedMonthStr);

      if (normalizedMonth.getTime() !== pnl.month.getTime()) {
        const existing = await this.pnlRepository.findOne({
          where: { assetId, month: normalizedMonth }
        });
        if (existing) {
          throw new BadRequestException(`Báo cáo P&L cho tháng ${parts[0]}-${parts[1]} đã tồn tại.`);
        }
        pnl.month = normalizedMonth;
      }
    }

    if (dto.revenue !== undefined) pnl.revenue = dto.revenue;
    if (dto.expense !== undefined) pnl.expense = dto.expense;
    
    // Auto calculate profit
    pnl.profit = pnl.revenue - pnl.expense;
    
    if (dto.cashflow !== undefined) pnl.cashflow = dto.cashflow;
    if (dto.notes !== undefined) pnl.notes = dto.notes;

    return await this.pnlRepository.save(pnl);
  }

  /**
   * Delete PNL record
   */
  async delete(assetId: string, pnlId: string): Promise<{ success: boolean; message: string }> {
    await this.findAsset(assetId);

    const pnl = await this.pnlRepository.findOne({ where: { id: pnlId, assetId } });
    if (!pnl) {
      throw new NotFoundException(`Không tìm thấy bản ghi P&L với ID: ${pnlId} thuộc tài sản này.`);
    }

    await this.pnlRepository.remove(pnl);
    return { success: true, message: 'Xóa bản ghi P&L thành công.' };
  }

  /**
   * Get 12 months of chart data
   */
  async getChartData(assetId: string): Promise<AssetMonthlyPNL[]> {
    await this.findAsset(assetId);

    // Fetch and sort ascending by date to display properly in linear chart
    return await this.pnlRepository.find({
      where: { assetId },
      order: { month: 'ASC' },
      take: 12
    });
  }
}
