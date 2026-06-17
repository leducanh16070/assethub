import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { StaffAuthController, StaffPortalController } from './staff-portal.controller';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';

@Module({
  imports: [
    AuthModule,
    ConfigModule,
  ],
  controllers: [
    StaffAuthController,
    StaffPortalController,
    TeamController,
  ],
  providers: [
    TeamService,
  ],
  exports: [
    TeamService,
  ],
})
export class StaffModule {}
