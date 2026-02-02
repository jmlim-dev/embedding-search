import { createZodDto } from 'nestjs-zod';
import z from 'zod';

export class CreateEmbeddingBody extends createZodDto(
  z
    .object({
      input: z.union([z.string(), z.array(z.string())]),
      model: z.string(),
      dimensions: z.number().optional(),
      encoding_format: z.enum(['float', 'base64']).optional(),
      user: z.string().optional(),
    })
    .meta({
      example: {
        input: 'Hello, world!',
        model: 'text-embedding-3-small',
        dimensions: 1536,
      },
    }),
) {}

export class CreateEmbeddingResponse extends createZodDto(
  z
    .object({
      object: z.literal('list'),
      data: z.array(
        z.object({
          object: z.literal('embedding'),
          embedding: z.array(z.number()),
          index: z.number(),
        }),
      ),
      model: z.string(),
      usage: z.object({
        prompt_tokens: z.number(),
        total_tokens: z.number(),
      }),
    })
    .meta({
      example: {
        object: 'list',
        data: [
          {
            object: 'embedding',
            embedding: [],
            index: 0,
          },
        ],
        model: 'text-embedding-ada-002',
        usage: {
          prompt_tokens: 8,
          total_tokens: 8,
        },
      },
    }),
) {}
