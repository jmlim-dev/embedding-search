import { EntityManager, raw } from '@mikro-orm/postgresql';
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { AppConfigService } from 'src/app-core/services/app-config.service';
import { EmbeddingService } from 'src/embedding/embedding.service';
import { v7 } from 'uuid';
import { BaseBoard } from './dtos/base-board.dto';
import { CreateBoardBody } from './dtos/create-board.dto';
import { ListBoardsQuery, ListBoardsResponse } from './dtos/list-boards.dto';
import {
  SearchBoardsBody,
  SearchBoardsResponse,
} from './dtos/search-boards.dto';
import { UpdateBoardBody } from './dtos/update-board.dto';
import { Board } from './entities/board.entity';

@Injectable()
export class BoardService {
  constructor(
    private readonly logger: PinoLogger,
    private readonly appConfigService: AppConfigService,
    private readonly em: EntityManager,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async createBoard(data: CreateBoardBody): Promise<BaseBoard> {
    const now = new Date().toISOString();
    const board = this.em.create(Board, {
      id: v7(),
      title: data.title,
      content: data.content,
      createdAt: now,
      updatedAt: now,
    });
    const embedding = await this.createEmbedding(JSON.stringify(board));
    board.embedding = embedding;
    await this.em.flush();
    const { embedding: _, ...rest } = board;
    return rest;
  }

  async listBoards(query: ListBoardsQuery): Promise<ListBoardsResponse> {
    const [boards, total] = await this.em.findAndCount(
      Board,
      {
        ...(query.ids?.length && { id: { $in: query.ids } }),
        ...(query.title$eq && { title: { $eq: query.title$eq } }),
        ...(query.title$like && {
          title: { $like: `%${query.title$like}%` },
        }),
        ...(query.content && { content: { $like: `%${query.content}%` } }),
        ...((query.createdAt$gte || query.createdAt$lte) && {
          createdAt: {
            $gte: query.createdAt$gte,
            $lte: query.createdAt$lte,
          },
        }),
        ...((query.updatedAt$gte || query.updatedAt$lte) && {
          updatedAt: {
            $gte: query.updatedAt$gte,
            $lte: query.updatedAt$lte,
          },
        }),
      },
      {
        orderBy: {
          [query.sort]: query.order,
        },
        offset: (query.page - 1) * query.size,
        limit: query.size,
      },
    );
    return { total, boards };
  }

  async getBoard(boardId: string): Promise<BaseBoard> {
    const board = await this.em.findOne(Board, { id: boardId });
    if (!board) {
      throw new NotFoundException(`Board id ${boardId} not found`);
    }
    return board;
  }

  async updateBoard(
    boardId: string,
    data: UpdateBoardBody,
  ): Promise<BaseBoard> {
    const board = await this.em.findOne(Board, { id: boardId });
    if (!board) {
      throw new NotFoundException(`Board id ${boardId} not found`);
    }
    if (!Object.keys(data).length) {
      return board;
    }

    this.em.assign(board, data);
    const response = await this.embeddingService.createEmbedding({
      input: JSON.stringify(board),
      model: this.appConfigService.env.OPENAI_EMBEDDING_MODEL,
      dimensions: this.appConfigService.env.OPENAI_EMBEDDING_DIMENSIONS,
    });
    if (response.status >= 400) {
      throw new InternalServerErrorException('Internal server error ');
    }
    board.embedding = response.data.data[0].embedding;
    await this.em.flush();
    const { embedding: _, ...rest } = board;
    return rest;
  }

  async deleteBoard(id: string): Promise<BaseBoard> {
    const board = await this.getBoard(id);
    await this.em.remove(board).flush();
    return board;
  }

  async searchBoards(data: SearchBoardsBody): Promise<SearchBoardsResponse> {
    const embedding = await this.createEmbedding(data.query);
    const embeddingVector = JSON.stringify(embedding);
    const [boards, total] = await this.em
      .createQueryBuilder(Board)
      .orderBy({ [raw('embedding <=> ?', [embeddingVector])]: 'asc' })
      .offset((data.page - 1) * data.size)
      .limit(data.size)
      .getResultAndCount();
    return { total, boards: boards.map(({ embedding: _, ...rest }) => rest) };
  }

  private async createEmbedding(input: string): Promise<number[]> {
    const response = await this.embeddingService.createEmbedding({
      input,
      model: this.appConfigService.env.OPENAI_EMBEDDING_MODEL,
      dimensions: this.appConfigService.env.OPENAI_EMBEDDING_DIMENSIONS,
    });
    if (response.status >= 400) {
      const { status, headers, data } = response;
      this.logger.error(
        { status, headers, data },
        'Failed to create embedding',
      );
      throw new InternalServerErrorException('Internal server error ');
    }
    return response.data.data[0].embedding;
  }
}
