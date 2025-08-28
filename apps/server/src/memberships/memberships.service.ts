import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class MembershipsService {
  constructor(private prisma: PrismaService) {}

  async addMember(ownerId: string, boardId: string, userId: string) {
    const owner = await this.prisma.membership.findUnique({
      where: { userId_boardId: { userId: ownerId, boardId } },
    });

    if (!owner || owner.role !== Role.OWNER) {
      throw new ForbiddenException('Only owners can add members');
    }

    return this.prisma.membership.create({
      data: { boardId, userId, role: Role.MEMBER },
    });
  }

  async changeRole(ownerId: string, boardId: string, userId: string, role: Role) {
    const owner = await this.prisma.membership.findUnique({
      where: { userId_boardId: { userId: ownerId, boardId } },
    });

    if (!owner || owner.role !== Role.OWNER) {
      throw new ForbiddenException('Only owners can change roles');
    }

    return this.prisma.membership.update({
      where: { userId_boardId: { userId, boardId } },
      data: { role },
    });
  }
}
