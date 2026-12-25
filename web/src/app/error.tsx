'use client';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="notice" role="alert">
      <h1>Market data is unavailable</h1>
      <p>The page could not reach the data service. Wait a few seconds, then try again.</p>
      <button className="button" onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
