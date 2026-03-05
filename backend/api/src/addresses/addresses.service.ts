import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAddressDto, UpdateAddressDto, AddressResponseDto } from './dto/address.dto';

@Injectable()
export class AddressesService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get all saved addresses for a user
     */
    async findAll(userId: string): Promise<AddressResponseDto[]> {
        const addresses = await this.prisma.savedAddress.findMany({
            where: { userId },
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        });
        return addresses.map(this.formatResponse);
    }

    /**
     * Create a new saved address
     */
    async create(userId: string, dto: CreateAddressDto): Promise<AddressResponseDto> {
        // If new address is set as default, clear existing defaults
        if (dto.isDefault) {
            await this.prisma.savedAddress.updateMany({
                where: { userId, isDefault: true },
                data: { isDefault: false },
            });
        }

        const address = await this.prisma.savedAddress.create({
            data: {
                userId,
                label: dto.label,
                address: dto.address,
                city: dto.city,
                country: dto.country,
                phone: dto.phone,
                isDefault: dto.isDefault ?? false,
            },
        });

        return this.formatResponse(address);
    }

    /**
     * Update a saved address
     */
    async update(id: string, userId: string, dto: UpdateAddressDto): Promise<AddressResponseDto> {
        const existing = await this.prisma.savedAddress.findUnique({ where: { id } });

        if (!existing) throw new NotFoundException('Address not found');
        if (existing.userId !== userId) throw new ForbiddenException('Access denied');

        // If marking as default, clear existing defaults first
        if (dto.isDefault) {
            await this.prisma.savedAddress.updateMany({
                where: { userId, isDefault: true, id: { not: id } },
                data: { isDefault: false },
            });
        }

        const updated = await this.prisma.savedAddress.update({
            where: { id },
            data: {
                label: dto.label ?? existing.label,
                address: dto.address ?? existing.address,
                city: dto.city ?? existing.city,
                country: dto.country ?? existing.country,
                phone: dto.phone ?? existing.phone,
                isDefault: dto.isDefault ?? existing.isDefault,
            },
        });

        return this.formatResponse(updated);
    }

    /**
     * Set an address as the default
     */
    async setDefault(id: string, userId: string): Promise<AddressResponseDto> {
        const existing = await this.prisma.savedAddress.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Address not found');
        if (existing.userId !== userId) throw new ForbiddenException('Access denied');

        // Clear existing defaults
        await this.prisma.savedAddress.updateMany({
            where: { userId, isDefault: true },
            data: { isDefault: false },
        });

        const updated = await this.prisma.savedAddress.update({
            where: { id },
            data: { isDefault: true },
        });

        return this.formatResponse(updated);
    }

    /**
     * Delete a saved address
     */
    async delete(id: string, userId: string): Promise<void> {
        const existing = await this.prisma.savedAddress.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('Address not found');
        if (existing.userId !== userId) throw new ForbiddenException('Access denied');

        await this.prisma.savedAddress.delete({ where: { id } });
    }

    private formatResponse(address: any): AddressResponseDto {
        return {
            id: address.id,
            userId: address.userId,
            label: address.label,
            address: address.address,
            city: address.city,
            country: address.country,
            phone: address.phone,
            isDefault: address.isDefault,
            createdAt: address.createdAt,
            updatedAt: address.updatedAt,
        };
    }
}
