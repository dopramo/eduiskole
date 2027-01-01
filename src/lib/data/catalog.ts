import { createServerSupabase } from '@/lib/supabase/server';
import type { Grade, Lesson, Subject, Teacher } from '@/types/database';
import {
  FALLBACK_GRADES,
  FALLBACK_LESSONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
} from './fallback';

export interface CatalogData {
  grades: Grade[];
  teachers: Teacher[];
  subjects: Subject[];
  lessons: Lesson[];
  usingFallback: boolean;
}

export async function getCatalogData(): Promise<CatalogData> {
  try {
    const supabase = createServerSupabase();

    const [gradesRes, teachersRes, subjectsRes, lessonsRes] = await Promise.all([
      supabase.from('grades').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('teachers').select('*').eq('is_active', true),
      supabase.from('subjects').select('*').order('sort_order'),
      supabase
        .from('lessons')
        .select('*, grade:grades(*), subject:subjects(*), teacher:teachers(*)')
        .eq('is_published', true)
        .order('sort_order')
        .order('created_at', { ascending: false }),
    ]);

    if (gradesRes.error || teachersRes.error || subjectsRes.error || lessonsRes.error) {
      return {
        grades: FALLBACK_GRADES,
        teachers: FALLBACK_TEACHERS,
        subjects: FALLBACK_SUBJECTS,
        lessons: FALLBACK_LESSONS,
        usingFallback: true,
      };
    }

    return {
      grades: gradesRes.data?.length ? gradesRes.data : FALLBACK_GRADES,
      teachers: teachersRes.data?.length ? teachersRes.data : FALLBACK_TEACHERS,
      subjects: subjectsRes.data?.length ? subjectsRes.data : FALLBACK_SUBJECTS,
      lessons: lessonsRes.data ?? [],
      usingFallback: false,
    };
  } catch {
    return {
      grades: FALLBACK_GRADES,
      teachers: FALLBACK_TEACHERS,
      subjects: FALLBACK_SUBJECTS,
      lessons: FALLBACK_LESSONS,
      usingFallback: true,
    };
  }
}

export async function getLessonById(id: string): Promise<Lesson | null> {
  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase
      .from('lessons')
      .select('*, grade:grades(*), subject:subjects(*), teacher:teachers(*), quizzes:lesson_quizzes(*)')
      .eq('id', id)
      .single();

    if (!error && data) {
      return data as Lesson;
    }
  } catch {
    // Fallback below
  }

  return FALLBACK_LESSONS.find((l) => l.id === id) ?? null;
}
