import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Request,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import {
  CreateUserDto,
  UpdateUserDto,
  UpdateSelfDto,
  UserResponseDto,
  UpdateNotificationPreferenceDto,
  NotificationPreferenceDto,
  AdminResetPasswordDto,
} from './dto/user.dto';
import { AuthService } from 'src/auth/auth.service';
import { JwtGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('users')
@UseGuards(JwtGuard, RolesGuard)
export class UsersController {
  constructor(
    private usersService: UsersService,
    private authService: AuthService,
  ) {}

  /**
   * Notification preferences for the signed-in user.
   * Declared before `GET :id` so `me` is never treated as an id.
   */
  @Get('me/preferences')
  async getPreferences(@Request() req: any): Promise<NotificationPreferenceDto> {
    return this.usersService.getPreferences(req.user.id);
  }

  @Patch('me/preferences')
  async updatePreferences(
    @Request() req: any,
    @Body() dto: UpdateNotificationPreferenceDto,
  ): Promise<NotificationPreferenceDto> {
    return this.usersService.updatePreferences(req.user.id, dto);
  }

  @Get()
  @Roles('ADMIN', 'DISPATCHER')
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('role') role?: string,
  ) {
    return this.usersService.findAll(parseInt(page), parseInt(limit), role);
  }

  @Get(':id')
  @Roles('ADMIN', 'DISPATCHER')
  async findById(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.findById(id);
  }

  /**
   * PATCH /users/me — self-service profile update.
   * Must be declared before the parameterized PATCH route.
   */
  @Patch('me')
  async updateMe(
    @Request() req: any,
    @Body() dto: UpdateSelfDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateMe(req.user.id, dto);
  }

  @Post()
  @Roles('ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto);
  }

  @Put(':id')
  @Roles('ADMIN', 'DISPATCHER')
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.update(id, updateUserDto);
  }

  @Post(':id/reset-password')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Param('id') id: string,
    @Body() dto: AdminResetPasswordDto,
  ): Promise<{ success: boolean; temporaryPassword?: string }> {
    return this.authService.adminResetPassword(id, dto.newPassword);
  }

  @Post(':id/deactivate')
  @Roles('ADMIN')
  async deactivate(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.deactivate(id);
  }

  @Post(':id/activate')
  @Roles('ADMIN')
  async activate(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.activate(id);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string): Promise<void> {
    await this.usersService.delete(id);
  }
}
