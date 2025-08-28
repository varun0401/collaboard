import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async createPost(title: string, content: string, boardId: string, authorId: string) {
    // Ensure author exists
    const author = await this.prisma.user.findUnique({
      where: { id: authorId }, // must be string
    });
    if (!author) throw new NotFoundException('Author not found');

    // Ensure board exists
    const board = await this.prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new NotFoundException('Board not found');

    // Create the post
    return this.prisma.post.create({
      data: { title, content, boardId, authorId },
    });
  }

  async getAllPosts(boardId: string) {
    return this.prisma.post.findMany({
      where: { boardId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPostById(id: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async updatePost(id: string, data: { title?: string; content?: string }) {
    return this.prisma.post.update({ where: { id }, data });
  }

  async deletePost(id: string) {
    return this.prisma.post.delete({ where: { id } });
  }
}
