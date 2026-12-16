import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    let retries = 3;
    while (retries > 0) {
      try {
        await this.$connect();
        this.logger.log('✅ Database connected successfully');
        return;
      } catch (error: any) {
        retries--;
        this.logger.warn(
          `⚠️ Database connection attempt failed (${3 - retries}/3): ${error.message}`,
        );
        if (retries === 0) {
          this.logger.error('❌ Could not connect to database after 3 attempts.');
          throw error;
        }
        // Wait 2s before retry
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
