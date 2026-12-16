import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { randomUUID } from 'crypto';

/**
 * Observability: propagate X-Request-ID end-to-end and emit one structured
 * log line per request (Plan 5.5). The frontend apiClient already sends the
 * header; we echo it back and attach it to logs via the message payload.
 */
@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const res: Response = http.getResponse();

    const requestId = (req.headers['x-request-id'] as string) || randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-ID', requestId);

    const started = Date.now();
    const label = `${req.method} ${req.originalUrl}`;

    return next.handle().pipe(
      tap(() => {
        this.logger.log(JSON.stringify({
          requestId,
          route: label,
          status: res.statusCode,
          durationMs: Date.now() - started,
        }));
      }),
      catchError((error) => {
        this.logger.warn(JSON.stringify({
          requestId,
          route: label,
          status: error?.status ?? res.statusCode ?? 500,
          durationMs: Date.now() - started,
          error: error?.message,
        }));
        throw error;
      }),
    );
  }
}
