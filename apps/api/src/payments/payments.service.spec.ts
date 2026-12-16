import { PaymentsService } from './payments.service';
import { PaymentStatus } from '@prisma/client';

describe('PaymentsService — webhook reconciliation', () => {
  let service: PaymentsService;
  let prisma: any;
  let stripeProvider: any;

  const pendingPayment = {
    id: 'pay-1',
    invoiceId: 'inv-1',
    transactionId: 'ch_123',
    status: PaymentStatus.PENDING,
    metadata: {},
    invoice: { id: 'inv-1', amount: 100 },
  };

  beforeEach(() => {
    prisma = {
      payment: {
        findFirst: jest.fn().mockResolvedValue({ ...pendingPayment }),
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn().mockResolvedValue({}),
      },
      invoice: {
        findUnique: jest.fn().mockResolvedValue({ id: 'inv-1', amount: 100, paidAt: null }),
        update: jest.fn().mockResolvedValue({}),
      },
      // Receipt numbering runs inside an interactive transaction on the
      // Counter model — mirror both so webhook reconciliation can be exercised.
      counter: {
        upsert: jest.fn().mockImplementation(({ create }) => Promise.resolve({ ...create })),
      },
      $transaction: jest.fn().mockImplementation((callback) => callback(prisma)),
    };
    stripeProvider = {
      parseWebhookEvent: jest.fn().mockReturnValue({ transactionId: 'ch_123', status: 'succeeded' }),
    };
    service = new PaymentsService(
      prisma,
      { get: jest.fn() } as any,
      stripeProvider,
      { parseWebhookEvent: jest.fn() } as any,
      { parseWebhookEvent: jest.fn() } as any,
    );
  });

  it('marks invoice PAID only when succeeded payments cover the amount', async () => {
    prisma.payment.findMany.mockResolvedValue([{ amount: 100 }]);

    await service.handleWebhook('STRIPE', { type: 'charge.succeeded' });

    expect(prisma.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'pay-1' },
        data: expect.objectContaining({ status: PaymentStatus.SUCCEEDED }),
      }),
    );
    expect(prisma.invoice.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'inv-1' },
        data: expect.objectContaining({
          status: 'PAID',
          paidAt: expect.any(Date),
          paymentMethod: 'STRIPE',
        }),
      }),
    );
  });

  it('sets PARTIALLY_PAID when a partial payment settles', async () => {
    prisma.payment.findMany.mockResolvedValue([{ amount: 40 }]);

    await service.handleWebhook('STRIPE', { type: 'charge.succeeded' });

    expect(prisma.invoice.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'PARTIALLY_PAID' }),
      }),
    );
  });

  it('treats overpayment as fully paid', async () => {
    prisma.payment.findMany.mockResolvedValue([{ amount: 120 }]);

    await service.handleWebhook('STRIPE', { type: 'charge.succeeded' });

    expect(prisma.invoice.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'PAID' }) }),
    );
  });

  it('is idempotent for duplicate succeeded deliveries', async () => {
    prisma.payment.findFirst.mockResolvedValue({
      ...pendingPayment,
      status: PaymentStatus.SUCCEEDED,
    });

    await service.handleWebhook('STRIPE', { type: 'charge.succeeded' });

    expect(prisma.payment.update).not.toHaveBeenCalled();
    expect(prisma.invoice.update).not.toHaveBeenCalled();
  });

  it('is idempotent for duplicate failed deliveries', async () => {
    prisma.payment.findFirst.mockResolvedValue({
      ...pendingPayment,
      status: PaymentStatus.FAILED,
    });
    stripeProvider.parseWebhookEvent.mockReturnValue({ transactionId: 'ch_123', status: 'failed' });

    await service.handleWebhook('STRIPE', { type: 'charge.failed' });

    expect(prisma.payment.update).not.toHaveBeenCalled();
  });

  it('does not flag the invoice failed when other payments already settled', async () => {
    stripeProvider.parseWebhookEvent.mockReturnValue({ transactionId: 'ch_123', status: 'failed' });
    // Second payment of a split tender already succeeded for 60 of 100
    prisma.payment.findMany.mockResolvedValue([{ amount: 60 }]);

    await service.handleWebhook('STRIPE', { type: 'charge.failed' });

    expect(prisma.payment.update).toHaveBeenCalled(); // payment row marked FAILED
    expect(prisma.invoice.update).not.toHaveBeenCalled(); // invoice stays PARTIALLY_PAID
  });

  it('flags PAYMENT_FAILED when nothing has settled', async () => {
    stripeProvider.parseWebhookEvent.mockReturnValue({ transactionId: 'ch_123', status: 'failed' });
    prisma.payment.findMany.mockResolvedValue([]);

    await service.handleWebhook('STRIPE', { type: 'charge.failed' });

    expect(prisma.invoice.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'PAYMENT_FAILED' }) }),
    );
  });

  it('ignores unknown transactions and unparseable events', async () => {
    prisma.payment.findFirst.mockResolvedValue(null);
    await service.handleWebhook('STRIPE', { type: 'charge.succeeded' });
    expect(prisma.payment.update).not.toHaveBeenCalled();

    stripeProvider.parseWebhookEvent.mockReturnValue(null);
    await service.handleWebhook('STRIPE', { type: 'ignored' });
    expect(prisma.payment.findFirst).toHaveBeenCalledTimes(1);
  });
});
