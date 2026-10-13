/**
 * cards.ts — pure, framework-free poker primitives.
 * UI = f(state): all rendering derives from these immutable values.
 * No Date.now / Math.random inside evaluators (shuffle is explicit + injectable).
 */

export const SUITS = ['♠', '♥', '♦', '♣'] as const;
export type Suit = (typeof SUITS)[number];

export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;
export type Rank = (typeof RANKS)[number];

export interface Card {
  readonly rank: Rank;
  readonly suit: Suit;
}

export const RANK_LABEL: Record<Rank, string> = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: 'T',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
};

export const RANK_NAME: Record<Rank, string> = {
  2: 'Two',
  3: 'Three',
  4: 'Four',
  5: 'Five',
  6: 'Six',
  7: 'Seven',
  8: 'Eight',
  9: 'Nine',
  10: 'Ten',
  11: 'Jack',
  12: 'Queen',
  13: 'King',
  14: 'Ace',
};

const SUIT_LETTER: Record<string, Suit> = { s: '♠', h: '♥', d: '♦', c: '♣' };

/** Parse "As", "Td", "9c" -> Card. Throws on invalid input (fail fast, total function otherwise). */
export function parseCard(token: string): Card {
  const t = token.trim();
  if (t.length < 2 || t.length > 3) throw new Error(`Invalid card token: ${token}`);
  const rankCh = t.slice(0, -1).toUpperCase();
  const suitCh = t.slice(-1).toLowerCase();
  const suit = SUIT_LETTER[suitCh];
  if (!suit) throw new Error(`Invalid suit in ${token}`);
  const rankMap: Record<string, Rank> = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
    '10': 10, T: 10, J: 11, Q: 12, K: 13, A: 14,
  };
  const rank = rankMap[rankCh];
  if (!rank) throw new Error(`Invalid rank in ${token}`);
  return { rank, suit };
}

export function parseCards(tokens: readonly string[]): readonly Card[] {
  return tokens.map(parseCard);
}

export function formatCard(card: Card): string {
  return `${RANK_LABEL[card.rank]}${card.suit}`;
}

export function isRed(suit: Suit): boolean {
  return suit === '♥' || suit === '♦';
}

/** Full 52-card deck, sorted. Shuffle explicitly via shuffled() so tests stay deterministic. */
export function fullDeck(): readonly Card[] {
  const out: Card[] = [];
  for (const s of SUITS) for (const r of RANKS) out.push({ rank: r, suit: s });
  return out;
}

export function shuffled(deck: readonly Card[], rand: () => number = Math.random): readonly Card[] {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------------------------------------------------------------------------
// Hand evaluation (5..7 cards, Texas Hold'em)
// ---------------------------------------------------------------------------

export type HandCategory =
  | 'High Card'
  | 'One Pair'
  | 'Two Pair'
  | 'Three of a Kind'
  | 'Straight'
  | 'Flush'
  | 'Full House'
  | 'Four of a Kind'
  | 'Straight Flush';

export const CATEGORY_RANK: Record<HandCategory, number> = {
  'High Card': 0,
  'One Pair': 1,
  'Two Pair': 2,
  'Three of a Kind': 3,
  Straight: 4,
  Flush: 5,
  'Full House': 6,
  'Four of a Kind': 7,
  'Straight Flush': 8,
};

export interface EvaluatedHand {
  readonly category: HandCategory;
  readonly score: number;
  /** Tiebreak ranks, high to low. Lexicographic compare. */
  readonly tiebreak: readonly number[];
  /** Best 5 cards that make the hand. */
  readonly bestFive: readonly Card[];
  readonly description: string;
}

function straightHigh(ranks: readonly number[]): number | null {
  const uniq = [...new Set(ranks)].sort((a, b) => b - a);
  // wheel: A-5
  const withWheel = uniq.includes(14) ? [...uniq, 1] : uniq;
  for (let i = 0; i + 4 < withWheel.length; i++) {
    const seq = withWheel.slice(i, i + 5);
    if (seq[0] - seq[4] === 4 && new Set(seq).size === 5) return seq[0] === 1 ? 5 : seq[0];
  }
  // also handle exact 5-high wheel where seq[0]=5
  if (uniq.includes(14) && uniq.includes(5) && uniq.includes(4) && uniq.includes(3) && uniq.includes(2)) return 5;
  return null;
}

function combinations<T>(arr: readonly T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  if (arr.length === k) return [[...arr]];
  const [head, ...rest] = arr;
  return [
    ...combinations(rest, k).map((c) => c),
    ...combinations(rest, k - 1).map((c) => [head, ...c]),
  ];
}

export function evaluateFive(cards: readonly Card[]): EvaluatedHand {
  if (cards.length !== 5) throw new Error('evaluateFive needs exactly 5 cards');
  const ranks = cards.map((c) => c.rank).sort((a, b) => b - a);
  const flush = cards.every((c) => c.suit === cards[0].suit);
  const sHigh = straightHigh(ranks);
  const counts = new Map<number, number>();
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1);
  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  // groups: [rank, count]

  const byCount = (n: number) => groups.filter(([, c]) => c === n).map(([r]) => r).sort((a, b) => b - a);
  const quads = byCount(4);
  const trips = byCount(3);
  const pairs = byCount(2);
  const kickers = byCount(1);

  let category: HandCategory;
  let tiebreak: number[];
  if (flush && sHigh !== null) {
    category = 'Straight Flush';
    tiebreak = [sHigh];
  } else if (quads.length === 1) {
    category = 'Four of a Kind';
    tiebreak = [quads[0], kickers[0]];
  } else if (trips.length === 1 && pairs.length >= 1) {
    category = 'Full House';
    tiebreak = [trips[0], pairs[0]];
  } else if (flush) {
    category = 'Flush';
    tiebreak = ranks;
  } else if (sHigh !== null) {
    category = 'Straight';
    tiebreak = [sHigh];
  } else if (trips.length === 1) {
    category = 'Three of a Kind';
    tiebreak = [trips[0], ...kickers];
  } else if (pairs.length >= 2) {
    category = 'Two Pair';
    tiebreak = [pairs[0], pairs[1], kickers[0]];
  } else if (pairs.length === 1) {
    category = 'One Pair';
    tiebreak = [pairs[0], ...kickers];
  } else {
    category = 'High Card';
    tiebreak = ranks;
  }

  return {
    category,
    score: CATEGORY_RANK[category],
    tiebreak,
    bestFive: cards,
    description: describeHand(category, tiebreak),
  };
}

function describeHand(cat: HandCategory, tb: readonly number[]): string {
  const n = (r: number) => (r === 1 ? 'Five' : RANK_NAME[r as Rank]);
  switch (cat) {
    case 'Straight Flush': return `${n(tb[0])}-high straight flush`;
    case 'Four of a Kind': return `Four ${n(tb[0])}s`;
    case 'Full House': return `${n(tb[0])}s full of ${n(tb[1])}s`;
    case 'Flush': return `${n(tb[0])}-high flush`;
    case 'Straight': return `${n(tb[0])}-high straight`;
    case 'Three of a Kind': return `Three ${n(tb[0])}s`;
    case 'Two Pair': return `${n(tb[0])}s and ${n(tb[1])}s`;
    case 'One Pair': return `Pair of ${n(tb[0])}s`;
    default: return `${n(tb[0])}-high`;
  }
}

/** Best 5 of 5..7. Pure + total over valid inputs. */
export function evaluate(cards: readonly Card[]): EvaluatedHand {
  if (cards.length < 5 || cards.length > 7) throw new Error('evaluate needs 5-7 cards');
  if (cards.length === 5) return evaluateFive(cards);
  let best: EvaluatedHand | null = null;
  for (const five of combinations(cards, 5)) {
    const cur = evaluateFive(five);
    if (!best || compareEvaluated(cur, best) > 0) best = cur;
  }
  return best!;
}

/** >0 if a wins, <0 if b wins, 0 tie. */
export function compareEvaluated(a: EvaluatedHand, b: EvaluatedHand): number {
  if (a.score !== b.score) return a.score - b.score;
  const n = Math.max(a.tiebreak.length, b.tiebreak.length);
  for (let i = 0; i < n; i++) {
    const d = (a.tiebreak[i] ?? 0) - (b.tiebreak[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export function compareHands(a: readonly Card[], b: readonly Card[]): number {
  return compareEvaluated(evaluate(a), evaluate(b));
}

/** Canonical ordered hand-rank table for teaching (weak -> strong). */
export interface HandRankRow {
  readonly category: HandCategory;
  readonly example: readonly string[];
  readonly beats: string;
  readonly odds: string;
}

export const HAND_RANK_TABLE: readonly HandRankRow[] = [
  { category: 'High Card', example: ['As', 'Kd', '9c', '6h', '3d'], beats: 'Nothing — worst hand', odds: '~50% of 7-card deals' },
  { category: 'One Pair', example: ['Ah', 'Ad', '9c', '6h', '3d'], beats: 'High card', odds: '~44%' },
  { category: 'Two Pair', example: ['Ah', 'Ad', '9c', '9h', '3d'], beats: 'One pair', odds: '~23.5%' },
  { category: 'Three of a Kind', example: ['Ah', 'Ad', 'Ac', '9h', '3d'], beats: 'Two pair', odds: '~4.8%' },
  { category: 'Straight', example: ['9c', 'Td', 'Jh', 'Qs', 'Kd'], beats: 'Trips', odds: '~4.6%' },
  { category: 'Flush', example: ['Ah', '9h', '7h', '5h', '2h'], beats: 'Straight', odds: '~3.0%' },
  { category: 'Full House', example: ['Ah', 'Ad', 'Ac', '9h', '9d'], beats: 'Flush', odds: '~2.6%' },
  { category: 'Four of a Kind', example: ['Ah', 'Ad', 'Ac', 'As', '9d'], beats: 'Full house', odds: '~0.17%' },
  { category: 'Straight Flush', example: ['9h', 'Th', 'Jh', 'Qh', 'Kh'], beats: 'Everything', odds: '~0.03% (royal incl.)' },
];

/** Winner-take-all showdown helper used by drills. Returns 0/1/2 (tie/hero/villain). */
export function showdown(
  hero: readonly Card[],
  villain: readonly Card[],
  board: readonly Card[],
): 0 | 1 | 2 {
  const h = evaluate([...hero, ...board]);
  const v = evaluate([...villain, ...board]);
  const c = compareEvaluated(h, v);
  return c === 0 ? 0 : c > 0 ? 1 : 2;
}
