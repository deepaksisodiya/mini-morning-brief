import 'server-only';

export interface Instrument {
  symbol: string;
  name: string;
  sector: string;
}

export interface Flag {
  label: string;
  level: 'critical' | 'caution' | 'info';
}

export interface Facts {
  close: number;
  dayChangePercent: number;
  volumeRatio: number;
  high20: number;
  low20: number;
}

export interface BriefCard extends Instrument {
  status: 'ready' | 'not_enough_history' | 'no_data';
  facts: Facts | null;
  flags: Flag[];
  sentence: string;
}

export interface Brief {
  date: string;
  cards: BriefCard[];
}

export class ApiError extends Error {}

export const getBrief = () => request<Brief>('/brief');
export const getInstruments = () => request<Instrument[]>('/instruments');
export const getWatchlist = () => request<Instrument[]>('/watchlist');

export async function addToWatchlist(symbol: string): Promise<void> {
  await request('/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol }),
  });
}

export async function removeFromWatchlist(symbol: string): Promise<void> {
  await request(`/watchlist/${encodeURIComponent(symbol)}`, { method: 'DELETE' });
}

async function request<Result>(path: string, options?: RequestInit): Promise<Result> {
  const baseUrl = process.env.API_URL ?? 'http://localhost:3001';
  // no-store: a brief must never show an old watchlist or old prices.
  const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store', ...options });
  const text = await response.text();

  if (!response.ok) throw new ApiError(readMessage(text) ?? `The API returned ${response.status}`);
  return (text ? JSON.parse(text) : undefined) as Result;
}

function readMessage(text: string): string | undefined {
  try {
    const { message } = JSON.parse(text) as { message?: unknown };
    return typeof message === 'string' ? message : undefined;
  } catch {
    return undefined;
  }
}
