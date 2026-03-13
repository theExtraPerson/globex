import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { randomBytes } from 'crypto';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, AuthResponse } from './dto/auth.dto';
import { JwtGuard } from './guards/jwt.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    const result = await this.authService.register(registerDto);
    this.setAuthCookies(res, result);
    return { user: result.user } as AuthResponse;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    const result = await this.authService.login(loginDto);
    this.setAuthCookies(res, result);
    return { user: result.user } as AuthResponse;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body('refreshToken') refreshToken: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ access_token: string; refresh_token?: string }> {
    let tokenToUse = refreshToken;
    if (!tokenToUse) {
      tokenToUse = res.req?.cookies?.refresh_token;
      if (!tokenToUse) {
        throw new BadRequestException('Refresh token is required');
      }
    }

    const result = await this.authService.refreshTokens(tokenToUse);
    this.setAuthCookies(
      res,
      {
        access_token: result.access_token,
        refresh_token: result.refresh_token || tokenToUse,
      } as any,
    );
    return { access_token: result.access_token, refresh_token: result.refresh_token };
  }

  @Get('me')
  @UseGuards(JwtGuard)
  async getCurrentUser(@Request() req: any) {
    return this.authService.validateUser(req.user.id);
  }

  @Post('logout')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req: any, @Res({ passthrough: true }) res: Response): Promise<{ success: boolean }> {
    await this.authService.logout(req.user.id);
    this.clearAuthCookies(res);
    return { success: true };
  }

  private setAuthCookies(res: Response, tokens: { access_token: string; refresh_token: string }) {
    const isProd = process.env.NODE_ENV === 'production';
    const base = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: isProd,
    };

    res.cookie('access_token', tokens.access_token, {
      ...base,
      maxAge: 15 * 60 * 1000,
      path: '/',
    });

    res.cookie('refresh_token', tokens.refresh_token, {
      ...base,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/auth/refresh',
    });

    const csrfToken = randomBytes(24).toString('hex');
    res.cookie('csrf_token', csrfToken, {
      httpOnly: false,
      sameSite: 'lax',
      secure: isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    res.setHeader('x-csrf-token', csrfToken);
  }

  private clearAuthCookies(res: Response) {
    res.clearCookie('access_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/auth/refresh' });
    res.clearCookie('csrf_token', { path: '/' });
  }
}
