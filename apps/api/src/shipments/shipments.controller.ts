import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ShipmentsService } from './shipments.service';
import { ShipmentEventsService } from './shipment-events.service';
import {
  CreateShipmentDto,
  UpdateShipmentDto,
  UpdateShipmentStatusDto,
  ShipmentResponseDto,
  ShipmentListResponseDto,
  ShipmentCreatedResponseDto,
} from './dto/shipment.dto';
import { UserRole } from '@prisma/client';

@Controller('shipments')
export class ShipmentsController {
  constructor(
    private readonly shipmentsService: ShipmentsService,
    private readonly eventsService: ShipmentEventsService,
  ) { }

  /**
   * GET /tracking/:trackingNumber - Public tracking endpoint (MUST be before parameterized routes)
   * No authentication required
   */
  @Get('tracking/:trackingNumber')
  async trackShipment(
    @Param('trackingNumber') trackingNumber: string,
  ): Promise<any> {
    return this.shipmentsService.findPublicByTrackingNumber(trackingNumber);
  }

  /**
   * POST /shipments - Create shipment from quote
   * Requires authentication
   */
  @Post()
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateShipmentDto,
    @Request() req: any,
  ): Promise<ShipmentCreatedResponseDto> {
    return this.shipmentsService.createFromQuote(dto, req.user.id);
  }

  /**
   * GET /shipments - List user's shipments with pagination
   * Requires authentication
   */
  @Get()
  @UseGuards(JwtGuard)
  async findAll(
    @Request() req: any,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('status') status?: string,
  ): Promise<ShipmentListResponseDto> {
    return this.shipmentsService.findAll(
      req.user.id,
      parseInt(page),
      parseInt(limit),
      status as any,
    );
  }

  /**
   * GET /shipments/:id - Get shipment details
   * Requires authentication (user can only see own shipments)
   */
  @Get(':id')
  @UseGuards(JwtGuard)
  async findById(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<ShipmentResponseDto> {
    return this.shipmentsService.findById(id, req.user.id);
  }

  /**
   * PATCH /shipments/:id - Update shipment details
   * Requires authentication (user can only update own shipments)
   */
  @Patch(':id')
  @UseGuards(JwtGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentDto,
    @Request() req: any,
  ): Promise<ShipmentResponseDto> {
    return this.shipmentsService.update(id, dto, req.user.id);
  }

  /**
   * DELETE /shipments/:id - Cancel shipment
   * Requires authentication (user can only cancel own shipments)
   */
  @Delete(':id')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  async cancel(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<ShipmentResponseDto> {
    return this.shipmentsService.cancel(id, req.user.id);
  }

  /**
   * PATCH /shipments/:id/status - Update shipment status
   * Admin/Dispatcher only
   */
  @Patch(':id/status')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateShipmentStatusDto,
    @Request() req: any,
  ): Promise<any> {
    return this.eventsService.updateStatus(id, dto, {
      userId: req.user.id,
      email: req.user.email,
    });
  }

  /**
   * GET /shipments/:id/events - Get shipment events (timeline)
   * Requires authentication
   */
  @Get(':id/events')
  @UseGuards(JwtGuard)
  async getEvents(@Param('id') id: string, @Request() req: any): Promise<any> {
    // Verify user owns this shipment
    await this.shipmentsService.findById(id, req.user.id);
    return this.eventsService.getShipmentEvents(id);
  }

  /**
   * GET /shipments/:id/next-statuses - Get valid next statuses for admin/dispatcher
   * Admin/Dispatcher only
   */
  @Get(':id/next-statuses')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DISPATCHER)
  async getNextStatuses(@Param('id') id: string): Promise<any> {
    const shipment = await this.shipmentsService.findById(id);
    const validStatuses = this.eventsService.getValidNextStatuses(shipment.status);
    return { validStatuses };
  }
}
