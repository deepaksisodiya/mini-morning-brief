import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseOptionalDatePipe implements PipeTransform<unknown, string | undefined> {
  transform(value: unknown): string | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== 'string' || !isRealDate(value)) {
      throw new BadRequestException('date must be a real date in YYYY-MM-DD format');
    }
    return value;
  }
}

function isRealDate(text: string): boolean {
  // PostgreSQL has no year 0000, so the year cannot start with 0.
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  // JavaScript turns 2026-02-30 into 2 March, so check that the date comes back unchanged.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}
