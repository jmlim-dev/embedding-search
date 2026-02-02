import { createZodDto } from 'nestjs-zod';
import z from 'zod';

export class UpdateBoardBody extends createZodDto(
  z.object({
    title: z.string().optional(),
    content: z.string().optional(),
  }),
) {}
