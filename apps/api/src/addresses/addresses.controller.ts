import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AddressesService } from './addresses.service';
import { CreateAddressDto, UpdateAddressDto, AddressResponseDto } from './dto/address.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';

@Controller('addresses')
export class AddressesController {
    constructor(private readonly addressesService: AddressesService) { }

    /**
     * GET /api/addresses
     * Get all saved addresses for the authenticated user
     */
    @Get()
    @UseGuards(JwtGuard)
    async findAll(@Request() req: any): Promise<AddressResponseDto[]> {
        return this.addressesService.findAll(req.user.id);
    }

    /**
     * POST /api/addresses
     * Create a new saved address
     */
    @Post()
    @UseGuards(JwtGuard)
    @HttpCode(HttpStatus.CREATED)
    async create(
        @Request() req: any,
        @Body() dto: CreateAddressDto,
    ): Promise<AddressResponseDto> {
        return this.addressesService.create(req.user.id, dto);
    }

    /**
     * PATCH /api/addresses/:id
     * Update a saved address
     */
    @Patch(':id')
    @UseGuards(JwtGuard)
    async update(
        @Param('id') id: string,
        @Request() req: any,
        @Body() dto: UpdateAddressDto,
    ): Promise<AddressResponseDto> {
        return this.addressesService.update(id, req.user.id, dto);
    }

    /**
     * PATCH /api/addresses/:id/default
     * Set address as default
     */
    @Patch(':id/default')
    @UseGuards(JwtGuard)
    async setDefault(
        @Param('id') id: string,
        @Request() req: any,
    ): Promise<AddressResponseDto> {
        return this.addressesService.setDefault(id, req.user.id);
    }

    /**
     * DELETE /api/addresses/:id
     * Delete a saved address
     */
    @Delete(':id')
    @UseGuards(JwtGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    async delete(@Param('id') id: string, @Request() req: any): Promise<void> {
        return this.addressesService.delete(id, req.user.id);
    }
}
