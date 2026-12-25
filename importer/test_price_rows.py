import io
from pathlib import Path

import pytest

from price_rows import COLUMNS, read_rows

HEADER = ",".join(COLUMNS)
VALID = {
    "date": "2026-12-17", "symbol": "ALPHA", "name": "Alpha Ltd", "sector": "IT",
    "open": "100", "high": "110", "low": "95", "close": "105.50", "volume": "1000",
}


def read(*rows: dict[str, str]):
    lines = [HEADER] + [",".join(row[column] for column in COLUMNS) for row in rows]
    return read_rows(io.StringIO("\n".join(lines)))


def test_accepts_a_valid_row():
    rows, skipped = read(VALID)
    assert str(rows[0].close) == "105.50"
    assert skipped == []


@pytest.mark.parametrize(
    ("change", "reason"),
    [
        ({"date": "2026-13-01"}, "date is invalid"),
        ({"date": "20261217"}, "date is invalid"),
        ({"symbol": " "}, "symbol is missing"),
        ({"close": "-5"}, "close must be above zero"),
        ({"close": "NaN"}, "close must be above zero"),
        ({"open": "abc"}, "open is not a number"),
        ({"high": "104"}, "high is below another price"),
        ({"low": "101"}, "low is above another price"),
        ({"volume": ""}, "volume is missing"),
        ({"volume": "0"}, "volume must be a whole number"),
        ({"volume": "10.5"}, "volume must be a whole number"),
    ],
)
def test_skips_a_bad_row_with_its_reason(change, reason):
    rows, skipped = read({**VALID, **change})
    assert rows == []
    assert skipped[0].line == 2
    assert reason in skipped[0].reason


def test_keeps_the_first_of_two_identical_rows():
    rows, skipped = read(VALID, VALID)
    assert len(rows) == 1
    assert skipped[0].reason == "repeats line 2"


def test_keeps_the_first_of_two_conflicting_rows():
    rows, skipped = read(VALID, {**VALID, "close": "106"})
    assert str(rows[0].close) == "105.50"
    assert skipped[0].reason == "conflicts with line 2"


def test_a_bad_row_does_not_block_a_later_good_row_for_the_same_day():
    rows, skipped = read({**VALID, "volume": ""}, VALID)
    assert len(rows) == 1
    assert [row.line for row in skipped] == [2]


def test_rejects_a_file_with_missing_columns():
    with pytest.raises(ValueError, match="missing columns"):
        read_rows(io.StringIO("date,symbol\n2026-12-17,ALPHA"))


def test_sample_file():
    sample = Path(__file__).parent.parent / "sample.csv"
    with sample.open(encoding="utf-8-sig", newline="") as file:
        rows, skipped = read_rows(file)
    assert len(rows) == 441
    assert [row.line for row in skipped] == [145, 153, 322, 395]
