import { memo } from 'react';
import { isRed, parseCard } from '../domain/cards';
import type { Card } from '../domain/cards';

interface Props {
  token: string | Card;
  size?: 'sm' | 'md' | 'lg';
}

/** Pure presentational card. Tachyons handles spacing/type, Uno handles theme. */
export const PlayingCard = memo(function PlayingCard({ token, size = 'md' }: Props) {
  const card: Card = typeof token === 'string' ? parseCard(token) : token;
  const red = isRed(card.suit);
  const dims =
    size === 'sm'
      ? 'w-10 h-14 text-sm'
      : size === 'lg'
        ? 'w-16 h-22 text-xl'
        : 'w-12 h-17 text-base';
  return (
    <div
      aria-label={`${card.rank} of ${card.suit}`}
      className={`${dims} flex flex-col items-center justify-center rounded-lg bg-white shadow-[0_2px_10px_rgba(0,0,0,0.45)] border border-black/20 fw7 select-none`}
    >
      <span className={`lh-title ${red ? 'dark-red' : 'near-black'}`}>
        {rankLabel(card.rank)}
        {card.suit}
      </span>
      <span className={`f7 ${red ? 'dark-red' : 'near-black'} o-70`}>
        {card.suit}
      </span>
    </div>
  );
});

function rankLabel(rank: number): string {
  if (rank === 14) return 'A';
  if (rank === 13) return 'K';
  if (rank === 12) return 'Q';
  if (rank === 11) return 'J';
  if (rank === 10) return 'T';
  return String(rank);
}

export function CardRow({ cards, size }: { cards: readonly string[]; size?: Props['size'] }) {
  if (cards.length === 0) return <span className="moon-gray f6 i">— no cards —</span>;
  return (
    <div className="flex flex-wrap gap-2">
      {cards.map((c) => (
        <PlayingCard key={c} token={c} size={size} />
      ))}
    </div>
  );
}
