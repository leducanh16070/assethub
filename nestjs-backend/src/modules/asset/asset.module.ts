import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset } from './asset.entity';
import { AssetOwner } from './asset-owner.entity';
import { OwnershipNetwork } from './ownership-network.entity';
import { AssetMonthlyPNL } from './asset-monthly-pnl.entity';
import { AssetController } from './asset.controller';
import { AssetService } from './services/asset.service';
import { AssetOwnerService } from './services/asset-owner.service';
import { OwnershipNetworkService } from './services/ownership-network.service';
import { AssetPnlService } from './services/asset-pnl.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Asset,
      AssetOwner,
      OwnershipNetwork,
      AssetMonthlyPNL,
    ]),
    AuditModule,
  ],
  controllers: [AssetController],
  providers: [
    AssetService,
    AssetOwnerService,
    OwnershipNetworkService,
    AssetPnlService,
  ],
  exports: [
    AssetService,
    AssetOwnerService,
    OwnershipNetworkService,
    AssetPnlService,
  ],
})
export class AssetModule {}
