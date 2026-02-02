import { Global, Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { ZodValidationPipe } from 'nestjs-zod';
import { DatabaseModule } from '../database/database.module';
import { InvalidRequestFilter } from './filters/invalid-request.filter';
import { ResponseLatencyInterceptor } from './interceptors/resposen-latency.interceptor';
import { AppConfigService } from './services/app-config.service';

@Global()
@Module({
  imports: [DatabaseModule, LoggerModule.forRoot()],
  providers: [
    AppConfigService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_FILTER,
      useClass: InvalidRequestFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseLatencyInterceptor,
    },
  ],
  exports: [AppConfigService],
})
export class AppCoreModule {}
