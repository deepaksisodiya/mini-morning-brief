import type { BriefCard, Stock } from './brief.types.js';
import { calculateFacts } from './calculate-facts.js';
import { findFlags } from './find-flags.js';
import { sortCards } from './sort-cards.js';
import { writeSentence } from './write-sentence.js';

const PREVIOUS_DAYS = 20;

export function buildBrief(stocks: Stock[], briefDate: string): BriefCard[] {
  return sortCards(stocks.map((stock) => buildCard(stock, briefDate)));
}

function buildCard({ symbol, name, sector, prices }: Stock, briefDate: string): BriefCard {
  const days = prices
    .filter((day) => day.date <= briefDate)
    .toSorted((a, b) => a.date.localeCompare(b.date));
  const today = days.at(-1);

  if (today?.date !== briefDate) {
    const sentence = 'No data for this date';
    return { symbol, name, sector, status: 'no_data', facts: null, flags: [], sentence };
  }

  const previousDays = days.slice(0, -1).slice(-PREVIOUS_DAYS);
  if (previousDays.length < PREVIOUS_DAYS) {
    const sentence = 'Not enough history';
    return { symbol, name, sector, status: 'not_enough_history', facts: null, flags: [], sentence };
  }

  const facts = calculateFacts(today, previousDays);
  return {
    symbol,
    name,
    sector,
    status: 'ready',
    facts,
    flags: findFlags(facts),
    sentence: writeSentence(symbol, facts),
  };
}
