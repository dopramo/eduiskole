import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Play } from 'lucide-react';
import { Navbar } from '@/components/kids/Navbar';
import { getCatalogData } from '@/lib/data/catalog';

export default async function GradePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { grades, lessons } = await getCatalogData();

  const grade = grades.find((g) => g.slug === slug);
  if (!grade) {
    notFound();
  }

  const gradeLessons = lessons.filter(
    (l) => l.grade_id === grade.id || l.grade?.slug === grade.slug
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-800 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              මුල් පිටුවට
            </Link>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 flex items-center gap-3">
              <span>{grade.emoji}</span>
              <span>{grade.name_si}</span>
              <span className="text-sm font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                {grade.age_range}
              </span>
            </h1>
          </div>
        </div>

        {gradeLessons.length === 0 ? (
          <div className="bg-white border-3 border-dashed border-amber-300 rounded-3xl p-10 text-center space-y-3">
            <p className="text-4xl">{grade.emoji}</p>
            <p className="text-lg font-bold text-slate-700">
              {grade.name_si} සඳහා තවම පාඩම් එකතු කරලා නැහැ.
            </p>
            <Link
              href="/admin"
              className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold px-5 py-2.5 rounded-2xl"
            >
              + Admin Panel එකෙන් පාඩමක් දාන්න
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gradeLessons.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/lesson/${lesson.id}`}
                className="group bg-white border-3 border-amber-100 hover:border-amber-400 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-44 bg-gradient-to-br from-amber-100 to-sky-100 flex items-center justify-center">
                  <span className="text-6xl group-hover:scale-110 transition-transform">
                    {lesson.teacher?.avatar_emoji ?? '🎬'}
                  </span>
                  {lesson.is_free_preview && (
                    <span className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-extrabold px-3 py-1 rounded-full">
                      නොමිලේ
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-rose-800 text-white flex items-center justify-center shadow-md">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h2 className="font-extrabold text-lg text-slate-800 group-hover:text-rose-900">
                      {lesson.title_si}
                    </h2>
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
      </main>
    </div>
  );
}
