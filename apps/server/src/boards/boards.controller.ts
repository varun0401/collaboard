import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BoardsService } from './boards.service';

@Controller('boards')
export class BoardsController {
  constructor(private boardsService: BoardsService) {}

  @Post()
  async createBoard(
    @Body('name') name: string,
    @Body('ownerId') ownerId: string,
  ) {
    return this.boardsService.createBoard(name, ownerId);
  }

  @Get('user/:userId')
  async getBoardsForUser(@Param('userId') userId: string) {
    return this.boardsService.getBoardsForUser(userId);
  }

  // ✅ Endpoint to add a user to a board
  @Post(':boardId/add-member')
  async addUserToBoard(
    @Param('boardId') boardId: string,
    @Body('email') email: string,
    @Body('requesterId') requesterId: string, // the one adding the user
  ) {
    return this.boardsService.addUserToBoard(boardId, email, requesterId);
  }
}
