import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['debug', 'log', 'warn', 'error'],
  });
  const configService = app.get(ConfigService);

  // Security middleware
  app.use(helmet());

  // CORS
  const corsOrigin = configService.get<string>('CORS_ORIGIN')?.split(',') || '*';
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Initialize Notification Service with Resend API key
  const resendApiKey = configService.get<string>('RESEND_API_KEY');
  if (resendApiKey) {
    console.log('✅ Resend Email Service Configured');
  } else {
    console.warn(
      '⚠️ RESEND_API_KEY not found in environment variables. Email notifications disabled.',
    );
  }

  // Socket.io is automatically initialized via the NotificationsGateway
  console.log('✅ Socket.io Notification Gateway Initialized');
  console.log('📡 Notifications namespace: /notifications');

  const port = configService.get<number>('API_PORT') || 3000;
  await app.listen(port);
  console.log(`🚀 Globex API listening on port ${port}`);
  console.log(`📨 Email notifications: ${resendApiKey ? 'ENABLED' : 'DISABLED'}`);
  console.log(`🔌 WebSocket notifications: ENABLED at ws://localhost:${port}/notifications`);
}

bootstrap().catch((err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});
