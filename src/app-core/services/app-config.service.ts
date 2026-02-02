import { Injectable } from '@nestjs/common';
import * as dotenv from 'dotenv';
import z from 'zod';

dotenv.config({
  quiet: true,
  ...(process.env.NODE_ENV && {
    envFilePath: `.env.${process.env.NODE_ENV}`,
  }),
});

@Injectable()
export class AppConfigService {
  public readonly env = z
    .looseObject({
      DB_NAME: z.string().default('embedding-search'),
      OPENAI_API_KEY: z.string().optional(),
      OPENAI_EMBEDDING_MODEL: z.string().default('text-embedding-3-small'),
      OPENAI_EMBEDDING_DIMENSIONS: z.number().default(1536),
    })
    .parse(process.env);
}
