import { describe, expect, it } from 'vitest';

import {
  computeDelta,
  computeTrend,
} from '#features/analytics/model/compute-delta';
import { getDateRange } from '#features/analytics/model/date-range';

describe('getDateRange', () => {
  it('returns 30-day range for 1m period', () => {
    const { from, to } = getDateRange('1m');
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const diffDays = Math.round(
      (toDate.getTime() - fromDate.getTime()) / 86_400_000,
    );
    expect(diffDays).toBe(30);
  });

  it('returns 90-day range for 3m period', () => {
    const { from, to } = getDateRange('3m');
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const diffDays = Math.round(
      (toDate.getTime() - fromDate.getTime()) / 86_400_000,
    );
    expect(diffDays).toBe(90);
  });

  it('returns ytd range starting Jan 1', () => {
    const { from } = getDateRange('ytd');
    const year = new Date().getFullYear();
    expect(from).toBe(`${String(year)}-01-01`);
  });

  it('returns ISO date strings', () => {
    const { from, to } = getDateRange('6m');
    expect(from).toHaveLength(10);
    expect(from.slice(4, 5)).toBe('-');
    expect(from.slice(7, 8)).toBe('-');
    expect(Number.isNaN(Date.parse(`${from}T00:00:00`))).toBe(false);
    expect(to).toHaveLength(10);
    expect(to.slice(4, 5)).toBe('-');
    expect(to.slice(7, 8)).toBe('-');
    expect(Number.isNaN(Date.parse(`${to}T00:00:00`))).toBe(false);
  });
});

describe('computeDelta', () => {
  it('computes positive delta', () => {
    expect(computeDelta(125, 100)).toBe('+25,0%');
  });

  it('computes negative delta', () => {
    expect(computeDelta(80, 100)).toBe('-20,0%');
  });

  it('returns "0,0%" when both values are zero', () => {
    expect(computeDelta(0, 0)).toBe('0,0%');
  });

  it('returns "+∞" when previous is zero but current is not', () => {
    expect(computeDelta(100, 0)).toBe('+∞');
  });

  it('handles negative previous values', () => {
    expect(computeDelta(-50, -100)).toBe('+50,0%');
  });
});

describe('computeTrend', () => {
  it('returns "up" when current > previous', () => {
    expect(computeTrend(100, 80)).toBe('up');
  });

  it('returns "down" when current < previous', () => {
    expect(computeTrend(80, 100)).toBe('down');
  });

  it('returns "neutral" when equal', () => {
    expect(computeTrend(100, 100)).toBe('neutral');
  });
});
