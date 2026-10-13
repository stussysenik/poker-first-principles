/**
 * curriculum.ts — the constrained learning path, as DATA.
 * Components render this; they never hardcode poker facts.
 * Order matters: modules unlock sequentially (trainer store enforces).
 */

export interface QuizQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly why: string;
}

export interface LessonBlock {
  readonly heading: string;
  readonly text: string;
  readonly bullets?: readonly string[];
  readonly callout?: string;
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly minutes: number;
  readonly objective: string;
  readonly blocks: readonly LessonBlock[];
  readonly quiz: readonly QuizQuestion[];
}

export interface Module {
  readonly id: string;
  readonly index: number;
  readonly title: string;
  readonly tagline: string;
  readonly icon: string;
  readonly color: string;
  readonly lesson: Lesson;
}

export const MODULES: readonly Module[] = [
  {
    id: 'deck',
    index: 0,
    title: 'First Principles: The Deck',
    tagline: '52 cards, 4 suits, 13 ranks — everything derives from this.',
    icon: '🂡',
    color: '#eebc4d',
    lesson: {
      id: 'deck-lesson',
      title: 'The deck is the universe',
      minutes: 6,
      objective: 'Name every suit/rank, explain kickers, and count combos.',
      blocks: [
        {
          heading: '52 = 4 suits × 13 ranks',
          text: 'No-limit Hold’em uses a standard 52-card deck, no jokers. Suits (♠♥♦♣) are equal — no suit outranks another. Ranks run 2-3-4-5-6-7-8-9-T-J-Q-K-A. Ace is high except in the wheel straight A-2-3-4-5.',
          bullets: [
            '4 suits × 13 ranks = 52 unique cards.',
            '1,326 possible starting hands (169 distinct types).',
            'Suits only matter for flushes — ♠A beats ♦K only by rank.',
          ],
        },
        {
          heading: 'Ranks and kickers',
          text: 'You always make the best 5-card hand from 7 (2 hole + 5 board). Unused cards don’t play. The highest unmatched side card — the kicker — decides tied pairs.',
          bullets: [
            'A♠ K♦ on A♥ 9♣ 4♦ beats A♣ Q♠ (K kicker > Q).',
            'Board plays when it is better than any hole-card combo.',
          ],
          callout: 'Mental model: your hand = max over all 21 five-card subsets of 7.',
        },
        {
          heading: 'Combos: why counting matters',
          text: 'There are 16 combos of AK (4 suited + 12 offsuit), 6 combos of a pair like QQ, 4 combos of a suited hand like A5s. Fewer combos = rarer and easier to “have it”. You’ll use this in ranges later.',
          bullets: ['Pairs: 6 combos each.', 'Suited non-pair: 4 combos.', 'Offsuit non-pair: 12 combos.'],
        },
      ],
      quiz: [
        {
          id: 'deck-q1',
          prompt: 'How many cards in a Hold’em deck, and do suits have rank?',
          options: ['52 cards, suits are equal', '54 with jokers, spades highest', '52 cards, hearts highest', '48 cards, suits are equal'],
          correctIndex: 0,
          why: 'Standard 52-card deck, no jokers. Suits are equal; only rank + flush structure matter.',
        },
        {
          id: 'deck-q2',
          prompt: 'Board A♥ K♣ 9♦ 6♠ 3♥. Hero holds A♠ Q♦, villain A♣ J♠. Who wins?',
          options: ['Hero — Q kicker plays', 'Villain — Jack is “lucky”', 'Tie — both have pair of aces', 'Villain — suits break ties'],
          correctIndex: 0,
          why: 'Both pair aces; kickers decide. Q > J so hero wins. Suits never break ties.',
        },
        {
          id: 'deck-q3',
          prompt: 'How many combos of pocket Queens (QQ)?',
          options: ['6', '4', '12', '16'],
          correctIndex: 0,
          why: 'C(4,2) = 6 suit combos for any pair.',
        },
        {
          id: 'deck-q4',
          prompt: 'Which straight is legal?',
          options: ['A-2-3-4-5 (wheel)', 'K-A-2-3-4 (wrap)', 'Q-K-A-2-3', 'J-Q-K-A-2'],
          correctIndex: 0,
          why: 'Ace plays high OR low only in the wheel. “Wrap” straights don’t exist.',
        },
      ],
    },
  },
  {
    id: 'rankings',
    index: 1,
    title: 'Hand Rankings, Cold',
    tagline: 'Nine hands in order — with the tiebreaks that actually cost money.',
    icon: '🏆',
    color: '#7dd3a8',
    lesson: {
      id: 'rankings-lesson',
      title: 'Weak → nuts, with examples',
      minutes: 10,
      objective: 'Rank any two 5-card hands and recite tiebreaks.',
      blocks: [
        {
          heading: 'The order (memorize this)',
          text: 'High card < pair < two pair < trips < straight < flush < full house < quads < straight flush. Royal flush is just an Ace-high straight flush — not a separate hand.',
          bullets: [
            'Full house beats flush; flush beats straight — the #1 beginner mix-up.',
            'Trips (one hole card + pair on board) vs set (pair in hand): sets hide better.',
          ],
        },
        {
          heading: 'Tiebreaks that cost pots',
          text: 'Pairs/trips/quads compare the made part first, then kickers high→low. Straights/flushes compare the top card. Full houses compare the trips first (“Queens full of threes” beats “Jacks full of aces”).',
          bullets: [
            'K♠ K♥ Q♦ J♣ 9♠ beats K♦ K♣ Q♥ T♣ 9♦ (J kicker > T).',
            'Flush A-9-7-5-2 beats flush A-9-7-4-3 (fifth card matters).',
            'Split pot when best five are identical — kickers that don’t play don’t count.',
          ],
          callout: 'Drill this until it is instant: the Rank Drill under “Drills” randomizes pairs of hands.',
        },
      ],
      quiz: [
        {
          id: 'rank-q1',
          prompt: 'Which wins: flush vs straight?',
          options: ['Flush', 'Straight', 'Tie', 'Depends on suits'],
          correctIndex: 0,
          why: 'Flush (5 same suit) outranks any straight. Order: … straight < flush < full house.',
        },
        {
          id: 'rank-q2',
          prompt: 'Board pairs twice: A-A-K-K-Q. Hero has J-T. What does hero play?',
          options: ['Two pair, aces and kings, Q kicker — J-T don’t play (split if villain same)', 'Straight', 'Full house', 'Flush'],
          correctIndex: 0,
          why: 'Best five = A-A-K-K-Q. Hole cards that don’t improve the board don’t play.',
        },
        {
          id: 'rank-q3',
          prompt: 'QQQ33 vs JJJAA — who wins?',
          options: ['QQQ33 — trips Queens beat trips Jacks', 'JJJAA — aces kicker', 'Split', 'Depends on suits'],
          correctIndex: 0,
          why: 'Full houses compare the three-of-a-kind first. Queens full > Jacks full regardless of the pair.',
        },
        {
          id: 'rank-q4',
          prompt: 'Royal flush is…',
          options: ['An Ace-high straight flush', 'A separate hand above straight flush', 'Four aces + royal card', 'A flush with face cards'],
          correctIndex: 0,
          why: '“Royal” is just a name for T-J-Q-K-A suited.',
        },
      ],
    },
  },
  {
    id: 'anatomy',
    index: 2,
    title: 'Anatomy of a Hand',
    tagline: 'Blinds → deal → four betting rounds → showdown.',
    icon: '🔄',
    color: '#8ecae6',
    lesson: {
      id: 'anatomy-lesson',
      title: 'Follow one hand street by street',
      minutes: 12,
      objective: 'Narrate every street, deal, and action option without notes.',
      blocks: [
        {
          heading: 'Setup: blinds force action',
          text: 'Cash example: $1/$2 blinds. Button (dealer) posts nothing, small blind posts $1, big blind posts $2 before cards. These dead chips are what you fight for — no blinds, everyone would fold to aces.',
          bullets: [
            'UTG acts first preflop; BB acts last (has option).',
            'Postflop, SB acts first and Button acts last.',
            'Stacks in chips; bets must be at least the big blind preflop.',
          ],
        },
        {
          heading: 'The four streets',
          text: 'Preflop: 2 hole cards each, betting from UTG. Flop: 3 community cards, then betting. Turn: 1 card (4 on board). River: final card (5 on board). Showdown: best 5 of 7 wins; last aggressor shows first.',
          bullets: [
            'Burn card before each street (anti-cheating ritual).',
            '5 community cards are shared by everyone.',
            'If all fold to a bet, the bettor wins immediately — no showdown.',
          ],
        },
        {
          heading: 'Your six words: check, bet, call, raise, fold, all-in',
          text: 'Check = pass with no bet to face. Bet = first chips in on a street. Call = match. Raise = increase (min-raise = at least double the last bet/raise increment). Fold = surrender. All-in = commit stack; side pots form when stacks differ.',
          callout: 'Table line that matters: “last aggressor shows first.” Betting wins you pots AND information.',
        },
      ],
      quiz: [
        {
          id: 'anat-q1',
          prompt: 'Who acts first preflop (9-handed)?',
          options: ['UTG (left of BB)', 'Small blind', 'Button', 'Big blind'],
          correctIndex: 0,
          why: 'Preflop starts UTG; postflop starts SB. BB acts last preflop.',
        },
        {
          id: 'anat-q2',
          prompt: 'Flop bet 10, you want to raise. Minimum raise to?',
          options: ['20 total (raise by 10)', '15 total', '30 total', 'Any amount over 10'],
          correctIndex: 0,
          why: 'Min-raise = match then add at least the last increment: 10 + 10 = 20 total.',
        },
        {
          id: 'anat-q3',
          prompt: 'Everyone folds to your river bet. What happens?',
          options: ['You win immediately, no showdown', 'You must show to claim', 'Split the blinds', 'Replay the hand'],
          correctIndex: 0,
          why: 'Uncalled bets win the pot outright. Showing is optional (sometimes strategic).',
        },
        {
          id: 'anat-q4',
          prompt: 'At showdown, who shows first?',
          options: ['Last aggressor (last bet/raise)', 'Button always', 'Small blind always', 'Shortest stack'],
          correctIndex: 0,
          why: 'Last aggressive action shows first; if no river bet, first to act (SB side) shows first.',
        },
      ],
    },
  },
  {
    id: 'positions',
    index: 3,
    title: 'Positions & Turn Order',
    tagline: 'Where you sit decides what you can profitably play.',
    icon: '🧭',
    color: '#c8b6ff',
    lesson: {
      id: 'positions-lesson',
      title: 'Position is information',
      minutes: 8,
      objective: 'Label all 9 seats and explain why late position prints.',
      blocks: [
        {
          heading: 'The nine seats',
          text: 'Clockwise from button: BTN (dealer, best), SB (worst postflop, half-blind in), BB (gets discount preflop), UTG / UTG+1 (earliest, tightest), MP1 / MP2, HJ (hijack), CO (cutoff, second-best). 6-max drops the early seats.',
          bullets: [
            'Early (UTG–MP): play ~10–15% of hands.',
            'Middle (HJ): ~18–20%. Late (CO/BTN): 25–45%+.',
            'Blinds are losing seats long-term — defend selectively, don’t “protect” wide.',
          ],
        },
        {
          heading: 'Why acting last wins',
          text: 'Last to act sees bets, can close action, controls pot size, bluffs more accurately, and realizes equity (sees free cards). First to act guesses. Over thousands of hands this edge is massive.',
          callout: 'Rule of thumb: the earlier your seat, the stronger your hand must be to enter.',
        },
      ],
      quiz: [
        {
          id: 'pos-q1',
          prompt: 'Best long-term seat?',
          options: ['Button', 'Small blind', 'UTG', 'Big blind'],
          correctIndex: 0,
          why: 'Button acts last postflop every street — maximum information and pot control.',
        },
        {
          id: 'pos-q2',
          prompt: 'You hold K♦9♦. UTG raises, two callers. You are in MP1. Correct play?',
          options: ['Fold — dominated, bad position, multiway', 'Re-raise for value', 'Call — suited king always plays', 'Limp behind'],
          correctIndex: 0,
          why: 'K9s is dominated by KQ/KJ/AK/KK+ and plays poorly out of position multiway. Position + domination = fold.',
        },
        {
          id: 'pos-q3',
          prompt: 'Why do blinds lose money on average?',
          options: ['Forced chips + act first postflop', 'Worse cards dealt', 'Higher rake', 'They always tilt'],
          correctIndex: 0,
          why: 'Blinds invest dead money then play out of position. Minimize losses, don’t force profit.',
        },
      ],
    },
  },
  {
    id: 'betting',
    index: 4,
    title: 'Betting Rules & Showdown',
    tagline: 'Min-raises, all-ins, side pots, and who actually wins.',
    icon: '⚖️',
    color: '#ffafcc',
    lesson: {
      id: 'betting-lesson',
      title: 'No-limit structure without confusion',
      minutes: 10,
      objective: 'Size legal bets, build side pots, run a correct showdown.',
      blocks: [
        {
          heading: 'No-limit sizing',
          text: 'Minimum open is 1 BB (commonly 2–3 BB). Minimum 3-bet/raise = last bet + last increment. There is no cap — you can shove any amount up to your stack. String bets/strings raises (“I call… and raise”) are illegal live: declare clearly.',
          bullets: [
            'Bet $10 into $20 → min-raise to $30 total is wrong; min is $20 total? No: raise BY $10 → $20 total. (Re-read: bet 10, raise to 20 total.)',
            'All-in below a full raise does not reopen betting for already-acted players.',
            'Verbal declarations are binding live.',
          ],
        },
        {
          heading: 'All-ins & side pots',
          text: 'Example: A (100), B (60), C (200). B all-in for 60. Main pot = 60×3 = 180 (everyone contests). Side pot = extra 40×2 from A and C only. B can only win main. Showdown runs best-hand-per-pot.',
          bullets: [
            'Each pot goes to the best hand among its eligible players.',
            'Odd chips go to the closest position left of button.',
          ],
        },
        {
          heading: 'Showdown & muck rules',
          text: 'Last aggressor tables first. Winning hand must table to claim (mucked winners lose). Losers may muck. Misread hands play as tabled — cards speak. One-player-wins (everyone folds) needs no show.',
          callout: 'Protect your hand with a chip; folded/mucked cards are dead. Angle-shooting (fake folds, chip hiding) gets you barred.',
        },
      ],
      quiz: [
        {
          id: 'bet-q1',
          prompt: 'NLHE $1/$2. UTG bets $10. Minimum legal raise total?',
          options: ['$20', '$30', '$12', '$40'],
          correctIndex: 0,
          why: 'Raise by at least the last increment ($10): $10 call + $10 = $20 total.',
        },
        {
          id: 'bet-q2',
          prompt: 'A 100, B 60 all-in, C 200. A and C put in 100 each. Side pot is…',
          options: ['$80 contested by A and C only', '$300 everyone contests', '$60 for B only', 'No side pot'],
          correctIndex: 0,
          why: 'Main = 60×3 = 180. Extra (100−60)×2 = 80 side pot for A/C only.',
        },
        {
          id: 'bet-q3',
          prompt: 'River checks through. Who shows first?',
          options: ['First to act (SB side)', 'Button', 'Biggest stack', 'Preflop raiser'],
          correctIndex: 0,
          why: 'No river aggressor → action order decides: first active player left of button shows first.',
        },
      ],
    },
  },
  {
    id: 'math',
    index: 5,
    title: 'Poker Math Essentials',
    tagline: 'Outs, rule of 2&4, pot odds — fold math, not feelings.',
    icon: '🧮',
    color: '#90e0c0',
    lesson: {
      id: 'math-lesson',
      title: 'Count outs, price the call',
      minutes: 12,
      objective: 'Convert any draw to equity and compare vs pot odds in <20s.',
      blocks: [
        {
          heading: 'Outs: cards that improve you to (likely) best',
          text: 'Flush draw = 9 outs. Open-ender = 8. Gutshot = 4. Two overcards = 6. Discount outs that pair the board or give villain a better flush/straight — “clean” outs only.',
          bullets: [
            'Flush draw + overcard is stronger than listed outs suggest (extra ways to win).',
            'Backdoor draws (≈1.5 outs flop) need a turn card to matter — don’t pay full price.',
          ],
        },
        {
          heading: 'Rule of 2 & 4',
          text: 'Flop→river ≈ outs × 4 (minus ~1% per out above 9). Turn→river ≈ outs × 2 (+1%). So 9-out flush: ~35% by river from flop, ~18% from turn. 8-out straight: ~32% / ~17%. Gutshot 4: ~16% / ~8.5%.',
          bullets: ['9 outs flop ≈ 35%, turn ≈ 18%.', '8 outs flop ≈ 32%, turn ≈ 17%.', '4 outs flop ≈ 16%, turn ≈ 8.5%.'],
          callout: 'Use the Odds Calculator in Drills: enter outs, street, pot, bet — it tells you call/fold by direct odds.',
        },
        {
          heading: 'Pot odds: the price test',
          text: 'Facing $30 into $90: you risk $30 to win $120 → need 30/120 = 25% equity. Formula: toCall / (pot + toCall). If your draw equity > breakeven, calling is directly profitable. Else fold unless implied odds (future winnings when you hit) clearly cover it.',
          bullets: [
            'Half-pot bet needs 25% equity. Full-pot needs 33%. Tiny ¼-pot needs ~17%.',
            'Implied odds help with hidden draws (gutshots, small pairs); reverse-implied hurts dominated draws.',
          ],
        },
      ],
      quiz: [
        {
          id: 'math-q1',
          prompt: 'Flush draw (9 outs) on the flop. Approx equity by river?',
          options: ['≈35%', '≈18%', '≈9%', '≈55%'],
          correctIndex: 0,
          why: '9 × 4 = 36, minus small correction ≈ 35%. (Turn→river is ≈18%.)',
        },
        {
          id: 'math-q2',
          prompt: 'Pot $90, villain bets $30 (total $120 with your call $30). Breakeven?',
          options: ['25%', '33%', '50%', '75%'],
          correctIndex: 0,
          why: '30 / (90+30) = 25%. Need >25% equity to call on direct odds.',
        },
        {
          id: 'math-q3',
          prompt: 'Turn gutshot (4 outs, ≈8.5%) faces full-pot bet (need 33%). Action?',
          options: ['Fold on direct odds — need implied odds', 'Call — gutshots always call', 'Raise — fold equity magic', 'Call — pot odds irrelevant'],
          correctIndex: 0,
          why: '8.5% << 33%. Only continue with strong implied odds (deep stacks, hidden draw, likely payoff).',
        },
      ],
    },
  },
  {
    id: 'preflop',
    index: 6,
    title: 'Preflop Starter + Table Rules',
    tagline: 'A tight winning range and the etiquette that keeps you welcome.',
    icon: '🎯',
    color: '#ffd6a5',
    lesson: {
      id: 'preflop-lesson',
      title: 'Play few hands, play them fast',
      minutes: 10,
      objective: 'Apply a default opening range by position and act correctly at the table.',
      blocks: [
        {
          heading: 'Default open range (6-max, 100bb, unopened pot)',
          text: 'UTG/MP: 77+, ATs+, KJs+, QJs, AJ+, KQ (≈13%). HJ: add A9s-A5s, KTs, QTs, JTs, T9s (≈19%). CO: add all pairs, all suited aces, suited connectors, broadways (≈26%). BTN: add most suited kings/queens, offsuit connectors, weak aces (≈40%+). SB: tighter than BTN (out of position). BB: defend ~40-50% vs min-open with pot odds.',
          bullets: [
            'Raise first-in; limping invites multiway dominated pots.',
            'Facing a raise: 3-bet QQ+/AK for value; call with pairs/suited broadways in position; fold the rest.',
            'Short (<30bb): shove/fold more; deep (>150bb): prefer suited/connected hands.',
          ],
        },
        {
          heading: 'The 7 costly beginner leaks',
          text: 'Playing any ace, any suited hand, or “to see a flop”. Calling 3-bets out of position with weak broadways. Chasing without odds. Slow-playing monsters multiway. Ignoring position. Talking about folded cards mid-hand. Bluffing calling stations.',
          callout: 'If you remember one filter: “Am I in position, with an edge, at the right price?” If no → fold.',
        },
        {
          heading: 'Etiquette & rules that matter',
          text: 'Act in turn. Don’t discuss live hands. Keep cards visible + chips stacked countably (big chips front). One chip = call if no raise declared. verbal is binding. Don’t splash the pot; place bets in front. Tip dealers; be kind to fish — they fund the game.',
          bullets: [
            'Check the nuts last to act? Often illegal/unethical (soft-play). Bet it.',
            'Show one, show all: showing cards to one player can obligate showing the table.',
            'Protect your hand; misdeals and exposed cards have floor rulings — call the floor, never grab the pot.',
          ],
        },
      ],
      quiz: [
        {
          id: 'pre-q1',
          prompt: 'Unopened, UTG 100bb. Which is a standard open?',
          options: ['A♠J♠ raise', 'J♦6♦ limp', 'K♣9♣ call the blind (limp)', '7♥2♦ raise “for balance”'],
          correctIndex: 0,
          why: 'UTG plays strong high cards + pairs. J6s/72o/K9o are folds; limping first-in is a leak.',
        },
        {
          id: 'pre-q2',
          prompt: 'BTN vs CO open: which defends widest correctly?',
          options: ['BTN calls wider — position + closing action', 'SB calls widest', 'UTG cold-calls widest', 'All equal'],
          correctIndex: 0,
          why: 'Button has position + closes action, so it realizes equity best.',
        },
        {
          id: 'pre-q3',
          prompt: 'Live: you toss one $100 chip silently into a $40 pot facing a $30 bet. This is…',
          options: ['A call (one-chip rule)', 'A raise to $100', 'An all-in', 'A fold'],
          correctIndex: 0,
          why: 'Single oversized chip without verbal raise = call. Declare “raise” + amount first.',
        },
        {
          id: 'pre-q4',
          prompt: 'Biggest beginner leak?',
          options: ['Playing too many hands out of position', 'Folding too much preflop', 'Betting too big with nuts', 'Leaving on time'],
          correctIndex: 0,
          why: 'Loose-passive out-of-position play bleeds EV. Tight + in position + aggressive wins at low stakes.',
        },
      ],
    },
  },
] as const;

export type ModuleId = (typeof MODULES)[number]['id'];
