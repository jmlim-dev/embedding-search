import { MikroORM } from '@mikro-orm/core';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module, OnModuleInit } from '@nestjs/common';
import { AppConfigService } from '../app-core/services/app-config.service';
import { ormConfig } from './utils/orm-config';

@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (appConfigService: AppConfigService) =>
        ormConfig(appConfigService),
    }),
  ],
  providers: [],
})
export class DatabaseModule implements OnModuleInit {
  constructor(private readonly orm: MikroORM) {}

  async onModuleInit() {
    await this.orm.migrator.up();
  }
}
