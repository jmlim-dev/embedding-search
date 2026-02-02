import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test, TestingModule } from '@nestjs/testing';
import { AppCoreModule } from 'src/app-core/app-core.module';
import { agent } from 'supertest';
import { EmbeddingModule } from './embedding.module';
import { EmbeddingService } from './embedding.service';

describe('EmbeddingController', () => {
  let app: NestFastifyApplication;
  let embeddingService: EmbeddingService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppCoreModule, EmbeddingModule],
    }).compile();

    embeddingService = module.get(EmbeddingService);

    app = module.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /embedding invalid request', async () => {
    expect(embeddingService).toBeDefined();

    const response = await agent(app.getHttpServer())
      .post('/embedding')
      .send({ model: 'text-embedding-3-small' })
      .expect(400);

    expect(response.body).toMatchObject({
      code: 'INVALID_REQUEST',
      message: 'Invalid request',
    });
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});
