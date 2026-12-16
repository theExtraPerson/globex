import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsService } from '../payments/payments.service';
import {
  AddTicketMessageDto,
  CreateClaimDto,
  CreateRefundRequestDto,
  CreateTicketDto,
  DecideRefundRequestDto,
  RefundQueryDto,
  TicketQueryDto,
  UpdateClaimDto,
  UpdateTicketDto,
} from './dto/support.dto';

const toNumber = (value: any): number =>
  value === null || value === undefined ? 0 : Number(value);

interface Actor {
  userId: string;
  name?: string | null;
  role?: string | null;
}

/**
 * Support domain: tickets, claims and refund requests.
 *
 * Refund approvals drive the existing payment refund path
 * (PaymentsService.refundPayment) so the provider refund and the Payment row
 * stay the single source of truth.
 */
@Injectable()
export class SupportService {
  private readonly logger = new Logger('SupportService');

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
  ) {}

  // ---------- helpers ----------

  private async nextReference(prefix: 'TKT' | 'CLM' | 'RFD'): Promise<string> {
    const year = new Date().getFullYear();
    const id = `${prefix}-${year}`;

    const counter = await this.prisma.counter.upsert({
      where: { id },
      create: { id, value: 1 },
      update: { value: { increment: 1 } },
    });

    return `${prefix}-${year}-${String(counter.value).padStart(5, '0')}`;
  }

  private async notifyUser(userId: string, title: string, message: string, relatedId: string) {
    try {
      await this.prisma.notification.create({
        data: {
          userId,
          title,
          message,
          type: 'INFO',
          relatedType: 'support',
          relatedId,
        },
      });
    } catch (error) {
      this.logger.warn(`Could not write support notification: ${error}`);
    }
  }

  // ---------- tickets ----------

  async createTicket(actor: Actor, dto: CreateTicketDto) {
    const reference = await this.nextReference('TKT');

    const ticket = await this.prisma.supportTicket.create({
      data: {
        userId: actor.userId,
        reference,
        subject: dto.subject,
        category: dto.category ?? 'OTHER',
        priority: dto.priority ?? 'NORMAL',
        shipmentId: dto.shipmentId ?? null,
        invoiceId: dto.invoiceId ?? null,
        contactEmail: dto.contactEmail ?? null,
        contactPhone: dto.contactPhone ?? null,
        messages: {
          create: {
            authorId: actor.userId,
            authorName: dto.contactName || actor.name || 'Customer',
            authorRole: 'CUSTOMER',
            body: dto.message,
          },
        },
      },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    return this.formatTicket(ticket);
  }

  /**
   * Public contact-form intake. Anonymous submissions are attached to the
   * support desk (a matching account when the email is known, otherwise the
   * oldest active admin) so the enquiry lands in the admin queue with the
   * contact details preserved.
   */
  async createContactTicket(dto: CreateTicketDto) {
    let owner = dto.contactEmail
      ? await this.prisma.user.findUnique({
          where: { email: dto.contactEmail },
          select: { id: true, name: true },
        })
      : null;

    if (!owner) {
      owner = await this.prisma.user.findFirst({
        where: { role: 'ADMIN', active: true },
        orderBy: { createdAt: 'asc' },
        select: { id: true, name: true },
      });
    }

    if (!owner) {
      throw new BadRequestException('Support intake is not configured');
    }

    return this.createTicket(
      { userId: owner.id, name: dto.contactName || owner.name },
      { ...dto, category: dto.category ?? 'OTHER', priority: dto.priority ?? 'NORMAL' },
    );
  }

  async listTickets(actor: Actor, query: TicketQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const where: any = { userId: actor.userId };
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;

    return this.paginateTickets(where, page, limit);
  }

  async listAllTickets(query: TicketQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;

    return this.paginateTickets(where, page, limit);
  }

  private async paginateTickets(where: any, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          messages: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return {
      data: items.map((ticket) => this.formatTicket(ticket)),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
    };
  }

  async getTicket(actor: Actor, id: string, allowAny = false) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    if (!ticket) throw new NotFoundException('Ticket not found');
    if (!allowAny && ticket.userId !== actor.userId) {
      throw new ForbiddenException('You do not have access to this ticket');
    }

    return this.formatTicket(ticket);
  }

  async addTicketMessage(actor: Actor, id: string, dto: AddTicketMessageDto, isStaff = false) {
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    if (!isStaff && ticket.userId !== actor.userId) {
      throw new ForbiddenException('You do not have access to this ticket');
    }
    if (ticket.status === 'CLOSED') {
      throw new BadRequestException('This ticket is closed');
    }

    await this.prisma.ticketMessage.create({
      data: {
        ticketId: id,
        authorId: actor.userId,
        authorName: actor.name || (isStaff ? 'Globex Support' : 'Customer'),
        authorRole: isStaff ? 'SUPPORT' : 'CUSTOMER',
        body: dto.body,
        internal: isStaff ? Boolean(dto.internal) : false,
      },
    });

    // Staff replies move the ticket to the customer; customer replies reopen it.
    await this.prisma.supportTicket.update({
      where: { id },
      data: { status: isStaff ? 'PENDING_CUSTOMER' : 'OPEN' },
    });

    return this.getTicket(actor, id, true);
  }

  async updateTicket(actor: Actor, id: string, dto: UpdateTicketDto) {
    const ticket = await this.prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) throw new NotFoundException('Ticket not found');

    const data: any = {};
    if (dto.status) {
      data.status = dto.status;
      data.closedAt =
        dto.status === 'CLOSED' || dto.status === 'RESOLVED' ? new Date() : null;
    }
    if (dto.priority) data.priority = dto.priority;
    if (dto.assignedToId !== undefined) {
      data.assignedToId = dto.assignedToId || null;
      if (dto.assignedToId) data.assignedToId = dto.assignedToId;
    }

    const updated = await this.prisma.supportTicket.update({
      where: { id },
      data,
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    if (dto.status && dto.status !== ticket.status) {
      await this.notifyUser(
        ticket.userId,
        'Support ticket updated',
        `Ticket ${ticket.reference} is now ${dto.status.replace(/_/g, ' ')}.`,
        ticket.id,
      );
    }

    return this.formatTicket(updated);
  }

  // ---------- claims ----------

  async createClaim(actor: Actor, dto: CreateClaimDto) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: dto.shipmentId },
      select: { id: true, userId: true, trackingNumber: true },
    });

    if (!shipment) throw new NotFoundException('Shipment not found');
    if (shipment.userId !== actor.userId) {
      throw new ForbiddenException('You can only claim your own shipments');
    }

    const reference = await this.nextReference('CLM');

    const claim = await this.prisma.claim.create({
      data: {
        userId: actor.userId,
        reference,
        shipmentId: dto.shipmentId,
        type: dto.type,
        description: dto.description,
        claimedAmount: dto.claimedAmount,
        currency: dto.currency ?? 'CAD',
        evidenceUrls: dto.evidenceUrls ?? [],
      },
    });

    await this.notifyUser(
      actor.userId,
      'Claim submitted',
      `Claim ${reference} for shipment ${shipment.trackingNumber} has been received.`,
      claim.id,
    );

    return this.formatClaim(claim);
  }

  async listClaims(userId: string) {
    const claims = await this.prisma.claim.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return { data: claims.map((claim) => this.formatClaim(claim)) };
  }

  async listAllClaims() {
    const claims = await this.prisma.claim.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    const userIds = Array.from(new Set(claims.map((claim) => claim.userId)));
    const users = userIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, name: true, email: true },
        })
      : [];
    const userMap = new Map(users.map((user) => [user.id, user]));

    return {
      data: claims.map((claim) => ({
        ...this.formatClaim(claim),
        customer: userMap.get(claim.userId) ?? null,
      })),
    };
  }

  async reviewClaim(actor: Actor, id: string, dto: UpdateClaimDto) {
    const claim = await this.prisma.claim.findUnique({ where: { id } });
    if (!claim) throw new NotFoundException('Claim not found');

    const updated = await this.prisma.claim.update({
      where: { id },
      data: {
        status: dto.status,
        resolution: dto.resolution ?? claim.resolution,
        reviewedById: actor.userId,
        reviewedAt: new Date(),
      },
    });

    await this.notifyUser(
      claim.userId,
      'Claim updated',
      `Claim ${claim.reference} is now ${dto.status.replace(/_/g, ' ')}.`,
      claim.id,
    );

    return this.formatClaim(updated);
  }

  // ---------- refund requests ----------

  async createRefundRequest(actor: Actor, dto: CreateRefundRequestDto) {
    if (!dto.paymentId && !dto.invoiceId) {
      throw new BadRequestException('A paymentId or invoiceId is required');
    }

    if (dto.paymentId) {
      const payment = await this.prisma.payment.findFirst({
        where: { id: dto.paymentId, userId: actor.userId },
        select: { id: true },
      });
      if (!payment) throw new NotFoundException('Payment not found');
    }

    const reference = await this.nextReference('RFD');

    const request = await this.prisma.refundRequest.create({
      data: {
        userId: actor.userId,
        reference,
        paymentId: dto.paymentId ?? null,
        invoiceId: dto.invoiceId ?? null,
        amount: dto.amount,
        currency: dto.currency ?? 'CAD',
        reason: dto.reason,
      },
    });

    await this.notifyUser(
      actor.userId,
      'Refund request received',
      `Refund request ${reference} is under review.`,
      request.id,
    );

    return this.formatRefund(request);
  }

  async listRefundRequests(userId: string, query: RefundQueryDto) {
    const where: any = { userId };
    if (query.status) where.status = query.status;

    const [items, total] = await Promise.all([
      this.prisma.refundRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Math.min(100, Math.max(1, Number(query.limit) || 50)),
        skip: ((Math.max(1, Number(query.page) || 1)) - 1) * Math.min(100, Math.max(1, Number(query.limit) || 50)),
      }),
      this.prisma.refundRequest.count({ where }),
    ]);

    return { data: items.map((item) => this.formatRefund(item)), total };
  }

  async listAllRefundRequests(query: RefundQueryDto) {
    const where: any = {};
    if (query.status) where.status = query.status;

    const items = await this.prisma.refundRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    const userIds = Array.from(new Set(items.map((item) => item.userId)));
    const users = userIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, name: true, email: true },
        })
      : [];
    const userMap = new Map(users.map((user) => [user.id, user]));

    return {
      data: items.map((item) => ({
        ...this.formatRefund(item),
        customer: userMap.get(item.userId) ?? null,
      })),
    };
  }

  /**
   * Approve / reject a refund request. Approval executes the provider refund via
   * PaymentsService.refundPayment (the existing refund path).
   */
  async decideRefundRequest(actor: Actor, id: string, dto: DecideRefundRequestDto) {
    const request = await this.prisma.refundRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Refund request not found');
    if (request.status !== 'PENDING') {
      throw new BadRequestException(`Refund request is already ${request.status}`);
    }

    if (dto.decision === 'REJECT') {
      const rejected = await this.prisma.refundRequest.update({
        where: { id },
        data: {
          status: 'REJECTED',
          decidedById: actor.userId,
          decidedAt: new Date(),
          decisionNote: dto.note ?? null,
        },
      });

      await this.notifyUser(
        request.userId,
        'Refund request rejected',
        `Refund request ${request.reference} was not approved.${dto.note ? ` ${dto.note}` : ''}`,
        request.id,
      );

      return this.formatRefund(rejected);
    }

    if (!request.paymentId) {
      throw new BadRequestException(
        'This refund request has no linked payment to refund. Approve it manually.',
      );
    }

    const refund = await this.paymentsService.refundPayment(
      request.paymentId,
      request.userId,
      toNumber(request.amount),
    );

    const processed = await this.prisma.refundRequest.update({
      where: { id },
      data: {
        status: 'PROCESSED',
        decidedById: actor.userId,
        decidedAt: new Date(),
        decisionNote: dto.note ?? null,
        refundId: refund?.id ?? null,
      },
    });

    await this.notifyUser(
      request.userId,
      'Refund approved',
      `Refund request ${request.reference} was approved and is being processed.`,
      request.id,
    );

    return this.formatRefund(processed);
  }

  // ---------- formatters ----------

  private formatTicket(ticket: any) {
    return {
      id: ticket.id,
      reference: ticket.reference,
      userId: ticket.userId,
      subject: ticket.subject,
      category: ticket.category,
      priority: ticket.priority,
      status: ticket.status,
      shipmentId: ticket.shipmentId,
      invoiceId: ticket.invoiceId,
      contactEmail: ticket.contactEmail,
      contactPhone: ticket.contactPhone,
      assignedToId: ticket.assignedToId,
      closedAt: ticket.closedAt,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      messages: (ticket.messages ?? []).map((message: any) => ({
        id: message.id,
        authorName: message.authorName,
        authorRole: message.authorRole,
        body: message.body,
        internal: message.internal,
        createdAt: message.createdAt,
      })),
    };
  }

  private formatClaim(claim: any) {
    return {
      id: claim.id,
      reference: claim.reference,
      userId: claim.userId,
      shipmentId: claim.shipmentId,
      type: claim.type,
      status: claim.status,
      description: claim.description,
      claimedAmount: toNumber(claim.claimedAmount),
      currency: claim.currency,
      evidenceUrls: claim.evidenceUrls ?? [],
      resolution: claim.resolution,
      reviewedAt: claim.reviewedAt,
      createdAt: claim.createdAt,
      updatedAt: claim.updatedAt,
    };
  }

  private formatRefund(request: any) {
    return {
      id: request.id,
      reference: request.reference,
      userId: request.userId,
      paymentId: request.paymentId,
      invoiceId: request.invoiceId,
      amount: toNumber(request.amount),
      currency: request.currency,
      reason: request.reason,
      status: request.status,
      decisionNote: request.decisionNote,
      refundId: request.refundId,
      decidedAt: request.decidedAt,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    };
  }
}
