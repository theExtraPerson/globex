import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface QuoteBreakdown {
  baseCharge: number; // Weight × base rate
  fuelSurcharge: number; // 5% of base charge
  insurance: number; // Insurance based on value
  total: number; // Total in CAD
}

@Injectable()
export class PricingService {
  // Pricing constants
  private readonly BASE_RATE_CAD_PER_KG = 14; // Base rate: 14 CAD per kg
  private readonly FUEL_SURCHARGE_PERCENT = 0.05; // 5% fuel surcharge
  private readonly INSURANCE_PERCENT = 0.003; // 0.3% of declared value
  private readonly INSURANCE_BASE_PER_KG = 0.5; // If no value declared

  // Currency conversion rates (typically updated daily)
  private readonly CAD_TO_UGX_DEFAULT = 3800; // Default exchange rate

  constructor(private configService: ConfigService) {}

  /**
   * Calculate a complete quote with all charges
   */
  public calculateQuote(
    weight: number,
    declaredValue?: number,
  ): { cadPrice: number; ugxPrice: number; breakdown: QuoteBreakdown } {
    const breakdown = this.calculateBreakdown(weight, declaredValue);
    const cadPrice = breakdown.total;
    const ugxPrice = this.convertCADToUGX(cadPrice);

    return {
      cadPrice: Math.round(cadPrice * 100) / 100, // Round to 2 decimals
      ugxPrice: Math.round(ugxPrice),
      breakdown: {
        baseCharge: Math.round(breakdown.baseCharge * 100) / 100,
        fuelSurcharge: Math.round(breakdown.fuelSurcharge * 100) / 100,
        insurance: Math.round(breakdown.insurance * 100) / 100,
        total: Math.round(breakdown.total * 100) / 100,
      },
    };
  }

  /**
   * Calculate breakdown of charges
   */
  private calculateBreakdown(
    weight: number,
    declaredValue?: number,
  ): QuoteBreakdown {
    // 1. Base charge: weight × rate
    const baseCharge = weight * this.BASE_RATE_CAD_PER_KG;

    // 2. Fuel surcharge: 5% of base charge
    const fuelSurcharge = baseCharge * this.FUEL_SURCHARGE_PERCENT;

    // 3. Insurance: either based on declared value or per-kg rate
    const insurance = declaredValue
      ? declaredValue * this.INSURANCE_PERCENT // 0.3% of value
      : Math.max(weight * this.INSURANCE_BASE_PER_KG, 5); // Min 5 CAD

    // 4. Total in CAD
    const total = baseCharge + fuelSurcharge + insurance;

    return {
      baseCharge,
      fuelSurcharge,
      insurance,
      total,
    };
  }

  /**
   * Convert CAD to UGX using current exchange rate
   */
  public convertCADToUGX(cadAmount: number): number {
    const exchangeRate =
      this.configService.get<number>('CAD_TO_UGX_RATE') ||
      this.CAD_TO_UGX_DEFAULT;
    return cadAmount * exchangeRate;
  }

  /**
   * Convert UGX to CAD
   */
  public convertUGXToCAD(ugxAmount: number): number {
    const exchangeRate =
      this.configService.get<number>('CAD_TO_UGX_RATE') ||
      this.CAD_TO_UGX_DEFAULT;
    return ugxAmount / exchangeRate;
  }

  /**
   * Get current exchange rate
   */
  public getExchangeRate(): number {
    return (
      this.configService.get<number>('CAD_TO_UGX_RATE') ||
      this.CAD_TO_UGX_DEFAULT
    );
  }

  /**
   * Validate quote pricing (useful for integrity checks)
   */
  public validateQuotePrice(
    weight: number,
    cadPrice: number,
    declaredValue?: number,
  ): boolean {
    const calculated = this.calculateQuote(weight, declaredValue);
    // Allow 1 cent variance for rounding
    return Math.abs(calculated.cadPrice - cadPrice) <= 0.01;
  }
}
