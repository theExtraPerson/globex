import { Module, Scope } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditLogger } from '../common/audit-logger.service';
import { PrismaService } from '../prisma/prisma.service';
import { REQUEST } from '@nestjs/core';

@Module({
  imports: [PrismaModule],
  controllers: [AdminController],
  providers: [
    AdminService,
    {
      provide: AuditLogger,
      scope: Scope.REQUEST,
      useFactory: (prisma: PrismaService, request: any) => new AuditLogger(prisma, request),
      inject: [PrismaService, REQUEST],
    },
  ],
  exports: [AdminService],
})
export class AdminModule {}
