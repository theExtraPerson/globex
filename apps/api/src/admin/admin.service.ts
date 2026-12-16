import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogger } from '../common/audit-logger.service';
import { UserRole, Prisma } from '@prisma/client';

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
        cad: Number(revenueData._sum.amount) || 0,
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
    type?: string,
  ) {
    const skip = (page - 1) * limit;
    const whereClause = this.buildWhereClause(userRole, countries);

    // Add status filter if provided
    if (status) {
      whereClause['status'] = status as any;
    }

    // Add freight-type filter (ShipmentType vocabulary)
    if (type) {
      whereClause['type'] = type as any;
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
      data: shipments.map((s) => ({
        ...s,
        weight: Number(s.weight),
        chargeableWeight: s.chargeableWeight == null ? null : Number(s.chargeableWeight),
        cadPrice: Number(s.cadPrice),
        ugxPrice: Number(s.ugxPrice),
        declaredValue: s.declaredValue == null ? null : Number(s.declaredValue),
        dutiesAmount: s.dutiesAmount == null ? null : Number(s.dutiesAmount),
      })),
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

    // Admins may filter or view all; other roles always filter when provided
    if (status) {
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
      data: quotes.map((q) => ({
        ...q,
        weight: Number(q.weight),
        cadPrice: Number(q.cadPrice),
        ugxPrice: Number(q.ugxPrice),
        declaredValue: q.declaredValue == null ? null : Number(q.declaredValue),
        exchangeRate: q.exchangeRate == null ? null : Number(q.exchangeRate),
      })),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get all payments with invoice context (admin ops view)
   */
  async getAllPayments(
    page: number = 1,
    limit: number = 20,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) {
      where.status = status as any;
    }

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        include: {
          invoice: {
            select: {
              id: true,
              invoiceNumber: true,
              amount: true,
              currency: true,
              status: true,
            },
          },
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      data: payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
        invoice: p.invoice
          ? { ...p.invoice, amount: p.invoice.amount == null ? null : Number(p.invoice.amount) }
          : p.invoice,
      })),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Revenue grouped per day for the last N days
   */
  async getRevenueTrend(days: number = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const invoices = await this.prisma.invoice.findMany({
      where: { createdAt: { gte: since }, status: 'PAID' },
      select: { createdAt: true, amount: true },
    });

    const byDay = new Map<string, number>();
    for (const inv of invoices) {
      const key = inv.createdAt.toISOString().slice(0, 10);
      byDay.set(key, (byDay.get(key) || 0) + Number(inv.amount));
    }

    return Array.from(byDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, cad]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        cad: Math.round(cad * 100) / 100,
      }));
  }

  /**
   * Shipment counts grouped by status (role-scoped)
   */
  async getStatusBreakdown(userRole: UserRole, countries?: string[]) {
    const whereClause = this.buildWhereClause(userRole, countries);
    const breakdown = await this.prisma.shipment.groupBy({
      by: ['status'],
      where: whereClause,
      _count: true,
    });
    return breakdown.map((item) => ({
      name: item.status,
      value: item._count,
    }));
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

  // ========== LANES, RATE CARDS & PACKAGES (Phase 3 ops) ==========

  /**
   * List configured lanes with their active rate card count
   */
  async getLanes() {
    const lanes = await this.prisma.lane.findMany({
      orderBy: [{ originCountry: 'asc' }, { destinationCountry: 'asc' }, { mode: 'asc' }],
      include: { _count: { select: { rateCards: true } } },
    });
    return lanes;
  }

  /**
   * List rate cards (optionally per lane) with Decimal -> number conversions
   */
  async getRateCards(laneId?: string) {
    const cards = await this.prisma.rateCard.findMany({
      where: laneId ? { laneId } : undefined,
      include: {
        lane: {
          select: {
            originCountry: true,
            originCity: true,
            destinationCountry: true,
            destinationCity: true,
            mode: true,
            transitDays: true,
          },
        },
      },
      orderBy: { validFrom: 'desc' },
    });
    return cards.map((c) => ({
      ...c,
      baseRatePerKg: Number(c.baseRatePerKg),
      minimumCharge: Number(c.minimumCharge),
      fuelSurchargePct: Number(c.fuelSurchargePct),
    }));
  }

  async createRateCard(data: {
    laneId: string;
    currency?: string;
    baseRatePerKg: number;
    minimumCharge: number;
    fuelSurchargePct: number;
    dimDivisor?: number;
    validFrom: string;
    validUntil?: string | null;
  }) {
    if (!data.laneId) {
      throw new BadRequestException('laneId is required');
    }
    if (!(Number(data.baseRatePerKg) > 0)) {
      throw new BadRequestException('baseRatePerKg must be greater than 0');
    }
    const lane = await this.prisma.lane.findUnique({ where: { id: data.laneId } });
    if (!lane) {
      throw new NotFoundException('Lane not found');
    }
    return this.prisma.rateCard.create({
      data: {
        laneId: data.laneId,
        currency: data.currency || 'CAD',
        baseRatePerKg: new Prisma.Decimal(data.baseRatePerKg),
        minimumCharge: new Prisma.Decimal(data.minimumCharge ?? 0),
        fuelSurchargePct: new Prisma.Decimal(data.fuelSurchargePct ?? 0),
        dimDivisor: data.dimDivisor ?? 5000,
        validFrom: new Date(data.validFrom),
        validUntil: data.validUntil ? new Date(data.validUntil) : null,
      },
    });
  }

  async updateRateCard(id: string, data: {
    baseRatePerKg?: number;
    minimumCharge?: number;
    fuelSurchargePct?: number;
    dimDivisor?: number;
    validFrom?: string;
    validUntil?: string | null;
  }) {
    const card = await this.prisma.rateCard.findUnique({ where: { id } });
    if (!card) {
      throw new NotFoundException('Rate card not found');
    }
    return this.prisma.rateCard.update({
      where: { id },
      data: {
        ...(data.baseRatePerKg !== undefined ? { baseRatePerKg: new Prisma.Decimal(data.baseRatePerKg) } : {}),
        ...(data.minimumCharge !== undefined ? { minimumCharge: new Prisma.Decimal(data.minimumCharge) } : {}),
        ...(data.fuelSurchargePct !== undefined ? { fuelSurchargePct: new Prisma.Decimal(data.fuelSurchargePct) } : {}),
        ...(data.dimDivisor !== undefined ? { dimDivisor: data.dimDivisor } : {}),
        ...(data.validFrom ? { validFrom: new Date(data.validFrom) } : {}),
        ...(data.validUntil !== undefined ? { validUntil: data.validUntil ? new Date(data.validUntil) : null } : {}),
      },
    });
  }

  /**
   * Shipment packages (pieces) with chargeable-weight context
   */
  async getPackages(shipmentId?: string, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;
    const where = shipmentId ? { shipmentId } : {};

    const [packages, total] = await Promise.all([
      this.prisma.shipmentPackage.findMany({
        where,
        include: {
          shipment: { select: { id: true, trackingNumber: true, status: true, chargeableWeight: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.shipmentPackage.count({ where }),
    ]);

    return {
      data: packages.map((p) => ({
        ...p,
        length: Number(p.length),
        width: Number(p.width),
        height: Number(p.height),
        weight: Number(p.weight),
        volumetricWeight: p.volumetricWeight == null ? null : Number(p.volumetricWeight),
        shipment: {
          ...p.shipment,
          chargeableWeight: p.shipment.chargeableWeight == null ? null : Number(p.shipment.chargeableWeight),
        },
      })),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Register a package for a shipment; volumetric weight uses the lane's
   * rate-card divisor (default 5000) and shipment chargeable weight is
   * recomputed as max(actual, volumetric) across pieces.
   */
  async createPackage(data: {
    shipmentId: string;
    pieceCount?: number;
    length: number;
    width: number;
    height: number;
    weight: number;
    description?: string;
  }) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: data.shipmentId },
    });
    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }
    if (!(Number(data.length) > 0) || !(Number(data.width) > 0) || !(Number(data.height) > 0) || !(Number(data.weight) > 0)) {
      throw new BadRequestException('length, width, height and weight must be greater than 0');
    }

    const activeCard = await this.prisma.rateCard.findFirst({
      where: {
        laneId: shipment.laneId ?? undefined,
        validFrom: { lte: new Date() },
        OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }],
      },
      orderBy: { validFrom: 'desc' },
    });
    const divisor = activeCard?.dimDivisor ?? 5000;

    const volumetric =
      (Number(data.length) * Number(data.width) * Number(data.height)) / divisor;
    const pieces = Math.max(1, parseInt(String(data.pieceCount ?? 1), 10) || 1);

    const created = await this.prisma.shipmentPackage.create({
      data: {
        shipmentId: data.shipmentId,
        pieceCount: pieces,
        length: new Prisma.Decimal(data.length),
        width: new Prisma.Decimal(data.width),
        height: new Prisma.Decimal(data.height),
        weight: new Prisma.Decimal(data.weight),
        volumetricWeight: new Prisma.Decimal(Math.round(volumetric * 1000) / 1000),
        description: data.description,
      },
    });

    // Recompute shipment totals from packages: chargeable = max(actual, volumetric)
    const all = await this.prisma.shipmentPackage.findMany({ where: { shipmentId: data.shipmentId } });
    const totalActual = all.reduce((sum, p) => sum + Number(p.weight) * p.pieceCount, 0);
    const totalVolumetric = all.reduce(
      (sum, p) => sum + Number(p.volumetricWeight ?? 0) * p.pieceCount,
      0,
    );
    const chargeable = Math.max(totalActual, totalVolumetric);

    await this.prisma.shipment.update({
      where: { id: data.shipmentId },
      data: {
        weight: new Prisma.Decimal(Math.round(totalActual * 1000) / 1000),
        chargeableWeight: new Prisma.Decimal(Math.round(chargeable * 1000) / 1000),
      },
    });

    return { ...created, length: Number(created.length), width: Number(created.width), height: Number(created.height), weight: Number(created.weight), volumetricWeight: Number(created.volumetricWeight) };
  }

  // ========== ANALYTICS: ROUTES, CUSTOMERS, UGX ==========

  /**
   * Monthly revenue / shipment / quote series for the trailing N months.
   */
  async getMonthlyMetrics(months: number = 6) {
    const since = new Date();
    since.setMonth(since.getMonth() - (months - 1));
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const [invoices, shipments, quotes] = await Promise.all([
      this.prisma.invoice.findMany({
        where: { createdAt: { gte: since }, status: { in: ['PAID', 'PARTIALLY_PAID'] } },
        select: { amount: true, createdAt: true },
      }),
      this.prisma.shipment.findMany({
        where: { createdAt: { gte: since } },
        select: { createdAt: true },
      }),
      this.prisma.quote.findMany({
        where: { createdAt: { gte: since } },
        select: { createdAt: true },
      }),
    ]);

    const bucket = () => ({ revenue: 0, shipments: 0, quotes: 0 });
    const byMonth = new Map<string, { revenue: number; shipments: number; quotes: number }>();

    // Seed every month in range so gaps render as zero instead of collapsing.
    for (let index = 0; index < months; index += 1) {
      const cursor = new Date(since.getFullYear(), since.getMonth() + index, 1);
      byMonth.set(cursor.toISOString().slice(0, 7), bucket());
    }

    for (const invoice of invoices) {
      const key = invoice.createdAt.toISOString().slice(0, 7);
      const entry = byMonth.get(key) || bucket();
      entry.revenue += Number(invoice.amount);
      byMonth.set(key, entry);
    }
    for (const shipment of shipments) {
      const key = shipment.createdAt.toISOString().slice(0, 7);
      const entry = byMonth.get(key) || bucket();
      entry.shipments += 1;
      byMonth.set(key, entry);
    }
    for (const quote of quotes) {
      const key = quote.createdAt.toISOString().slice(0, 7);
      const entry = byMonth.get(key) || bucket();
      entry.quotes += 1;
      byMonth.set(key, entry);
    }

    return Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, values]) => ({
        month: new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit',
        }),
        revenue: Math.round(values.revenue * 100) / 100,
        shipments: values.shipments,
        quotes: values.quotes,
      }));
  }

  /**
   * On-time vs late delivery split per freight type (delivered shipments only).
   */
  async getDeliveryPerformance() {
    const delivered = await this.prisma.shipment.findMany({
      where: { status: 'DELIVERED', actualDelivery: { not: null } },
      select: { type: true, estimatedDelivery: true, actualDelivery: true },
    });

    const grouped = new Map<string, { onTime: number; late: number }>();
    for (const shipment of delivered) {
      const entry = grouped.get(shipment.type) || { onTime: 0, late: 0 };
      if (shipment.actualDelivery! <= shipment.estimatedDelivery) {
        entry.onTime += 1;
      } else {
        entry.late += 1;
      }
      grouped.set(shipment.type, entry);
    }

    return Array.from(grouped.entries()).map(([type, entry]) => {
      const total = entry.onTime + entry.late || 1;
      return {
        type,
        onTime: Math.round((entry.onTime / total) * 100),
        late: Math.round((entry.late / total) * 100),
        delivered: entry.onTime + entry.late,
      };
    });
  }

  /**
   * Shipment volume grouped by destination country.
   */
  async getCountryDistribution() {
    const shipments = await this.prisma.shipment.findMany({ select: { destination: true } });
    const counts = new Map<string, number>();

    for (const shipment of shipments) {
      const country = shipment.destination.split(',').pop()?.trim() || 'Unknown';
      counts.set(country, (counts.get(country) || 0) + 1);
    }

    const total = shipments.length || 1;
    return Array.from(counts.entries())
      .map(([country, count]) => ({
        country,
        shipments: count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.shipments - a.shipments)
      .slice(0, 8);
  }

  /**
   * Revenue grouped by lane/route (origin -> destination + mode).
   * Uses settled invoices so unpaid quotes never inflate the numbers.
   */
  async getRevenueByRoute(days: number = 90) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const invoices = await this.prisma.invoice.findMany({
      where: {
        createdAt: { gte: since },
        status: { in: ['PAID', 'PARTIALLY_PAID'] },
      },
      select: {
        amount: true,
        status: true,
        shipment: {
          select: { origin: true, destination: true, type: true },
        },
      },
    });

    const byRoute = new Map<string, { origin: string; destination: string; mode: string; shipments: number; revenue: number }>();

    for (const invoice of invoices) {
      const shipment = invoice.shipment;
      if (!shipment) continue;
      const key = `${shipment.origin}|${shipment.destination}|${shipment.type}`;
      const current = byRoute.get(key) || {
        origin: shipment.origin,
        destination: shipment.destination,
        mode: shipment.type,
        shipments: 0,
        revenue: 0,
      };
      current.shipments += 1;
      current.revenue += Number(invoice.amount);
      byRoute.set(key, current);
    }

    return Array.from(byRoute.values())
      .map((row) => ({ ...row, revenue: Math.round(row.revenue * 100) / 100 }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 25);
  }

  /**
   * Revenue grouped by customer (top 25 by settled spend).
   */
  async getRevenueByCustomer(days: number = 90) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const grouped = await this.prisma.invoice.groupBy({
      by: ['userId'],
      where: {
        createdAt: { gte: since },
        status: { in: ['PAID', 'PARTIALLY_PAID'] },
      },
      _sum: { amount: true },
      _count: true,
    });

    const top = grouped
      .map((row) => ({
        userId: row.userId,
        revenue: Number(row._sum.amount || 0),
        invoices: row._count,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 25);

    if (top.length === 0) return [];

    const users = await this.prisma.user.findMany({
      where: { id: { in: top.map((row) => row.userId) } },
      select: { id: true, name: true, company: true, email: true },
    });
    const byId = new Map(users.map((user) => [user.id, user]));

    return top.map((row) => ({
      userId: row.userId,
      customer: byId.get(row.userId)?.company || byId.get(row.userId)?.name || 'Unknown',
      email: byId.get(row.userId)?.email || null,
      invoices: row.invoices,
      revenue: Math.round(row.revenue * 100) / 100,
    }));
  }

  /**
   * UGX revenue aggregation across payments and invoices.
   */
  async getUgxRevenue(days: number = 90) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [ugxPayments, ugxInvoices] = await Promise.all([
      this.prisma.payment.findMany({
        where: { currency: 'UGX', status: 'SUCCEEDED', createdAt: { gte: since } },
        select: { amount: true, createdAt: true },
      }),
      this.prisma.invoice.aggregate({
        where: { currency: 'UGX', createdAt: { gte: since } },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const byMonth = new Map<string, number>();
    let settledTotal = 0;
    for (const payment of ugxPayments) {
      const key = payment.createdAt.toISOString().slice(0, 7);
      const amount = Number(payment.amount);
      byMonth.set(key, (byMonth.get(key) || 0) + amount);
      settledTotal += amount;
    }

    return {
      currency: 'UGX',
      since,
      settledTotal: Math.round(settledTotal * 100) / 100,
      invoicedTotal: Math.round(Number(ugxInvoices._sum.amount || 0) * 100) / 100,
      invoiceCount: ugxInvoices._count,
      payments: ugxPayments.length,
      monthly: Array.from(byMonth.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, amount]) => ({ month, amount: Math.round(amount * 100) / 100 })),
    };
  }

  // ========== CARRIERS ==========

  /**
   * List carriers with shipment and leg counts.
   */
  async getCarriers() {
    const carriers = await this.prisma.carrier.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { shipments: true, legs: true } } },
    });
    return carriers.map((carrier) => ({
      id: carrier.id,
      name: carrier.name,
      code: carrier.code,
      modes: carrier.modes,
      email: carrier.email,
      phone: carrier.phone,
      active: carrier.active,
      shipments: carrier._count.shipments,
      legs: carrier._count.legs,
      createdAt: carrier.createdAt,
    }));
  }

  /**
   * Create a carrier.
   */
  async createCarrier(data: any) {
    if (!data?.name) throw new BadRequestException('Carrier name is required');

    const existing = await this.prisma.carrier.findUnique({ where: { name: data.name } });
    if (existing) throw new BadRequestException('A carrier with that name already exists');

    return this.prisma.carrier.create({
      data: {
        name: data.name,
        code: data.code || null,
        modes: Array.isArray(data.modes) && data.modes.length > 0 ? data.modes : ['AIR', 'SEA', 'LAND'],
        email: data.email || null,
        phone: data.phone || null,
        active: data.active ?? true,
      },
    });
  }

  /**
   * Update carrier details.
   */
  async updateCarrier(id: string, data: any) {
    const carrier = await this.prisma.carrier.findUnique({ where: { id } });
    if (!carrier) throw new NotFoundException('Carrier not found');

    return this.prisma.carrier.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.code !== undefined ? { code: data.code || null } : {}),
        ...(data.modes !== undefined ? { modes: data.modes } : {}),
        ...(data.email !== undefined ? { email: data.email || null } : {}),
        ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
        ...(data.active !== undefined ? { active: data.active } : {}),
      },
    });
  }

  /**
   * Assign (or clear) a carrier on a shipment.
   */
  async assignCarrier(shipmentId: string, carrierId?: string | null) {
    const shipment = await this.prisma.shipment.findUnique({ where: { id: shipmentId } });
    if (!shipment) throw new NotFoundException('Shipment not found');

    if (carrierId) {
      const carrier = await this.prisma.carrier.findUnique({ where: { id: carrierId } });
      if (!carrier) throw new NotFoundException('Carrier not found');
    }

    const updated = await this.prisma.shipment.update({
      where: { id: shipmentId },
      data: { carrierId: carrierId || null },
      select: {
        id: true,
        trackingNumber: true,
        status: true,
        carrierId: true,
        carrier: { select: { id: true, name: true } },
      },
    });

    return updated;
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
