# ♠ Poker First Principles — Constrained Hold'em Trainer

A **mobile-responsive, constrained trainer** that teaches Texas Hold'em from first principles:
deck → hand rankings → anatomy of a hand → positions → betting rules → poker math →
preflop ranges, proven in **12 graded game situations**, speed drills, and a searchable
rules reference.

Built as a **hireable portfolio piece**: strict TypeScript, pure domain logic with tests,
reducer-driven progress, data-driven curriculum, and a felt-and-gold responsive UI in
**React 19 + UnoCSS + Tachyons**.

## ✨ What it teaches (all rules, no gaps)

| # | Module | You will be able to… |
|---|--------|----------------------|
| 1 | First Principles: The Deck | Count combos, apply kickers, name the wheel |
| 2 | Hand Rankings, Cold | Rank any two hands + recite every tiebreak |
| 3 | Anatomy of a Hand | Narrate blinds → preflop → flop → turn → river → showdown; check/bet/call/raise/fold/all-in |
| 4 | Positions & Turn Order | Label 9 seats; explain why BTN prints and blinds bleed |
| 5 | Betting Rules & Showdown | Size min-raises, build side pots, run showdown order |
| 6 | Poker Math Essentials | Outs → Rule of 2&4 → pot odds → breakeven in <20s |
| 7 | Preflop Starter + Etiquette | Open a tight range by position; act legally and welcome live |

Plus: **12 situations** (flush draw pricing, gutshot folds, set-vs-flush, domination,
monster draws, thin value, BB defense, overpair discipline, bluff-catching, short-stack
shoves, showdown value), **rank + odds drills**, **odds calculator**, **13×13 range grid**,
and **8-section rules reference**.

## 🧱 Staff-level engineering

```
src/
  domain/       cards.ts (deck, 5–7 card evaluator, showdown) · pokerMath.ts (outs, odds)
                ↳ *.test.ts — 20 vitest tests, pure + total functions
  data/         curriculum.ts · situations.ts · rules.ts  (content as DATA, never JSX)
  state/        trainer.tsx — useReducer + Context, versioned localStorage, sequential unlocks
  components/   PlayingCard · PokerTable · AppHeader · ModuleMap · LessonView
                SituationLab · Drills (RankDrill, OddsLab, HandRankChart)
                RangeChart · RulesReference · ErrorBoundary
  App.tsx       owns ONLY navigation; progress lives in the store
```

- **UI = f(state).** `PokerTable(hero, board, pot, toCall)`, `LessonView(lesson)`,
  `SituationLab()` derive entirely from props + store. No hidden state in objects.
- **Constrained path.** `unlockedUpTo(quiz)` — module *i* opens only when *i−1* scores
  ≥75%. Situations/drills stay open (practice never gates).
- **Data-oriented.** Curriculum, situations, and rules are immutable data; components
  render them. Adding a module = adding an object.
- **Strict TS** (`noUnusedLocals`, `verbatimModuleSyntax`, no `any`), memoized
  presentational components, `ErrorBoundary` per view, accessible (labels, roles,
  focus rings, `aria-live` on trainer feedback).
- **Styling contract:** UnoCSS owns theme/layout (`bg-felt-900`, `grid`, `btn-gold`
  shortcuts); **Tachyons owns rhythm/type** (`pa3`, `f6`, `mw9`, `dn db-ns`). Both
  are used in every view — responsive via `grid-cols-1 lg:…` + Tachyons `-ns` suffixes.

## 🚀 Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # vitest — 20 tests
npm run build    # tsc -b + vite build
npm run preview  # serve dist/
```

Node 20+ recommended. No backend, no API keys — progress persists in `localStorage`
under `poker-first-principles/v1`.

## 🧪 Verified

- `npm run build` ✅ (tsc + vite, esbuild CSS minify to tolerate Tachyons' legacy `*zoom`)
- `npm test` ✅ — 3 files, 20 tests (evaluator, wheel straight, kickers, split pots,
  full-house trips-first, outs/odds/breakeven, store locks + XP)
- Responsive: single-column mobile with bottom-friendly tabs → `lg:` two-column
  (path map + lesson; situation list + table) on desktop.

## 🗺️ Roadmap (deliberately out of scope)

- Spaced-repetition scheduling + mistake review queue
- GTO-ish range viewer (currently tight-exploitative starter ranges)
- Multiplayer / live equity vs random ranges (Monte-Carlo worker)

Play responsibly — trainer uses chips, not real money.
