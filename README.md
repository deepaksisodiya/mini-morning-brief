# Mini Morning Brief

A small app that turns end-of-day price data into a short, fact-only brief for each stock on a watchlist. It reports numbers and flags. It never gives advice, targets or predictions.

- **Live app:** https://mini-morning-brief-dun.vercel.app
- **Live API:** https://mini-morning-brief-api-three.vercel.app/brief

## Run it locally

You need Docker with Compose. No `.env` file is required.

```bash
docker compose up --build
```

This starts PostgreSQL, runs the migrations, imports `sample.csv`, then starts the API and the web app.

- Web app: http://localhost:3000
- API: http://localhost:3001

The watchlist starts empty, so add a few stocks on the Watchlist page first. To change the database name or password, copy `.env.example` to `.env`. To start again with an empty database, run `docker compose down -v`.

### Tests

```bash
cd api && npm ci && npm test
```

```bash
cd importer
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest
```

### Run the import again

```bash
docker compose run --rm import
```

## Where things live

| Folder | What it does |
|---|---|
| `importer/` | Python import. `price_rows.py` checks rows, `import_prices.py` saves them |
| `api/migrations/` | Database schema as SQL migrations |
| `api/src/brief/` | Brief engine: `calculate-facts`, `find-flags`, `write-sentence`, `sort-cards`, joined by `build-brief` |
| `api/src/watchlist/`, `api/src/instruments/` | The other endpoints |
| `web/src/` | Next.js pages and components |

The web app calls the API from its server, and the API reads PostgreSQL. All rules live in the brief engine, which has no database or web code.

## API

| Request | Success | Errors |
|---|---|---|
| `GET /instruments` | 200 | |
| `GET /watchlist` | 200 | |
| `POST /watchlist` with `{"symbol": "ALPHAENG"}` | 201 | 400 invalid, 404 unknown symbol, 409 already added |
| `DELETE /watchlist/:symbol` | 204 | 400 invalid, 404 not on the watchlist |
| `GET /brief?date=YYYY-MM-DD` | 200 | 400 invalid date, 404 no data for that date |

Without a date, `/brief` uses the latest date in the data. Errors look like `{"statusCode": 404, "error": "Not Found", "message": "Unknown symbol: NOPE"}`.

## How bad rows are handled

Bad rows are skipped and logged with their line number and reason. They are never repaired, because a guessed price would not be a fact. The sample file has 445 rows: 441 are imported and 4 are skipped.

| Line | Problem | Result |
|---|---|---|
| 145 | BHARATCHEM, 11 Dec: volume is missing | Skipped. The valid row for that day on line 176 is used |
| 153 | ALPHAENG, 4 Nov: exact repeat of line 7 | Skipped |
| 322 | CORALBANK: impossible date `2026-13-01` | Skipped |
| 395 | EVERGREENFMCG, 4 Dec: close is -5 | Skipped. The valid row for that day on line 177 is used |

- Rows are checked for errors before repeats, so a bad row never blocks a good one for the same day.
- If two valid rows disagree about the same stock and day, the first is kept and the second is logged.
- Prices are keyed by symbol and date and saved with an upsert, so running the import again creates no duplicates.
- The import is one transaction: either all valid rows are saved or none are.

## Key decisions

- **Whole paise in calculations.** The engine multiplies whole numbers before one division, so a move of exactly 5% is always flagged.
- **Flags use exact values, and rounding is only for display.** A move of 4.996% is shown as 5.00% but is a "Notable move", not a "Large move".
- **The brief is calculated on each request.** With 8 stocks this is fast, and the result is never out of date.
- **SQL without an ORM.** There are few queries, and they are easy to read.
- **Database checks repeat the import checks.** They are a safety net if data arrives another way.
- **Colour is used only for flags,** so red always means Critical and never just a falling price.

### Where the assignment left room

- "Not enough history" cards are placed last, after stocks with no flags.
- A stock that did not trade on the brief date shows "No data for this date" instead of older prices.
- If two cards have the same flag level and size of move, they are ordered by symbol.
- A move that rounds to 0.00% but is not zero is described as "less than 0.01%".

## Deployment

The web app and API are two Vercel projects, and the database is Neon PostgreSQL. All three run in Singapore to keep requests between them short.

1. Create a Neon database and set its connection string as `DATABASE_URL` on the API project.
2. Load the schema and data from your computer, using Neon's direct (unpooled) connection string:
   ```bash
   export DATABASE_URL='postgresql://...'
   (cd api && npm ci && npm run migrate:up)
   (cd importer && .venv/bin/python import_prices.py ../sample.csv)
   ```
3. Run `vercel deploy --prod` in `api/`.
4. Set `API_URL` on the web project to the API's address, then run `vercel deploy --prod` in `web/`.

## Known limits

- There is no login, as the assignment allows. Anyone with the live link can change the shared watchlist.
- Only the brief engine, input checks and import rules have automated tests. The endpoints and pages were checked by running them.
- The API response types are written out again in the web app and must be kept in step by hand.

## With more time

- Automated tests for the endpoints and pages, run by GitHub Actions
- A date picker on the brief page, since the API already accepts a date
- Loading only the last 21 trading days per stock, which would matter with years of data
- Shared API types generated from one source

## Tools

AI coding tools were used while building this project.
