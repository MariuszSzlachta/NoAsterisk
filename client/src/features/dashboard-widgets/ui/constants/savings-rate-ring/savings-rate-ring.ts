interface SavingsRateRingConfig {
  readonly size: number;
  readonly strokeWidth: number;
  readonly radius: number;
  readonly circumference: number;
}

export const SAVINGS_RATE_RING_CONFIG: SavingsRateRingConfig = {
  size: 160,
  strokeWidth: 12,
  radius: (160 - 12) / 2,
  circumference: 2 * Math.PI * ((160 - 12) / 2),
};
