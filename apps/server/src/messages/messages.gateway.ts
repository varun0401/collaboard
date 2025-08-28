import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ConversationsService } from '../conversation/conversations.service';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({ cors: { origin: '*' } })
export class MessagesGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly jwtService: JwtService
  ) {}

  afterInit(server: Server) {
    console.log('WebSocket initialized');
  }

  handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token) {
      console.log('No token provided, disconnecting client');
      return client.disconnect();
    }

    try {
      const payload: any = this.jwtService.verify(token);
      (client as any).user = { userId: payload.sub, email: payload.email };
      console.log('Client connected with user:', (client as any).user);
    } catch (err) {
      console.log('No user attached to socket:', err.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinConversation')
  async handleJoinConversation(
    @MessageBody() conversationId: string,
    @ConnectedSocket() client: Socket
  ) {
    client.join(conversationId);
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody() data: { conversationId: string; content: string },
    @ConnectedSocket() client: Socket
  ) {
    const user = (client as any).user;
    if (!user) return;

    console.log('sendMessage received:', data, 'from user:', user);

    const message = await this.conversationsService.sendMessage(
      data.conversationId,
      user.userId,
      data.content
    );

    this.server.to(data.conversationId).emit('newMessage', message);
  }

  @SubscribeMessage('uploadFile')
  async handleUploadFile(
    @MessageBody() data: { conversationId: string; file: any },
    @ConnectedSocket() client: Socket
  ) {
    const user = (client as any).user;
    if (!user) return;

    // Broadcast file to conversation
    this.server.to(data.conversationId).emit('newFile', data.file);
  }
}
