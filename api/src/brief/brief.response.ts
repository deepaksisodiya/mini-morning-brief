import type { BriefCard, Facts } from './brief.types.js';

/** Prices are in rupees here. Paise are an internal detail of the engine. */
export interface FactsResponse {
  close: number;
  dayChangePercent: number;
  volumeRatio: number;
  high20: number;
  low20: number;
}

export type CardResponse = Omit<BriefCard, 'facts'> & { facts: FactsResponse | null };

export interface BriefResponse {
  date: string;
  cards: CardResponse[];
}

export function toCardResponse(card: BriefCard): CardResponse {
  return { ...card, facts: card.facts && toFactsResponse(card.facts) };
}

function toFactsResponse(facts: Facts): FactsResponse {
  return {
    close: facts.closePaise / 100,
    dayChangePercent: facts.dayChangePercent,
    volumeRatio: facts.volumeRatio,
    high20: facts.high20Paise / 100,
    low20: facts.low20Paise / 100,
  };
}
