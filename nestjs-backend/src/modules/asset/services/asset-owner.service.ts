import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetOwner } from '../asset-owner.entity';
import { Asset } from '../asset.entity';
import { AddAssetOwnerDto } from '../dto/asset.dto';

@Injectable()
export class AssetOwnerService {
  constructor(
    @InjectRepository(AssetOwner)
    private readonly ownerRepository: Repository<AssetOwner>,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
  ) {}

  /**
   * Add a new owner to a specific asset
   */
  async create(assetId: string, dto: AddAssetOwnerDto): Promise<AssetOwner> {
    const asset = await this.assetRepository.findOne({ where: { id: assetId } });
    if (!asset || asset.deletedAt) {
      throw new NotFoundException(`Không tìm thấy hồ sơ tài sản với ID: ${assetId} để liên kết chủ sở hữu.`);
    }

    const owner = this.ownerRepository.create({
      ...dto,
      assetId: asset.id,
    });

    return await this.ownerRepository.save(owner);
  }

  /**
   * Remove a specific owner entry from an asset
   */
  async remove(ownerId: string): Promise<{ success: boolean; message: string }> {
    const owner = await this.ownerRepository.findOne({ where: { id: ownerId } });
    if (!owner) {
      throw new NotFoundException(`Không tìm thấy thông tin chủ sở hữu tài sản với ID: ${ownerId}`);
    }

    await this.ownerRepository.remove(owner);
    return { success: true, message: 'Xóa chủ sở hữu tài sản thành công.' };
  }
}
