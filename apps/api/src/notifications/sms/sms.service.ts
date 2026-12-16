import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AfricasTalkingSmsProvider } from './africas-talking.provider';
import { NoopSmsProvider } from './noop-sms.provider';
import { SmsMessage, SmsProvider, SmsSendResult } from './sms-provider.interface';

/**
 * Single entry point for outbound SMS.
 *
 * Provider selection:
 *   SMS_PROVIDER=africastalking  -> Africa's Talking (requires credentials)
 *   anything else / unset        -> no-op logger (development default)
 *
 * Nothing is ever thrown: SMS is a best-effort side channel and must never
 * fail a shipment/invoice transaction.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger('SmsService');
  private readonly provider: SmsProvider;

  constructor(
    private readonly prisma: PrismaService,
    africasTalking: AfricasTalkingSmsProvider,
    noop: NoopSmsProvider,
  ) {
    const requested = (process.env.SMS_PROVIDER || '').toLowerCase();

    if (requested === 'africastalking' && africasTalking.isConfigured()) {
      this.provider = africasTalking;
      this.logger.log('SMS provider: Africa\'s Talking (live)');
    } else {
      this.provider = noop;
      this.logger.log(
        `SMS provider: no-op stub (requested "${requested || 'none'}" is ${
          requested === 'africastalking' ? 'not configured' : 'disabled'
        })`,
      );
    }
  }

  get providerName(): string {
    return this.provider.name;
  }

  async send(to: string | null | undefined, body: string): Promise<SmsSendResult> {
    if (!to) {
      return { ok: false, provider: this.provider.name, reason: 'no phone number' };
    }

    try {
      return await this.provider.send({ to, body } satisfies SmsMessage);
    } catch (error: any) {
      this.logger.error(`SMS dispatch failed: ${error?.message ?? error}`);
      return { ok: false, provider: this.provider.name, reason: 'dispatch error' };
    }
  }

  /**
   * Convenience helper: looks the user up and sends to their stored phone.
   * Preference gating (NotificationPreference.sms) is applied by callers.
   */
  async sendToUser(userId: string, body: string): Promise<SmsSendResult> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { phone: true },
    });

    return this.send(user?.phone ?? null, body);
  }
}
