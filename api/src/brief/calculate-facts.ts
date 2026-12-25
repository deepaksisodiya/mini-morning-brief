import type { DailyPrice, Facts } from './brief.types.js';

/** `previousDays` are the 20 trading days before `today`, oldest first. */
export function calculateFacts(today: DailyPrice, previousDays: DailyPrice[]): Facts {
  const yesterday = previousDays.at(-1);
  if (!yesterday) throw new Error('calculateFacts needs at least one previous day');

  const closes = previousDays.map((day) => day.closePaise);
  const totalVolume = previousDays.reduce((total, day) => total + day.volume, 0);

  // Multiplying whole numbers before the single division keeps exact 2%, 5% and 2.0 results exact.
  return {
    closePaise: today.closePaise,
    dayChangePercent: ((today.closePaise - yesterday.closePaise) * 100) / yesterday.closePaise,
    volumeRatio: (today.volume * previousDays.length) / totalVolume,
    high20Paise: Math.max(...closes),
    low20Paise: Math.min(...closes),
  };
}
