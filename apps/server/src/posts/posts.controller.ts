import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Patch,
  Delete,
  Req,
  UseGuards,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createPost(
    @Body() body: { title: string; content: string; boardId: string },
    @Req() req: any,
  ) {
    console.log('req.user:', req.user);
    const authorId = String(req.user.userId); // ensure string
    return this.postsService.createPost(body.title, body.content, body.boardId, authorId);
  }

  @Get('board/:boardId')
  async getAllPosts(@Param('boardId') boardId: string) {
    return this.postsService.getAllPosts(boardId);
  }

  @Get(':id')
  async getPostById(@Param('id') id: string) {
    return this.postsService.getPostById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updatePost(
    @Param('id') id: string,
    @Body() body: { title?: string; content?: string },
    @Req() req: any,
  ) {
    const authorId = String(req.user.userId);
    const post = await this.postsService.getPostById(id);
    if (post.authorId !== authorId) throw new ForbiddenException('Not allowed');
    return this.postsService.updatePost(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deletePost(@Param('id') id: string, @Req() req: any) {
    const authorId = String(req.user.userId);
    const post = await this.postsService.getPostById(id);
    if (post.authorId !== authorId) throw new ForbiddenException('Not allowed');
    return this.postsService.deletePost(id);
  }
}
