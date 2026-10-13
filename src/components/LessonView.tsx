import { memo, useMemo, useState } from 'react';
import type { Lesson } from '../data/curriculum';

interface Props {
  lesson: Lesson;
  onComplete(score: number): void;
}

/**
 * Lesson + quiz in one constrained step.
 * Local UI state only (answers); mastery persists via onComplete -> store.
 */
export const LessonView = memo(function LessonView({ lesson, onComplete }: Props) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    if (lesson.quiz.length === 0) return 100;
    const correct = lesson.quiz.filter((q) => answers[q.id] === q.correctIndex).length;
    return Math.round((correct / lesson.quiz.length) * 100);
  }, [answers, lesson]);

  const allAnswered = lesson.quiz.every((q) => answers[q.id] !== undefined);

  function submit(): void {
    if (!allAnswered) return;
    setSubmitted(true);
    onComplete(score);
  }

  function retry(): void {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <article className="card-surface pa3 pa4-ns">
      <p className="f7 gold ttu tracked fw7 ma0">Objective · {lesson.minutes} min</p>
      <h2 className="white f3 fw7 lh-title mt1 mb2">{lesson.title}</h2>
      <p className="light-silver f6 lh-copy ma0 mb3">{lesson.objective}</p>

      <div className="flex flex-column gap-3">
        {lesson.blocks.map((b) => (
          <section key={b.heading} className="bg-white/5 border border-white/10 rounded-xl pa3">
            <h3 className="white f5 fw7 ma0 mb1">{b.heading}</h3>
            <p className="moon-gray f6 lh-copy ma0">{b.text}</p>
            {b.bullets && (
              <ul className="moon-gray f6 lh-copy pl3 mv2">
                {b.bullets.map((li) => (
                  <li key={li} className="mb1">{li}</li>
                ))}
              </ul>
            )}
            {b.callout && (
              <p className="f6 bg-gold-400/10 border border-gold-400/40 text-gold-300 rounded-lg pa2 mt2 mb0">
                💡 {b.callout}
              </p>
            )}
          </section>
        ))}
      </div>

      <h3 className="white f5 fw7 mt4 mb2">Check — {lesson.quiz.length} questions (need 75% to unlock next)</h3>
      <div className="flex flex-column gap-2">
        {lesson.quiz.map((q, qi) => {
          const sel = answers[q.id];
          return (
            <fieldset key={q.id} className="bn ma0 pa3 rounded-xl border border-white/10 bg-ink-800">
              <legend className="f6 white fw6 pa1">
                Q{qi + 1}. {q.prompt}
              </legend>
              <div className="flex flex-column gap-1 mt2">
                {q.options.map((opt, oi) => {
                  const isSel = sel === oi;
                  const isRight = submitted && oi === q.correctIndex;
                  const isWrongSel = submitted && isSel && oi !== q.correctIndex;
                  return (
                    <label
                      key={opt}
                      className={`flex items-start gap-2 pa2 rounded-lg f6 lh-copy cursor-pointer border transition ${
                        isRight
                          ? 'bg-green-900/60 border-green-500 text-white'
                          : isWrongSel
                            ? 'bg-red-900/50 border-red-500 text-white'
                            : isSel
                              ? 'bg-gold-400/15 border-gold-400 text-white'
                              : 'bg-white/5 border-white/10 text-light-silver hover:border-white/30'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={isSel}
                        disabled={submitted}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className="mt1"
                        aria-label={opt}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
              {submitted && (
                <p className={`f6 lh-copy mt2 mb0 ${sel === q.correctIndex ? 'light-green' : 'washed-red'}`}>
                  {sel === q.correctIndex ? '✓ ' : '✗ '}{q.why}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2 mt3 items-center">
        {!submitted ? (
          <button type="button" disabled={!allAnswered} onClick={submit} className="btn-gold">
            {allAnswered ? `Submit — finish module` : `Answer all ${lesson.quiz.length} to submit`}
          </button>
        ) : (
          <>
            <span className={`chip ${score >= 75 ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
              {score}% {score >= 75 ? '— PASSED ✓' : '— NEED 75%'}
            </span>
            <button type="button" onClick={retry} className="btn-ghost">
              Retry quiz
            </button>
          </>
        )}
      </div>
      {submitted && score < 75 && (
        <p className="f6 gold lh-copy mt2 mb0">
          Locked modules stay locked until 75%. Re-read the callouts above — every answer is in the lesson text.
        </p>
      )}
    </article>
  );
});
