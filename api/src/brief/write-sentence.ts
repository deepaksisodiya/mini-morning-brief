import type { Facts } from './brief.types.js';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function writeSentence(symbol: string, facts: Facts): string {
  const close = rupees.format(facts.closePaise / 100);
  const change = describeChange(facts.dayChangePercent);
  const volume = facts.volumeRatio.toFixed(1);
  return `${symbol} closed at ${close}, ${change}, on ${volume} times its 20-day average volume.`;
}

function describeChange(percent: number): string {
  if (percent === 0) return 'unchanged';
  const direction = percent > 0 ? 'up' : 'down';
  const size = Math.abs(percent).toFixed(2);
  // "up 0.00%" would contradict itself.
  return size === '0.00' ? `${direction} less than 0.01%` : `${direction} ${size}%`;
}
