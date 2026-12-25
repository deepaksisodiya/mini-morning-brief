const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const longDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const formatPrice = (price: number) => rupees.format(price);

export const formatDate = (date: string) => longDate.format(new Date(`${date}T00:00:00Z`));

export const formatRatio = (ratio: number) => `${ratio.toFixed(1)}×`;

export function formatChange(percent: number): string {
  if (percent === 0) return '0.00%';
  const size = Math.abs(percent).toFixed(2);
  // The sentence on the card says whether a move this small was up or down.
  if (size === '0.00') return '<0.01%';
  return `${percent > 0 ? '+' : '−'}${size}%`;
}
