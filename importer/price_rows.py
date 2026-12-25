"""Reads the price CSV and separates valid rows from skipped ones. No database access."""

import csv
import re
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation
from typing import TextIO

COLUMNS = ("date", "symbol", "name", "sector", "open", "high", "low", "close", "volume")


@dataclass(frozen=True)
class PriceRow:
    trade_date: date
    symbol: str
    name: str
    sector: str
    open: Decimal
    high: Decimal
    low: Decimal
    close: Decimal
    volume: int


@dataclass(frozen=True)
class SkippedRow:
    line: int
    reason: str


def read_rows(file: TextIO) -> tuple[list[PriceRow], list[SkippedRow]]:
    reader = csv.DictReader(file)
    missing = [column for column in COLUMNS if column not in (reader.fieldnames or [])]
    if missing:
        raise ValueError(f"CSV is missing columns: {', '.join(missing)}")

    accepted: dict[tuple[str, date], tuple[int, PriceRow]] = {}
    skipped: list[SkippedRow] = []

    for raw in reader:
        line = reader.line_num
        try:
            row = parse_row(raw)
        except ValueError as error:
            skipped.append(SkippedRow(line, str(error)))
            continue

        # Only valid rows reach this check, so a bad row never blocks a good one for the same day.
        key = (row.symbol, row.trade_date)
        if key in accepted:
            first_line, first_row = accepted[key]
            kind = "repeats" if row == first_row else "conflicts with"
            skipped.append(SkippedRow(line, f"{kind} line {first_line}"))
            continue
        accepted[key] = (line, row)

    return [row for _, row in accepted.values()], skipped


def parse_row(raw: dict[str, str | None]) -> PriceRow:
    row = PriceRow(
        trade_date=parse_date(raw["date"]),
        symbol=parse_text(raw["symbol"], "symbol"),
        name=parse_text(raw["name"], "name"),
        sector=parse_text(raw["sector"], "sector"),
        open=parse_price(raw["open"], "open"),
        high=parse_price(raw["high"], "high"),
        low=parse_price(raw["low"], "low"),
        close=parse_price(raw["close"], "close"),
        volume=parse_volume(raw["volume"]),
    )
    if row.high < max(row.open, row.low, row.close):
        raise ValueError("high is below another price")
    if row.low > min(row.open, row.close):
        raise ValueError("low is above another price")
    return row


def parse_text(value: str | None, column: str) -> str:
    text = (value or "").strip()
    if not text:
        raise ValueError(f"{column} is missing")
    return text


def parse_date(value: str | None) -> date:
    text = parse_text(value, "date")
    try:
        # fromisoformat also accepts formats such as 20261217, so check the shape first.
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
            raise ValueError
        return date.fromisoformat(text)
    except ValueError:
        raise ValueError(f"date is invalid: {text}") from None


def parse_price(value: str | None, column: str) -> Decimal:
    text = parse_text(value, column)
    try:
        price = Decimal(text)
    except InvalidOperation:
        raise ValueError(f"{column} is not a number: {text}") from None
    if not price.is_finite() or price <= 0:
        raise ValueError(f"{column} must be above zero: {text}")
    return price


def parse_volume(value: str | None) -> int:
    text = parse_text(value, "volume")
    if not re.fullmatch(r"[0-9]+", text) or int(text) == 0:
        raise ValueError(f"volume must be a whole number above zero: {text}")
    return int(text)
