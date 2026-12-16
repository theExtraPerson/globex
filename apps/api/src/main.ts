import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['debug', 'log', 'warn', 'error'],
  });
  const configService = app.get(ConfigService);

  // Security middleware
  app.use(helmet());
  app.use(cookieParser());

  // CORS - Allow requests from deployed frontends and local development
  const corsOrigin = configService.get<string>('CORS_ORIGIN')?.split(',').map(s => s.trim()) || [
    'http://localhost:3100', // Local web app (Next.js)
    'http://localhost:3200', // Local admin app (Next.js)
    'http://localhost:3000', // Local fallback
    'https://globex-gamma.vercel.app', // Production web app (Vercel)
    'https://globex-admin.vercel.app', // Production admin app (Vercel)
    'https://globexshipping.ca', // Production custom domain
    'https://www.globexshipping.ca', // Production custom domain (www)
    'https://admin.globexshipping.ca', // Admin app custom domain
    'https://api.globexshipping.ca', // API domain
  ];
  
  logger.log(`CORS origins configured: ${corsOrigin.join(', ')}`);
  
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    exposedHeaders: ['Set-Cookie'],
  });

  // Global API prefix — all routes become /api/*
  app.setGlobalPrefix('api');

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger API Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Globex Freight API')
    .setDescription('API documentation for Globex Freight Management System')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management')
    .addTag('Shipments', 'Shipment operations')
    .addTag('Quotes', 'Quote management')
    .addTag('Invoices', 'Invoice operations')
    .addTag('Payments', 'Payment processing')
    .addTag('Notifications', 'Notification system')
    .addTag('Addresses', 'Address management')
    .build();
  
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
    customSiteTitle: 'Globex API Documentation',
  });

  // Initialize Notification Service with Resend API key
  const resendApiKey = configService.get<string>('RESEND_API_KEY');
  if (resendApiKey) {
    logger.log('Resend Email Service configured');
  } else {
    logger.warn(
      'RESEND_API_KEY not found in environment variables. Email notifications disabled.',
    );
  }

  // Socket.io is automatically initialized via the NotificationsGateway
  logger.log('Socket.io Notification Gateway initialized (namespace: /notifications)');

  const port =
    Number(configService.get<string>('PORT')) ||
    Number(configService.get<string>('API_PORT')) ||
    3000;
  await app.listen(port);
  logger.log(`Globex API listening on port ${port}`);
  logger.log(`API documentation: http://localhost:${port}/api/docs`);
}

bootstrap().catch((err) => {
  new Logger('Bootstrap').error('Failed to start application', err instanceof Error ? err.stack : String(err));
  process.exit(1);
});
