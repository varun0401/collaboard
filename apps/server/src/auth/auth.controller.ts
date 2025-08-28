import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

 @Post('register')
  async register(@Body() dto: RegisterDto) {
      console.log('AUTH CONTROLLER DTO:', dto); // Add this line
    return this.authService.register(dto.name, dto.email, dto.password);
  }

   @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

}
