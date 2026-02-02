import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite/vector';
import { defineConfig, TextType, Type } from '@mikro-orm/core';
import { Migrator } from '@mikro-orm/migrations';
import { PGliteDriver } from 'mikro-orm-pglite';
import { AppConfigService } from 'src/app-core/services/app-config.service';

/** 서버 실행 시 적용되는 orm config와 mikro-orm cli에 적용되는 orm config를 일치시키기 위한 유틸 */
export const ormConfig = (appConfigService: AppConfigService) =>
  defineConfig({
    debug: appConfigService.env.NODE_ENV === 'development',
    dbName: appConfigService.env.DB_NAME,
    driver: PGliteDriver,
    ignoreUndefinedInQuery: true, // false일 경우 undefined를 null로 취급. true일 경우 아예 where절에서 제외
    baseDir: process.cwd(),
    extensions: [Migrator],
    driverOptions: {
      connection: {
        pglite: () =>
          new PGlite(appConfigService.env.DB_NAME, {
            extensions: { vector }, // pgvector 확장 활성화
          }),
      },
    },
    entities: ['dist/**/*.entity.js'],
    entitiesTs: ['src/**/*.entity.ts'],
    migrations: {
      path: 'dist/database/utils/migrations',
      pathTs: 'src/database/utils/migrations',
    },
    discovery: {
      getMappedType: (type, platform) => {
        if (type === 'string') {
          return Type.getType(TextType); // varchar 대신 text사용
        }

        return platform.getDefaultMappedType(type);
      },
      warnWhenNoEntities: true,
    },
  });
