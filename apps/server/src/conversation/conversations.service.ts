import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConversationsService {
  constructor(private prisma: PrismaService) {}

  // Fetch all users
  async getAllUsers() {
    return this.prisma.user.findMany();
  }

  // Get existing or create a new conversation between two users
  async getOrCreateConversation(userId: string, otherEmail: string) {
    const otherUser = await this.prisma.user.findUnique({ where: { email: otherEmail } });
    if (!otherUser) throw new NotFoundException('User not found');

    let conversation = await this.prisma.conversation.findFirst({
      where: {
        participants: { some: { userId } },
        AND: { participants: { some: { userId: otherUser.id } } }
      },
      include: {
        participants: { include: { user: true } },
        messages: { include: { author: true }, orderBy: { createdAt: 'asc' } },
        files: { include: { uploader: true } }
      }
    });

    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          participants: {
            createMany: {
              data: [{ userId }, { userId: otherUser.id }]
            }
          }
        },
        include: {
          participants: { include: { user: true } },
          messages: { include: { author: true } },
          files: { include: { uploader: true } }
        }
      });
    }

    return conversation;
  }

  // Send a message
  async sendMessage(conversationId: string, authorId: string, content: string) {
    return this.prisma.message.create({
      data: { conversationId, authorId, content },
      include: { author: true }
    });
  }

  // Upload a file
  async uploadFile(
    conversationId: string,
    uploaderId: string,
    file: { filename: string; mimetype: string; size: number; path: string }
  ) {
    return this.prisma.conversationFile.create({
      data: { conversationId, uploaderId, ...file },
      include: { uploader: true }
    });
  }

  // Get a conversation by ID
  async getConversation(conversationId: string) {
    return this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participants: { include: { user: true } },
        messages: { include: { author: true }, orderBy: { createdAt: 'asc' } },
        files: { include: { uploader: true } }
      }
    });
  }

  // Get all conversations of a user
  async getUserConversations(userId: string) {
    return this.prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      include: {
        participants: { include: { user: true } },
        messages: { include: { author: true }, orderBy: { createdAt: 'asc' } },
        files: { include: { uploader: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getMessageById(messageId: string) {
  return this.prisma.message.findUnique({
    where: { id: messageId },
    include: { author: true },
  });
}
}
