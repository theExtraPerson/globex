import { IsEmail, IsString, IsOptional, IsEnum, MinLength } from 'class-validator';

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
