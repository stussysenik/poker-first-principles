import { memo } from 'react';
import { useTrainer } from '../state/trainer';

export type View = 'path' | 'situations' | 'drills' | 'rules';

const TABS: readonly { id: View; label: string; icon: string }[] = [
  { id: 'path', label: 'Learn', icon: '🎓' },
  { id: 'situations', label: 'Situations', icon: '🎯' },
  { id: 'drills', label: 'Drills', icon: '⚡' },
  { id: 'rules', label: 'Rules', icon: '📖' },
];

interface Props {
  view: View;
  onNavigate(view: View): void;
}

export const AppHeader = memo(function AppHeader({ view, onNavigate }: Props) {
  const { progress, state, reset } = useTrainer();
  const solved = Object.keys(state.situationsCorrect).length;

  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-ink-950/90 backdrop-blur">
      <div className="mw9 center ph3 pv3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('path')}
          className="flex items-center gap-2 bg-transparent bn pointer pa0 text-left"
          aria-label="Poker First Principles — home"
        >
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-gold-400 text-xl" aria-hidden>
            ♠
          </span>
          <span>
            <span className="db white f5 fw7 lh-title">Poker First Principles</span>
            <span className="db moon-gray f7 lh-copy">Constrained trainer · No-limit Hold’em</span>
          </span>
        </button>
        <div className="dn db-ns tr">
          <p className="f7 moon-gray ma0">
            <span className="gold fw7">{state.xp} XP</span>
            {' · '}
            {solved} situations solved
          </p>
          <div className="w-40 h-2 bg-white/10 rounded-full overflow-hidden mt1">
            <div
              className="h-full bg-gold-400 transition-all"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Course progress"
            />
          </div>
          <div className="flex gap-2 justify-end mt1">
            <span className="f7 moon-gray">{progress}% complete</span>
            <button
              type="button"
              onClick={() => {
                if (confirm('Reset all progress?')) reset();
              }}
              className="f7 moon-gray underline bg-transparent bn pointer"
            >
              reset
            </button>
          </div>
        </div>
      </div>
      <nav aria-label="Trainer sections" className="mw9 center ph3 pb3">
        <div className="grid grid-cols-4 gap-2" role="tablist">
          {TABS.map((t) => {
            const active = view === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onNavigate(t.id)}
                className={`flex items-center justify-center gap-1 rounded-xl pv2 ph1 f6 fw6 transition cursor-pointer ${
                  active
                    ? 'bg-gold-400 text-ink-950'
                    : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
                }`}
              >
                <span aria-hidden>{t.icon}</span>
                <span className="dn di-ns">{t.label}</span>
                <span className="di dn-ns f7">{t.label.slice(0, 4)}</span>
              </button>
            );
          })}
        </div>
        <div className="dn-ns flex justify-between items-center mt2">
          <span className="f7 moon-gray">{progress}% · {state.xp} XP</span>
          <button
            type="button"
            onClick={() => {
              if (confirm('Reset all progress?')) reset();
            }}
            className="f7 moon-gray underline bg-transparent bn pointer"
          >
            reset
          </button>
        </div>
      </nav>
    </header>
  );
});
