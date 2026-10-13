/**
 * trainer state — single source of truth for constrained progression.
 * Reducer + Context (not useState soup): every transition is explicit + testable.
 * Persisted to localStorage with versioned key so curriculum edits don't corrupt.
 */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import { MODULES } from '../data/curriculum';

const STORAGE_KEY = 'poker-first-principles/v1';
const PASS_SCORE = 75;

export interface QuizRecord {
  readonly best: number;
  readonly attempts: number;
  readonly passed: boolean;
}

export interface TrainerState {
  readonly quiz: Record<string, QuizRecord>;
  readonly situationsCorrect: Record<string, true>;
  readonly situationsSeen: number;
  readonly xp: number;
  readonly drillBest: Record<string, number>;
  readonly completedAt: Record<string, string>;
}

const INITIAL: TrainerState = {
  quiz: {},
  situationsCorrect: {},
  situationsSeen: 0,
  xp: 0,
  drillBest: {},
  completedAt: {},
};

type Action =
  | { type: 'SUBMIT_QUIZ'; moduleId: string; score: number }
  | { type: 'ANSWER_SITUATION'; sitId: string; correct: boolean }
  | { type: 'RECORD_DRILL'; drillId: string; score: number }
  | { type: 'RESET' }
  | { type: 'HYDRATE'; state: TrainerState };

function reducer(state: TrainerState, action: Action): TrainerState {
  switch (action.type) {
    case 'SUBMIT_QUIZ': {
      const prev = state.quiz[action.moduleId];
      const best = Math.max(prev?.best ?? 0, action.score);
      const passed = best >= PASS_SCORE;
      const gained = action.score >= PASS_SCORE ? 100 : Math.round(action.score);
      return {
        ...state,
        quiz: {
          ...state.quiz,
          [action.moduleId]: { best, attempts: (prev?.attempts ?? 0) + 1, passed },
        },
        xp: state.xp + gained,
        completedAt:
          passed && !prev?.passed
            ? { ...state.completedAt, [action.moduleId]: new Date().toISOString() }
            : state.completedAt,
      };
    }
    case 'ANSWER_SITUATION': {
      if (!action.correct) return { ...state, situationsSeen: state.situationsSeen + 1 };
      if (state.situationsCorrect[action.sitId]) {
        return { ...state, situationsSeen: state.situationsSeen + 1 };
      }
      return {
        ...state,
        situationsSeen: state.situationsSeen + 1,
        situationsCorrect: { ...state.situationsCorrect, [action.sitId]: true },
        xp: state.xp + 25,
      };
    }
    case 'RECORD_DRILL': {
      const prevBest = state.drillBest[action.drillId] ?? 0;
      return {
        ...state,
        drillBest: { ...state.drillBest, [action.drillId]: Math.max(prevBest, action.score) },
        xp: state.xp + Math.round(action.score / 2),
      };
    }
    case 'RESET':
      return INITIAL;
    case 'HYDRATE':
      return action.state;
    default:
      return state;
  }
}

function load(): TrainerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw) as Partial<TrainerState>;
    return { ...INITIAL, ...parsed };
  } catch {
    return INITIAL;
  }
}

/** Derived: sequential unlock — module i unlocked iff all previous passed. */
export function unlockedUpTo(quiz: TrainerState['quiz']): number {
  let upTo = 0;
  for (let i = 0; i < MODULES.length; i++) {
    if (i === 0) {
      upTo = 0;
      continue;
    }
    const prevId = MODULES[i - 1].id;
    if (quiz[prevId]?.passed) upTo = i;
    else break;
  }
  return upTo;
}

export function isModuleUnlocked(moduleIndex: number, quiz: TrainerState['quiz']): boolean {
  return moduleIndex <= unlockedUpTo(quiz);
}

export function overallProgress(state: TrainerState): number {
  const passed = MODULES.filter((m) => state.quiz[m.id]?.passed).length;
  return Math.round((passed / MODULES.length) * 100);
}

interface TrainerApi {
  readonly state: TrainerState;
  readonly unlockedIndex: number;
  readonly progress: number;
  submitQuiz(moduleId: string, score: number): void;
  answerSituation(sitId: string, correct: boolean): void;
  recordDrill(drillId: string, score: number): void;
  reset(): void;
}

const TrainerContext = createContext<TrainerApi | null>(null);

export function TrainerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // private mode — train without persistence
    }
  }, [state]);

  const api = useMemo<TrainerApi>(() => {
    const unlockedIndex = unlockedUpTo(state.quiz);
    return {
      state,
      unlockedIndex,
      progress: overallProgress(state),
      submitQuiz: (moduleId, score) => dispatch({ type: 'SUBMIT_QUIZ', moduleId, score }),
      answerSituation: (sitId, correct) => dispatch({ type: 'ANSWER_SITUATION', sitId, correct }),
      recordDrill: (drillId, score) => dispatch({ type: 'RECORD_DRILL', drillId, score }),
      reset: () => {
        localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: 'RESET' });
      },
    };
  }, [state]);

  return <TrainerContext.Provider value={api}>{children}</TrainerContext.Provider>;
}

export function useTrainer(): TrainerApi {
  const ctx = useContext(TrainerContext);
  if (!ctx) throw new Error('useTrainer must be used inside <TrainerProvider>');
  return ctx;
}

export { PASS_SCORE };
export type { Action };
export { reducer as trainerReducer, INITIAL as trainerInitial };
