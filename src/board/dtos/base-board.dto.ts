import { createZodDto } from 'nestjs-zod';
import z from 'zod';

export class BaseBoard extends createZodDto(
  z.object({
    id: z.uuidv7(),
    title: z.string().min(1),
    content: z.string().min(1),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
) {}
