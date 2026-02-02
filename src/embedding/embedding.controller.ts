import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { FastifyReply } from 'fastify';
import {
  CreateEmbeddingBody,
  CreateEmbeddingResponse,
} from './dtos/create-embedding.dto';
import { EmbeddingService } from './embedding.service';

@Controller('embeddings')
export class EmbeddingController {
  constructor(private readonly embeddingService: EmbeddingService) {}

  @Post()
  @ApiOperation({
    summary: 'Create embedding',
  })
  @ApiOkResponse({
    type: CreateEmbeddingResponse,
    ...CreateEmbeddingResponse.schema.meta(),
  })
  async createEmbedding(
    @Body() body: CreateEmbeddingBody,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<CreateEmbeddingResponse> {
    const response = await this.embeddingService.createEmbedding(body);
    res.status(response.status);
    return response.data;
  }
}
