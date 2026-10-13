import { describe, expect, it } from 'vitest';
import { trainerReducer, trainerInitial, unlockedUpTo } from './trainer';

describe('trainer store', () => {
  it('locks everything except module 0 initially', () => {
    expect(unlockedUpTo({})).toBe(0);
  });

  it('unlocks module 1 after passing module 0 at 75%+', () => {
    let s = trainerReducer(trainerInitial, { type: 'SUBMIT_QUIZ', moduleId: 'deck', score: 100 });
    expect(s.quiz['deck'].passed).toBe(true);
    expect(unlockedUpTo(s.quiz)).toBe(1);
    expect(s.xp).toBeGreaterThan(0);
  });

  it('keeps lock on failing score', () => {
    const s = trainerReducer(trainerInitial, { type: 'SUBMIT_QUIZ', moduleId: 'deck', score: 50 });
    expect(s.quiz['deck'].passed).toBe(false);
    expect(unlockedUpTo(s.quiz)).toBe(0);
  });

  it('banks XP once per situation', () => {
    let s = trainerReducer(trainerInitial, { type: 'ANSWER_SITUATION', sitId: 'sit-01', correct: true });
    const xp1 = s.xp;
    s = trainerReducer(s, { type: 'ANSWER_SITUATION', sitId: 'sit-01', correct: true });
    expect(s.xp).toBe(xp1); // no double-count
    expect(s.situationsSeen).toBe(2);
  });
});
