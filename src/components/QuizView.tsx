import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS, type QuizCategory } from '../data/chemistry';

interface QuizViewProps {
  bestScore: number | null;
  onFinishQuiz: (score: number, total: number) => void;
}

const CATEGORIES: QuizCategory[] = [
  'All',
  'Rate Expressions',
  'Concentration',
  'Temperature & Ea',
  'Calculations',
  'Real-Life',
];

export function QuizView({ bestScore, onFinishQuiz }: QuizViewProps) {
  const [category, setCategory] = useState<QuizCategory>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const questions =
    category === 'All'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.category === category);

  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedIndex !== null;
  const isCorrect = isAnswered && selectedIndex === currentQuestion?.correctIndex;

  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSelectCategory = (cat: QuizCategory) => {
    setCategory(cat);
    setCurrentIndex(0);
    setSelectedIndex(null);
    setAnswers({});
    setFinished(false);
  };

  const handleAnswer = (idx: number) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedIndex(idx);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedIndex(null);
    } else {
      setFinished(true);
      if (category === 'All') {
        onFinishQuiz(score, questions.length);
      }
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedIndex(null);
    setAnswers({});
    setFinished(false);
  };

  const pct = questions.length > 0 ? Math.round(((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-8">
      <header className="pb-6 border-b border-[#E3DBD0] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#D9510D] mb-2">Practice &amp; Assessment</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222428]">
            Reaction Rates Quiz
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#565A64]">
            Answer multiple-choice, true/false, and calculation questions with immediate explanations.
          </p>
        </div>
        {bestScore !== null && (
          <div className="text-xs font-mono text-[#565A64] tabular-nums shrink-0">
            Best score: <strong className="text-[#222428]">{bestScore}/{QUIZ_QUESTIONS.length}</strong>
          </div>
        )}
      </header>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F5EFE6] rounded-xl">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleSelectCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              category === cat
                ? 'bg-white text-[#222428] shadow-sm font-semibold'
                : 'text-[#565A64] hover:text-[#222428]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {!finished && currentQuestion ? (
        <div className="rounded-2xl border border-[#E3DBD0] bg-white p-6 sm:p-8 space-y-6">
          {/* Progress header */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#565A64]">
              <span className="tabular-nums">
                Question <strong className="text-[#222428]">{currentIndex + 1}</strong> of{' '}
                {questions.length} · {currentQuestion.category} ·{' '}
                {currentQuestion.type === 'true-false'
                  ? 'True / False'
                  : currentQuestion.type === 'calculation'
                    ? 'Calculation'
                    : 'Multiple Choice'}
              </span>
              <span className="font-mono tabular-nums text-[#222428]">
                Score: {score}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EFE8DE] overflow-hidden">
              <div
                className="h-full bg-[#D9510D] rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Question prompt */}
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-semibold text-[#222428] leading-snug">
              {currentQuestion.prompt}
            </h2>
            {currentQuestion.equation && (
              <div className="bg-[#FAF6F0] border border-[#E3DBD0] rounded-xl px-5 py-3.5 font-math italic text-lg sm:text-xl text-[#222428] text-center">
                {currentQuestion.equation}
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQuestion.options.map((option, idx) => {
              const chosen = selectedIndex === idx;
              const isRight = idx === currentQuestion.correctIndex;
              let btnStyle =
                'border-[#E3DBD0] bg-white hover:border-[#D9510D] hover:bg-[#FFF8F2] text-[#222428]';

              if (isAnswered) {
                if (isRight) {
                  btnStyle = 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-semibold';
                } else if (chosen && !isRight) {
                  btnStyle = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                } else {
                  btnStyle = 'border-[#EFE8DE] bg-[#FCFAF7] text-[#787D88]';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${btnStyle} ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold opacity-70 mt-0.5 shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span>{option}</span>
                  </span>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                  )}
                  {isAnswered && chosen && !isRight && (
                    <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant feedback panel */}
          {isAnswered && (
            <div
              className={`rounded-xl border p-4 sm:p-5 space-y-1.5 ${
                isCorrect
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]/70'
                  : 'border-[#FECACA] bg-[#FEF2F2]/70'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                    <span className="text-[#065F46]">Correct</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[#DC2626]" />
                    <span className="text-[#991B1B]">
                      Not quite — correct answer:{' '}
                      {String.fromCharCode(65 + currentQuestion.correctIndex)}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-[#222428] leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Next button */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!isAnswered}
              onClick={handleNext}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isAnswered
                  ? 'bg-[#D9510D] hover:bg-[#BF4306] text-white cursor-pointer'
                  : 'bg-[#EFE8DE] text-[#A8A29E] cursor-not-allowed'
              }`}
            >
              {currentIndex + 1 < questions.length ? 'Next Question' : 'View Final Score'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E3DBD0] bg-white p-8 space-y-6 text-center">
          <div>
            <p className="text-xs font-medium text-[#D9510D] mb-2">Quiz Completed</p>
            <div className="text-5xl font-bold font-mono text-[#222428] tabular-nums">
              {score} / {questions.length}
            </div>
            <p className="mt-2 text-base font-medium text-[#565A64]">
              {Math.round((score / questions.length) * 100)}% accuracy ·{' '}
              {score / questions.length >= 0.85
                ? 'Excellent command of reaction kinetics.'
                : score / questions.length >= 0.65
                  ? 'Solid foundation — review any missed explanations below.'
                  : 'Good practice! Revisit the simulations to reinforce the concepts.'}
            </p>
          </div>

          {/* Question review summary */}
          <div className="text-left divide-y divide-[#EFE8DE] border-t border-b border-[#EFE8DE] max-h-72 overflow-y-auto">
            {questions.map((q, idx) => {
              const userAns = answers[q.id];
              const ok = userAns === q.correctIndex;
              return (
                <div key={q.id} className="py-3 flex items-start gap-3 text-xs sm:text-sm">
                  {ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium text-[#222428]">
                      {idx + 1}. {q.prompt}
                    </div>
                    {!ok && (
                      <div className="text-xs text-[#565A64] mt-0.5">
                        Correct answer: <strong className="text-[#222428]">{q.options[q.correctIndex]}</strong>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9510D] hover:bg-[#BF4306] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Quiz
            </button>
            {category !== 'All' && (
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className="px-5 py-2.5 rounded-xl border border-[#D8CEC0] bg-white hover:bg-[#F5EFE6] text-[#222428] text-sm font-semibold transition-colors cursor-pointer"
              >
                Try All 12 Questions
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
