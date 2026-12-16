import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

export interface AuditLogEntry {
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  oldValues?: any;
  newValues?: any;
}

@Injectable()
export class AuditLogger {
  constructor(
    private prisma: PrismaService,
    @Inject(REQUEST) private request: Request,
  ) {}

  /**
   * Log an audit event
   */
  async log(entry: AuditLogEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: entry.userId,
          action: entry.action,
          resource: entry.resource,
          resourceId: entry.resourceId,
          oldValues: entry.oldValues ? JSON.stringify(entry.oldValues) : null,
          newValues: entry.newValues ? JSON.stringify(entry.newValues) : null,
          ipAddress: this.request?.ip || null,
          userAgent: this.request?.headers['user-agent'] || null,
        },
      });
    } catch (error) {
      // Don't fail the operation if audit logging fails
      console.error('Audit logging failed:', error);
    }
  }

  /**
   * Convenience method: Log shipment status update
   */
  async logShipmentStatusUpdate(
    userId: string,
    shipmentId: string,
    oldStatus: string,
    newStatus: string,
  ): Promise<void> {
    await this.log({
      userId,
      action: 'SHIPMENT_STATUS_UPDATE',
      resource: 'Shipment',
      resourceId: shipmentId,
      oldValues: { status: oldStatus },
      newValues: { status: newStatus },
    });
  }

  /**
   * Convenience method: Log quote approval/rejection
   */
  async logQuoteDecision(
    userId: string,
    quoteId: string,
    approved: boolean,
    notes?: string,
  ): Promise<void> {
    await this.log({
      userId,
      action: 'QUOTE_APPROVE',
      resource: 'Quote',
      resourceId: quoteId,
      newValues: { approved, status: approved ? 'ACCEPTED' : 'REJECTED', notes },
    });
  }

  /**
   * Convenience method: Log user role change
   */
  async logUserRoleChange(
    userId: string,
    targetUserId: string,
    oldRole: string,
    newRole: string,
  ): Promise<void> {
    await this.log({
      userId,
      action: 'USER_ROLE_CHANGE',
      resource: 'User',
      resourceId: targetUserId,
      oldValues: { role: oldRole },
      newValues: { role: newRole },
    });
  }

  /**
   * Get audit logs for a resource
   */
  async getAuditLogsForResource(
    resource: string,
    resourceId: string,
    limit: number = 50,
  ) {
    return this.prisma.auditLog.findMany({
      where: {
        resource,
        resourceId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get audit logs for a user
   */
  async getAuditLogsForUser(userId: string, limit: number = 50) {
    return this.prisma.auditLog.findMany({
      where: {
        OR: [{ userId }, { resourceId: userId }],
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
