import { it, expect, describe } from 'vitest';
import { formatMony } from './mony.js';

describe('formatMony', () => {
  it('formats 1999 cents as $19.99', () => {
    expect(formatMony(1999)).toBe('$19.99');
  });

  it('displays 2 decimals', () => {
    expect(formatMony(1090)).toBe('$10.90');
    expect(formatMony(100)).toBe('$1.00');
  });
});



