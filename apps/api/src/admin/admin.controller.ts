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
    @Query('type') type?: string,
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
      type,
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
   * GET /api/admin/payments
   * Get all payments with invoice context (admin only)
   */
  @Get('payments')
  @Roles(UserRole.ADMIN)
  async getAllPayments(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.adminService.getAllPayments(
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
  async getRevenueTrend() {
    return this.adminService.getRevenueTrend(30);
  }

  /**
   * GET /api/admin/analytics/status-breakdown
   * Get shipment breakdown by status
   */
  @Get('analytics/status-breakdown')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getStatusBreakdown(@Request() req: any) {
    const userRole = req.user.role as UserRole;
    return this.adminService.getStatusBreakdown(userRole, undefined);
  }

  /**
   * GET /api/admin/analytics/monthly?months=6
   * Revenue / shipment / quote series per month
   */
  @Get('analytics/monthly')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getMonthlyMetrics(@Query('months') months?: string) {
    return this.adminService.getMonthlyMetrics(parseInt(months || '6') || 6);
  }

  /**
   * GET /api/admin/analytics/delivery-performance
   * On-time vs late split per freight type
   */
  @Get('analytics/delivery-performance')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getDeliveryPerformance() {
    return this.adminService.getDeliveryPerformance();
  }

  /**
   * GET /api/admin/analytics/by-country
   * Shipment volume by destination country
   */
  @Get('analytics/by-country')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getCountryDistribution() {
    return this.adminService.getCountryDistribution();
  }

  /**
   * GET /api/admin/analytics/by-route?days=90
   * Revenue grouped by lane/route
   */
  @Get('analytics/by-route')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getRevenueByRoute(@Query('days') days?: string) {
    return this.adminService.getRevenueByRoute(parseInt(days || '90') || 90);
  }

  /**
   * GET /api/admin/analytics/by-customer?days=90
   * Top customers by settled revenue
   */
  @Get('analytics/by-customer')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getRevenueByCustomer(@Query('days') days?: string) {
    return this.adminService.getRevenueByCustomer(parseInt(days || '90') || 90);
  }

  /**
   * GET /api/admin/analytics/ugx-revenue?days=90
   * UGX revenue aggregation
   */
  @Get('analytics/ugx-revenue')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getUgxRevenue(@Query('days') days?: string) {
    return this.adminService.getUgxRevenue(parseInt(days || '90') || 90);
  }

  // ========== CARRIERS ==========

  /**
   * GET /api/admin/carriers
   */
  @Get('carriers')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getCarriers() {
    return this.adminService.getCarriers();
  }

  /**
   * POST /api/admin/carriers
   */
  @Post('carriers')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async createCarrier(@Body() body: any) {
    return this.adminService.createCarrier(body);
  }

  /**
   * PATCH /api/admin/carriers/:id
   */
  @Patch('carriers/:id')
  @Roles(UserRole.ADMIN)
  async updateCarrier(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateCarrier(id, body);
  }

  /**
   * PATCH /api/admin/shipments/:id/carrier
   * Assign or clear a carrier on a shipment
   */
  @Patch('shipments/:id/carrier')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async assignCarrier(
    @Param('id') id: string,
    @Body() body: { carrierId?: string | null },
  ) {
    return this.adminService.assignCarrier(id, body?.carrierId ?? null);
  }

  // ========== LANES / RATE CARDS / PACKAGES ==========

  /**
   * GET /api/admin/lanes
   */
  @Get('lanes')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getLanes() {
    return this.adminService.getLanes();
  }

  /**
   * GET /api/admin/rate-cards?laneId=
   */
  @Get('rate-cards')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getRateCards(@Query('laneId') laneId?: string) {
    return this.adminService.getRateCards(laneId);
  }

  /**
   * POST /api/admin/rate-cards
   */
  @Post('rate-cards')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async createRateCard(@Body() body: any) {
    return this.adminService.createRateCard(body);
  }

  /**
   * PATCH /api/admin/rate-cards/:id
   */
  @Patch('rate-cards/:id')
  @Roles(UserRole.ADMIN)
  async updateRateCard(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateRateCard(id, body);
  }

  /**
   * GET /api/admin/packages?shipmentId=&page=&limit=
   */
  @Get('packages')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER, UserRole.CARRIER)
  async getPackages(
    @Query('shipmentId') shipmentId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getPackages(
      shipmentId,
      parseInt(page || '1'),
      parseInt(limit || '50'),
    );
  }

  /**
   * POST /api/admin/packages
   */
  @Post('packages')
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER, UserRole.CARRIER)
  @HttpCode(HttpStatus.CREATED)
  async createPackage(@Body() body: any) {
    return this.adminService.createPackage(body);
  }
}
