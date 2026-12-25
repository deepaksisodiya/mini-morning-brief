import { describe, expect, it } from 'vitest';
import type { DailyPrice, Stock } from './brief.types.js';
import { buildBrief } from './build-brief.js';

const BRIEF_DATE = '2026-01-31';

/** Flat prices of ₹100 on consecutive days, ending on the brief date with the given close. */
function stock(symbol: string, lastClosePaise: number, days = 21): Stock {
  const prices: DailyPrice[] = Array.from({ length: days }, (_, index) => ({
    date: `2026-01-${String(31 - index).padStart(2, '0')}`,
    closePaise: index === 0 ? lastClosePaise : 10_000,
    volume: 100,
  }));
  return { symbol, name: symbol, sector: 'IT', prices };
}
const only = (item: Stock, date = BRIEF_DATE) => buildBrief([item], date)[0]!;

describe('buildBrief history rules', () => {
  it('is ready with exactly 21 trading days', () => {
    expect(only(stock('A', 10_000, 21)).status).toBe('ready');
  });

  it('shows "Not enough history" and no flags with 20 trading days', () => {
    expect(only(stock('A', 20_000, 20))).toMatchObject({
      status: 'not_enough_history',
      sentence: 'Not enough history',
      facts: null,
      flags: [],
    });
  });

  it('shows no data when the stock did not trade on the brief date', () => {
    expect(only(stock('A', 10_000), '2026-02-01').status).toBe('no_data');
  });

  it('ignores days after the brief date', () => {
    const item = stock('A', 10_000, 22);
    item.prices[0]!.closePaise = 99_999;
    expect(only(item, '2026-01-30').facts).toMatchObject({ closePaise: 10_000, high20Paise: 10_000 });
  });

  it('ignores days older than the previous 20', () => {
    const item = stock('A', 10_000, 22);
    item.prices[21]!.closePaise = 99_999;
    expect(only(item).facts?.high20Paise).toBe(10_000);
  });

  it('does not depend on the order of the prices', () => {
    const item = stock('A', 10_300);
    expect(only({ ...item, prices: item.prices.toReversed() })).toEqual(only(item));
  });
});

describe('buildBrief ordering', () => {
  it('sorts by flag level, then size of move, with unavailable stocks last', () => {
    // Info: a 1% rise is a new high but too small to be a notable move.
    const inRange = stock('NONE', 10_050);
    inRange.prices[5]!.closePaise = 11_000;
    const cards = buildBrief(
      [
        stock('NEW', 10_000, 5),
        inRange,
        stock('INFO', 10_100),
        stock('CAUTION_UP', 10_300),
        stock('CAUTION_DOWN', 9_600),
        stock('CRITICAL', 10_500),
      ],
      BRIEF_DATE,
    );
    expect(cards.map((card) => card.symbol)).toEqual([
      'CRITICAL', 'CAUTION_DOWN', 'CAUTION_UP', 'INFO', 'NONE', 'NEW',
    ]);
  });

  it('uses the symbol to settle ties', () => {
    const cards = buildBrief([stock('B', 10_300), stock('A', 10_300)], BRIEF_DATE);
    expect(cards.map((card) => card.symbol)).toEqual(['A', 'B']);
  });
});
