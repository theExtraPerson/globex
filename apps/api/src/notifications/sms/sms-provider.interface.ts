/**
 * SMS provider contract.
 *
 * Deliberately transport-agnostic: Africa's Talking is the first planned
 * implementation, but any gateway that can POST a text message can satisfy
 * this interface without touching call sites.
 */

export interface SmsMessage {
  /** E.164 or locally formatted number, e.g. +256776942209 */
  to: string;
  body: string;
}

export interface SmsSendResult {
  ok: boolean;
  provider: string;
  messageId?: string;
  /** Populated when the provider is not configured or the send failed. */
  reason?: string;
}

export interface SmsProvider {
  readonly name: string;
  /** False when credentials/env are missing — SmsService then degrades to a no-op. */
  isConfigured(): boolean;
  send(message: SmsMessage): Promise<SmsSendResult>;
}

export const SMS_PROVIDER = 'SMS_PROVIDER_TOKEN';
