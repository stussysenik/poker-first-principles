import { useMemo, useState } from 'react';
import { MODULES } from './data/curriculum';
import { isModuleUnlocked, useTrainer } from './state/trainer';
import { AppHeader } from './components/AppHeader';
import type { View } from './components/AppHeader';
import { ModuleMap } from './components/ModuleMap';
import { LessonView } from './components/LessonView';
import { SituationLab } from './components/SituationLab';
import { HandRankChart, OddsLab, RankDrill } from './components/Drills';
import { RulesReference } from './components/RulesReference';
import { RangeChart } from './components/RangeChart';
import { ErrorBoundary } from './components/ErrorBoundary';

/**
 * App shell — owns ONLY navigation state.
 * Progress lives in TrainerProvider (reducer + localStorage).
 * Content lives in data/* (rendered, never hardcoded).
 */
export default function App() {
  return <Shell />;
}

function Shell() {
  const [view, setView] = useState<View>('path');
  const { state, unlockedIndex } = useTrainer();
  const [selectedId, setSelectedId] = useState(MODULES[0].id);

  const selected = useMemo(
    () => MODULES.find((m) => m.id === selectedId) ?? MODULES[unlockedIndex] ?? MODULES[0],
    [selectedId, unlockedIndex],
  );

  const { submitQuiz } = useTrainer();

  function handleComplete(score: number): void {
    submitQuiz(selected.id, score);
    if (score >= 75) {
      const nextIdx = selected.index + 1;
      if (nextIdx < MODULES.length && isModuleUnlocked(nextIdx, { ...state.quiz, [selected.id]: { best: score, attempts: 1, passed: true } })) {
        setSelectedId(MODULES[nextIdx].id);
      }
    }
  }

  const passedCount = MODULES.filter((m) => state.quiz[m.id]?.passed).length;

  return (
    <div className="min-h-screen bg-ink-950">
      <AppHeader view={view} onNavigate={setView} />

      <main className="mw9 center ph3 pv3 pb5">
        {view === 'path' && (
          <>
            {passedCount === 0 && (
              <section className="relative overflow-hidden rounded-2xl border border-gold-400/30 pa3 pa4-ns mb3 bg-felt-900">
                <p className="f7 gold ttu tracked fw7 ma0">♠ Constrained path — 7 modules · ~70 min</p>
                <h1 className="white f2 fw8 lh-title mv2">
                  Learn poker from the deck up.<br />
                  <span className="gold">No hand plays until the last one clicks.</span>
                </h1>
                <p className="moon-gray f5 lh-copy mw7 ma0">
                  Each module unlocks the next at 75% quiz score. You’ll rank hands cold, narrate
                  every street, price every draw, then prove it in 12 graded game situations.
                </p>
                <div className="flex flex-wrap gap-2 mt3">
                  <button type="button" className="btn-gold" onClick={() => setSelectedId(MODULES[0].id)}>
                    Start Module 1 → The Deck
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setView('situations')}>
                    Skip to situations (peek, no XP lock)
                  </button>
                </div>
              </section>
            )}

            <div className="grid gap-3 grid-cols-1 lg:grid-cols-[340px_1fr] items-start">
              <div>
                <p className="f7 ttu tracked moon-gray mt0 mb2">
                  Your path · {passedCount}/{MODULES.length} passed · next unlock at 75%
                </p>
                <ModuleMap selectedId={selected.id} onSelect={setSelectedId} />
                <div className="mt3 dn db-ns">
                  <RangeChart />
                </div>
              </div>
              <div className="flex flex-column gap-3">
                <ErrorBoundary>
                  <LessonView key={selected.id} lesson={selected.lesson} onComplete={handleComplete} />
                </ErrorBoundary>
                {(selected.id === 'rankings' || selected.id === 'deck') && <HandRankChart />}
                {(selected.id === 'preflop' || selected.id === 'positions') && (
                  <div className="dn-ns"><RangeChart /></div>
                )}
              </div>
            </div>
          </>
        )}

        {view === 'situations' && (
          <>
            <section className="mb3">
              <h1 className="white f3 fw7 lh-title ma0 mb1">Game situations lab</h1>
              <p className="moon-gray f6 lh-copy ma0 mw7">
                Twelve hands where beginners bleed chips. Pick the action — get first-principles
                feedback instantly (outs, price, position, ranges). Situations are always open;
                the Learn path gates theory, not practice.
              </p>
            </section>
            <ErrorBoundary><SituationLab /></ErrorBoundary>
          </>
        )}

        {view === 'drills' && (
          <>
            <section className="mb3">
              <h1 className="white f3 fw7 lh-title ma0 mb1">Speed drills + calculators</h1>
              <p className="moon-gray f6 lh-copy ma0 mw7">
                Fluency beats knowledge. Ten fast reps beat ten re-reads — drill ranks and odds
                until the answer is reflex.
              </p>
            </section>
            <div className="flex flex-column gap-3">
              <ErrorBoundary><RankDrill /></ErrorBoundary>
              <ErrorBoundary><OddsLab /></ErrorBoundary>
              <HandRankChart />
            </div>
          </>
        )}

        {view === 'rules' && (
          <ErrorBoundary><RulesReference /></ErrorBoundary>
        )}

        <footer className="mt4 pt3 bt border-white/10 flex flex-wrap justify-between gap-2">
          <p className="f7 moon-gray ma0">
            Built with React 19 · UnoCSS + Tachyons · pure domain logic (cards, math) fully tested · progress in localStorage.
          </p>
          <p className="f7 moon-gray ma0">Play responsibly. Trainer uses chips, not real money.</p>
        </footer>
      </main>
    </div>
  );
}
