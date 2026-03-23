import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['debug', 'log', 'warn', 'error'],
  });
  const configService = app.get(ConfigService);

  // Security middleware
  app.use(helmet());
  app.use(cookieParser());

  // CORS - Allow requests from deployed frontends and local development
  const corsOrigin = configService.get<string>('CORS_ORIGIN')?.split(',').map(s => s.trim()) || [
    'http://localhost:5173', // Local development
    'http://localhost:5174', // Local admin app
    'http://localhost:3000', // Local fallback
    'https://globex-gamma.vercel.app', // Production Vercel app
    'https://globexshipping.ca', // Production custom domain
    'https://www.globexshipping.ca', // Production custom domain (www)
    'https://admin.globexshipping.ca', // Admin app custom domain
    'https://api.globexshipping.ca', // API domain
  ];
  
  console.log('🔒 CORS Origins configured:', corsOrigin.join(', '));
  console.log('🔒 CORS enabled for production domains: www.globexshipping.ca, globexshipping.ca');
  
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
    console.log('✅ Resend Email Service Configured');
  } else {
    console.warn(
      '⚠️ RESEND_API_KEY not found in environment variables. Email notifications disabled.',
    );
  }

  // Socket.io is automatically initialized via the NotificationsGateway
  console.log('✅ Socket.io Notification Gateway Initialized');
  console.log('📡 Notifications namespace: /notifications');

  const port =
    Number(configService.get<string>('PORT')) ||
    Number(configService.get<string>('API_PORT')) ||
    3000;
  await app.listen(port);
  console.log(`🚀 Globex API listening on port ${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
  console.log(`📨 Email notifications: ${resendApiKey ? 'ENABLED' : 'DISABLED'}`);
  console.log(`🔌 WebSocket notifications: ENABLED at ws://localhost:${port}/notifications`);
}

bootstrap().catch((err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});
