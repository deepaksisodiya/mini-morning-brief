export type FlagLevel = 'critical' | 'caution' | 'info';

export interface Flag {
  label: string;
  level: FlagLevel;
}

export interface DailyPrice {
  /** YYYY-MM-DD, so dates sort correctly as text. */
  date: string;
  /** Whole paise, because decimal rupees can be slightly wrong in JavaScript arithmetic. */
  closePaise: number;
  volume: number;
}

export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  prices: DailyPrice[];
}

export interface Facts {
  closePaise: number;
  dayChangePercent: number;
  volumeRatio: number;
  high20Paise: number;
  low20Paise: number;
}

interface CardBase {
  symbol: string;
  name: string;
  sector: string;
  flags: Flag[];
  sentence: string;
}

export interface ReadyCard extends CardBase {
  status: 'ready';
  facts: Facts;
}

export interface UnavailableCard extends CardBase {
  status: 'not_enough_history' | 'no_data';
  facts: null;
}

export type BriefCard = ReadyCard | UnavailableCard;
