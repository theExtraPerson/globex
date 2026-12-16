import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SmsService } from '../notifications/sms/sms.service';
import { QUOTE_VALIDITY_HOURS } from '../common/domain';

interface QuotablePayload {
  id: string;
  origin: string;
  destination: string;
  type: string;
  cadPrice: unknown;
  ugxPrice: unknown;
}

/**
 * Customer-facing notification emitted when a quote is created.
 *
 * Always writes the in-app inbox entry (so `GET /notifications/inbox` and the
 * dashboard history fill up), then optionally sends an SMS through the
 * SmsService stub when the user has enabled the SMS channel.
 *
 * Never throws: a notification problem must not fail quote creation.
 */
@Injectable()
export class QuoteNotificationsService {
  private readonly logger = new Logger('QuoteNotifications');

  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsService,
  ) {}

  async notifyQuoteCreated(quote: QuotablePayload, userId?: string | null): Promise<void> {
    if (!userId) return; // anonymous quotes have no inbox to write to

    const cad = Number(quote.cadPrice ?? 0);
    const ugx = Number(quote.ugxPrice ?? 0);
    const mode = String(quote.type || '').replace(/_/g, ' ').toLowerCase();
    const route = `${quote.origin} -> ${quote.destination}`;

    try {
      await this.prisma.notification.create({
        data: {
          userId,
          title: 'Your quote is ready',
          message:
            `${route} (${mode}): CAD ${cad.toFixed(2)} / UGX ${Math.round(ugx).toLocaleString('en-US')}. ` +
            `Valid for ${QUOTE_VALIDITY_HOURS} hours.`,
          type: 'SUCCESS',
          relatedType: 'QUOTE',
          relatedId: quote.id,
          channels: ['IN_APP'],
        },
      });
    } catch (error: any) {
      this.logger.warn(`Could not write quote notification for user ${userId}: ${error?.message ?? error}`);
      return;
    }

    try {
      const preference = await this.prisma.notificationPreference.findUnique({
        where: { userId },
        select: { sms: true },
      });

      if (preference?.sms) {
        await this.sms.sendToUser(
          userId,
          `Globex: quote ready for ${quote.origin} to ${quote.destination} - CAD ${cad.toFixed(2)}.`,
        );
      }
    } catch (error: any) {
      this.logger.warn(`SMS quote notification failed for user ${userId}: ${error?.message ?? error}`);
    }
  }
}
