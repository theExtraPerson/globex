import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, AuthResponse } from './dto/auth.dto';
import { JwtGuard } from './guards/jwt.guard';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  async refresh(@Request() req: any): Promise<{ access_token: string }> {
    const { refreshToken } = req.body;
    return this.authService.refreshTokens(req.user.id, refreshToken);
  }

  @Get('me')
  @UseGuards(JwtGuard)
  async getCurrentUser(@Request() req: any) {
    return this.authService.validateUser(req.user.id);
  }
}
