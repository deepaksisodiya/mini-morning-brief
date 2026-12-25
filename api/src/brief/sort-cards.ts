import type { BriefCard, FlagLevel } from './brief.types.js';

const LEVEL_RANK: Record<FlagLevel, number> = { critical: 0, caution: 1, info: 2 };
const NO_FLAGS_RANK = 3;
const UNAVAILABLE_RANK = 4;

/** Highest flag level first, then largest day change, then symbol so ties are always stable. */
export function sortCards(cards: BriefCard[]): BriefCard[] {
  return cards.toSorted(
    (a, b) =>
      rank(a) - rank(b) || moveSize(b) - moveSize(a) || a.symbol.localeCompare(b.symbol),
  );
}

function rank(card: BriefCard): number {
  if (card.status !== 'ready') return UNAVAILABLE_RANK;
  return Math.min(NO_FLAGS_RANK, ...card.flags.map((flag) => LEVEL_RANK[flag.level]));
}

function moveSize(card: BriefCard): number {
  return card.facts ? Math.abs(card.facts.dayChangePercent) : 0;
}
