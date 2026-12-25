import { describe, expect, it } from 'vitest';
import { writeSentence } from './write-sentence.js';

const sentence = (dayChangePercent: number) =>
  writeSentence('ALPHAENG', {
    closePaise: 141_271,
    dayChangePercent,
    volumeRatio: 2.64,
    high20Paise: 0,
    low20Paise: 0,
  });

describe('writeSentence', () => {
  it('matches the example in the assignment', () => {
    expect(sentence(3.2)).toBe(
      'ALPHAENG closed at ₹1,412.71, up 3.20%, on 2.6 times its 20-day average volume.',
    );
  });

  it.each([
    [-6.402, 'down 6.40%'],
    [0, 'unchanged'],
    [0.0016, 'up less than 0.01%'],
    [-0.0016, 'down less than 0.01%'],
  ])('describes a change of %s as "%s"', (change, expected) => {
    expect(sentence(change)).toContain(`, ${expected}, on`);
  });
});
