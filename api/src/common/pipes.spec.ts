import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ParseOptionalDatePipe } from './parse-date.pipe.js';
import { ParseSymbolPipe } from './parse-symbol.pipe.js';

describe('ParseSymbolPipe', () => {
  const pipe = new ParseSymbolPipe();

  it('trims and uppercases the symbol', () => {
    expect(pipe.transform(' alphaeng ')).toBe('ALPHAENG');
  });

  it.each([undefined, null, 42, '', '  ', 'A B', "A'; DROP", 'A'.repeat(21)])('rejects %j', (value) => {
    expect(() => pipe.transform(value)).toThrow(BadRequestException);
  });
});

describe('ParseOptionalDatePipe', () => {
  const pipe = new ParseOptionalDatePipe();

  it('accepts a real date, or no date at all', () => {
    expect(pipe.transform('2026-12-17')).toBe('2026-12-17');
    expect(pipe.transform(undefined)).toBeUndefined();
  });

  it.each(['', '17-12-2026', '2026-13-01', '2026-02-30', '0000-01-01', ['2026-12-17']])('rejects %j', (value) => {
    expect(() => pipe.transform(value)).toThrow(BadRequestException);
  });
});
