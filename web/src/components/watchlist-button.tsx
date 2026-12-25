'use client';

import { useActionState } from 'react';
import { changeWatchlist } from '@/app/watchlist/actions';

export function WatchlistButton({ symbol, isWatched }: { symbol: string; isWatched: boolean }) {
  const change = isWatched ? 'remove' : 'add';
  const [error, submit, isPending] = useActionState(() => changeWatchlist(symbol, change), null);
  const label = isWatched ? 'Remove' : 'Add';

  return (
    <form action={submit}>
      <button
        className={isWatched ? 'button button-quiet' : 'button'}
        disabled={isPending}
        aria-label={`${label} ${symbol}`}
      >
        {label}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
