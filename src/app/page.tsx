import Link from 'next/link';
import { Play, Clock, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/kids/Navbar';
import { getCatalogData } from '@/lib/data/catalog';

const GRADE_COLORS: Record<string, string> = {
  amber: 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950',
  emerald: 'bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-950',
  sky: 'bg-sky-100 hover:bg-sky-200 border-sky-300 text-sky-950',
  violet: 'bg-violet-100 hover:bg-violet-200 border-violet-300 text-violet-950',
  rose: 'bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-950',
  orange: 'bg-orange-100 hover:bg-orange-200 border-orange-300 text-orange-950',
};

export default async function HomePage() {
  const { grades, teachers, lessons } = await getCatalogData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-100 via-rose-50 to-sky-100 border-4 border-amber-200 p-6 sm:p-10 shadow-sm">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-white/90 text-rose-800 font-extrabold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-xs">
              <Sparkles className="w-4 h-4 text-amber-500" />
              පෙරපාසලේ සිට 5 ශ්‍රේණිය දක්වා
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-rose-950 leading-tight">
              කතා අහමු, සෙල්ලම් කරමු, ආදරයෙන් ඉගෙන ගමු!
            </h1>
            <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
              පූස් ගුරුතුමා, බලු ගුරුතුමා, හාවා ගුරුතුමිය සහ බකමූණු ගුරුතුමා එක්ක
              ලස්සන සිංහල කතා හරහා පාඩම් ඉගෙන ගන්න.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#grades"
                className="inline-flex items-center gap-2 bg-rose-800 hover:bg-rose-900 text-white font-extrabold px-6 py-3.5 rounded-2xl shadow-md transition-transform active:scale-95"
              >
                🎒 ඔයාගේ පන්තිය තෝරන්න
              </a>
              <a
                href="#lessons"
                className="inline-flex items-center gap-2 bg-white hover:bg-amber-50 text-rose-900 border-2 border-rose-200 font-extrabold px-6 py-3.5 rounded-2xl transition-transform active:scale-95"
              >
                ▶️ නොමිලේ පාඩම් බලන්න
              </a>
            </div>
          </div>

          <div className="hidden md:flex absolute right-8 bottom-6 gap-3 text-6xl select-none">
            <span className="animate-float">🐱</span>
            <span className="animate-float" style={{ animationDelay: '0.4s' }}>🐶</span>
            <span className="animate-float" style={{ animationDelay: '0.8s' }}>🐰</span>
            <span className="animate-float" style={{ animationDelay: '1.2s' }}>🦉</span>
          </div>
        </section>

        {/* Grade Picker */}
        <section id="grades" className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
              ඔයා මොන පන්තියේද? 🎒
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {grades.map((grade) => {
              const colorClass =
                GRADE_COLORS[grade.color_theme] ?? GRADE_COLORS.amber;
              return (
                <Link
                  key={grade.id}
                  href={`/grade/${grade.slug}`}
                  className={`group flex flex-col items-center text-center p-5 rounded-3xl border-3 shadow-xs transition-all hover:-translate-y-1 active:scale-95 ${colorClass}`}
                >
                  <span className="text-4xl sm:text-5xl mb-3 group-hover:scale-110 transition-transform">
                    {grade.emoji}
                  </span>
                  <span className="text-lg font-extrabold">{grade.name_si}</span>
                  <span className="text-xs font-bold opacity-75 mt-1">
                    {grade.age_range}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Animal Teachers */}
        <section className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            අපේ ආදරණීය ගුරුවරු 🌟
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {teachers.map((teacher) => (
              <div
                key={teacher.id}
                className="bg-white border-3 border-slate-100 rounded-3xl p-5 shadow-xs space-y-3 hover:border-amber-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-xs"
                    style={{ backgroundColor: `${teacher.color_hex}20` }}
                  >
                    {teacher.avatar_emoji}
                  </span>
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-800">
                      {teacher.name_si}
                    </h3>
                    <p className="text-xs font-bold text-amber-700">
                      {teacher.specialty_si}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 bg-amber-50/70 rounded-2xl p-3 italic leading-relaxed">
                  &ldquo;{teacher.greeting_si}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Lessons */}
        <section id="lessons" className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
              අලුත් පාඩම් බලමු ▶️
            </h2>
            <Link
              href="/admin"
              className="text-sm font-bold text-rose-800 hover:underline"
            >
              + අලුත් පාඩමක් එකතු කරන්න (Admin)
            </Link>
          </div>

          {lessons.length === 0 ? (
            <div className="bg-white border-3 border-dashed border-amber-300 rounded-3xl p-8 text-center space-y-3">
              <p className="text-3xl">🎬</p>
              <p className="font-bold text-slate-700">
                තවම පාඩම් එකතු කරලා නැහැ! Admin Panel එකට ගිහින් පළමු පාඩමේ Embed Link එක දාන්න.
              </p>
              <Link
                href="/admin"
                className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold px-5 py-2.5 rounded-2xl"
              >
                Admin Panel එකට යන්න
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {lessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/lesson/${lesson.id}`}
                  className="group bg-white border-3 border-amber-100 hover:border-amber-400 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative h-44 bg-gradient-to-br from-amber-100 to-sky-100 flex items-center justify-center">
                    <span className="text-6xl group-hover:scale-110 transition-transform">
                      {lesson.teacher?.avatar_emoji ?? '🎬'}
                    </span>
                    <span className="absolute top-3 left-3 bg-white/95 text-xs font-extrabold px-3 py-1 rounded-full text-slate-700 shadow-xs">
                      {lesson.grade?.name_si ?? 'පාඩම'}
                    </span>
                    {lesson.is_free_preview && (
                      <span className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-xs">
                        නොමිලේ
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-rose-800 text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-800 leading-snug group-hover:text-rose-900">
                        {lesson.title_si}
                      </h3>
                      {lesson.description_si && (
                        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
                          {lesson.description_si}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-2 border-t border-slate-100">
                      <span>
                        {lesson.subject?.icon} {lesson.subject?.name_si ?? 'පාඩම'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        විනාඩි {lesson.duration_minutes}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="bg-white border-t border-amber-100 py-6 text-center text-xs text-slate-500">
        Edu ඉස්කෝලෙ LK · ළමයින් සඳහා ආරක්ෂිත සිංහල ඩිජිටල් අධ්‍යාපන වේදිකාව
      </footer>
    </div>
  );
}
