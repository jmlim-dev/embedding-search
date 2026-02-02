import { createZodDto } from 'nestjs-zod';
import z from 'zod';
import { BaseBoard } from './base-board.dto';

export class ListBoardsQuery extends createZodDto(
  z.object({
    sort: z
      .enum(['id', 'title', 'content', 'createdAt', 'updatedAt'])
      .default('id'),
    order: z.enum(['asc', 'desc']).default('desc'),
    page: z.coerce.number().default(1),
    size: z.coerce.number().default(10),
    ids: z
      .preprocess(
        (val) =>
          typeof val === 'string' ? val.split(',').filter(Boolean) : val,
        z.array(z.uuidv7()).default([]).optional(),
      )
      .optional()
      .meta({
        type: 'string',
        description:
          'Comma-separated list of board UUIDs e.g., `550e8400-e29b-41d4-a716-446655440000,6ba7b810-9dad-11d1-80b4-00c04fd430c8`',
      }),
    title: z
      .string()
      .optional()
      .meta({ description: 'Execute LIKE search on `title` field' }),
    title$eq: z
      .string()
      .optional()
      .meta({ description: 'Execute EQUAL search on `title` field' }),
    title$like: z
      .string()
      .optional()
      .meta({ description: 'Execute LIKE search on `title` field' }),
    title$contains: z
      .string()
      .optional()
      .meta({ description: 'Execute CONTAINS search on `title` field' }),
    content: z
      .string()
      .optional()
      .meta({ description: 'Execute LIKE search on `content` field' }),
    createdAt$gte: z.iso
      .datetime()
      .optional()
      .meta({ description: 'e.g., `2026-01-01T00:00:00.000Z`' }),
    createdAt$lte: z.iso
      .datetime()
      .optional()
      .meta({ description: 'e.g., `2026-01-01T23:59:59.999Z`' }),
    updatedAt$gte: z.iso
      .datetime()
      .optional()
      .meta({ description: 'e.g., `2026-01-01T00:00:00.000Z`' }),
    updatedAt$lte: z.iso
      .datetime()
      .optional()
      .meta({ description: 'e.g., `2026-01-01T23:59:59.999Z`' }),
  }),
) {}

export class ListBoardsResponse extends createZodDto(
  z.object({
    total: z.number(),
    boards: z.array(BaseBoard.schema),
  }),
) {}
