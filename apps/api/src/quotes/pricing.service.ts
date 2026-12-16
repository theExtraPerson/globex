import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { ShipmentType } from '@prisma/client';
import {
  DEFAULT_BASE_RATE_CAD_PER_KG,
  DEFAULT_FUEL_SURCHARGE_PCT,
  DEFAULT_DIM_DIVISOR,
  DEFAULT_CAD_TO_UGX,
} from '../common/domain';

export interface QuoteBreakdown {
  baseCharge: number; // Chargeable weight x rate (or minimum charge)
  fuelSurcharge: number; // % of base charge
  insurance: number; // Insurance based on value
  total: number; // Total in CAD
}

export interface QuotePricing {
  cadPrice: number;
  ugxPrice: number;
  exchangeRate: number;
  chargeableWeight: number;
  breakdown: QuoteBreakdown;
  laneId?: string;
  rateCardId?: string;
}

export interface QuotePricingInput {
  weight: number;
  declaredValue?: number;
  dimensions?: string | null;
  origin?: string; // e.g. "Toronto, CA" or "Toronto, Canada"
  destination?: string;
  mode?: ShipmentType;
}

@Injectable()
export class PricingService {
  private logger = new Logger('PricingService');

  // Fallback pricing constants (used when no lane/rate card matches)
  private readonly BASE_RATE_CAD_PER_KG = DEFAULT_BASE_RATE_CAD_PER_KG;
  private readonly FUEL_SURCHARGE_PERCENT = DEFAULT_FUEL_SURCHARGE_PCT;
  private readonly INSURANCE_PERCENT = 0.003; // 0.3% of declared value
  private readonly INSURANCE_BASE_PER_KG = 0.5; // If no value declared
  private readonly CAD_TO_UGX_DEFAULT = DEFAULT_CAD_TO_UGX;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  /**
   * Calculate a complete quote with all charges.
   * Uses lane rate cards when a matching active lane exists,
   * falls back to the flat default rate otherwise.
   */
  public async calculateQuote(input: QuotePricingInput): Promise<QuotePricing> {
    const { weight, declaredValue, dimensions, origin, destination, mode } = input;

    const lane = await this.findLane(origin, destination, mode);
    const rateCard = lane
      ? await this.findActiveRateCard(lane.id)
      : null;

    const chargeableWeight = this.calculateChargeableWeight(
      weight,
      dimensions,
      rateCard?.dimDivisor ?? DEFAULT_DIM_DIVISOR,
    );

    const breakdown = this.calculateBreakdown(
      chargeableWeight,
      declaredValue,
      rateCard
        ? {
            baseRatePerKg: Number(rateCard.baseRatePerKg),
            minimumCharge: Number(rateCard.minimumCharge),
            fuelSurchargePct: Number(rateCard.fuelSurchargePct),
          }
        : undefined,
    );

    const cadPrice = breakdown.total;
    const exchangeRate = this.getExchangeRate();
    const ugxPrice = cadPrice * exchangeRate;

    // Persist the applied rate so quotes remain reproducible
    await this.recordRateHistory(exchangeRate);

    return {
      cadPrice: this.round2(cadPrice),
      ugxPrice: Math.round(ugxPrice),
      exchangeRate,
      chargeableWeight,
      breakdown: {
        baseCharge: this.round2(breakdown.baseCharge),
        fuelSurcharge: this.round2(breakdown.fuelSurcharge),
        insurance: this.round2(breakdown.insurance),
        total: this.round2(breakdown.total),
      },
      laneId: lane?.id,
      rateCardId: rateCard?.id,
    };
  }

  /**
   * Chargeable weight = max(actual weight, volumetric weight)
   * Volumetric weight = L x W x H (cm) / DIM divisor
   */
  public calculateChargeableWeight(
    weight: number,
    dimensions?: string | null,
    divisor: number = DEFAULT_DIM_DIVISOR,
  ): number {
    const dims = this.parseDimensions(dimensions);
    if (!dims) return weight;
    const volumetric = (dims.l * dims.w * dims.h) / divisor;
    return Math.round(Math.max(weight, volumetric) * 1000) / 1000;
  }

  /**
   * Parse a dimensions string ("200x150x100 cm", "200×150×100") into cm numbers.
   */
  private parseDimensions(
    dimensions?: string | null,
  ): { l: number; w: number; h: number } | null {
    if (!dimensions) return null;
    const nums = dimensions
      .toLowerCase()
      .replace(/[×x]/g, ' ')
      .split(/[^0-9.]+/)
      .filter(Boolean)
      .map(parseFloat)
      .filter((n) => !Number.isNaN(n));
    if (nums.length < 3) return null;
    return { l: nums[0], w: nums[1], h: nums[2] };
  }

  /**
   * Extract a country token from "City, XX" / "City, Country" strings.
   */
  private extractCountry(place?: string | null): string | null {
    if (!place) return null;
    const parts = place.split(',');
    const last = parts[parts.length - 1]?.trim();
    return last ? last.toUpperCase() : null;
  }

  private async findLane(
    origin?: string,
    destination?: string,
    mode?: ShipmentType,
  ) {
    const originCountry = this.extractCountry(origin);
    const destinationCountry = this.extractCountry(destination);
    if (!originCountry || !destinationCountry) return null;

    return this.prisma.lane.findFirst({
      where: {
        active: true,
        originCountry: { in: [originCountry] },
        destinationCountry: { in: [destinationCountry] },
        ...(mode ? { mode } : {}),
      },
    });
  }

  private async findActiveRateCard(laneId: string) {
    const now = new Date();
    return this.prisma.rateCard.findFirst({
      where: {
        laneId,
        validFrom: { lte: now },
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
      orderBy: { validFrom: 'desc' },
    });
  }

  /**
   * Calculate breakdown of charges
   */
  private calculateBreakdown(
    chargeableWeight: number,
    declaredValue?: number,
    rates?: {
      baseRatePerKg: number;
      minimumCharge: number;
      fuelSurchargePct: number;
    },
  ): QuoteBreakdown {
    const ratePerKg = rates?.baseRatePerKg ?? this.BASE_RATE_CAD_PER_KG;
    const fuelPct = rates?.fuelSurchargePct ?? this.FUEL_SURCHARGE_PERCENT;

    // 1. Base charge: chargeable weight x rate, honouring a minimum
    let baseCharge = chargeableWeight * ratePerKg;
    if (rates && baseCharge < rates.minimumCharge) {
      baseCharge = rates.minimumCharge;
    }

    // 2. Fuel surcharge: % of base charge
    const fuelSurcharge = baseCharge * fuelPct;

    // 3. Insurance: either based on declared value or per-kg rate
    const insurance = declaredValue
      ? declaredValue * this.INSURANCE_PERCENT // 0.3% of value
      : Math.max(
          chargeableWeight * this.INSURANCE_BASE_PER_KG,
          5,
        ); // Min 5 CAD

    // 4. Total in CAD
    const total = baseCharge + fuelSurcharge + insurance;

    return { baseCharge, fuelSurcharge, insurance, total };
  }

  /**
   * Convert CAD to UGX using current exchange rate
   */
  public convertCADToUGX(cadAmount: number): number {
    return cadAmount * this.getExchangeRate();
  }

  /**
   * Convert UGX to CAD
   */
  public convertUGXToCAD(ugxAmount: number): number {
    return ugxAmount / this.getExchangeRate();
  }

  /**
   * Get current exchange rate
   */
  public getExchangeRate(): number {
    const configured = Number(
      this.configService.get<string>('CAD_TO_UGX_RATE') || '',
    );
    return Number.isFinite(configured) && configured > 0
      ? configured
      : this.CAD_TO_UGX_DEFAULT;
  }

  /**
   * Record the applied CAD/UGX rate once per day (idempotent).
   */
  private async recordRateHistory(rate: number): Promise<void> {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const existing = await this.prisma.rateHistory.findFirst({
        where: { pair: 'CAD_UGX', createdAt: { gte: startOfDay } },
      });

      if (!existing) {
        await this.prisma.rateHistory.create({
          data: { pair: 'CAD_UGX', rate, source: 'pricing_service' },
        });
      }
    } catch (error) {
      // Rate history must never block quoting
      this.logger.warn(`Failed to record rate history: ${error}`);
    }
  }

  /**
   * Validate quote pricing (useful for integrity checks)
   */
  public validateQuotePrice(
    weight: number,
    cadPrice: number,
    declaredValue?: number,
  ): boolean {
    // Legacy flat-rate validation (no lane context available)
    const baseCharge = weight * this.BASE_RATE_CAD_PER_KG;
    const fuelSurcharge = baseCharge * this.FUEL_SURCHARGE_PERCENT;
    const insurance = declaredValue
      ? declaredValue * this.INSURANCE_PERCENT
      : Math.max(weight * this.INSURANCE_BASE_PER_KG, 5);
    const calculated = baseCharge + fuelSurcharge + insurance;
    // Allow 1 cent variance for rounding
    return Math.abs(calculated - cadPrice) <= 0.01;
  }

  private round2(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
