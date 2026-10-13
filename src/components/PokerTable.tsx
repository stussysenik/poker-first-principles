import { CardRow } from './PlayingCard';

interface Props {
  hero: readonly string[];
  board: readonly string[];
  pot: number;
  toCall: number;
  label?: string;
}

/**
 * Felt table visual — pure function of (hero, board, pot, toCall).
 * Tachyons for layout rhythm (pa3, tc, f6), Uno for felt theme.
 */
export function PokerTable({ hero, board, pot, toCall, label }: Props) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-felt-900 pa3 pa4-ns">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{ background: 'radial-gradient(ellipse at 50% 30%, #1b4a3c 0%, #0e2a22 60%, #0a1f1a 100%)' }}
      />
      <div className="relative">
        {label && (
          <p className="f7 ttu tracked moon-gray tc mb2">{label}</p>
        )}
        <div className="flex flex-column items-center gap-3">
          <div className="tc">
            <p className="f7 moon-gray mb1 ttu tracked">Board</p>
            <CardRow cards={board} size="md" />
          </div>
          <div className="flex items-center gap-2 justify-center">
            <span className="chip bg-gold-400 text-ink-950">POT {pot}</span>
            {toCall > 0 ? (
              <span className="chip bg-white/10 text-white border border-white/20">TO CALL {toCall}</span>
            ) : (
              <span className="chip bg-white/10 text-white border border-white/20">NO BET TO YOU</span>
            )}
          </div>
          <div className="tc">
            <p className="f7 moon-gray mb1 ttu tracked">Hero</p>
            <CardRow cards={hero} size="lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
