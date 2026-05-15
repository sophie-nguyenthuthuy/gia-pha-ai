import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { ClanScopeGuard } from './common/guards/clan-scope.guard';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

import { IdentityModule } from './modules/identity/identity.module';
import { ClanModule } from './modules/clan/clan.module';
import { PersonModule } from './modules/person/person.module';
import { SourceModule } from './modules/source/source.module';
import { OcrModule } from './modules/ocr/ocr.module';
import { ContributionModule } from './modules/contribution/contribution.module';
import { PublicationModule } from './modules/publication/publication.module';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        redact: ['req.headers.authorization', 'req.headers.cookie'],
      },
    }),
    ThrottlerModule.forRoot([
      // 100 req/phút mặc định; route OCR upload có throttle riêng
      { ttl: 60_000, limit: 100 },
    ]),
    IdentityModule,
    ClanModule,
    PersonModule,
    SourceModule,
    OcrModule,
    ContributionModule,
    PublicationModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: ClanScopeGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
