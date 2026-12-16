import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly safeMethods = ['GET', 'HEAD', 'OPTIONS'];

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const method = request.method?.toUpperCase();

    if (this.safeMethods.includes(method)) {
      return true;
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
