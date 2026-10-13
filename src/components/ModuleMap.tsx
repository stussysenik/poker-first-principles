import { memo } from 'react';
import { MODULES } from '../data/curriculum';
import { isModuleUnlocked, useTrainer, PASS_SCORE } from '../state/trainer';

interface Props {
  selectedId: string;
  onSelect(moduleId: string): void;
}

/** Vertical path with lock states. Pure render of (MODULES × quiz records). */
export const ModuleMap = memo(function ModuleMap({ selectedId, onSelect }: Props) {
  const { state } = useTrainer();

  return (
    <ol className="list pl0 ma0 flex flex-column gap-2">
      {MODULES.map((m) => {
        const unlocked = isModuleUnlocked(m.index, state.quiz);
        const rec = state.quiz[m.id];
        const selected = selectedId === m.id;
        return (
          <li key={m.id}>
            <button
              type="button"
              disabled={!unlocked}
              onClick={() => onSelect(m.id)}
              aria-current={selected ? 'true' : undefined}
              className={`w-full text-left flex items-center gap-3 pa3 rounded-2xl border transition cursor-pointer ${
                selected
                  ? 'bg-white text-ink-950 border-white'
                  : unlocked
                    ? 'bg-ink-900 text-white border-white/10 hover:border-white/30'
                    : 'bg-ink-900/50 text-white/40 border-white/5'
              } disabled:cursor-not-allowed`}
            >
              <span
                aria-hidden
                className="flex items-center justify-center w-10 h-10 rounded-xl text-xl shrink-0"
                style={{ background: unlocked ? m.color : '#28303f' }}
              >
                {unlocked ? m.icon : '🔒'}
              </span>
              <span className="flex-1">
                <span className="db f7 ttu tracked fw7 o-70">
                  Module {m.index + 1} · {m.lesson.minutes} min
                </span>
                <span className="db f5 fw7 lh-title">{m.title}</span>
                <span className={`db f6 lh-copy ${selected ? 'text-ink-900/70' : 'moon-gray'}`}>
                  {m.tagline}
                </span>
              </span>
              <span className="tc shrink-0" aria-label={rec?.passed ? 'completed' : unlocked ? 'available' : 'locked'}>
                {rec?.passed ? (
                  <span className="chip bg-green-600 text-white">✓ {rec.best}%</span>
                ) : rec ? (
                  <span className="chip bg-white/10 border border-white/20">↻ {rec.best}%</span>
                ) : unlocked ? (
                  <span className="chip bg-gold-400 text-ink-950">START</span>
                ) : (
                  <span className="f7">🔒 {PASS_SCORE}% to unlock</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
});
