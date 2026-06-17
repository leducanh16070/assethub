import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from '../asset.entity';
import { AssetOwner } from '../asset-owner.entity';
import { CreateAssetDto, UpdateAssetDto } from '../dto/asset.dto';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
    @InjectRepository(AssetOwner)
    private readonly ownerRepository: Repository<AssetOwner>,
  ) {}

  /**
   * Helper to recalculate LTV (Loan To Value) and DSCR (Debt Service Coverage Ratio) before saving
   */
  private computeFinancingMetrics(asset: Asset) {
    if (asset.value && asset.value > 0) {
      asset.ltv = (asset.loanBalance / asset.value) * 100;
    } else {
      asset.ltv = 0;
    }
    // Simple DSCR mock placeholder modeling
    if (asset.loanBalance && asset.loanBalance > 0) {
      asset.dscr = asset.noi / (asset.loanBalance * 0.08 || 1); // Mock 8% debt service interest rate
    } else {
      asset.dscr = asset.noi > 0 ? 99.9 : 0;
    }
  }

  /**
   * Create asset
   */
  async create(dto: CreateAssetDto, userId?: string): Promise<Asset> {
    const existing = await this.assetRepository.findOne({ where: { assetCode: dto.assetCode } });
    if (existing) {
      throw new BadRequestException(`Mã tài sản '${dto.assetCode}' đã tồn tại trên hệ thống.`);
    }

    const asset = this.assetRepository.create({
      ...dto,
      acquisitionDate: dto.acquisitionDate ? new Date(dto.acquisitionDate) : null,
      createdBy: userId,
      updatedBy: userId,
    });

    this.computeFinancingMetrics(asset);
    return await this.assetRepository.save(asset);
  }

  /**
   * Find all assets, filtered optionally by owner or basic parameters
   */
  async findAll(ownerId?: string, ownerType?: string): Promise<Asset[]> {
    const qb = this.assetRepository.createQueryBuilder('asset')
      .leftJoinAndSelect('asset.assetOwners', 'owner');

    qb.andWhere('asset.deletedAt IS NULL');

    if (ownerId) {
      qb.andWhere('owner.ownerId = :ownerId', { ownerId });
    }

    if (ownerType) {
      qb.andWhere('owner.ownerType = :ownerType', { ownerType });
    }

    qb.orderBy('asset.createdAt', 'DESC');
    return await qb.getMany();
  }

  /**
   * Find single asset with full owners
   */
  async findOne(id: string): Promise<Asset> {
    const asset = await this.assetRepository.findOne({
      where: { id },
      relations: ['assetOwners'],
    });

    if (!asset || asset.deletedAt) {
      throw new NotFoundException(`Không tìm thấy hồ sơ tài sản với ID: ${id}`);
    }

    return asset;
  }

  /**
   * Update asset params
   */
  async update(id: string, dto: UpdateAssetDto, userId?: string): Promise<Asset> {
    const asset = await this.findOne(id);

    if (dto.assetCode && dto.assetCode !== asset.assetCode) {
      const dupe = await this.assetRepository.findOne({ where: { assetCode: dto.assetCode } });
      if (dupe) {
        throw new BadRequestException(`Không thể đổi sang mã tài sản '${dto.assetCode}' vì đã được sử dụng.`);
      }
    }

    const fieldsToUpdate: any = { ...dto };
    if (dto.acquisitionDate) fieldsToUpdate.acquisitionDate = new Date(dto.acquisitionDate);

    Object.assign(asset, {
      ...fieldsToUpdate,
      updatedBy: userId,
    });

    this.computeFinancingMetrics(asset);
    return await this.assetRepository.save(asset);
  }

  /**
   * Soft Delete
   */
  async remove(id: string, userId?: string): Promise<Asset> {
    const asset = await this.findOne(id);
    asset.deletedAt = new Date();
    asset.updatedBy = userId;
    return await this.assetRepository.save(asset);
  }

  /**
   * Calculate summary of assets directly owned by a specific owner (e.g. sum based on direct ownership percentages)
   */
  async calculateTotalAssetValueByOwner(ownerId: string, ownerType?: string): Promise<{
    ownerId: string;
    ownerType?: string;
    totalDirectValue: number;
    assetsCount: number;
    details: Array<{ assetId: string; assetName: string; percentage: number; shareValue: number }>;
  }> {
    const query = this.ownerRepository.createQueryBuilder('owner')
      .leftJoinAndSelect('owner.asset', 'asset')
      .andWhere('owner.ownerId = :ownerId', { ownerId });

    if (ownerType) {
      query.andWhere('owner.ownerType = :ownerType', { ownerType });
    }

    const ownerships = await query.getMany();
    let totalDirectValue = 0;
    const details = [];

    for (const own of ownerships) {
      if (own.asset && !own.asset.deletedAt) {
        const percentage = Number(own.ownershipPercentage) || 0;
        const shareValue = own.asset.value * (percentage / 100);
        totalDirectValue += shareValue;
        details.push({
          assetId: own.asset.id,
          assetName: own.asset.name,
          percentage,
          shareValue,
        });
      }
    }

    return {
      ownerId,
      ownerType,
      totalDirectValue,
      assetsCount: details.length,
      details,
    };
  }
}
