import { Controller, Post, Get, Body, Param, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ConversationsService } from './conversations.service';

@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  // Start or get conversation by user email
  @UseGuards(JwtAuthGuard)
  @Post('start')
  async startConversation(@Body('email') email: string, @Req() req: any) {
    return this.conversationsService.getOrCreateConversation(req.user.userId, email);
  }

  // Get all conversations of logged-in user
  @UseGuards(JwtAuthGuard)
  @Get('my')
  async getUserConversations(@Req() req: any) {
    return this.conversationsService.getUserConversations(req.user.userId);
  }

  // Get list of all users (exclude yourself)
  @UseGuards(JwtAuthGuard)
  @Get('users')
  async getUsers(@Req() req: any) {
    const allUsers = await this.conversationsService.getAllUsers();
    return allUsers.filter(u => u.id !== req.user.userId);
  }

  // Get specific conversation
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getConversation(@Param('id') id: string) {
    return this.conversationsService.getConversation(id);
  }
}
