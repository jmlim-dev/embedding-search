import { createZodDto } from 'nestjs-zod';
import z from 'zod';
import { ListBoardsResponse } from './list-boards.dto';

export class SearchBoardsBody extends createZodDto(
  z.object({
    page: z.number().default(1),
    size: z.number().default(10),
    query: z.string(),
  }),
) {}

export class SearchBoardsResponse extends ListBoardsResponse {}
