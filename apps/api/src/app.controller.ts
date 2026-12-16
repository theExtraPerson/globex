import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

// Global prefix is 'api' (main.ts) → this serves GET /api/health
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}
