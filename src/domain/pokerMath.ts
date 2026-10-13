/**
 * pokerMath.ts — tiny, total, test-covered pot-odds engine.
 * All money in same units (chips, bb, $). All ratios as fractions 0..1.
 */

/** Rule of 2 & 4: P(flop->river) ≈ 4×outs, P(turn->river) ≈ 2×outs (+adjust). */
export function equityFromOuts(outs: number, street: 'flop' | 'turn'): number {
  const o = Math.max(0, Math.min(47, Math.floor(outs)));
  if (o === 0) return 0;
  if (street === 'flop') {
    // 4x rule with diminishing correction above ~9 outs
    const raw = o * 4;
    return Math.min(0.99, (raw - Math.max(0, o - 9) * 0.6) / 100);
  }
  return Math.min(0.99, (o * 2 + 0.5) / 100);
}

/** Pot odds as equity threshold: toCall / (pot + toCall). */
export function breakevenEquity(pot: number, toCall: number): number {
  if (pot < 0 || toCall < 0) throw new Error('pot/toCall must be >= 0');
  if (toCall === 0) return 0;
  return toCall / (pot + toCall);
}

export function potOddsRatio(pot: number, toCall: number): string {
  if (toCall <= 0) return '—';
  const r = pot / toCall;
  return `${trimNum(r)} : 1`;
}

function trimNum(n: number): string {
  return `${Math.round(n * 10) / 10}`;
}

/** True if drawing with `equity` is directly profitable (no implied odds). */
export function isProfitableCall(equity: number, pot: number, toCall: number): boolean {
  return equity > breakevenEquity(pot, toCall);
}

export interface OddsDecision {
  readonly equity: number;
  readonly breakeven: number;
  readonly profitable: boolean;
  readonly oddsLabel: string;
  readonly explanation: string;
}

/** Single entry point drills + situations use. Pure. */
export function decideDraw(
  outs: number,
  street: 'flop' | 'turn',
  pot: number,
  toCall: number,
): OddsDecision {
  const equity = equityFromOuts(outs, street);
  const breakeven = breakevenEquity(pot, toCall);
  const profitable = isProfitableCall(equity, pot, toCall);
  const equityPct = (equity * 100).toFixed(1);
  const bePct = (breakeven * 100).toFixed(1);
  return {
    equity,
    breakeven,
    profitable,
    oddsLabel: potOddsRatio(pot, toCall),
    explanation:
      toCall === 0
        ? `Free card — any draw continues. Equity ≈ ${equityPct}%.`
        : profitable
          ? `Call: ${equityPct}% equity beats ${bePct}% breakeven (getting ${potOddsRatio(pot, toCall)}).`
          : `Fold (pure odds): ${equityPct}% equity below ${bePct}% breakeven (getting ${potOddsRatio(pot, toCall)}). Need implied odds to continue.`,
  };
}

/** Common draw reference for teaching. */
export const DRAW_REFERENCE = [
  { draw: 'Flush draw', outs: 9, flopEq: '≈35%', turnEq: '≈18%' },
  { draw: 'Open-ended straight', outs: 8, flopEq: '≈32%', turnEq: '≈17%' },
  { draw: 'Gutshot', outs: 4, flopEq: '≈16%', turnEq: '≈8.5%' },
  { draw: 'Two overcards', outs: 6, flopEq: '≈24%', turnEq: '≈13%' },
  { draw: 'Flush + gutshot', outs: 12, flopEq: '≈45%', turnEq: '≈25%' },
  { draw: 'OESD + flush (monster)', outs: 15, flopEq: '≈54%', turnEq: '≈31%' },
] as const;
