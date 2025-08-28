import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class BoardsService {
  constructor(private prisma: PrismaService) {}

  async createBoard(name: string, ownerId: string) {
    const board = await this.prisma.board.create({
      data: { name, ownerId },
    });

    // Add the owner as OWNER
    await this.prisma.membership.create({
      data: { boardId: board.id, userId: ownerId, role: Role.OWNER },
    });

    return board;
  }

  async getBoardsForUser(userId: string) {
    const memberships = await this.prisma.membership.findMany({
      where: { userId },
      include: { board: true },
    });

    return memberships.map((m) => m.board);
  }

  // ✅ Add a user to a board
  async addUserToBoard(boardId: string, email: string, requesterId: string) {
    const board = await this.prisma.board.findUnique({ where: { id: boardId } });
    if (!board) throw new NotFoundException('Board not found');

    // Only owner can add members
    const membership = await this.prisma.membership.findUnique({
      where: { userId_boardId: { userId: requesterId, boardId } },
    });
    if (!membership || membership.role !== Role.OWNER) {
      throw new ForbiddenException('Only the board owner can add members');
    }

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('User not found');

    // Check if already a member
    const existing = await this.prisma.membership.findUnique({
      where: { userId_boardId: { userId: user.id, boardId } },
    });
    if (existing) return { message: 'User already a member' };

    return this.prisma.membership.create({
      data: { userId: user.id, boardId, role: Role.MEMBER },
    });
  }
}
