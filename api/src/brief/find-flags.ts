import type { Facts, Flag } from './brief.types.js';

const LARGE_MOVE_PERCENT = 5;
const NOTABLE_MOVE_PERCENT = 2;
const VOLUME_SPIKE_RATIO = 2;

/** Returns flags in level order: critical, caution, info. */
export function findFlags(facts: Facts): Flag[] {
  const flags: Flag[] = [];
  const moveSize = Math.abs(facts.dayChangePercent);

  if (moveSize >= LARGE_MOVE_PERCENT) {
    flags.push({ label: 'Large move', level: 'critical' });
  } else if (moveSize >= NOTABLE_MOVE_PERCENT) {
    flags.push({ label: 'Notable move', level: 'caution' });
  }
  if (facts.volumeRatio >= VOLUME_SPIKE_RATIO) {
    flags.push({ label: 'Volume spike', level: 'caution' });
  }
  if (facts.closePaise > facts.high20Paise) {
    flags.push({ label: 'New 20-day high', level: 'info' });
  }
  if (facts.closePaise < facts.low20Paise) {
    flags.push({ label: 'New 20-day low', level: 'info' });
  }
  return flags;
}
