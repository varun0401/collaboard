import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConversationFile } from '@prisma/client';

@Injectable()
export class FilesService {
  constructor(private prisma: PrismaService) {}

  // Upload a new file to a conversation
  async uploadFile(
    conversationId: string,
    uploaderId: string,
    file: { filename: string; mimetype: string; size: number; path: string },
  ): Promise<ConversationFile> {
    const uploader = await this.prisma.user.findUnique({ where: { id: uploaderId } });
    if (!uploader) throw new NotFoundException('Uploader not found');

    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId } });
    if (!conversation) throw new NotFoundException('Conversation not found');

    return this.prisma.conversationFile.create({
      data: {
        ...file,
        conversationId,
        uploaderId,
      },
      include: { uploader: true, conversation: true },
    });
  }

  // Fetch all files for a conversation
  async getConversationFiles(conversationId: string): Promise<ConversationFile[]> {
    return this.prisma.conversationFile.findMany({
      where: { conversationId },
      include: { uploader: true },
    });
  }
}
