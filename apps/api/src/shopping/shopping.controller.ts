import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ShoppingService } from './shopping.service';
import {
  CreateShoppingRequestDto,
  UpdateShoppingRequestDto,
  UpdateShoppingStatusDto,
  ShoppingRequestResponseDto,
} from './dto/shopping.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

/**
 * Shop-for-Me (international purchase requests) — STUB.
 * Full procurement/consolidation/quoting flow is implemented later.
 */
@Controller('shopping')
export class ShoppingController {
  constructor(private readonly shoppingService: ShoppingService) {}

  /**
   * GET /api/shopping/admin
   * Admin: list every shopping request for triage.
   */
  @Get('admin')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN', 'DISPATCHER', 'SUPPORT')
  async findAllAdmin(): Promise<ShoppingRequestResponseDto[]> {
    return this.shoppingService.findAllAdmin();
  }

  /**
   * POST /api/shopping
   * Customer: submit a new shop-for-me request.
   */
  @Post()
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Request() req: any,
    @Body() dto: CreateShoppingRequestDto,
  ): Promise<ShoppingRequestResponseDto> {
    return this.shoppingService.create(req.user.id, dto);
  }

  /**
   * GET /api/shopping
   * Customer: list own requests.
   */
  @Get()
  @UseGuards(JwtGuard)
  async findAll(@Request() req: any): Promise<ShoppingRequestResponseDto[]> {
    return this.shoppingService.findAllForUser(req.user.id);
  }

  /**
   * GET /api/shopping/:id
   * Customer (own) or admin: view a single request.
   */
  @Get(':id')
  @UseGuards(JwtGuard)
  async findOne(@Param('id') id: string, @Request() req: any): Promise<ShoppingRequestResponseDto> {
    const isAdmin = ['ADMIN', 'DISPATCHER', 'SUPPORT'].includes(req.user.role);
    return this.shoppingService.findOne(id, req.user.id, isAdmin);
  }

  /**
   * PATCH /api/shopping/:id/cancel
   * Customer: cancel own request while still editable.
   */
  @Patch(':id/cancel')
  @UseGuards(JwtGuard)
  async cancel(@Param('id') id: string, @Request() req: any): Promise<ShoppingRequestResponseDto> {
    return this.shoppingService.cancel(id, req.user.id);
  }

  /**
   * PATCH /api/shopping/:id/status
   * Admin: advance status and record a quotation.
   */
  @Patch(':id/status')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN', 'DISPATCHER', 'SUPPORT')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateShoppingStatusDto,
  ): Promise<ShoppingRequestResponseDto> {
    return this.shoppingService.updateStatus(id, dto);
  }

  /**
   * PATCH /api/shopping/:id
   * Customer: amend own request while still editable.
   */
  @Patch(':id')
  @UseGuards(JwtGuard)
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @Body() dto: UpdateShoppingRequestDto,
  ): Promise<ShoppingRequestResponseDto> {
    return this.shoppingService.update(id, req.user.id, dto);
  }
}
