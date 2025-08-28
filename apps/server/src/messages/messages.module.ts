import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesGateway } from './messages.gateway';
import { PrismaService } from '../prisma/prisma.service';
import { JwtModule } from '@nestjs/jwt';
import { FilesModule } from 'src/files/files.module';
import { ConversationsModule } from 'src/conversation/conversations.module';

@Module({
  imports: [JwtModule.register({ secret: 'super-secret-key' }), FilesModule, ConversationsModule],
  providers: [MessagesService, MessagesGateway, PrismaService],
})
export class MessagesModule {}
