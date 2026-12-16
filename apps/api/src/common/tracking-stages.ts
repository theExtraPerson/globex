/**
 * Customer-facing tracking stages.
 *
 * The database keeps 9 `ShipmentStatus` values (no enum migration). Customers
 * see 10 stages: the `IN_TRANSIT` status is split into "In Transit" and
 * "Arrived Destination" using an explicit refinement flag, and cancellation is
 * modelled as a terminal branch rather than a step in the sequence.
 *
 * Mirrored for the frontends in src/constants/trackingStages.ts (customer) and
 * apps/admin/src/constants/trackingStages.ts (admin) - keep all three in sync.
 */

export type ShipmentStatusValue =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'CUSTOMS_CLEARANCE'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface TrackingStage {
  /** Stable machine key (safe to persist / compare). */
  key: string;
  /** Customer-facing label. */
  label: string;
  /** Compact label for table cells and chips. */
  shortLabel: string;
  /** DB statuses that land on this stage. */
  statuses: ShipmentStatusValue[];
  /** One-line customer-facing explanation. */
  description: string;
  /** Terminal stages are not part of the linear progress sequence. */
  terminal?: boolean;
}

export interface TrackingStageOptions {
  /**
   * Refines `IN_TRANSIT` into the later "Arrived Destination" stage once the
   * cargo has reached the destination country (e.g. an event is recorded there).
   */
  arrivedDestination?: boolean;
}

export const TRACKING_STAGES: TrackingStage[] = [
  {
    key: 'BOOKING_RECEIVED',
    label: 'Booking Received',
    shortLabel: 'Received',
    statuses: ['PENDING'],
    description: 'We have received your booking and are preparing your quote.',
  },
  {
    key: 'BOOKING_CONFIRMED',
    label: 'Booking Confirmed',
    shortLabel: 'Confirmed',
    statuses: ['CONFIRMED'],
    description: 'Your booking is confirmed and cargo intake is scheduled.',
  },
  {
    key: 'CARGO_PACKED',
    label: 'Cargo Packed',
    shortLabel: 'Packed',
    statuses: ['PACKED'],
    description: 'Your cargo has been packed, weighed and documented.',
  },
  {
    key: 'DEPARTED_ORIGIN',
    label: 'Departed Origin',
    shortLabel: 'Departed',
    statuses: ['DISPATCHED'],
    description: 'Your cargo has left the origin warehouse and is on its way.',
  },
  {
    key: 'IN_TRANSIT',
    label: 'In Transit',
    shortLabel: 'In Transit',
    statuses: ['IN_TRANSIT'],
    description: 'Your cargo is moving along the planned route.',
  },
  {
    key: 'ARRIVED_DESTINATION',
    label: 'Arrived Destination',
    shortLabel: 'Arrived',
    statuses: ['IN_TRANSIT'],
    description: 'Your cargo has arrived in the destination country.',
  },
  {
    key: 'CUSTOMS_CLEARANCE',
    label: 'Customs Clearance',
    shortLabel: 'Customs',
    statuses: ['CUSTOMS_CLEARANCE'],
    description: 'Your cargo is being cleared by customs authorities.',
  },
  {
    key: 'OUT_FOR_DELIVERY',
    label: 'Out for Delivery',
    shortLabel: 'Out for Delivery',
    statuses: ['OUT_FOR_DELIVERY'],
    description: 'A courier is on the way to the delivery address.',
  },
  {
    key: 'DELIVERED',
    label: 'Delivered',
    shortLabel: 'Delivered',
    statuses: ['DELIVERED'],
    description: 'Your cargo has been delivered and signed for.',
    terminal: true,
  },
  {
    key: 'CANCELLED',
    label: 'Cancelled',
    shortLabel: 'Cancelled',
    statuses: ['CANCELLED'],
    description: 'This shipment was cancelled. Contact support for details.',
    terminal: true,
  },
];

/** Linear progress sequence (everything except DELIVERED / CANCELLED). */
export const TRACKING_SEQUENCE: TrackingStage[] = TRACKING_STAGES.filter(
  (stage) => !stage.terminal,
);

const STAGE_BY_KEY: Record<string, TrackingStage> = TRACKING_STAGES.reduce(
  (acc, stage) => {
    acc[stage.key] = stage;
    return acc;
  },
  {} as Record<string, TrackingStage>,
);

const normaliseStatus = (status?: string | null): ShipmentStatusValue | null => {
  if (!status) return null;
  const upper = String(status).toUpperCase();
  return TRACKING_STAGES.some((stage) => stage.statuses.includes(upper as ShipmentStatusValue))
    ? (upper as ShipmentStatusValue)
    : null;
};

/** Resolve the customer-facing stage for a database status. */
export const getTrackingStage = (
  status?: string | null,
  options?: TrackingStageOptions,
): TrackingStage => {
  const normalised = normaliseStatus(status);
  if (!normalised) return STAGE_BY_KEY.BOOKING_RECEIVED;

  if (normalised === 'IN_TRANSIT' && options?.arrivedDestination) {
    return STAGE_BY_KEY.ARRIVED_DESTINATION;
  }

  const match = TRACKING_STAGES.find((stage) => stage.statuses.includes(normalised));
  return match ?? STAGE_BY_KEY.BOOKING_RECEIVED;
};

/** Customer-facing label for a database status. */
export const getTrackingStageLabel = (
  status?: string | null,
  options?: TrackingStageOptions,
): string => getTrackingStage(status, options).label;

/** Short customer-facing label for a database status. */
export const getTrackingStageShortLabel = (
  status?: string | null,
  options?: TrackingStageOptions,
): string => getTrackingStage(status, options).shortLabel;

/** Position of the stage inside `TRACKING_SEQUENCE`, or -1 for terminal stages. */
export const getTrackingStageIndex = (
  status?: string | null,
  options?: TrackingStageOptions,
): number => {
  const stage = getTrackingStage(status, options);
  return TRACKING_SEQUENCE.findIndex((entry) => entry.key === stage.key);
};

/**
 * Progress through the delivery sequence as a percentage (0-100).
 * Cancelled shipments report 0 and should be rendered with a dedicated banner.
 */
export const getTrackingProgress = (
  status?: string | null,
  options?: TrackingStageOptions,
): number => {
  if (normaliseStatus(status) === 'CANCELLED') return 0;
  if (normaliseStatus(status) === 'DELIVERED') return 100;

  const index = getTrackingStageIndex(status, options);
  if (index < 0) return 0;

  // (index + 1) over (stages + 1) keeps OUT_FOR_DELIVERY below 100% so that
  // only DELIVERED reports a completed journey.
  return Math.round(((index + 1) / (TRACKING_SEQUENCE.length + 1)) * 100);
};

/** True when the shipment reached a terminal outcome. */
export const isTerminalTrackingStatus = (status?: string | null): boolean => {
  const stage = getTrackingStage(status);
  return stage.terminal === true;
};
