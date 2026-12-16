import { Injectable, Logger } from '@nestjs/common';
import { SmsMessage, SmsProvider, SmsSendResult } from './sms-provider.interface';

/**
 * Africa's Talking gateway (https://africastalking.com).
 *
 * STUB STATUS: the request/response handling is complete, but the account is
 * not provisioned yet. The provider reports isConfigured() === false until
 * AFRICASTALKING_API_KEY, AFRICASTALKING_USERNAME and AFRICASTALKING_SENDER_ID
 * are present, so SmsService falls back to the no-op provider.
 *
 * Uses the REST messaging endpoint directly (no SDK dependency).
 */
@Injectable()
export class AfricasTalkingSmsProvider implements SmsProvider {
  readonly name = 'africastalking';
  private readonly logger = new Logger('Sms:africastalking');

  private get apiKey(): string | undefined {
    return process.env.AFRICASTALKING_API_KEY;
  }

  private get username(): string | undefined {
    return process.env.AFRICASTALKING_USERNAME;
  }

  private get senderId(): string | undefined {
    return process.env.AFRICASTALKING_SENDER_ID;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.username && this.senderId);
  }

  async send(message: SmsMessage): Promise<SmsSendResult> {
    if (!this.isConfigured()) {
      return {
        ok: false,
        provider: this.name,
        reason: 'Africa\'s Talking credentials are not configured',
      };
    }

    const body = new URLSearchParams({
      username: this.username as string,
      to: message.to,
      message: message.body,
      from: this.senderId as string,
    });

    try {
      const response = await fetch('https://api.africastalking.com/version1/messaging', {
        method: 'POST',
        headers: {
          apiKey: this.apiKey as string,
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: body.toString(),
      });

      if (!response.ok) {
        const text = await response.text();
        this.logger.warn(`Africa's Talking rejected the message (${response.status}): ${text}`);
        return { ok: false, provider: this.name, reason: `HTTP ${response.status}` };
      }

      const payload: any = await response.json().catch(() => ({}));
      const recipients = payload?.SMSMessageData?.Recipients ?? [];
      const first = recipients[0];

      // AT returns 200 with a per-recipient status for rejected numbers.
      if (first && first.status && first.status !== 'Success') {
        return { ok: false, provider: this.name, reason: String(first.status) };
      }

      return { ok: true, provider: this.name, messageId: first?.messageId };
    } catch (error: any) {
      this.logger.error(`Africa's Talking send failed: ${error?.message ?? error}`);
      return { ok: false, provider: this.name, reason: error?.message ?? 'network error' };
    }
  }
}
