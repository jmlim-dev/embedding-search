import { Module } from '@nestjs/common';
import { EmbeddingModule } from 'src/embedding/embedding.module';
import { BoardController } from './board.controller';
import { BoardService } from './board.service';

@Module({
  imports: [EmbeddingModule],
  controllers: [BoardController],
  providers: [BoardService],
})
export class BoardModule {}
