import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationService } from 'src/notifications/notification.service';
import { LoginDto, RegisterDto, AuthResponse } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private notifications: NotificationService,
  ) { }

  private readonly MAX_FAILED_ATTEMPTS = 5;
  private readonly LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
  private readonly RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

  private getJwtSecret(): string {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET is required');
    }
    return secret;
  }

  private getRefreshSecret(): string {
    const secret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      this.configService.get<string>('REFRESH_TOKEN_SECRET');
    if (!secret) {
      throw new Error('JWT_REFRESH_SECRET is required');
    }
    return secret;
  }

  private async setRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    const refreshTokenHash = refreshToken ? await bcrypt.hash(refreshToken, 10) : null;
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash },
    });
  }

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const { email, password, name, phone, company } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine role based on adminCode
    let role = 'CUSTOMER';
    const secretAdminCode = this.configService.get<string>('ADMIN_REGISTRATION_CODE');
    if (registerDto.adminCode) {
      if (!secretAdminCode || registerDto.adminCode !== secretAdminCode) {
        throw new BadRequestException('Invalid admin registration code');
      }
      role = 'ADMIN';
    }

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        company,
        role: role as any,
        active: true,
      },
    });

    // Generate tokens
    const tokens = this.generateTokens(user.id, user.email, user.role);
    await this.setRefreshToken(user.id, tokens.refresh_token);

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked due to failed logins');
    }

    if (!user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      const failedAttempts = (user.failedLoginAttempts || 0) + 1;
      const lockUntil =
        failedAttempts >= this.MAX_FAILED_ATTEMPTS
          ? new Date(Date.now() + this.LOCK_DURATION_MS)
          : null;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: failedAttempts,
          lockUntil,
        },
      });

      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.active) {
      throw new UnauthorizedException('Account is inactive');
    }

    // Reset failed attempts
    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockUntil: null },
    });

    // Generate tokens
    const tokens = this.generateTokens(user.id, user.email, user.role);
    await this.setRefreshToken(user.id, tokens.refresh_token);

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refreshTokens(
    refreshToken: string,
  ): Promise<{ access_token: string; refresh_token?: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.getRefreshSecret(),
      });

      const userId = payload.sub;

      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.active || !user.refreshTokenHash) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const refreshValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
      if (!refreshValid) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newAccessToken = this.jwtService.sign(
        {
          email: user.email,
          role: user.role,
        },
        {
          secret: this.getJwtSecret(),
          expiresIn: '15m',
          subject: user.id,
        },
      );

      // Rotate refresh token
      const newRefreshToken = this.jwtService.sign(
        {
          email: user.email,
        },
        {
          secret: this.getRefreshSecret(),
          expiresIn: '7d',
          subject: user.id,
        },
      );

      await this.setRefreshToken(user.id, newRefreshToken);

      return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private generateTokens(
    userId: string,
    email: string,
    role: string,
  ): { access_token: string; refresh_token: string } {
    const accessToken = this.jwtService.sign(
      {
        email,
        role,
      },
      {
        secret: this.getJwtSecret(),
        expiresIn: '15m',
        subject: userId,
      },
    );

    const refreshToken = this.jwtService.sign(
      {
        email,
      },
      {
        secret: this.getRefreshSecret(),
        expiresIn: '7d',
        subject: userId,
      },
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  /**
   * Issue a single-use password reset token and email it.
   * Always resolves so the endpoint never leaks whether an email is registered.
   */
  async forgotPassword(
    email: string,
    origin?: string,
  ): Promise<{ success: boolean; resetUrl?: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || !user.active) {
      return { success: true };
    }

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + this.RESET_TOKEN_TTL_MS);

    // Only the newest link stays valid.
    await this.prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    });
    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const baseUrl = (
      origin ||
      this.configService.get<string>('APP_URL') ||
      'https://globex-freight.com'
    ).replace(/\/$/, '');
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    const delivery = await this.notifications.sendEmail({
      to: user.email,
      subject: 'Reset your Globex Freight password',
      html: this.buildResetEmailHtml(user.name, resetUrl),
      text: `Hi ${user.name},\n\nWe received a request to reset your Globex Freight password.\n\nReset your password: ${resetUrl}\n\nThis link expires in 1 hour. If you did not request this, you can ignore this email.`,
    });

    // Without a working mail transport the flow would dead-end in local/dev,
    // so return the link there only.
    const exposeLink =
      !delivery.success && this.configService.get<string>('NODE_ENV') !== 'production';

    return { success: true, resetUrl: exposeLink ? resetUrl : undefined };
  }

  /**
   * Consume a password reset token and set the new password.
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    if (newPassword.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters long');
    }

    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: this.hashToken(token) },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('This reset link is invalid or has expired');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: {
          password: hashedPassword,
          // Force re-authentication everywhere.
          refreshTokenHash: null,
          failedLoginAttempts: 0,
          lockUntil: null,
        },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);
  }

  /**
   * Admin-driven reset. Returns the generated temporary password once so the
   * admin can hand it over out of band.
   */
  async adminResetPassword(
    userId: string,
    newPassword?: string,
  ): Promise<{ success: boolean; temporaryPassword?: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const temporaryPassword = newPassword || randomBytes(9).toString('base64url');
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        refreshTokenHash: null,
        failedLoginAttempts: 0,
        lockUntil: null,
      },
    });

    await this.prisma.passwordResetToken.deleteMany({
      where: { userId, usedAt: null },
    });

    const delivery = await this.notifications.sendEmail({
      to: user.email,
      subject: 'Your Globex Freight password was reset',
      html: `<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
        <h2 style="color:#FF8C00;">Password reset</h2>
        <p>Hi ${user.name}, an administrator reset the password on your Globex Freight account.</p>
        <p>Temporary password: <strong style="font-family: monospace;">${temporaryPassword}</strong></p>
        <p>Sign in and change it from Settings as soon as possible.</p>
      </div>`,
      text: `Hi ${user.name},\n\nAn administrator reset your Globex Freight password.\nTemporary password: ${temporaryPassword}\n\nSign in and change it from Settings.`,
    });

    // Surface the temp password only when the admin set it themselves or the
    // mailbox delivery failed (e.g. no mail transport configured).
    const canReveal = Boolean(newPassword) || !delivery.success;

    return {
      success: true,
      temporaryPassword: canReveal ? temporaryPassword : undefined,
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private buildResetEmailHtml(name: string, resetUrl: string): string {
    return `<!DOCTYPE html>
      <html dir="ltr" lang="en">
        <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
          <div style="background: white; border-radius: 12px; padding: 30px; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #FF8C00 0%, #4A90E2 100%); color: white; padding: 20px; border-radius: 8px;">
              <h1 style="margin: 0; font-size: 22px;">Reset your password</h1>
            </div>
            <p>Hi ${name},</p>
            <p>We received a request to reset the password on your Globex Freight account.</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: #FF8C00; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold;">Reset password</a>
            </p>
            <p style="color: #666; font-size: 13px;">This link expires in 1 hour and can be used once. If you did not request a reset you can safely ignore this email.</p>
          </div>
        </body>
      </html>`;
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        company: true,
      },
    });

    return user;
  }

  async logout(userId: string): Promise<void> {
    await this.setRefreshToken(userId, null);
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    // Get user with password
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.password) {
      throw new UnauthorizedException('Current password is required');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Validate new password
    if (newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters long');
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }
}
