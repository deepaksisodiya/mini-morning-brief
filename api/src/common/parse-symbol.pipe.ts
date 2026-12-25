import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseSymbolPipe implements PipeTransform<unknown, string> {
  transform(value: unknown): string {
    const symbol = typeof value === 'string' ? value.trim().toUpperCase() : '';
    if (!/^[A-Z0-9&-]{1,20}$/.test(symbol)) {
      throw new BadRequestException(
        'symbol is required and can only contain letters, numbers, & and - (up to 20 characters)',
      );
    }
    return symbol;
  }
}
