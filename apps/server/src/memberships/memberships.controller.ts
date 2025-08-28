import { Controller, Post, Patch, Body, Req } from '@nestjs/common';
import { MembershipsService } from './memberships.service';
import { Role } from '@prisma/client';

@Controller('memberships')
export class MembershipsController {
  constructor(private membershipsService: MembershipsService) {}

  @Post('add')
  async add(@Req() req, @Body() dto: { boardId: string; userId: string }) {
    return this.membershipsService.addMember(
      req.user.id,
      dto.boardId,
      dto.userId,
    );
  }

  @Patch('role')
  async changeRole(
    @Req() req,
    @Body() dto: { boardId: string; userId: string; role: Role },
  ) {
    return this.membershipsService.changeRole(
      req.user.id,
      dto.boardId,
      dto.userId,
      dto.role,
    );
  }
}
