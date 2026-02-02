import { Module } from '@nestjs/common';
import { AppCoreModule } from './app-core/app-core.module';
import { BoardModule } from './board/board.module';
import { EmbeddingModule } from './embedding/embedding.module';

@Module({
  imports: [AppCoreModule, BoardModule, EmbeddingModule],
})
export class AppModule {}
