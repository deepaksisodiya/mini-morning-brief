"""Loads a price CSV into PostgreSQL. Usage: python import_prices.py <csv path>"""

import logging
import os
import sys

import psycopg

from price_rows import PriceRow, read_rows

log = logging.getLogger("import")

UPSERT_INSTRUMENT = """
    INSERT INTO instruments (symbol, name, sector)
    VALUES (%s, %s, %s)
    ON CONFLICT (symbol) DO UPDATE
    SET name = EXCLUDED.name, sector = EXCLUDED.sector
"""

UPSERT_PRICE = """
    INSERT INTO daily_prices (symbol, trade_date, open, high, low, close, volume)
    VALUES (%s, %s, %s, %s, %s, %s, %s)
    ON CONFLICT (symbol, trade_date) DO UPDATE
    SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low,
        close = EXCLUDED.close, volume = EXCLUDED.volume
"""


def save_rows(connection: psycopg.Connection, rows: list[PriceRow]) -> None:
    instruments = {row.symbol: (row.symbol, row.name, row.sector) for row in rows}
    prices = [
        (row.symbol, row.trade_date, row.open, row.high, row.low, row.close, row.volume)
        for row in rows
    ]
    with connection.cursor() as cursor:
        cursor.executemany(UPSERT_INSTRUMENT, list(instruments.values()))
        cursor.executemany(UPSERT_PRICE, prices)


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    if len(sys.argv) != 2:
        log.error("Usage: python import_prices.py <csv path>")
        return 2
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        log.error("DATABASE_URL is not set")
        return 2

    # utf-8-sig also handles the invisible marker that Excel adds to the start of CSV files.
    with open(sys.argv[1], encoding="utf-8-sig", newline="") as file:
        rows, skipped = read_rows(file)

    for row in skipped:
        log.warning("Skipped line %d: %s", row.line, row.reason)
    if not rows:
        log.error("No valid rows found, nothing imported")
        return 1

    # The connection block is one transaction: either every row is saved or none are.
    with psycopg.connect(database_url) as connection:
        save_rows(connection, rows)

    log.info("Imported %d rows, skipped %d", len(rows), len(skipped))
    return 0


if __name__ == "__main__":
    sys.exit(main())
