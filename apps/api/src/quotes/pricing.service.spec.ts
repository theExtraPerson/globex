import { PricingService } from './pricing.service';
import {
  DEFAULT_BASE_RATE_CAD_PER_KG,
  DEFAULT_FUEL_SURCHARGE_PCT,
  DEFAULT_DIM_DIVISOR,
  DEFAULT_CAD_TO_UGX,
} from '../common/domain';

describe('PricingService', () => {
  let service: PricingService;
  let prisma: any;
  let configGet: jest.Mock;

  beforeEach(() => {
    prisma = {
      lane: { findFirst: jest.fn().mockResolvedValue(null) },
      rateCard: { findFirst: jest.fn().mockResolvedValue(null) },
      rateHistory: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({}),
      },
    };
    configGet = jest.fn().mockReturnValue(undefined);
    service = new PricingService({ get: configGet } as any, prisma as any);
  });

  describe('calculateChargeableWeight', () => {
    it('returns actual weight when no dimensions provided', () => {
      expect(service.calculateChargeableWeight(42)).toBe(42);
      expect(service.calculateChargeableWeight(42, null)).toBe(42);
    });

    it('uses volumetric weight when it exceeds actual (L*W*H/5000)', () => {
      // 100x80x60 = 480000 / 5000 = 96 kg > 40 kg actual
      expect(service.calculateChargeableWeight(40, '100x80x60 cm')).toBe(96);
    });

    it('keeps actual weight when heavier than volumetric', () => {
      // 50x40x30 = 60000 / 5000 = 12 kg < 80 kg actual
      expect(service.calculateChargeableWeight(80, '50x40x30')).toBe(80);
    });

    it('honours a custom dim divisor from the rate card', () => {
      // 100x80x60 = 480000 / 6000 = 80 kg
      expect(service.calculateChargeableWeight(40, '100x80x60', 6000)).toBe(80);
    });

    it('parses unicode multiplication sign and junk strings', () => {
      expect(service.calculateChargeableWeight(10, '100×100×100 cm')).toBe(200);
      expect(service.calculateChargeableWeight(10, 'not-dimensions')).toBe(10);
    });

    it('defaults to the shared DIM divisor constant', () => {
      expect(DEFAULT_DIM_DIVISOR).toBe(5000);
      // 50x50x50 = 125000 / 5000 = 25
      expect(service.calculateChargeableWeight(1, '50x50x50')).toBe(25);
    });
  });

  describe('calculateQuote — lane fallback', () => {
    it('falls back to the flat CAD/kg rate when no lane matches', async () => {
      prisma.lane.findFirst.mockResolvedValue(null);

      const result = await service.calculateQuote({
        weight: 10,
        origin: 'Toronto, CA',
        destination: 'Kampala, UG',
      });

      expect(prisma.lane.findFirst).toHaveBeenCalled(); // lane lookup ran but found nothing
      expect(result.laneId).toBeUndefined();
      expect(result.rateCardId).toBeUndefined();
      // base = 10 * 14 = 140, fuel = 7, insurance = max(5, 5) = 5 -> 152
      expect(result.breakdown.baseCharge).toBe(10 * DEFAULT_BASE_RATE_CAD_PER_KG);
      expect(result.breakdown.fuelSurcharge).toBeCloseTo(
        10 * DEFAULT_BASE_RATE_CAD_PER_KG * DEFAULT_FUEL_SURCHARGE_PCT,
        2,
      );
      expect(result.cadPrice).toBe(152);
      expect(result.exchangeRate).toBe(DEFAULT_CAD_TO_UGX);
      expect(result.ugxPrice).toBe(152 * DEFAULT_CAD_TO_UGX);
    });

    it('looks up the lane by extracted countries when origin/destination given', async () => {
      prisma.lane.findFirst.mockResolvedValue(null);

      await service.calculateQuote({
        weight: 5,
        origin: 'Toronto, CA',
        destination: 'Kampala, Uganda',
        mode: 'SEA_FREIGHT' as any,
      });

      expect(prisma.lane.findFirst).toHaveBeenCalledWith({
        where: {
          active: true,
          originCountry: { in: ['CA'] },
          destinationCountry: { in: ['UGANDA'] },
          mode: 'SEA_FREIGHT',
        },
      });
    });

    it('applies lane rate card: base rate, minimum charge, fuel pct and dim divisor', async () => {
      prisma.lane.findFirst.mockResolvedValue({ id: 'lane-1' });
      prisma.rateCard.findFirst.mockResolvedValue({
        id: 'rc-1',
        baseRatePerKg: '8.00',
        minimumCharge: '50.00',
        fuelSurchargePct: '0.1000',
        dimDivisor: 6000,
      });

      // chargeable = max(2, 120x100x100/6000 = 200) = 200 -> base = 200*8 = 1600
      const result = await service.calculateQuote({
        weight: 2,
        dimensions: '120x100x100',
        origin: 'Toronto, CA',
        destination: 'Kampala, UG',
      });

      expect(result.laneId).toBe('lane-1');
      expect(result.rateCardId).toBe('rc-1');
      expect(result.chargeableWeight).toBe(200);
      expect(result.breakdown.baseCharge).toBe(1600);
      expect(result.breakdown.fuelSurcharge).toBe(160);
      expect(result.cadPrice).toBeCloseTo(1600 + 160 + Math.max(200 * 0.5, 5), 2);
    });

    it('honours the minimum charge for light shipments', async () => {
      prisma.lane.findFirst.mockResolvedValue({ id: 'lane-1' });
      prisma.rateCard.findFirst.mockResolvedValue({
        id: 'rc-1',
        baseRatePerKg: '2.00',
        minimumCharge: '75.00',
        fuelSurchargePct: '0.0500',
        dimDivisor: 5000,
      });

      // 1kg -> base would be 2, minimum kicks in at 75
      const result = await service.calculateQuote({
        weight: 1,
        origin: 'Toronto, CA',
        destination: 'Kampala, UG',
      });

      expect(result.breakdown.baseCharge).toBe(75);
      expect(result.breakdown.fuelSurcharge).toBe(3.75);
    });

    it('charges insurance on declared value when provided', async () => {
      const result = await service.calculateQuote({
        weight: 10,
        declaredValue: 1000,
      });
      expect(result.breakdown.insurance).toBe(3); // 0.3% of 1000
    });

    it('records the exchange rate history once (idempotent per day)', async () => {
      await service.calculateQuote({ weight: 10 });
      expect(prisma.rateHistory.create).toHaveBeenCalledWith({
        data: { pair: 'CAD_UGX', rate: DEFAULT_CAD_TO_UGX, source: 'pricing_service' },
      });

      prisma.rateHistory.findFirst.mockResolvedValue({ id: 'rh-1' });
      await service.calculateQuote({ weight: 10 });
      expect(prisma.rateHistory.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('getExchangeRate', () => {
    it('uses the configured CAD_TO_UGX_RATE when valid', () => {
      configGet.mockImplementation((key: string) =>
        key === 'CAD_TO_UGX_RATE' ? '4100' : undefined,
      );
      expect(service.getExchangeRate()).toBe(4100);
      expect(service.convertCADToUGX(2)).toBe(8200);
      expect(service.convertUGXToCAD(8200)).toBe(2);
    });

    it('falls back to the default when unset or invalid', () => {
      configGet.mockReturnValue('garbage');
      expect(service.getExchangeRate()).toBe(DEFAULT_CAD_TO_UGX);
    });
  });

  describe('validateQuotePrice', () => {
    it('accepts a correctly computed legacy flat price and rejects tampering', () => {
      const valid = service.validateQuotePrice(10, 152);
      expect(valid).toBe(true);
      expect(service.validateQuotePrice(10, 999)).toBe(false);
    });
  });
});
