import { describe, expect, it } from 'vitest';
import type { Facts } from './brief.types.js';
import { findFlags } from './find-flags.js';

const quietDay: Facts = {
  closePaise: 10_000,
  dayChangePercent: 0,
  volumeRatio: 1,
  high20Paise: 11_000,
  low20Paise: 9_000,
};
const labels = (change: Partial<Facts>) =>
  findFlags({ ...quietDay, ...change }).map((flag) => flag.label);

describe('findFlags', () => {
  it('returns nothing on a quiet day', () => {
    expect(labels({})).toEqual([]);
  });

  it.each([
    [5, ['Large move']],
    [-5, ['Large move']],
    [4.999, ['Notable move']],
    [-4.999, ['Notable move']],
    [2, ['Notable move']],
    [-2, ['Notable move']],
    [1.999, []],
    [-1.999, []],
  ])('day change of %s% gives %j', (dayChangePercent, expected) => {
    expect(labels({ dayChangePercent })).toEqual(expected);
  });

  it.each([
    [2, ['Volume spike']],
    [1.999, []],
  ])('volume ratio of %s gives %j', (volumeRatio, expected) => {
    expect(labels({ volumeRatio })).toEqual(expected);
  });

  it.each([
    [11_001, ['New 20-day high']],
    [11_000, []],
    [9_000, []],
    [8_999, ['New 20-day low']],
  ])('close of %s paise gives %j', (closePaise, expected) => {
    expect(labels({ closePaise })).toEqual(expected);
  });

  it('gives several flags with their levels', () => {
    expect(findFlags({ ...quietDay, dayChangePercent: 6, volumeRatio: 3, closePaise: 12_000 })).toEqual([
      { label: 'Large move', level: 'critical' },
      { label: 'Volume spike', level: 'caution' },
      { label: 'New 20-day high', level: 'info' },
    ]);
  });
});
