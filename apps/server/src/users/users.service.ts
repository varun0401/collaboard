import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Create a new user
async create(name: string, email: string, password: string): Promise<User> {
    console.log('DEBUG:', { name, email, password }); // Add this line
  const hashedPassword = await bcrypt.hash(password, 10);

  return this.prisma.user.create({
    data: {
      name,              // <-- use the variable 'name' passed to the function
      email,             // <-- use the variable 'email'
      passwordHash: hashedPassword, // hashed password
    },
  });
}

  // Find user by ID
  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  // Find user by username
  async findByUsername(username: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { name: username },
    });
  }

  // Find user by email
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  // List all users
  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany();
  }
}
