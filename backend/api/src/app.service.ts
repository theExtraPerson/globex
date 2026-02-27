import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      message: 'Globex API is running',
      timestamp: new Date().toISOString(),
    };
  }
}
