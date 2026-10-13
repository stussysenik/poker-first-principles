import { describe, expect, it } from 'vitest';
import {
  compareHands,
  evaluate,
  fullDeck,
  parseCard,
  parseCards,
  showdown,
} from './cards';

describe('cards: deck primitives', () => {
  it('builds a 52-card unique deck', () => {
    const deck = fullDeck();
    expect(deck).toHaveLength(52);
    const keys = new Set(deck.map((c) => `${c.rank}${c.suit}`));
    expect(keys.size).toBe(52);
  });

  it('parses tokens like As/Td/9c', () => {
    expect(parseCard('As')).toEqual({ rank: 14, suit: '♠' });
    expect(parseCard('Td')).toEqual({ rank: 10, suit: '♦' });
    expect(parseCard('9c')).toEqual({ rank: 9, suit: '♣' });
  });

  it('rejects invalid tokens', () => {
    expect(() => parseCard('Joker')).toThrow();
    expect(() => parseCard('Ax')).toThrow();
  });
});

describe('cards: evaluation', () => {
  it('ranks flush above straight, full house above flush', () => {
    const flush = parseCards(['Ah', '9h', '7h', '5h', '2h']);
    const straight = parseCards(['9c', 'Td', 'Jh', 'Qs', 'Kd']);
    const boat = parseCards(['Ah', 'Ad', 'Ac', '9h', '9d']);
    expect(compareHands(flush, straight)).toBeGreaterThan(0);
    expect(compareHands(boat, flush)).toBeGreaterThan(0);
  });

  it('uses kickers: AQ beats AJ on ace-high board', () => {
    const hero = [...parseCards(['As', 'Qd']), ...parseCards(['Ah', '9c', '4d', '6s', '3h'])];
    const villain = [...parseCards(['Ac', 'Js']), ...parseCards(['Ah', '9c', '4d', '6s', '3h'])];
    expect(compareHands(hero, villain)).toBeGreaterThan(0);
  });

  it('detects the wheel straight (A-2-3-4-5)', () => {
    const wheel = evaluate(parseCards(['As', '2d', '3c', '4h', '5s']));
    expect(wheel.category).toBe('Straight');
    expect(wheel.tiebreak[0]).toBe(5);
  });

  it('splits identical boards', () => {
    const board = parseCards(['Ad', 'Kd', 'Qd', 'Jd', 'Td']);
    const h = [...parseCards(['2c', '3c']), ...board];
    const v = [...parseCards(['7h', '8h']), ...board];
    expect(compareHands(h, v)).toBe(0);
  });

  it('full house compares trips first (QQQ33 > JJJAA)', () => {
    const a = parseCards(['Qh', 'Qd', 'Qc', '3s', '3d']);
    const b = parseCards(['Jh', 'Jd', 'Jc', 'As', 'Ad']);
    expect(compareHands(a, b)).toBeGreaterThan(0);
  });

  it('showdown helper picks hero with set over two pair', () => {
    const r = showdown(
      parseCards(['9c', '9d']),
      parseCards(['Ac', 'Kd']),
      parseCards(['9h', 'As', '5c', '2d', '7s']),
    );
    expect(r).toBe(1);
  });

  it('best-5-of-7 finds the flush', () => {
    const seven = parseCards(['Ah', 'Kh', 'Qd', 'Jc', '9h', '7h', '2h']);
    // Ah Kh 9h 7h 2h = Ace-high flush available
    expect(evaluate(seven).category).toBe('Flush');
  });
});
