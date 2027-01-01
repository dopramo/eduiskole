'use client';

import { useState } from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import type { LessonQuiz, QuizOption } from '@/types/database';

interface KidQuizBoxProps {
  quizzes: LessonQuiz[];
  teacherEmoji?: string;
  teacherName?: string;
}

export function KidQuizBox({
  quizzes,
  teacherEmoji = '🐱',
  teacherName = 'ගුරුතුමා',
}: KidQuizBoxProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  if (!quizzes || quizzes.length === 0) {
    return null;
  }

  const quiz = quizzes[currentIdx];

  function handleSelect(option: QuizOption, idx: number) {
    setSelectedIdx(idx);
    setIsCorrect(option.is_correct);
  }

  function handleNext() {
    setSelectedIdx(null);
    setIsCorrect(null);
    setCurrentIdx((prev) => (prev + 1) % quizzes.length);
  }

  return (
    <div className="bg-white border-4 border-sky-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 bg-sky-100 text-sky-800 font-extrabold text-sm px-4 py-1.5 rounded-full">
          <span>🎮</span>
          පුංචි සෙල්ලම් ප්‍රශ්නය ({currentIdx + 1}/{quizzes.length})
        </span>
      </div>

      <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800 leading-snug">
        {quiz.question_si}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {quiz.options.map((opt, idx) => {
          const isPicked = selectedIdx === idx;
          let btnStyle =
            'bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-800';
          if (isPicked && opt.is_correct) {
            btnStyle =
              'bg-emerald-100 border-emerald-400 text-emerald-900 scale-[1.02]';
          } else if (isPicked && !opt.is_correct) {
            btnStyle = 'bg-orange-50 border-orange-300 text-orange-900';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(opt, idx)}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-3 font-extrabold text-lg transition-all active:scale-95 cursor-pointer ${btnStyle}`}
            >
              {opt.emoji && <span className="text-3xl">{opt.emoji}</span>}
              <span>{opt.label_si}</span>
            </button>
          );
        })}
      </div>

      {/* Gentle, mistake-friendly feedback */}
      {isCorrect === true && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{teacherEmoji}</span>
            <p className="font-bold text-emerald-900">
              <Sparkles className="inline w-5 h-5 mr-1 text-emerald-600" />
              {quiz.encouragement_si}
            </p>
          </div>
          {quizzes.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="shrink-0 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              ඊළඟ ප්‍රශ්නය →
            </button>
          )}
        </div>
      )}

      {isCorrect === false && (
        <div className="flex items-center justify-between gap-3 bg-orange-50 border-2 border-orange-200 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{teacherEmoji}</span>
            <p className="font-bold text-orange-900">
              {teacherName}: &ldquo;අපොයි ටිකක් එහා මෙහා වුණා නේද? කමක් නෑ, ආයෙත් උත්සාහ කරලා බලමුද? 😊&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedIdx(null);
              setIsCorrect(null);
            }}
            className="shrink-0 inline-flex items-center gap-1 bg-white border border-orange-300 text-orange-800 font-bold px-3 py-1.5 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            ආයෙත්
          </button>
        </div>
      )}
    </div>
  );
}
