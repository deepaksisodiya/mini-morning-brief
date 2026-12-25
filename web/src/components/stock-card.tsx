import type { BriefCard, Facts } from '@/lib/api';
import { formatChange, formatPrice, formatRatio } from '@/lib/format';
import { RangeTrack } from './range-track';

export function StockCard({ card }: { card: BriefCard }) {
  return (
    <article className="card">
      <header className="card-header">
        <div>
          <h2>{card.symbol}</h2>
          <p className="muted">
            {card.name}, {card.sector}
          </p>
        </div>
        {card.facts && (
          <p className="price">
            <span className="visually-hidden">Day change</span>
            <strong>{formatChange(card.facts.dayChangePercent)}</strong>
            <span className="visually-hidden">Close</span>
            <span>{formatPrice(card.facts.close)}</span>
          </p>
        )}
      </header>
      {card.flags.length > 0 && (
        <ul className="flags" aria-label="Flags">
          {card.flags.map((flag) => (
            <li key={flag.label} className={`flag flag-${flag.level}`}>
              {flag.label}
            </li>
          ))}
        </ul>
      )}
      <p>{card.sentence}</p>
      {card.facts && <FactList facts={card.facts} />}
    </article>
  );
}

function FactList({ facts }: { facts: Facts }) {
  return (
    <>
      <RangeTrack facts={facts} />
      <dl className="facts">
        <div>
          <dt>20-day low</dt>
          <dd>{formatPrice(facts.low20)}</dd>
        </div>
        <div>
          <dt>Volume ratio</dt>
          <dd>{formatRatio(facts.volumeRatio)}</dd>
        </div>
        <div>
          <dt>20-day high</dt>
          <dd>{formatPrice(facts.high20)}</dd>
        </div>
      </dl>
    </>
  );
}
