import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AfricasTalkingSmsProvider } from './africas-talking.provider';
import { NoopSmsProvider } from './noop-sms.provider';
import { SmsService } from './sms.service';

@Module({
  imports: [PrismaModule],
  providers: [AfricasTalkingSmsProvider, NoopSmsProvider, SmsService],
  exports: [SmsService],
})
export class SmsModule {}
