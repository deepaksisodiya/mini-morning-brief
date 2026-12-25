import { describe, expect, it } from 'vitest';
import type { DailyPrice } from './brief.types.js';
import { calculateFacts } from './calculate-facts.js';

const day = (closePaise: number, volume = 100): DailyPrice => ({
  date: '2026-12-01',
  closePaise,
  volume,
});

describe('calculateFacts', () => {
  it('calculates every fact from the previous days', () => {
    const facts = calculateFacts(day(10_300, 450), [day(9_000, 100), day(12_000, 200), day(10_000, 150)]);
    expect(facts).toEqual({
      closePaise: 10_300,
      dayChangePercent: 3,
      volumeRatio: 3,
      high20Paise: 12_000,
      low20Paise: 9_000,
    });
  });

  it('gives a negative change when the price falls', () => {
    expect(calculateFacts(day(9_500), [day(10_000)]).dayChangePercent).toBe(-5);
  });

  it('gives exactly 5% at every price where 5% is a whole number of paise', () => {
    for (let previous = 20; previous <= 500_000; previous += 20) {
      const facts = calculateFacts(day(previous + previous / 20), [day(previous)]);
      expect(facts.dayChangePercent).toBe(5);
    }
  });
});
