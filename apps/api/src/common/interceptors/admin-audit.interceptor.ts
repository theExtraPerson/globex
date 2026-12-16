import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Global audit trail for mutating admin endpoints (generalizes the old
 * approveQuoteWithAudit pattern). Registered in AppModule; only acts on
 * /admin/* POST|PATCH|PUT|DELETE requests so hot public paths stay cheap.
 */
@Injectable()
export class AdminAuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AdminAuditInterceptor.name);

  constructor(private prisma: PrismaService) { }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const method: string = req.method;
    const url: string = req.route?.path ? `${req.baseUrl}${req.route.path}` : req.url;

    const isMutation = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method);
    const isAdminRoute = url.includes('/admin/');
    if (!isMutation || !isAdminRoute) {
      return next.handle();
    }

    const user = req.user;
    if (!user?.id) {
      return next.handle();
    }

    const segments = url.split('/').filter(Boolean);
    const resource = (segments[2] || 'admin').replace(/-/g, '_').toUpperCase();
    const resourceId = segments[3] && segments[3] !== user.id ? segments[3] : null;
    const started = Date.now();

    return next.handle().pipe(
      tap({
        next: (responseBody) => {
          this.write(user, method, url, resource, resourceId, responseBody, req, null, started);
        },
        error: (err) => {
          this.write(user, method, url, resource, resourceId, null, req, err, started);
        },
      }),
    );
  }

  private write(
    user: any,
    method: string,
    url: string,
    resource: string,
    resourceId: string | null,
    responseBody: any,
    req: any,
    error: any,
    started: number,
  ) {
    // Fire-and-forget: auditing must never break the request path
    this.prisma.auditLog
      .create({
        data: {
          userId: user.id,
          action: `${method}:${url}`,
          resource,
          resourceId: resourceId ?? (responseBody?.id ?? null),
          newValues: error ? null : (responseBody ?? null) as any,
          oldValues: error ? ({ error: String(error?.message ?? error), durationMs: Date.now() - started } as any) : null,
          ipAddress: req.ip,
          userAgent: req.headers?.['user-agent'],
        },
      })
      .catch((e) => this.logger.warn(`Audit write failed: ${e.message}`));
  }
}
