import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { Navbar } from '@/components/kids/Navbar';
import { SafeEmbedPlayer } from '@/components/kids/SafeEmbedPlayer';
import { KidQuizBox } from '@/components/kids/KidQuizBox';
import { ParentFeedbackBox } from '@/components/kids/ParentFeedbackBox';
import { getLessonById } from '@/lib/data/catalog';

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lesson = await getLessonById(id);

  if (!lesson) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="space-y-3">
          <Link
            href={lesson.grade?.slug ? `/grade/${lesson.grade.slug}` : '/'}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-800 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            {lesson.grade?.name_si ? `${lesson.grade.name_si} පාඩම් වෙත` : 'මුල් පිටුවට'}
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            {lesson.grade && (
              <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                {lesson.grade.emoji} {lesson.grade.name_si}
              </span>
            )}
            {lesson.subject && (
              <span className="bg-sky-100 text-sky-900 px-3 py-1 rounded-full">
                {lesson.subject.icon} {lesson.subject.name_si}
              </span>
            )}
            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" />
              විනාඩි {lesson.duration_minutes}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {lesson.title_si}
          </h1>

          {lesson.description_si && (
            <p className="text-slate-600 text-base leading-relaxed">
              {lesson.description_si}
            </p>
          )}
        </div>

        <SafeEmbedPlayer
          embedUrl={lesson.embed_url}
          embedType={lesson.embed_type}
          title={lesson.title_si}
          teacherEmoji={lesson.teacher?.avatar_emoji}
          teacherName={lesson.teacher?.name_si}
        />

        {lesson.quizzes && lesson.quizzes.length > 0 && (
          <KidQuizBox
            quizzes={lesson.quizzes}
            teacherEmoji={lesson.teacher?.avatar_emoji}
            teacherName={lesson.teacher?.name_si}
          />
        )}

        <ParentFeedbackBox lessonId={lesson.id} />
      </main>
    </div>
  );
}
