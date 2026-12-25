import Link from 'next/link';
import { StockCard } from '@/components/stock-card';
import { getBrief } from '@/lib/api';
import { formatDate } from '@/lib/format';

export default async function BriefPage() {
  const { date, cards } = await getBrief();
  const flagged = cards.filter((card) => card.flags.length > 0).length;

  return (
    <>
      <h1>Data as of {formatDate(date)}</h1>
      {cards.length === 0 ? (
        <div className="notice">
          <p>Your watchlist is empty. Add a stock to see its brief here.</p>
          <Link className="button" href="/watchlist">
            Choose stocks
          </Link>
        </div>
      ) : (
        <>
          <p className="summary">
            {flagged} of {cards.length} {cards.length === 1 ? 'stock has' : 'stocks have'} flags.
          </p>
          <ol className="cards">
            {cards.map((card) => (
              <li key={card.symbol}>
                <StockCard card={card} />
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
