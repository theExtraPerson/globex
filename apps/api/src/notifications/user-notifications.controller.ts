import { Controller, Get, Patch, Post, Param, Query, UseGuards, Request } from '@nestjs/common';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { InAppNotificationsService } from './in-app-notifications.service';

/**
 * Customer-facing in-app notification inbox.
 * Separate from NotificationsController (admin-only test/stats endpoints).
 */
@Controller('notifications/inbox')
@UseGuards(JwtGuard)
export class UserNotificationsController {
  constructor(private inboxService: InAppNotificationsService) { }

  /**
   * GET /api/notifications/inbox?page=&limit=&unread=true
   */
  @Get()
  async list(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('unread') unread?: string,
  ) {
    return this.inboxService.list(
      req.user.id,
      Math.max(1, parseInt(page || '1') || 1),
      Math.min(100, Math.max(1, parseInt(limit || '20') || 20)),
      unread === 'true',
    );
  }

  /**
   * PATCH /api/notifications/inbox/:id/read
   */
  @Patch(':id/read')
  async markRead(@Request() req: any, @Param('id') id: string) {
    return this.inboxService.markRead(req.user.id, id);
  }

  /**
   * POST /api/notifications/inbox/read-all
   */
  @Post('read-all')
  async markAllRead(@Request() req: any) {
    return this.inboxService.markAllRead(req.user.id);
  }
}
