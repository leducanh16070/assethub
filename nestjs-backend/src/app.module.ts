import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

import configuration from './config/configuration';

// Modules
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ProjectModule } from './modules/project/project.module';
import { RiskModule } from './modules/risk/risk.module';
import { TransactionModule } from './modules/transaction/transaction.module';
import { BankingModule } from './modules/banking/banking.module';
import { AuditModule } from './modules/audit/audit.module';
import { ClientModule } from './modules/client/client.module';
import { AssetModule } from './modules/asset/asset.module';
import { AdminModule } from './modules/admin/admin.module';
import { PartnerModule } from './modules/partner/partner.module';
import { StaffModule } from './modules/staff/staff.module';


// Interceptors & Guards
import { AuditInterceptor } from './modules/audit/audit.interceptor';

@Module({
  imports: [
    // 1. Core Environmental Configurations Loader
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),

    // 2. Database Adapters (TypeORM integration)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('database.host'),
        port: configService.get<number>('database.port'),
        username: configService.get<string>('database.username'),
        password: configService.get<string>('database.password'),
        database: configService.get<string>('database.database'),
        autoLoadEntities: true,
        synchronize: configService.get<boolean>('database.synchronize'),
        ssl: configService.get<boolean>('database.ssl') ? { rejectUnauthorized: false } : false,
      }),
    }),

    // 3. Security Throttler (Rate Limiting Safeguard)
    // Supports 100 requests per 1-minute window by default
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('RATE_LIMIT_TTL') || 60,
          limit: configService.get<number>('RATE_LIMIT_LIMIT') || 100,
        }
      ],
    }),

    // 4. Prometheus Monitoring Metrics exporter
    PrometheusModule.register({
      path: '/metrics',
      defaultMetrics: {
        enabled: true,
      }
    }),

    // 5. Asset Hub Corporate Sub-systems
    HealthModule,
    AuthModule,
    UserModule,
    ProjectModule,
    RiskModule,
    TransactionModule,
    BankingModule,
    AuditModule,
    ClientModule,
    AssetModule,
    AdminModule,
    PartnerModule,
    StaffModule,
  ],
  providers: [
    // Global Throttler Rate Limiter Guard registration
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // Global automated compliance audit logging interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}
