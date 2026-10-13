import { memo, useMemo, useState } from 'react';
import { SITUATIONS } from '../data/situations';
import { useTrainer } from '../state/trainer';
import { PokerTable } from './PokerTable';

const DIFF_LABEL = ['', 'Fundamental', 'Intermediate', 'Advanced'] as const;

/** Constrained scenario trainer: one decision at a time with first-principles feedback. */
export const SituationLab = memo(function SituationLab() {
  const { state, answerSituation } = useTrainer();
  const [activeId, setActiveId] = useState(SITUATIONS[0].id);
  const [picked, setPicked] = useState<number | null>(null);

  const active = useMemo(
    () => SITUATIONS.find((s) => s.id === activeId) ?? SITUATIONS[0],
    [activeId],
  );

  const solvedCount = Object.keys(state.situationsCorrect).length;
  const isSolved = state.situationsCorrect[active.id] === true;

  function select(id: string): void {
    setActiveId(id);
    setPicked(null);
  }

  function answer(idx: number): void {
    if (picked !== null) return;
    setPicked(idx);
    answerSituation(active.id, idx === active.correctIndex);
  }

  function next(): void {
    const i = SITUATIONS.findIndex((s) => s.id === activeId);
    const nxt = SITUATIONS[(i + 1) % SITUATIONS.length];
    select(nxt.id);
  }

  return (
    <div className="grid gap-3 grid-cols-1 lg:grid-cols-[300px_1fr]">
      <aside className="card-surface pa2" aria-label="Situations list">
        <p className="f7 ttu tracked moon-gray ph2 pv1 ma0">
          {solvedCount}/{SITUATIONS.length} solved · click to train
        </p>
        <div className="flex lg:flex-column gap-1 overflow-x-auto lg:overflow-visible pb1">
          {SITUATIONS.map((s, i) => {
            const done = state.situationsCorrect[s.id] === true;
            const cur = s.id === activeId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => select(s.id)}
                aria-current={cur}
                className={`flex items-center gap-2 pa2 rounded-xl text-left shrink-0 cursor-pointer border transition min-w-[220px] lg:min-w-0 ${
                  cur ? 'bg-white text-ink-950 border-white' : 'bg-transparent text-white border-transparent hover:bg-white/5'
                }`}
              >
                <span className={`f7 fw7 w-6 h-6 flex items-center justify-center rounded-full shrink-0 ${done ? 'bg-green-600 text-white' : cur ? 'bg-ink-950 text-white' : 'bg-white/10 text-white'}`}>
                  {done ? '✓' : i + 1}
                </span>
                <span>
                  <span className="db f6 fw6 lh-title">{s.title}</span>
                  <span className={`db f7 ${cur ? 'text-ink-900/70' : 'moon-gray'}`}>
                    {s.street} · {DIFF_LABEL[s.difficulty]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="card-surface pa3 pa4-ns" aria-live="polite">
        <div className="flex flex-wrap items-center gap-2 mb2">
          <span className="chip bg-gold-400 text-ink-950">{active.street}</span>
          <span className="chip bg-white/10 text-white border border-white/20">{DIFF_LABEL[active.difficulty]}</span>
          {active.concepts.map((c) => (
            <span key={c} className="chip bg-white/5 text-moon-gray border border-white/10">{c}</span>
          ))}
          <span className="f7 moon-gray ml-auto">Stack {active.stack} · Hero acts</span>
        </div>

        <h2 className="white f4 fw7 lh-title ma0 mb2">{active.title}</h2>
        <p className="moon-gray f6 lh-copy ma0 mb3">{active.context}</p>

        <PokerTable hero={active.hero} board={active.board} pot={active.pot} toCall={active.toCall} label="Situation — you are HERO" />

        <p className="white f5 fw6 mt3 mb2">{active.question}</p>
        <div className="flex flex-column gap-2">
          {active.options.map((opt, i) => {
            const chosen = picked === i;
            const revealed = picked !== null;
            const right = revealed && i === active.correctIndex;
            return (
              <button
                key={opt}
                type="button"
                disabled={revealed}
                onClick={() => answer(i)}
                className={`text-left pa3 rounded-xl border f6 lh-copy transition cursor-pointer disabled:cursor-default ${
                  right
                    ? 'bg-green-900/60 border-green-500 text-white'
                    : chosen
                      ? 'bg-red-900/50 border-red-500 text-white'
                      : 'bg-white/5 border-white/10 text-white hover:border-gold-400/60'
                }`}
              >
                <span className="fw7 mr2">{'ABCD'[i]}.</span> {opt}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={`mt3 pa3 rounded-xl border ${picked === active.correctIndex ? 'bg-green-900/30 border-green-500/50' : 'bg-red-900/20 border-red-500/50'}`}>
            <p className="f6 fw7 ma0 mb1 text-white">
              {picked === active.correctIndex ? '✓ Correct — ' : '✗ Not quite — '}
              {isSolved || picked === active.correctIndex ? '+25 XP banked' : 'no XP (review + retry next round)'}
            </p>
            <p className="f6 moon-gray lh-copy ma0">{active.explanation}</p>
            <div className="flex gap-2 mt3">
              <button type="button" onClick={next} className="btn-gold">Next situation →</button>
              {picked !== active.correctIndex && (
                <button type="button" onClick={() => setPicked(null)} className="btn-ghost">Try again</button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
});
