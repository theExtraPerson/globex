import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExpenseDto, ExpenseQueryDto, UpdateExpenseDto } from './dto/expense.dto';

const toNumber = (value: any): number =>
  value === null || value === undefined ? 0 : Number(value);

const round2 = (value: number): number => Math.round(value * 100) / 100;

@Injectable()
export class ExpensesService {
  constructor(private prisma: PrismaService) {}

  private format(expense: any) {
    return {
      id: expense.id,
      category: expense.category,
      description: expense.description,
      amount: toNumber(expense.amount),
      currency: expense.currency,
      ugxAmount: expense.ugxAmount === null ? null : toNumber(expense.ugxAmount),
      vendor: expense.vendor,
      incurredAt: expense.incurredAt,
      shipmentId: expense.shipmentId,
      shipment: expense.shipment
        ? { trackingNumber: expense.shipment.trackingNumber }
        : undefined,
      createdBy: expense.createdBy?.name || null,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
    };
  }

  private buildWhere(query: ExpenseQueryDto): Prisma.ExpenseWhereInput {
    const where: Prisma.ExpenseWhereInput = {};

    if (query.category) where.category = query.category;
    if (query.from || query.to) {
      where.incurredAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    return where;
  }

  async findAll(query: ExpenseQueryDto) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(200, Math.max(1, query.limit || 25));
    const where = this.buildWhere(query);

    const [expenses, total, aggregate] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        include: {
          shipment: { select: { trackingNumber: true } },
          createdBy: { select: { name: true } },
        },
        orderBy: { incurredAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.expense.count({ where }),
      this.prisma.expense.aggregate({ where, _sum: { amount: true, ugxAmount: true } }),
    ]);

    return {
      data: expenses.map((expense) => this.format(expense)),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      totals: {
        amount: round2(toNumber(aggregate._sum.amount)),
        ugxAmount: round2(toNumber(aggregate._sum.ugxAmount)),
      },
    };
  }

  /** Category breakdown for the trailing N months (default 3). */
  async summary(months = 3) {
    const since = new Date();
    since.setMonth(since.getMonth() - months);
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const grouped = await this.prisma.expense.groupBy({
      by: ['category'],
      where: { incurredAt: { gte: since } },
      _sum: { amount: true, ugxAmount: true },
      _count: true,
    });

    const byCategory = grouped.map((row) => ({
      category: row.category,
      amount: round2(toNumber(row._sum.amount)),
      ugxAmount: round2(toNumber(row._sum.ugxAmount)),
      count: row._count,
    }));

    const total = round2(byCategory.reduce((sum, row) => sum + row.amount, 0));

    return {
      since,
      total,
      byCategory,
    };
  }

  async create(dto: CreateExpenseDto, userId?: string) {
    if (dto.shipmentId) {
      const shipment = await this.prisma.shipment.findUnique({
        where: { id: dto.shipmentId },
        select: { id: true },
      });
      if (!shipment) throw new NotFoundException('Shipment not found');
    }

    const expense = await this.prisma.expense.create({
      data: {
        category: dto.category,
        description: dto.description,
        amount: dto.amount,
        currency: dto.currency || 'CAD',
        ugxAmount: dto.ugxAmount,
        vendor: dto.vendor,
        incurredAt: dto.incurredAt ? new Date(dto.incurredAt) : undefined,
        shipmentId: dto.shipmentId,
        createdById: userId,
      },
      include: {
        shipment: { select: { trackingNumber: true } },
        createdBy: { select: { name: true } },
      },
    });

    return this.format(expense);
  }

  async update(id: string, dto: UpdateExpenseDto) {
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Expense not found');

    const expense = await this.prisma.expense.update({
      where: { id },
      data: {
        category: dto.category,
        description: dto.description,
        amount: dto.amount,
        currency: dto.currency,
        ugxAmount: dto.ugxAmount,
        vendor: dto.vendor,
        incurredAt: dto.incurredAt ? new Date(dto.incurredAt) : undefined,
        shipmentId: dto.shipmentId,
      },
      include: {
        shipment: { select: { trackingNumber: true } },
        createdBy: { select: { name: true } },
      },
    });

    return this.format(expense);
  }

  async remove(id: string): Promise<void> {
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Expense not found');
    await this.prisma.expense.delete({ where: { id } });
  }
}
