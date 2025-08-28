import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Conversation, Message, ConversationFile, User } from '@prisma/client';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  // Get existing conversation or create new between two users
  async getOrCreateConversation(userEmail1: string, userEmail2: string) {
    const user1 = await this.prisma.user.findUnique({ where: { email: userEmail1 } });
    const user2 = await this.prisma.user.findUnique({ where: { email: userEmail2 } });
    if (!user1 || !user2) throw new NotFoundException('User not found');

    // Check if conversation already exists
    let conversation = await this.prisma.conversation.findFirst({
      where: {
        participants: {
          every: {
            userId: { in: [user1.id, user2.id] },
          },
        },
      },
      include: {
        messages: { include: { author: true }, orderBy: { createdAt: 'asc' } },
        participants: true,
        files: true,
      },
    });

    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          participants: {
            create: [
              { userId: user1.id },
              { userId: user2.id },
            ],
          },
        },
        include: { messages: { include: { author: true } }, participants: true, files: true },
      });
    }

    return conversation;
  }

  // Send a new message in a conversation
  async sendMessage(conversationId: string, authorId: string, content: string) {
    const author = await this.prisma.user.findUnique({ where: { id: authorId } });
    if (!author) throw new NotFoundException('Author not found');

    const message = await this.prisma.message.create({
      data: { content, authorId, conversationId },
      include: { author: true },
    });

    return message;
  }

  // Upload a file to a conversation
  async uploadFile(
    conversationId: string,
    uploaderId: string,
    file: { filename: string; mimetype: string; size: number; path: string },
  ): Promise<ConversationFile> {
    const uploader = await this.prisma.user.findUnique({ where: { id: uploaderId } });
    if (!uploader) throw new NotFoundException('Uploader not found');

    return this.prisma.conversationFile.create({
      data: { ...file, conversationId, uploaderId },
    });
  }
}
