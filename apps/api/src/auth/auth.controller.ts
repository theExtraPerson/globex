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
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto, AuthResponse } from './dto/auth.dto';
import { JwtGuard } from './guards/jwt.guard';

interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

@ApiTags('Auth')

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user', description: 'Create a new user account and return authentication tokens' })
  @ApiResponse({ status: 201, description: 'User successfully registered', type: AuthResponse })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(@Body() registerDto: RegisterDto, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    const result = await this.authService.register(registerDto);
    this.setAuthCookies(res, result);
    return result;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login', description: 'Authenticate user and return tokens' })
  @ApiResponse({ status: 200, description: 'Login successful', type: AuthResponse })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    const result = await this.authService.login(loginDto);
    this.setAuthCookies(res, result);
    return result;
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

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request a password reset link',
    description: 'Always responds with success so registered emails cannot be enumerated',
  })
  @ApiResponse({ status: 200, description: 'Reset request accepted' })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Request() req: any,
  ): Promise<{ success: boolean; resetUrl?: string }> {
    const origin = req.headers?.origin as string | undefined;
    return this.authService.forgotPassword(dto.email, origin);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with a token', description: 'Consumes a single-use reset token' })
  @ApiResponse({ status: 200, description: 'Password updated' })
  @ApiResponse({ status: 400, description: 'Token invalid, expired or already used' })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<{ success: boolean }> {
    await this.authService.resetPassword(dto.token, dto.password);
    return { success: true };
  }

  @Get('me')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current user', description: 'Retrieve the currently authenticated user' })
  @ApiResponse({ status: 200, description: 'User data retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCurrentUser(@Request() req: any) {
    return this.authService.validateUser(req.user.id);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User logout', description: 'Logout user and clear auth cookies' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(@Request() req: any, @Res({ passthrough: true }) res: Response): Promise<{ success: boolean }> {
    // Best-effort: invalidate refresh token if user is identified via cookie JWT
    try {
      if (req.user?.id) {
        await this.authService.logout(req.user.id);
      }
    } catch {
      // Ignore — always clear cookies regardless
    }
    this.clearAuthCookies(res);
    return { success: true };
  }

  @Post('change-password')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change password', description: 'Change the current user password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid password data' })
  @ApiResponse({ status: 401, description: 'Current password is incorrect' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        currentPassword: { type: 'string', example: 'oldPassword123' },
        newPassword: { type: 'string', example: 'newSecurePassword456' },
      },
    },
  })
  async changePassword(
    @Request() req: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<{ success: boolean }> {
    const { currentPassword, newPassword } = changePasswordDto;
    
    if (!currentPassword || !newPassword) {
      throw new BadRequestException('Both current and new password are required');
    }

    await this.authService.changePassword(req.user.id, currentPassword, newPassword);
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
