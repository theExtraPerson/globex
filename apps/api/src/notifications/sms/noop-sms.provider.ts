import { Injectable, Logger } from '@nestjs/common';
import { SmsMessage, SmsProvider, SmsSendResult } from './sms-provider.interface';

/**
 * Fallback provider used whenever no SMS gateway is configured.
 * It logs the message so the notification flow can be exercised end to end
 * in development without credentials, and never throws.
 */
@Injectable()
export class NoopSmsProvider implements SmsProvider {
  readonly name = 'noop';
  private readonly logger = new Logger('Sms:noop');

  isConfigured(): boolean {
    return true;
  }

  async send(message: SmsMessage): Promise<SmsSendResult> {
    this.logger.log(`[stub] SMS to ${message.to}: ${message.body}`);
    return { ok: true, provider: this.name, messageId: `noop-${Date.now()}` };
  }
}
