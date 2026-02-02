import { Injectable } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import { AppConfigService } from 'src/app-core/services/app-config.service';
import {
  CreateEmbeddingBody,
  CreateEmbeddingResponse,
} from './dtos/create-embedding.dto';

@Injectable()
export class EmbeddingService {
  constructor(private readonly appConfigService: AppConfigService) {}

  async createEmbedding(
    body: CreateEmbeddingBody,
  ): Promise<AxiosResponse<CreateEmbeddingResponse>> {
    const response = await axios.post<CreateEmbeddingResponse>(
      'https://api.openai.com/v1/embeddings',
      body,
      {
        headers: {
          Authorization: `Bearer ${this.appConfigService.env.OPENAI_API_KEY}`,
        },
        validateStatus: () => true,
      },
    );
    return response;
  }
}
