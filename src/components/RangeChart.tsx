import { memo, useMemo, useState } from 'react';

const ORDER = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'] as const;

type Position = 'UTG' | 'HJ' | 'CO' | 'BTN';

/** Tight-aggressive default open ranges (unopened, 100bb). Pure function — testable. */
export function inRange(r1: string, r2: string, suited: boolean, pair: boolean, pos: Position): boolean {
  const v = (r: string): number => ({ A: 14, K: 13, Q: 12, J: 11, T: 10 }[r] ?? Number(r));
  const hi = Math.max(v(r1), v(r2));
  const lo = Math.min(v(r1), v(r2));
  if (pair) {
    const p = v(r1);
    if (pos === 'UTG') return p >= 7;
    if (pos === 'HJ') return p >= 5;
    if (pos === 'CO') return p >= 2;
    return p >= 2; // BTN: all pairs
  }
  if (suited) {
    if (hi === 14) return pos === 'UTG' ? lo >= 10 : pos === 'HJ' ? lo >= 5 : true;
    if (hi >= 12 && lo >= 10) return true; // KJs+, QJs
    if (pos === 'UTG') return hi === 13 && lo >= 11;
    if (pos === 'HJ') return (hi === 13 && lo >= 10) || (hi === 12 && lo >= 10) || (hi >= 10 && lo >= 9 && hi - lo <= 2);
    // CO/BTN wide suited
    if (pos === 'CO') return lo >= 5 || (hi >= 10 && hi - lo <= 4);
    return true; // BTN plays all suited
  }
  // offsuit
  if (hi === 14) {
    if (pos === 'UTG') return lo >= 11;
    if (pos === 'HJ') return lo >= 10;
    if (pos === 'CO') return lo >= 9;
    return lo >= 2;
  }
  if (pos === 'UTG') return (hi === 13 && lo === 12);
  if (pos === 'HJ') return hi >= 12 && hi - lo <= 2 && lo >= 10;
  if (pos === 'CO') return hi >= 11 && hi - lo <= 3 && lo >= 8;
  return hi >= 9; // BTN wide
}

const POS_INFO: Record<Position, string> = {
  UTG: 'Tightest (~13%): pairs 77+, ATs+, KJs+, AJ+, KQ. Fold everything else first-in.',
  HJ: 'Add small pairs, A5s–A9s, KTs/QTs, suited connectors (~19%).',
  CO: 'Steal wide (~26%): all pairs, all suited aces, most broadways + connectors.',
  BTN: 'Widest (~40%+): any pair, any suited, most offsuit broadways/aces. Position prints.',
};

/** 13×13 range grid: diagonal pairs, upper suited, lower offsuit. */
export const RangeChart = memo(function RangeChart() {
  const [pos, setPos] = useState<Position>('BTN');

  const cells = useMemo(
    () =>
      ORDER.map((r1, i) =>
        ORDER.map((r2, j) => {
          const pair = i === j;
          const suited = j > i;
          const label = pair ? `${r1}${r2}` : suited ? `${r1}${r2}s` : `${r2}${r1}o`;
          // normalize: display high rank first
          return { label, open: inRange(r1, r2, suited, pair, pos) };
        }),
      ),
    [pos],
  );

  const openCount = cells.flat().filter((c) => c.open).length;
  const pct = Math.round((openCount / 169) * 100);

  return (
    <div className="card-surface pa3">
      <div className="flex flex-wrap items-center gap-2 mb2">
        <h3 className="white f5 fw7 ma0">🎯 Preflop opener — unopened pot, 100bb</h3>
        <span className="chip bg-gold-400 text-ink-950 ml-auto">{pct}% of hands</span>
      </div>
      <div className="flex gap-1 mb2" role="tablist" aria-label="Position">
        {(Object.keys(POS_INFO) as Position[]).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={pos === p}
            onClick={() => setPos(p)}
            className={`flex-1 pa2 rounded-lg f7 fw7 cursor-pointer border transition ${pos === p ? 'bg-gold-400 text-ink-950 border-gold-400' : 'bg-white/5 text-white border-white/10 hover:bg-white/10'}`}
          >
            {p}
          </button>
        ))}
      </div>
      <p className="f6 moon-gray lh-copy mt0 mb2">{POS_INFO[pos]}</p>
      <div
        className="grid gap-[2px] mw-100 overflow-x-auto"
        style={{ gridTemplateColumns: 'repeat(13, minmax(0,1fr))' }}
        role="grid"
        aria-label={`Opening range from ${pos}`}
      >
        {cells.flat().map((c) => (
          <div
            key={c.label}
            role="gridcell"
            title={c.label}
            className={`aspect-square flex items-center justify-center rounded-[3px] f7 fw6 ${
              c.open ? 'bg-gold-400 text-ink-950' : 'bg-white/5 text-white/30'
            }`}
            style={{ fontSize: '9px' }}
          >
            {c.label}
          </div>
        ))}
      </div>
      <p className="f7 moon-gray lh-copy mb0 mt2">
        Gold = open-raise first-in. Facing a raise: 3-bet QQ+/AK, call pairs + suited broadways in position, fold the rest. BB defends ~45% vs min-open on price.
      </p>
    </div>
  );
});
