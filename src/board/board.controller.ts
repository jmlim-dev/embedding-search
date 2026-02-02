import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { BoardService } from './board.service';
import { BaseBoard } from './dtos/base-board.dto';
import { CreateBoardBody } from './dtos/create-board.dto';
import { ListBoardsQuery, ListBoardsResponse } from './dtos/list-boards.dto';
import {
  SearchBoardsBody,
  SearchBoardsResponse,
} from './dtos/search-boards.dto';
import { UpdateBoardBody } from './dtos/update-board.dto';

@Controller('boards')
export class BoardController {
  constructor(private readonly boardService: BoardService) {}

  @Post()
  @ApiOperation({
    summary: 'Create board',
  })
  @ApiBody({
    type: CreateBoardBody,
    ...CreateBoardBody.schema.meta(),
  })
  @ApiOkResponse({
    type: BaseBoard,
    ...BaseBoard.schema.meta(),
  })
  async createBoard(@Body() body: CreateBoardBody): Promise<BaseBoard> {
    return await this.boardService.createBoard(body);
  }

  @Get()
  @ApiOperation({
    summary: 'List boards',
  })
  @ApiOkResponse({
    type: ListBoardsResponse,
    ...ListBoardsResponse.schema.meta(),
  })
  async listBoards(
    @Query() query: ListBoardsQuery,
  ): Promise<ListBoardsResponse> {
    return await this.boardService.listBoards(query);
  }

  @Get(':boardId')
  @ApiOperation({
    summary: 'Get board',
  })
  @ApiOkResponse({
    type: BaseBoard,
    ...BaseBoard.schema.meta(),
  })
  async getBoard(@Param('boardId') id: string): Promise<BaseBoard> {
    return await this.boardService.getBoard(id);
  }

  @Patch(':boardId')
  @ApiOperation({
    summary: 'Update board',
  })
  @ApiBody({
    type: UpdateBoardBody,
    ...UpdateBoardBody.schema.meta(),
  })
  @ApiOkResponse({
    type: BaseBoard,
    ...BaseBoard.schema.meta(),
  })
  async updateBoard(
    @Param('boardId') id: string,
    @Body() body: UpdateBoardBody,
  ): Promise<BaseBoard> {
    return await this.boardService.updateBoard(id, body);
  }

  @Delete(':boardId')
  @ApiOperation({
    summary: 'Delete board',
  })
  @ApiOkResponse({
    type: BaseBoard,
    ...BaseBoard.schema.meta(),
  })
  async deleteBoard(@Param('boardId') id: string): Promise<BaseBoard> {
    return await this.boardService.deleteBoard(id);
  }

  @Post('search')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Search boards',
  })
  @ApiBody({
    type: SearchBoardsBody,
    ...SearchBoardsBody.schema.meta(),
  })
  async searchBoards(
    @Body() body: SearchBoardsBody,
  ): Promise<SearchBoardsResponse> {
    return await this.boardService.searchBoards(body);
  }
}
