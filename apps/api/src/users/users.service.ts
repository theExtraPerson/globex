import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto, UpdateUserDto, UpdateSelfDto, UserResponseDto, UpdateNotificationPreferenceDto, NotificationPreferenceDto } from './dto/user.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    page: number = 1,
    limit: number = 10,
    role?: string,
  ): Promise<{ data: UserResponseDto[]; total: number; page: number }> {
    const skip = (page - 1) * limit;

    const where = role ? { role: role as UserRole } : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          company: true,
          role: true,
          active: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users as UserResponseDto[],
      total,
      page,
    };
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user as UserResponseDto;
  }

  async findByEmail(email: string): Promise<UserResponseDto | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user ? (user as UserResponseDto) : null;
  }

  /**
   * Self-service profile update — customers may only touch their own
   * profile fields (never role or email).
   */
  async updateMe(userId: string, dto: UpdateSelfDto): Promise<UserResponseDto> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name,
        phone: dto.phone,
        company: dto.company,
        avatar: dto.avatar,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user as UserResponseDto;
  }

  /**
   * Notification channel preferences. Defaults apply until the user saves
   * their own settings, so read always upserts lazily.
   */
  async getPreferences(userId: string): Promise<NotificationPreferenceDto> {
    const preference = await this.prisma.notificationPreference.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    return {
      email: preference.email,
      sms: preference.sms,
      push: preference.push,
      whatsapp: preference.whatsapp,
    };
  }

  async updatePreferences(
    userId: string,
    dto: UpdateNotificationPreferenceDto,
  ): Promise<NotificationPreferenceDto> {
    const preference = await this.prisma.notificationPreference.upsert({
      where: { userId },
      update: {
        ...(dto.email !== undefined ? { email: dto.email } : {}),
        ...(dto.sms !== undefined ? { sms: dto.sms } : {}),
        ...(dto.push !== undefined ? { push: dto.push } : {}),
        ...(dto.whatsapp !== undefined ? { whatsapp: dto.whatsapp } : {}),
      },
      create: {
        userId,
        email: dto.email ?? true,
        sms: dto.sms ?? false,
        push: dto.push ?? true,
        whatsapp: dto.whatsapp ?? false,
      },
    });

    return {
      email: preference.email,
      sms: preference.sms,
      push: preference.push,
      whatsapp: preference.whatsapp,
    };
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Check if email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        name: createUserDto.name,
        phone: createUserDto.phone,
        company: createUserDto.company,
        role: createUserDto.role || 'CUSTOMER',
        password: hashedPassword,
        active: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user as UserResponseDto;
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        name: updateUserDto.name || user.name,
        phone: updateUserDto.phone || user.phone,
        company: updateUserDto.company || user.company,
        role: updateUserDto.role || user.role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser as UserResponseDto;
  }

  async deactivate(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const deactivatedUser = await this.prisma.user.update({
      where: { id },
      data: { active: false },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return deactivatedUser as UserResponseDto;
  }

  async activate(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const activatedUser = await this.prisma.user.update({
      where: { id },
      data: { active: true },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        company: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return activatedUser as UserResponseDto;
  }

  async delete(id: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.prisma.user.delete({ where: { id } });
  }
}
