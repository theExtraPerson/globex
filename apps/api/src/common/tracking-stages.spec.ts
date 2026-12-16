import {
  TRACKING_STAGES,
  TRACKING_SEQUENCE,
  getTrackingProgress,
  getTrackingStage,
  getTrackingStageLabel,
} from './tracking-stages';

describe('tracking stages', () => {
  const dbStatuses = [
    'PENDING',
    'CONFIRMED',
    'PACKED',
    'DISPATCHED',
    'IN_TRANSIT',
    'CUSTOMS_CLEARANCE',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ];

  it('exposes 10 customer-facing stages', () => {
    expect(TRACKING_STAGES).toHaveLength(10);
    expect(TRACKING_SEQUENCE).toHaveLength(8);
  });

  it('maps every database status onto a stage', () => {
    for (const status of dbStatuses) {
      const stage = getTrackingStage(status);
      expect(stage).toBeDefined();
      expect(stage.label.length).toBeGreaterThan(0);
    }
  });

  it('refines IN_TRANSIT into an arrival stage when asked', () => {
    expect(getTrackingStageLabel('IN_TRANSIT')).toBe('In Transit');
    expect(getTrackingStageLabel('IN_TRANSIT', { arrivedDestination: true })).toBe(
      'Arrived Destination',
    );
  });

  it('keeps cancellation as a terminal branch with zero progress', () => {
    expect(getTrackingStage('CANCELLED').terminal).toBe(true);
    expect(getTrackingProgress('CANCELLED')).toBe(0);
  });

  it('reports monotonic progress along the sequence', () => {
    expect(getTrackingProgress('PENDING')).toBe(11);
    expect(getTrackingProgress('OUT_FOR_DELIVERY')).toBe(89);
    expect(getTrackingProgress('DELIVERED')).toBe(100);
    expect(getTrackingProgress('DISPATCHED')).toBeGreaterThan(
      getTrackingProgress('PACKED'),
    );
  });

  it('falls back to the first stage for unknown statuses', () => {
    expect(getTrackingStageLabel('SOMETHING_ELSE')).toBe('Booking Received');
    expect(getTrackingStageLabel(null)).toBe('Booking Received');
  });
});
