import type { Facts } from '@/lib/api';

/** Shows where the close sits against the previous 20-day range. New highs and lows fall outside the bar. */
export function RangeTrack({ facts }: { facts: Facts }) {
  const start = Math.min(facts.low20, facts.close);
  const end = Math.max(facts.high20, facts.close);
  const position = (price: number) => (end === start ? 50 : ((price - start) / (end - start)) * 100);

  return (
    // Hidden from screen readers because the same numbers are listed as text below it.
    <div className="track" aria-hidden="true">
      <span
        className="track-range"
        style={{ left: `${position(facts.low20)}%`, right: `${100 - position(facts.high20)}%` }}
      />
      <span className="track-close" style={{ left: `${position(facts.close)}%` }} />
    </div>
  );
}
