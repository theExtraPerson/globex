import {
  Controller,
  Get,
  Post,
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
import { ExpensesService } from './expenses.service';
import { CreateExpenseDto, ExpenseQueryDto, UpdateExpenseDto } from './dto/expense.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('expenses')
@UseGuards(JwtGuard, RolesGuard)
@Roles('ADMIN', 'DISPATCHER')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  /**
   * GET /api/expenses/summary
   * Category breakdown for the trailing months (default 3).
   */
  @Get('summary')
  async summary(@Query('months') months?: string) {
    const parsed = Math.min(24, Math.max(1, parseInt(months || '3') || 3));
    return this.expensesService.summary(parsed);
  }

  /**
   * GET /api/expenses
   * Paginated operational expenses with totals.
   */
  @Get()
  async findAll(@Query() query: ExpenseQueryDto) {
    return this.expensesService.findAll(query);
  }

  /**
   * POST /api/expenses
   * Record an operational expense.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateExpenseDto, @Request() req: any) {
    return this.expensesService.create(dto, req.user?.id);
  }

  /**
   * PATCH /api/expenses/:id
   */
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateExpenseDto) {
    return this.expensesService.update(id, dto);
  }

  /**
   * DELETE /api/expenses/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.expensesService.remove(id);
  }
}
