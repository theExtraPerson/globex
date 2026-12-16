import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { SupportService } from './support.service';
import {
  AddTicketMessageDto,
  CreateClaimDto,
  CreateRefundRequestDto,
  CreateTicketDto,
  DecideRefundRequestDto,
  RefundQueryDto,
  TicketQueryDto,
  UpdateClaimDto,
  UpdateTicketDto,
} from './dto/support.dto';

const actorOf = (req: any) => ({
  userId: req.user.id,
  name: req.user.name,
  role: req.user.role,
});

/**
 * Customer-facing support endpoints: tickets, claims and refund requests.
 */
@Controller('support')
@UseGuards(JwtGuard)
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  // ----- tickets -----

  @Post('tickets')
  @HttpCode(HttpStatus.CREATED)
  createTicket(@Request() req: any, @Body() dto: CreateTicketDto) {
    return this.supportService.createTicket(actorOf(req), dto);
  }

  @Get('tickets')
  listTickets(@Request() req: any, @Query() query: TicketQueryDto) {
    return this.supportService.listTickets(actorOf(req), query);
  }

  @Get('tickets/:id')
  getTicket(@Request() req: any, @Param('id') id: string) {
    return this.supportService.getTicket(actorOf(req), id);
  }

  @Post('tickets/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  addMessage(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: AddTicketMessageDto,
  ) {
    return this.supportService.addTicketMessage(actorOf(req), id, dto);
  }

  // ----- claims -----

  @Post('claims')
  @HttpCode(HttpStatus.CREATED)
  createClaim(@Request() req: any, @Body() dto: CreateClaimDto) {
    return this.supportService.createClaim(actorOf(req), dto);
  }

  @Get('claims')
  listClaims(@Request() req: any) {
    return this.supportService.listClaims(req.user.id);
  }

  // ----- refund requests -----

  @Post('refunds')
  @HttpCode(HttpStatus.CREATED)
  createRefund(@Request() req: any, @Body() dto: CreateRefundRequestDto) {
    return this.supportService.createRefundRequest(actorOf(req), dto);
  }

  @Get('refunds')
  listRefunds(@Request() req: any, @Query() query: RefundQueryDto) {
    return this.supportService.listRefundRequests(req.user.id, query);
  }
}

/**
 * Public contact form. Unauthenticated by design (marketing site entry point);
 * it always creates a support ticket so no enquiry is lost.
 */
@Controller('support/contact')
export class SupportContactController {
  constructor(private readonly supportService: SupportService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  submit(@Body() dto: CreateTicketDto) {
    return this.supportService.createContactTicket(dto);
  }
}

/**
 * Admin / support-desk queue.
 */
@Controller('admin/support')
@UseGuards(JwtGuard, RolesGuard)
@Roles('ADMIN', 'SUPPORT', 'DISPATCHER')
export class SupportAdminController {
  constructor(private readonly supportService: SupportService) {}

  @Get('tickets')
  listTickets(@Query() query: TicketQueryDto) {
    return this.supportService.listAllTickets(query);
  }

  @Get('tickets/:id')
  getTicket(@Request() req: any, @Param('id') id: string) {
    return this.supportService.getTicket(actorOf(req), id, true);
  }

  @Patch('tickets/:id')
  updateTicket(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateTicketDto,
  ) {
    return this.supportService.updateTicket(actorOf(req), id, dto);
  }

  @Post('tickets/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  reply(@Request() req: any, @Param('id') id: string, @Body() dto: AddTicketMessageDto) {
    return this.supportService.addTicketMessage(actorOf(req), id, dto, true);
  }

  @Get('claims')
  listClaims() {
    return this.supportService.listAllClaims();
  }

  @Patch('claims/:id')
  reviewClaim(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateClaimDto,
  ) {
    return this.supportService.reviewClaim(actorOf(req), id, dto);
  }

  @Get('refunds')
  listRefunds(@Query() query: RefundQueryDto) {
    return this.supportService.listAllRefundRequests(query);
  }

  @Patch('refunds/:id')
  decideRefund(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: DecideRefundRequestDto,
  ) {
    return this.supportService.decideRefundRequest(actorOf(req), id, dto);
  }
}
