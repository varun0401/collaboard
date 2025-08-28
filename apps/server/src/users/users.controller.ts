import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // POST /users
  @Post()
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<User> {
      console.log('CONTROLLER DEBUG:', createUserDto); 
    const { name, email, password } = createUserDto;
    return this.usersService.create(name, email, password);
  }

  // GET /users/:id
  @Get(':id')
  async getUserById(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findById(id);
  }

  // GET /users/by-username/:username
  @Get('by-username/:username')
  async getUserByUsername(@Param('username') username: string): Promise<User | null> {
    return this.usersService.findByUsername(username);
  }

  // GET /users/by-email/:email
  @Get('by-email/:email')
  async getUserByEmail(@Param('email') email: string): Promise<User | null> {
    return this.usersService.findByEmail(email);
  }

  // GET /users
  @Get()
  async getAllUsers(): Promise<User[]> {
    return this.usersService.findAll();
  }
}
