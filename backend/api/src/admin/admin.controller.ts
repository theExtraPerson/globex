/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { UserRole } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtGuard, RolesGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  /**
   * GET /api/admin/dashboard/metrics
   * Get dashboard metrics with role-based filtering
   */
  @Get('dashboard/metrics')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER, UserRole.SUPPORT)
  async getDashboardMetrics(
    @Request() req: any,
    @Query('countries') countries?: string,
  ) {
    const userRole = req.user.role as UserRole;
    const countryList = countries ? countries.split(',') : undefined;

    return this.adminService.getDashboardMetrics(req.user.id, userRole, countryList);
  }

  /**
   * GET /api/admin/shipments
   * Get all shipments with admin-level filtering
   */
  @Get('shipments')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER, UserRole.SUPPORT)
  async getAllShipments(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('countries') countries?: string,
  ) {
    const userRole = req.user.role as UserRole;
    const countryList = countries ? countries.split(',') : undefined;

    return this.adminService.getAllShipments(
      userRole,
      countryList,
      parseInt(page || '1'),
      parseInt(limit || '20'),
      status,
      search,
    );
  }

  /**
   * GET /api/admin/quotes
   * Get all quotes for admin review
   */
  @Get('quotes')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getAllQuotes(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    const userRole = req.user.role as UserRole;

    return this.adminService.getAllQuotes(
      userRole,
      undefined,
      parseInt(page || '1'),
      parseInt(limit || '20'),
      status,
    );
  }

  /**
   * POST /api/admin/quotes/:id/approve
   * Approve quote (admin only)
   */
  @Post('quotes/:id/approve')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async approveQuote(
    @Param('id') id: string,
    @Request() req: any,
    @Body() body: { approved: boolean; notes?: string },
  ) {
    return this.adminService.approveQuoteWithAudit(id, body.approved, body.notes, req.user.id);
  }

  /**
   * GET /api/admin/users
   * Get all users (admin only)
   */
  @Get('users')
  @Roles(UserRole.ADMIN)
  async getAllUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('role') role?: string,
  ) {
    return this.adminService.getAllUsers(
      parseInt(page || '1'),
      parseInt(limit || '20'),
      role,
    );
  }

  /**
   * PATCH /api/admin/users/:id/role
   * Update user role (admin only)
   */
  @Patch('users/:id/role')
  @Roles(UserRole.ADMIN)
  async updateUserRole(
    @Param('id') id: string,
    @Body() body: { role: UserRole },
  ) {
    return this.adminService.updateUserRole(id, body.role);
  }

  /**
   * GET /api/admin/analytics/revenue-trend
   * Get revenue trend data (30 days)
   */
  @Get('analytics/revenue-trend')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getRevenueTrend(@Request() req: any) {
    const userRole = req.user.role as UserRole;
    
    // Get last 30 days of revenue data
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const revenueData = await this.adminService['prisma'].invoice.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: thirtyDaysAgo },
        status: 'PAID',
      },
      _sum: {
        amount: true,
      },
    });

    // Format data by date
    const formatted = revenueData.map((item) => ({
      date: new Date(item.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      cad: item._sum.amount || 0,
    }));

    return formatted;
  }

  /**
   * GET /api/admin/analytics/status-breakdown
   * Get shipment breakdown by status
   */
  @Get('analytics/status-breakdown')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getStatusBreakdown(@Request() req: any) {
    const userRole = req.user.role as UserRole;
    const whereClause = this.adminService['buildWhereClause'](userRole, undefined);

    const breakdown = await this.adminService['prisma'].shipment.groupBy({
      by: ['status'],
      where: whereClause,
      _count: true,
    });

    return breakdown.map((item) => ({
      name: item.status,
      value: item._count,
    }));
  }
}
