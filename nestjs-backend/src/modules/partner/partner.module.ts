import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartnerCommissionConfig } from './entities/partner-commission-config.entity';
import { PartnerCommission } from './entities/partner-commission.entity';
import { Client } from '../client/entities/client.entity';
import { PartnerCommissionController } from './partner-commission.controller';
import { PartnerCommissionService } from './partner-commission.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PartnerCommissionConfig,
      PartnerCommission,
      Client,
    ]),
    AuditModule,
  ],
  controllers: [PartnerCommissionController],
  providers: [PartnerCommissionService],
  exports: [PartnerCommissionService],
})
export class PartnerModule {}
