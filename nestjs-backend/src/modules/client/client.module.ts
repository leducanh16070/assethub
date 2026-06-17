import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { Client } from './entities/client.entity';
import { Representative } from './entities/representative.entity';
import { MajorShareholder } from './entities/major-shareholder.entity';
import { DecisionMaking } from './entities/decision-making.entity';
import { ClientController } from './client.controller';
import { 
  ClientAuthController, 
  ClientAssetController, 
  ClientReportController, 
  ClientProfileController 
} from './client-portal.controller';
import { ClientService } from './services/client.service';
import { RepresentativeService } from './services/representative.service';
import { MajorShareholderService } from './services/major-shareholder.service';
import { DecisionMakingService } from './services/decision-making.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Client, 
      Representative, 
      MajorShareholder, 
      DecisionMaking
    ]),
    AuditModule,
    AuthModule,
    ConfigModule,
  ],
  controllers: [
    ClientController,
    ClientAuthController,
    ClientAssetController,
    ClientReportController,
    ClientProfileController
  ],
  providers: [
    ClientService,
    RepresentativeService,
    MajorShareholderService,
    DecisionMakingService,
  ],
  exports: [
    ClientService,
    RepresentativeService,
    MajorShareholderService,
    DecisionMakingService,
  ],
})
export class ClientModule {}
