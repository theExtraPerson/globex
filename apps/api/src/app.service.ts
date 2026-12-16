import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) { }

  /**
   * Liveness + dependency checks for ops/load balancers (Plan 5.5).
   * Returns 200-shaped payload with degraded status instead of throwing,
   * so callers can inspect each dependency individually.
   */
  async getHealth() {
    const checks: Record<string, { ok: boolean; detail?: string }> = {};

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { ok: true };
    } catch (error) {
      checks.database = { ok: false, detail: error instanceof Error ? error.message : String(error) };
    }

    const redisUrl = this.configService.get<string>('REDIS_URL');
    if (!redisUrl) {
      checks.redis = { ok: true, detail: 'not configured (single-instance mode)' };
    } else {
      try {
        // Lightweight check via ioredis only when configured
        const IORedis = (await import('ioredis')).default;
        const client = new IORedis(redisUrl, { maxRetriesPerRequest: 1, lazyConnect: true });
        await Promise.race([
          client.ping(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('ping timeout')), 2000)),
        ]);
        await client.quit();
        checks.redis = { ok: true };
      } catch (error) {
        checks.redis = { ok: false, detail: error instanceof Error ? error.message : String(error) };
      }
    }

    const allOk = Object.values(checks).every((c) => c.ok);
    return {
      status: allOk ? 'ok' : 'degraded',
      service: 'globex-api',
      version: process.env.npm_package_version ?? '0.0.1',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      checks,
    };
  }
}
