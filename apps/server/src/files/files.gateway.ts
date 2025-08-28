import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { FilesService } from './files.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class FilesGateway {
  @WebSocketServer() server: Server;

  constructor(private filesService: FilesService, private jwtService: JwtService) {}

  @SubscribeMessage('uploadFile')
  async handleUploadFile(
    @MessageBody() data: { conversationId: string; file: { filename: string; mimetype: string; size: number; path: string }; token: string },
    @ConnectedSocket() client: Socket
  ) {
    try {
      const payload: any = this.jwtService.verify(data.token);
      const uploadedFile = await this.filesService.uploadFile(data.conversationId, payload.userId, data.file);

      this.server.to(data.conversationId).emit('newFile', uploadedFile);
    } catch (err) {
      console.error('UploadFile Error:', err);
    }
  }
}
