import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@example.com', description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: 'User password (min 8 characters)' })
  @IsString()
  @MinLength(8)
  password: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com', description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'securePassword123', description: 'User password (min 8 characters)' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John Doe', description: 'User full name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: '+1-234-567-8900', description: 'User phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'Acme Inc.', description: 'User company name' })
  @IsOptional()
  @IsString()
  company?: string;

  @ApiPropertyOptional({ example: 'ADMIN_CODE', description: 'Admin registration code (for admin users only)' })
  @IsOptional()
  @IsString()
  adminCode?: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: 'Email address of the account to reset' })
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'Single-use token delivered by email' })
  @IsString()
  @MinLength(16)
  token: string;

  @ApiProperty({ example: 'newSecurePassword456', description: 'New password (min 8 characters)' })
  @IsString()
  @MinLength(8)
  password: string;
}

export class AuthResponse {
  @ApiProperty({ description: 'JWT access token' })
  access_token: string;

  @ApiProperty({ description: 'JWT refresh token' })
  refresh_token: string;

  @ApiProperty({
    description: 'User information',
    example: {
      id: 'cuid-123',
      email: 'user@example.com',
      name: 'John Doe',
      role: 'CUSTOMER',
    },
  })
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}
