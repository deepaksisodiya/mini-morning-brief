import type { Metadata } from 'next';
import { WatchlistButton } from '@/components/watchlist-button';
import { getInstruments, getWatchlist } from '@/lib/api';

export const metadata: Metadata = { title: 'Watchlist – Mini Morning Brief' };

export default async function WatchlistPage() {
  const [instruments, watchlist] = await Promise.all([getInstruments(), getWatchlist()]);
  const watched = new Set(watchlist.map((instrument) => instrument.symbol));

  return (
    <>
      <h1>Watchlist</h1>
      <p className="summary">
        You follow {watched.size} of {instruments.length} stocks.
      </p>
      <ul className="stock-list">
        {instruments.map(({ symbol, name, sector }) => (
          <li key={symbol}>
            <div>
              <h2>{symbol}</h2>
              <p className="muted">
                {name}, {sector}
              </p>
            </div>
            <WatchlistButton symbol={symbol} isWatched={watched.has(symbol)} />
          </li>
        ))}
      </ul>
    </>
  );
}
