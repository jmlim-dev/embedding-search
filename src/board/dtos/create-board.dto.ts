import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class CreateBoardBody extends createZodDto(
  z.object({
    title: z.string().min(1),
    content: z.string().min(1),
  }),
) {}
