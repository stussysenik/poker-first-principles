/** Rules reference — searchable, data-driven (not hardcoded JSX). */

export interface RuleSection {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly points: readonly string[];
}

export const RULE_SECTIONS: readonly RuleSection[] = [
  {
    id: 'setup',
    title: 'Setup & Objective',
    icon: '🎲',
    points: [
      'Texas Hold’em: 2 hole cards + 5 community cards; best 5-card hand wins at showdown.',
      '2–10 players; one dealer button moves clockwise each hand.',
      'Objective: win chips — either every opponent folds to your bet, or you hold best hand at showdown.',
      'Chips = money (cash) or tournament life (freezeout). No IOUs, no string bets.',
    ],
  },
  {
    id: 'blinds',
    title: 'Blinds & Deal',
    icon: '💰',
    points: [
      'Small blind posts ½ BB, big blind posts 1 BB before cards (e.g. $1/$2).',
      'Each player receives 2 face-down hole cards starting left of button.',
      'Preflop action starts UTG (left of BB); postflop starts SB / first active left of button.',
      'Dealer burns one card before flop, turn, and river.',
    ],
  },
  {
    id: 'actions',
    title: 'Legal Actions',
    icon: '🗣️',
    points: [
      'Check: pass when no bet faces you (tapping table). Cannot check facing a bet.',
      'Bet: first wager on a street. Call: match current bet. Raise: increase by at least the last increment.',
      'Fold: surrender cards + pot claim. All-in: risk entire stack; further bets form side pots.',
      'Verbal declarations binding live. One oversized chip silently = call. Declare raises clearly.',
    ],
  },
  {
    id: 'streets',
    title: 'The Four Streets',
    icon: '🛣️',
    points: [
      'Preflop: after hole cards, UTG → button → blinds. Min open = 1 BB (typically 2–3 BB).',
      'Flop: 3 community cards + betting round. Turn: 4th card + betting (bets often double in limit).',
      'River: 5th + final card + betting. Showdown if ≥2 remain: best 5 of 7 wins.',
      'Kicker decides ties; identical 5-card hands split the pot (odd chip left of button).',
    ],
  },
  {
    id: 'showdown',
    title: 'Showdown Order',
    icon: '👁️',
    points: [
      'Last aggressor (last bet/raise) tables first. If checked through, first to act shows first.',
      'Cards speak: misread hand still plays as tabled. Winner must table to claim — mucked winners lose.',
      'Losers may muck. Showing to one player can obligate showing the table (show one, show all).',
      'Uncalled bet wins immediately — no need to show (showing is optional/strategic).',
    ],
  },
  {
    id: 'sidepots',
    title: 'All-ins & Side Pots',
    icon: '🥧',
    points: [
      'Short stack all-in contests only the pot it contributed to (main pot).',
      'Example: A 100, B 60, C 200 → main 180 (60×3) for all; side 80 ((100−60)×2) for A/C only.',
      'Each pot awarded to best eligible hand. Side pots settled high→low.',
      'All-in below a full raise does not reopen betting for players who already acted.',
    ],
  },
  {
    id: 'irregular',
    title: 'Irregularities (Call the Floor)',
    icon: '🚨',
    points: [
      'Exposed/misdealt cards: floor decides (usually dead card + replacement on flop deal).',
      'Acting out of turn: action may stand with penalty; check with house rules before angle-shooting claims.',
      'Chips in pot are committed. Forward motion / crossing betting line can bind live — know house rule.',
      'Protect your hand with a chip/card protector. Unprotected cards mucked by dealer are dead.',
    ],
  },
  {
    id: 'etiquette',
    title: 'Etiquette (Stay Welcome)',
    icon: '🤝',
    points: [
      'Act in turn, keep cards visible, stack chips countably (denominations visible, big chips front).',
      'Never discuss live hands, react to boards, or reveal folded cards mid-hand.',
      'Don’t splash the pot — place bets in front. Tip dealers. Be gracious to recreational players.',
      'Checking the nuts last to act can be penalized as soft-play. Bet your monsters.',
    ],
  },
];
