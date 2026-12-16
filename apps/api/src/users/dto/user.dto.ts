import { IsEmail, IsString, IsOptional, IsEnum, IsBoolean, MinLength } from 'class-validator';

export enum UserRoleEnum {
  ADMIN = 'ADMIN',
  DISPATCHER = 'DISPATCHER',
  CUSTOMER = 'CUSTOMER',
  CARRIER = 'CARRIER',
  SUPPORT = 'SUPPORT',
}

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  name: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsEnum(UserRoleEnum)
  role?: UserRoleEnum;
}

export class UpdateSelfDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  avatar?: string;
}

export class UpdateNotificationPreferenceDto {
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @IsOptional()
  @IsBoolean()
  sms?: boolean;

  @IsOptional()
  @IsBoolean()
  push?: boolean;

  @IsOptional()
  @IsBoolean()
  whatsapp?: boolean;
}

export class NotificationPreferenceDto {
  email: boolean;
  sms: boolean;
  push: boolean;
  whatsapp: boolean;
}

export class AdminResetPasswordDto {
  @IsOptional()
  @IsString()
  @MinLength(8)
  newPassword?: string;
}

export class UserResponseDto {
  id: string;
  email: string;
  name: string;
  phone?: string;
  company?: string;
  role: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
