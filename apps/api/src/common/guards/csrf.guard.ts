import { CanActivate, ExecutionContext, ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getAllowedOrigins } from '../origins';

@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly logger = new Logger(CsrfGuard.name);
  private readonly safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  private readonly allowedOrigins: string[];

  constructor(configService: ConfigService) {
    this.allowedOrigins = getAllowedOrigins(configService);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const method = request.method?.toUpperCase();

    if (this.safeMethods.includes(method)) {
      return true;
    }

    // Origin validation (defense in depth on top of the double-submit token).
    // Browsers always send Origin on cross-site state-changing requests; the
    // Cloudflare Worker BFF calls server-to-server without one, which is fine.
    const origin: string | undefined = request.headers?.origin;
    if (origin && !this.allowedOrigins.includes(origin)) {
      this.logger.warn(`Blocked ${method} ${request.path} from origin: ${origin}`);
      throw new ForbiddenException('Origin not allowed');
    }

    const path: string = request.path || '';
    const isAuthPath =
      path.includes('/auth/login') ||
      path.includes('/auth/register') ||
      path.includes('/auth/refresh') ||
      // Password recovery is reached from an emailed link by anonymous users.
      path.includes('/auth/forgot-password') ||
      path.includes('/auth/reset-password');
    const isWebhook = path.includes('/payments/webhook');
    // Allow quote creation without CSRF token for anonymous users
    // (path may or may not carry the global "api" prefix).
    const isQuoteCreation = path.endsWith('/quotes') && request.method === 'POST';
    // Public contact form is reachable by anonymous visitors.
    const isContactForm = path.includes('/support/contact');
    if (isAuthPath || isWebhook || isQuoteCreation || isContactForm) {
      return true;
    }

    const headerToken = request.headers['x-csrf-token'];
    const cookieToken = request.cookies?.csrf_token;

    if (!headerToken || !cookieToken || headerToken !== cookieToken) {
      throw new ForbiddenException('Invalid CSRF token');
    }

    return true;
  }
}
