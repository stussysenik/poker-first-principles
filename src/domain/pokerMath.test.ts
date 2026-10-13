import { describe, expect, it } from 'vitest';
import { breakevenEquity, decideDraw, equityFromOuts, isProfitableCall } from './pokerMath';

describe('pokerMath', () => {
  it('rule of 2&4: 9 outs flop ≈35%, turn ≈18%', () => {
    expect(equityFromOuts(9, 'flop')).toBeCloseTo(0.35, 1);
    expect(equityFromOuts(9, 'turn')).toBeCloseTo(0.185, 1);
  });

  it('gutshot turn ≈8.5%', () => {
    expect(equityFromOuts(4, 'turn')).toBeCloseTo(0.085, 1);
  });

  it('breakeven: 30 into 90 needs 25%', () => {
    expect(breakevenEquity(90, 30)).toBeCloseTo(0.25, 5);
  });

  it('free cards need 0%', () => {
    expect(breakevenEquity(100, 0)).toBe(0);
  });

  it('decideDraw calls nut flush draw vs half-pot, folds gutshot vs pot', () => {
    const good = decideDraw(12, 'flop', 90, 30);
    expect(good.profitable).toBe(true);
    expect(isProfitableCall(good.equity, 90, 30)).toBe(true);

    const bad = decideDraw(4, 'turn', 100, 100);
    expect(bad.profitable).toBe(false);
  });

  it('rejects negative pots', () => {
    expect(() => breakevenEquity(-1, 10)).toThrow();
  });
});
