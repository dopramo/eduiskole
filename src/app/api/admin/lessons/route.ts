import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabase } from '@/lib/supabase/server';
import { parseEmbedUrl } from '@/lib/embed';

function isAuthorized(req: NextRequest): boolean {
  const pin = req.headers.get('x-admin-pin');
  const expectedPin = process.env.ADMIN_PIN;
  return Boolean(expectedPin && pin === expectedPin);
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Invalid Admin PIN' }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const [gradesRes, teachersRes, subjectsRes, lessonsRes] = await Promise.all([
    supabase.from('grades').select('*').order('sort_order'),
    supabase.from('teachers').select('*'),
    supabase.from('subjects').select('*').order('sort_order'),
    supabase
      .from('lessons')
      .select('*, grade:grades(*), subject:subjects(*), teacher:teachers(*), quizzes:lesson_quizzes(*)')
      .order('created_at', { ascending: false }),
  ]);

  const tableMissing =
    gradesRes.error?.code === 'PGRST205' ||
    lessonsRes.error?.code === 'PGRST205' ||
    Boolean(gradesRes.error?.message?.includes('Could not find the table'));

  if (tableMissing) {
    return NextResponse.json({
      schemaReady: false,
      grades: [],
      teachers: [],
      subjects: [],
      lessons: [],
    });
  }

  return NextResponse.json({
    schemaReady: true,
    grades: gradesRes.data ?? [],
    teachers: teachersRes.data ?? [],
    subjects: subjectsRes.data ?? [],
    lessons: lessonsRes.data ?? [],
  });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Invalid Admin PIN' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      title_si,
      description_si,
      grade_id,
      subject_id,
      teacher_id,
      raw_embed_input,
      duration_minutes,
      is_free_preview,
      price_lkr,
      is_published,
      quiz,
    } = body;

    if (!title_si?.trim() || !raw_embed_input?.trim()) {
      return NextResponse.json(
        { error: 'පාඩමේ නම සහ Video/Embed Link එක අත්‍යවශ්‍යයි.' },
        { status: 400 }
      );
    }

    const parsed = parseEmbedUrl(raw_embed_input);
    const supabase = createAdminSupabase();

    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .insert({
        title_si: title_si.trim(),
        description_si: description_si?.trim() || null,
        grade_id: grade_id || null,
        subject_id: subject_id || null,
        teacher_id: teacher_id || null,
        embed_url: parsed.embedUrl,
        embed_type: parsed.embedType,
        duration_minutes: Number(duration_minutes) || 4,
        is_free_preview: Boolean(is_free_preview),
        price_lkr: is_free_preview ? 0 : Number(price_lkr) || 50,
        is_published: is_published !== false,
      })
      .select()
      .single();

    if (lessonError) {
      return NextResponse.json({ error: lessonError.message }, { status: 500 });
    }

    // Optional interactive kid quiz
    if (quiz?.question_si?.trim() && Array.isArray(quiz.options) && quiz.options.length >= 2) {
      await supabase.from('lesson_quizzes').insert({
        lesson_id: lesson.id,
        question_si: quiz.question_si.trim(),
        options: quiz.options,
        encouragement_si:
          quiz.encouragement_si?.trim() || 'ශා! ඔයා හරිම දක්ෂයි!',
        sort_order: 1,
      });
    }

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Invalid Admin PIN' }, { status: 401 });
  }

  const body = await req.json();
  const { id, is_published, is_free_preview } = body;
  if (!id) {
    return NextResponse.json({ error: 'Lesson ID required' }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof is_published === 'boolean') updates.is_published = is_published;
  if (typeof is_free_preview === 'boolean') updates.is_free_preview = is_free_preview;

  const supabase = createAdminSupabase();
  const { error } = await supabase.from('lessons').update(updates).eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Invalid Admin PIN' }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Lesson ID required' }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from('lessons').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
