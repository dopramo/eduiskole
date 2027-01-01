'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { parseEmbedUrl } from '@/lib/embed';
import type { Grade, Lesson, Subject, Teacher } from '@/types/database';

export function AdminDashboard() {
  const [pin, setPin] = useState('');
  const [authedPin, setAuthedPin] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');

  const [loading, setLoading] = useState(false);
  const [schemaReady, setSchemaReady] = useState(true);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  // Form states
  const [titleSi, setTitleSi] = useState('');
  const [descriptionSi, setDescriptionSi] = useState('');
  const [gradeId, setGradeId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [rawEmbed, setRawEmbed] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(4);
  const [isFreePreview, setIsFreePreview] = useState(true);
  const [priceLkr, setPriceLkr] = useState(50);

  // Optional kid quiz
  const [includeQuiz, setIncludeQuiz] = useState(false);
  const [quizQuestion, setQuizQuestion] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const parsedPreview = rawEmbed.trim() ? parseEmbedUrl(rawEmbed) : null;

  async function fetchAdminData(pinToUse: string) {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/lessons', {
        headers: { 'x-admin-pin': pinToUse },
      });
      if (res.status === 401) {
        setAuthError('PIN එක වැරදියි. (Default PIN: 2026)');
        setAuthedPin(null);
        sessionStorage.removeItem('eduiskole_admin_pin');
        return;
      }
      const data = await res.json();
      setAuthedPin(pinToUse);
      sessionStorage.setItem('eduiskole_admin_pin', pinToUse);
      setSchemaReady(data.schemaReady);
      setGrades(data.grades ?? []);
      setTeachers(data.teachers ?? []);
      setSubjects(data.subjects ?? []);
      setLessons(data.lessons ?? []);

      if (data.grades?.length && !gradeId) setGradeId(data.grades[0].id);
      if (data.subjects?.length && !subjectId) setSubjectId(data.subjects[0].id);
      if (data.teachers?.length && !teacherId) setTeacherId(data.teachers[0].id);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem('eduiskole_admin_pin');
    if (saved) {
      fetchAdminData(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    await fetchAdminData(pin);
  }

  async function handleCreateLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!authedPin) return;
    setSubmitting(true);
    setFeedbackMsg('');

    const payload: Record<string, unknown> = {
      title_si: titleSi,
      description_si: descriptionSi,
      grade_id: gradeId || null,
      subject_id: subjectId || null,
      teacher_id: teacherId || null,
      raw_embed_input: rawEmbed,
      duration_minutes: durationMinutes,
      is_free_preview: isFreePreview,
      price_lkr: priceLkr,
      is_published: true,
    };

    if (includeQuiz && quizQuestion.trim() && opt1.trim() && opt2.trim()) {
      const opts = [opt1, opt2, opt3]
        .map((label, idx) => ({
          label_si: label.trim(),
          is_correct: idx === correctIdx,
        }))
        .filter((o) => o.label_si.length > 0);

      payload.quiz = {
        question_si: quizQuestion,
        options: opts,
      };
    }

    const res = await fetch('/api/admin/lessons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': authedPin,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setFeedbackMsg(`දෝෂයකි: ${data.error}`);
      return;
    }

    setTitleSi('');
    setDescriptionSi('');
    setRawEmbed('');
    setQuizQuestion('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setIncludeQuiz(false);
    setFeedbackMsg('පාඩම සාර්ථකව එකතු කළා! 🎉');
    await fetchAdminData(authedPin);
  }

  async function togglePublish(lesson: Lesson) {
    if (!authedPin) return;
    await fetch('/api/admin/lessons', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': authedPin,
      },
      body: JSON.stringify({ id: lesson.id, is_published: !lesson.is_published }),
    });
    await fetchAdminData(authedPin);
  }

  async function deleteLesson(id: string) {
    if (!authedPin) return;
    if (!confirm('මේ පාඩම මකා දැමීමට විශ්වාසද?')) return;
    await fetch(`/api/admin/lessons?id=${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': authedPin },
    });
    await fetchAdminData(authedPin);
  }

  if (!authedPin) {
    return (
      <div className="max-w-md mx-auto mt-16 bg-white border-3 border-amber-200 rounded-3xl p-8 shadow-sm space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-800">
            Admin Panel
          </h1>
          <p className="text-sm text-slate-600">
            Embed links සහ පාඩම් එකතු කිරීමට PIN අංකය ඇතුළත් කරන්න (Default: 2026)
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Admin PIN"
            required
            className="w-full border-2 border-slate-200 focus:border-amber-400 outline-none rounded-2xl px-4 py-3 text-center text-lg font-bold tracking-widest"
          />
          {authError && (
            <p className="text-sm text-rose-600 font-semibold text-center">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-800 hover:bg-rose-900 text-white font-extrabold py-3 rounded-2xl cursor-pointer disabled:opacity-50"
          >
            {loading ? 'පරීක්ෂා කරමින්...' : 'ඇතුළු වන්න'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {!schemaReady && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-amber-950">
            <p className="font-extrabold">
              Supabase Database Tables තවම හදලා නැහැ!
            </p>
            <p>
              Project එකේ <code className="bg-amber-100 px-1.5 py-0.5 rounded">supabase/schema.sql</code> file එක copy කරලා ඔයාගේ Supabase Dashboard → SQL Editor එකේ Run කරන්න. ඊට පස්සේ මේ page එක refresh කරන්න.
            </p>
          </div>
        </div>
      )}

      {/* Add Lesson Form */}
      <section className="bg-white border-3 border-amber-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center">
            <Plus className="w-5 h-5 text-slate-900" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-800">
              නව පාඩමක් එකතු කරන්න (Embed Link)
            </h2>
            <p className="text-xs text-slate-500">
              YouTube, Vimeo, Google Drive, Cloudflare R2 (.mp4) හෝ ඕනෑම &lt;iframe&gt; code එකක් paste කරන්න.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateLesson} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                පාඩමේ නම (සිංහලෙන්) *
              </label>
              <input
                type="text"
                required
                placeholder="උදා: පූස් ගුරුතුමා එක්ක අ, ආ, ඇ ඉගෙන ගමු"
                value={titleSi}
                onChange={(e) => setTitleSi(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-amber-400 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Video / Embed Link හෝ &lt;iframe&gt; Code *
              </label>
              <input
                type="text"
                required
                placeholder="https://youtube.com/watch?v=... හෝ <iframe ...>"
                value={rawEmbed}
                onChange={(e) => setRawEmbed(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-amber-400 outline-none"
              />
              {parsedPreview && (
                <p className="text-[11px] text-emerald-700 font-semibold truncate">
                  ✓ Auto-converted ({parsedPreview.embedType}): {parsedPreview.embedUrl}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">ශ්‍රේණිය</label>
              <select
                value={gradeId}
                onChange={(e) => setGradeId(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.emoji} {g.name_si}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">විෂය</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name_si}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">ගුරු චරිතය</label>
              <select
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.avatar_emoji} {t.name_si}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              කෙටි විස්තරය
            </label>
            <textarea
              rows={2}
              placeholder="දරුවාට මේ පාඩමෙන් ඉගෙන ගන්න ලැබෙන දේ..."
              value={descriptionSi}
              onChange={(e) => setDescriptionSi(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:border-amber-400 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <span>කාලය (විනාඩි):</span>
              <input
                type="number"
                min={1}
                max={60}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-20 border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-sm"
              />
            </label>

            <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isFreePreview}
                onChange={(e) => setIsFreePreview(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              <span>නොමිලේ පාඩමක් (Free Preview)</span>
            </label>

            {!isFreePreview && (
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
                <span>මිල (රු.):</span>
                <input
                  type="number"
                  min={0}
                  value={priceLkr}
                  onChange={(e) => setPriceLkr(Number(e.target.value))}
                  className="w-24 border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-sm"
                />
              </label>
            )}
          </div>

          {/* Optional Kid Quiz */}
          <div className="bg-sky-50/70 border-2 border-sky-100 rounded-2xl p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-extrabold text-sky-900 cursor-pointer">
              <input
                type="checkbox"
                checked={includeQuiz}
                onChange={(e) => setIncludeQuiz(e.target.checked)}
                className="w-4 h-4 accent-sky-600"
              />
              <span>🎮 පාඩම අවසානයේ පොඩි සෙල්ලම් ප්‍රශ්නයක් (Quiz) එකතු කරන්න</span>
            </label>

            {includeQuiz && (
              <div className="space-y-3 pt-2">
                <input
                  type="text"
                  placeholder="ප්‍රශ්නය: උදා - අම්මා කියන වචනය පටන් ගන්නේ මොන අකුරෙන්ද?"
                  value={quizQuestion}
                  onChange={(e) => setQuizQuestion(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { val: opt1, set: setOpt1, label: 'පිළිතුර 1' },
                    { val: opt2, set: setOpt2, label: 'පිළිතුර 2' },
                    { val: opt3, set: setOpt3, label: 'පිළිතුර 3' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-white border border-sky-200 rounded-xl px-2.5 py-1.5">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={correctIdx === idx}
                        onChange={() => setCorrectIdx(idx)}
                        title="නිවැරදි පිළිතුර"
                      />
                      <input
                        type="text"
                        placeholder={item.label}
                        value={item.val}
                        onChange={(e) => item.set(e.target.value)}
                        className="w-full text-sm outline-none"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-sky-700">
                  * නිවැරදි පිළිතුර ඉදිරියෙන් ඇති රවුම (radio button) තෝරන්න.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={submitting || !schemaReady}
              className="bg-rose-800 hover:bg-rose-900 text-white font-extrabold px-6 py-3 rounded-2xl shadow-sm cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'සුරකිමින්...' : 'පාඩම Publish කරන්න'}
            </button>
            {feedbackMsg && (
              <span className="text-sm font-bold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {feedbackMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Existing Lessons List */}
      <section className="bg-white border-3 border-slate-100 rounded-3xl p-6 shadow-xs space-y-4">
        <h2 className="text-xl font-extrabold text-slate-800">
          එකතු කළ පාඩම් ({lessons.length})
        </h2>

        {lessons.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            තවම Supabase එකේ පාඩම් නැහැ. ඉහත form එකෙන් පළමු පාඩම එකතු කරන්න.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {lessons.map((lesson) => (
              <div
                key={lesson.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xl">{lesson.teacher?.avatar_emoji ?? '🎬'}</span>
                    <span className="font-extrabold text-slate-800">
                      {lesson.title_si}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        lesson.is_published
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {lesson.is_published ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {lesson.grade?.name_si} · {lesson.subject?.name_si} ·{' '}
                    {lesson.is_free_preview ? 'නොමිලේ' : `රු. ${lesson.price_lkr}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/lesson/${lesson.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 px-3 py-2 rounded-xl"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    බලන්න
                  </Link>
                  <button
                    type="button"
                    onClick={() => togglePublish(lesson)}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl cursor-pointer"
                  >
                    {lesson.is_published ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        සඟවන්න
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        පෙන්වන්න
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLesson(lesson.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-2 rounded-xl cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
