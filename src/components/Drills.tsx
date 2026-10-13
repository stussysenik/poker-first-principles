import { memo, useMemo, useState } from 'react';
import { DRAW_REFERENCE, breakevenEquity, decideDraw, equityFromOuts } from '../domain/pokerMath';
import { compareHands, evaluate, fullDeck, parseCards, shuffled } from '../domain/cards';
import { HAND_RANK_TABLE } from '../domain/cards';
import { CardRow } from './PlayingCard';
import { useTrainer } from '../state/trainer';

// ---------------------------------------------------------------- Hand chart
export const HandRankChart = memo(function HandRankChart() {
  return (
    <div className="card-surface pa3">
      <h3 className="white f5 fw7 ma0 mb1">Hand rankings — weak → nuts</h3>
      <p className="f7 moon-gray ma0 mb2">Tachyons table · every example is a real 5-card hand.</p>
      <div className="overflow-x-auto">
        <table className="w-full collapse f6" aria-label="Poker hand rankings">
          <thead>
            <tr className="tl ttu f7 moon-gray bb border-white/10">
              <th className="pa2">Rank</th>
              <th className="pa2">Hand</th>
              <th className="pa2">Example</th>
              <th className="pa2 dn db-ns">Beats</th>
            </tr>
          </thead>
          <tbody>
            {HAND_RANK_TABLE.map((r, i) => (
              <tr key={r.category} className="bb border-white/5">
                <td className="pa2 gold fw7">{i + 1}</td>
                <td className="pa2 white fw6">{r.category}</td>
                <td className="pa2"><CardRow cards={[...r.example]} size="sm" /></td>
                <td className="pa2 moon-gray dn db-ns">{r.beats} · {r.odds}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

// ---------------------------------------------------------------- Rank drill
function dealTwoHands(rand: () => number): { a: string[]; b: string[] } {
  const deck = shuffled(fullDeck(), rand);
  const fmt = (c: { rank: number; suit: string }) =>
    `${c.rank === 14 ? 'A' : c.rank === 13 ? 'K' : c.rank === 12 ? 'Q' : c.rank === 11 ? 'J' : c.rank === 10 ? 'T' : c.rank}${{ '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' }[c.suit] ?? 's'}`;
  return { a: deck.slice(0, 5).map(fmt), b: deck.slice(5, 10).map(fmt) };
}

export const RankDrill = memo(function RankDrill() {
  const { recordDrill } = useTrainer();
  const [round, setRound] = useState(() => dealTwoHands(Math.random));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const result = useMemo(() => {
    const ea = evaluate(parseCards(round.a));
    const eb = evaluate(parseCards(round.b));
    const cmp = compareHands(parseCards(round.a), parseCards(round.b));
    return { ea, eb, winner: cmp === 0 ? 0 : cmp > 0 ? 1 : 2 };
  }, [round]);

  function guess(i: 1 | 2 | 0): void {
    if (picked !== null) return;
    const map = i === 0 ? 0 : i;
    setPicked(map);
    const right = map === result.winner;
    const total = score.total + 1;
    const r = score.right + (right ? 1 : 0);
    setScore({ right: r, total });
    if (total % 10 === 0) recordDrill('rank', Math.round((r / total) * 100));
  }

  function next(): void {
    setRound(dealTwoHands(Math.random));
    setPicked(null);
  }

  return (
    <div className="card-surface pa3">
      <div className="flex justify-between items-center mb2">
        <h3 className="white f5 fw7 ma0">⚡ Rank drill — which 5-card hand wins?</h3>
        <span className="chip bg-white/10 text-white border border-white/20">{score.right}/{score.total}</span>
      </div>
      <div className="grid gap-2 grid-cols-1 md:grid-cols-2">
        {([round.a, round.b] as const).map((h, i) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-xl pa3 tc">
            <p className="f7 moon-gray ttu tracked ma0 mb2">Hand {i === 0 ? 'A' : 'B'}</p>
            <div className="flex justify-center"><CardRow cards={[...h]} /></div>
            {picked !== null && (
              <p className="f7 moon-gray mt2 mb0">
                {i === 0 ? result.ea.description : result.eb.description}
              </p>
            )}
          </div>
        ))}
      </div>
      {picked === null ? (
        <div className="flex flex-wrap gap-2 mt3">
          <button type="button" onClick={() => guess(1)} className="btn-gold">A wins</button>
          <button type="button" onClick={() => guess(0)} className="btn-ghost">Tie / split</button>
          <button type="button" onClick={() => guess(2)} className="btn-gold">B wins</button>
        </div>
      ) : (
        <div className="mt3 pa3 rounded-xl border border-white/10 bg-white/5">
          <p className="f6 white fw6 ma0 mb2">
            {picked === result.winner
              ? `✓ Correct — ${result.winner === 0 ? 'split pot' : `Hand ${result.winner === 1 ? 'A' : 'B'} wins`}.`
              : `✗ ${result.winner === 0 ? 'It was a split.' : `Hand ${result.winner === 1 ? 'A' : 'B'} wins (${result.winner === 1 ? result.ea.description : result.eb.description}).`}`}
          </p>
          <button type="button" onClick={next} className="btn-gold">Next pair →</button>
        </div>
      )}
    </div>
  );
});

// ---------------------------------------------------------------- Odds drill + calculator
export const OddsLab = memo(function OddsLab() {
  const { recordDrill } = useTrainer();
  const [outs, setOuts] = useState(9);
  const [street, setStreet] = useState<'flop' | 'turn'>('flop');
  const [pot, setPot] = useState(90);
  const [bet, setBet] = useState(30);
  const [streak, setStreak] = useState({ right: 0, total: 0 });
  const [lastCall, setLastCall] = useState<boolean | null>(null);

  const decision = useMemo(() => decideDraw(outs, street, pot, bet), [outs, street, pot, bet]);
  const equityPct = (equityFromOuts(outs, street) * 100).toFixed(1);
  const bePct = (breakevenEquity(pot, bet) * 100).toFixed(1);

  function quiz(called: boolean): void {
    const right = called === decision.profitable;
    const total = streak.total + 1;
    setStreak({ right: streak.right + (right ? 1 : 0), total });
    setLastCall(called);
    if (total % 5 === 0) recordDrill('odds', Math.round(((streak.right + (right ? 1 : 0)) / total) * 100));
    // new random spot after answering
    setTimeout(() => {
      setOuts([4, 6, 8, 9, 12, 15][Math.floor(Math.random() * 6)]);
      setStreet(Math.random() > 0.5 ? 'flop' : 'turn');
      setPot([40, 60, 90, 120, 200][Math.floor(Math.random() * 5)]);
      setBet([20, 30, 45, 60, 100][Math.floor(Math.random() * 5)]);
      setLastCall(null);
    }, 1400);
  }

  return (
    <div className="grid gap-3 grid-cols-1 lg:grid-cols-2">
      <div className="card-surface pa3">
        <h3 className="white f5 fw7 ma0 mb1">🧮 Odds calculator</h3>
        <p className="f7 moon-gray ma0 mb3">Rule of 2&4 vs breakeven — decide in seconds.</p>
        <div className="grid gap-2 grid-cols-2">
          <label className="f7 moon-gray">Outs
            <input type="number" min={0} max={21} value={outs} onChange={(e) => setOuts(Number(e.target.value))} className="db w-full mt1 pa2 br2 bn bg-white/10 white f5" />
          </label>
          <label className="f7 moon-gray">Street
            <select value={street} onChange={(e) => setStreet(e.target.value as 'flop' | 'turn')} className="db w-full mt1 pa2 br2 bn bg-white/10 white f5">
              <option value="flop">Flop → river (×4)</option>
              <option value="turn">Turn → river (×2)</option>
            </select>
          </label>
          <label className="f7 moon-gray">Pot (before bet)
            <input type="number" min={0} value={pot} onChange={(e) => setPot(Number(e.target.value))} className="db w-full mt1 pa2 br2 bn bg-white/10 white f5" />
          </label>
          <label className="f7 moon-gray">Bet to call
            <input type="number" min={0} value={bet} onChange={(e) => setBet(Number(e.target.value))} className="db w-full mt1 pa2 br2 bn bg-white/10 white f5" />
          </label>
        </div>
        <div className={`mt3 pa3 rounded-xl border ${decision.profitable ? 'bg-green-900/30 border-green-500/50' : 'bg-red-900/20 border-red-500/50'}`}>
          <p className="f5 white fw7 ma0">{decision.profitable ? '✓ CALL' : '✗ FOLD'} <span className="f7 fw4 moon-gray">on direct odds</span></p>
          <p className="f6 moon-gray lh-copy mv1">Equity ≈ {equityPct}% · breakeven {bePct}% · price {pot}:{bet}</p>
          <p className="f6 light-silver lh-copy ma0">{decision.explanation}</p>
        </div>
        <div className="mt3">
          <p className="f7 ttu tracked moon-gray mt0 mb1">Common draws</p>
          <div className="flex flex-column gap-1">
            {DRAW_REFERENCE.map((d) => (
              <button key={d.draw} type="button" onClick={() => setOuts(d.outs)} className="flex justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg pa2 f7 text-white cursor-pointer">
                <span>{d.draw} · {d.outs} outs</span><span className="moon-gray">{street === 'flop' ? d.flopEq : d.turnEq}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card-surface pa3">
        <div className="flex justify-between items-center mb1">
          <h3 className="white f5 fw7 ma0">⚡ Odds drill — call or fold?</h3>
          <span className="chip bg-white/10 text-white border border-white/20">{streak.right}/{streak.total}</span>
        </div>
        <p className="f6 moon-gray lh-copy">
          {outs} outs on {street} · pot {pot} · bet {bet} (need {bePct}%, have ≈{equityPct}%)
        </p>
        <div className="flex gap-2 mt2">
          <button type="button" onClick={() => quiz(true)} className="btn-gold flex-1">CALL</button>
          <button type="button" onClick={() => quiz(false)} className="btn-ghost flex-1">FOLD</button>
        </div>
        {lastCall !== null && (
          <p className={`f6 lh-copy mt2 pa2 rounded-lg ${lastCall === decision.profitable ? 'bg-green-900/40 text-white' : 'bg-red-900/40 text-white'}`}>
            {lastCall === decision.profitable ? '✓ ' : '✗ '}{decision.explanation}
          </p>
        )}
        <p className="f7 moon-gray lh-copy mt3 mb0">
          Drill randomizes after each answer. Direct odds only — live, add implied odds for hidden draws with deep stacks.
        </p>
      </div>
    </div>
  );
});
