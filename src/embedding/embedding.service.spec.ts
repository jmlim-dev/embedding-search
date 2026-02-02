import { Test, TestingModule } from '@nestjs/testing';
import { AppCoreModule } from 'src/app-core/app-core.module';
import { EmbeddingModule } from './embedding.module';
import { EmbeddingService } from './embedding.service';

describe('EmbeddingService', () => {
  let module: TestingModule;
  let service: EmbeddingService;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AppCoreModule, EmbeddingModule],
    }).compile();

    service = module.get(EmbeddingService);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
