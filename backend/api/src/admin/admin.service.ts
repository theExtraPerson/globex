import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogger } from '../common/audit-logger.service';
import { UserRole } from '@prisma/client';

export interface AdminDashboardMetrics {
  totalShipments: number;
  activeShipments: number;
  deliveredShipments: number;
  revenue: {
    cad: number;
    ugx: number;
  };
  onTimeDeliveryRate: number;
  shipmentsByStatus: Array<{ status: string; count: number }>;
  shipmentsByType: Array<{ type: string; count: number }>;
  recentActivities: any[];
}

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private auditLogger: AuditLogger,
  ) {}

  /**
   * Get dashboard metrics with optional country filtering
   */
  async getDashboardMetrics(
    userId: string,
    userRole: UserRole,
    countries?: string[],
  ): Promise<AdminDashboardMetrics> {
    // Build where clause based on role and country scope
    const whereClause = this.buildWhereClause(userRole, countries);

    // Get shipment counts
    const [
      totalShipments,
      activeShipments,
      deliveredShipments,
      revenueData,
      shipmentsByStatus,
      shipmentsByType,
    ] = await Promise.all([
      this.prisma.shipment.count({
        where: whereClause,
      }),
      this.prisma.shipment.count({
        where: {
          ...whereClause,
          status: {
            in: ['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'IN_TRANSIT'],
          },
        },
      }),
      this.prisma.shipment.count({
        where: {
          ...whereClause,
          status: 'DELIVERED',
        },
      }),
      this.prisma.invoice.aggregate({
        where: {
          ...whereClause,
          status: 'PAID',
        },
        _sum: {
          amount: true,
        },
      }),
      this.prisma.shipment.groupBy({
        by: ['status'],
        where: whereClause,
        _count: true,
      }),
      this.prisma.shipment.groupBy({
        by: ['type'],
        where: whereClause,
        _count: true,
      }),
    ]);

    // Calculate on-time delivery rate
    const onTimeRate = await this.calculateOnTimeDeliveryRate(whereClause);

    // Format shipments by status
    const formattedByStatus = shipmentsByStatus.map((item) => ({
      status: item.status,
      count: item._count,
    }));

    // Format shipments by type
    const formattedByType = shipmentsByType.map((item) => ({
      type: item.type,
      count: item._count,
    }));

    // Get recent activities (last 10 shipment events)
    const recentActivities = await this.getRecentActivities(userId, userRole, countries);

    return {
      totalShipments,
      activeShipments,
      deliveredShipments,
      revenue: {
        cad: revenueData._sum.amount || 0,
        ugx: 0, // Would need separate UGX tracking
      },
      onTimeDeliveryRate: onTimeRate,
      shipmentsByStatus: formattedByStatus,
      shipmentsByType: formattedByType,
      recentActivities,
    };
  }

  /**
   * Get all shipments with admin-level filtering
   */
  async getAllShipments(
    userRole: UserRole,
    countries?: string[],
    page: number = 1,
    limit: number = 20,
    status?: string,
    search?: string,
  ) {
    const skip = (page - 1) * limit;
    const whereClause = this.buildWhereClause(userRole, countries);

    // Add status filter if provided
    if (status) {
      whereClause['status'] = status as any;
    }

    // Add search filter (tracking number or customer name)
    if (search) {
      whereClause['OR'] = [
        {
          trackingNumber: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          recipientName: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [shipments, total] = await Promise.all([
      this.prisma.shipment.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          events: {
            orderBy: { timestamp: 'desc' },
            take: 3,
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.shipment.count({ where: whereClause }),
    ]);

    return {
      data: shipments,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get all quotes for admin review
   */
  async getAllQuotes(
    userRole: UserRole,
    countries?: string[],
    page: number = 1,
    limit: number = 20,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const whereClause: any = {};

    // Only filter by status for non-admin users
    if (status && userRole !== 'ADMIN') {
      whereClause.status = status as any;
    }

    const [quotes, total] = await Promise.all([
      this.prisma.quote.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.quote.count({ where: whereClause }),
    ]);

    return {
      data: quotes,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Approve or reject quote (admin only)
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async approveQuote(quoteId: string, approved: boolean, notes?: string) {
    const quote = await this.prisma.quote.findUnique({
      where: { id: quoteId },
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (quote.status !== 'PENDING') {
      throw new BadRequestException('Only pending quotes can be approved/rejected');
    }

    const newStatus = approved ? 'ACCEPTED' : 'REJECTED';

    await this.prisma.quote.update({
      where: { id: quoteId },
      data: {
        status: newStatus as any,
      },
    });

    // Log audit event (will be called from controller with userId)
    return {
      success: true,
      message: `Quote ${approved ? 'approved' : 'rejected'} successfully`,
      status: newStatus,
    };
  }

  /**
   * Approve or reject quote with audit logging
   */
  async approveQuoteWithAudit(quoteId: string, approved: boolean, notes?: string, userId?: string) {
    const result = await this.approveQuote(quoteId, approved, notes);
    
    if (userId) {
      await this.auditLogger.logQuoteDecision(userId, quoteId, approved, notes);
    }
    
    return result;
  }

  /**
   * Get all users (admin only)
   */
  async getAllUsers(page: number = 1, limit: number = 20, role?: string) {
    const skip = (page - 1) * limit;
    const whereClause: any = {};

    if (role) {
      whereClause.role = role as any;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          company: true,
          active: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              shipments: true,
              invoices: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where: whereClause }),
    ]);

    return {
      data: users,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Update user role (admin only)
   */
  async updateUserRole(userId: string, newRole: UserRole) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: newRole,
      },
    });

    return {
      success: true,
      message: `User role updated to ${newRole}`,
    };
  }

  /**
   * Helper: Build WHERE clause based on role and country scope
   */
  private buildWhereClause(userRole: UserRole, countries?: string[]) {
    const whereClause: any = {};

    // DISPATCHER: Filter by assigned countries
    if (userRole === 'DISPATCHER' && countries && countries.length > 0) {
      // For now, we filter by origin/destination containing country codes
      // In production, you'd have a dedicated country field
      whereClause['OR'] = countries.map((country) => ({
        OR: [
          { origin: { contains: country, mode: 'insensitive' } },
          { destination: { contains: country, mode: 'insensitive' } },
        ],
      }));
    }

    // CARRIER: Only see assigned shipments (would need carrier assignment field)
    if (userRole === 'CARRIER') {
      // TODO: Add carrier assignment logic
      whereClause['status'] = {
        in: ['DISPATCHED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'],
      };
    }

    return whereClause;
  }

  /**
   * Helper: Calculate on-time delivery rate
   */
  private async calculateOnTimeDeliveryRate(whereClause: any) {
    const delivered = await this.prisma.shipment.findMany({
      where: {
        ...whereClause,
        status: 'DELIVERED',
        actualDelivery: { not: null },
      },
      select: {
        estimatedDelivery: true,
        actualDelivery: true,
      },
    });

    if (delivered.length === 0) {
      return 0;
    }

    const onTimeCount = delivered.filter(
      (s) => s.actualDelivery! <= s.estimatedDelivery,
    ).length;

    return Math.round((onTimeCount / delivered.length) * 100);
  }

  /**
   * Helper: Get recent activities
   */
  private async getRecentActivities(
    userId: string,
    userRole: UserRole,
    countries?: string[],
  ) {
    const whereClause = this.buildWhereClause(userRole, countries);

    const events = await this.prisma.shipmentEvent.findMany({
      where: whereClause,
      include: {
        shipment: {
          select: {
            trackingNumber: true,
            status: true,
          },
        },
      },
      orderBy: { timestamp: 'desc' },
      take: 10,
    });

    return events.map((event) => ({
      id: event.id,
      shipment: event.shipment.trackingNumber,
      type: event.status.toLowerCase(),
      location: event.location || 'Unknown',
      time: event.timestamp.toISOString(),
    }));
  }
}
