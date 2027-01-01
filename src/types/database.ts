export type EmbedType = 'youtube' | 'vimeo' | 'iframe' | 'direct_video';

export interface Grade {
  id: string;
  slug: string;
  name_si: string;
  name_en: string;
  age_range: string;
  emoji: string;
  color_theme: string;
  sort_order: number;
  is_active: boolean;
}

export interface Teacher {
  id: string;
  slug: string;
  name_si: string;
  name_en: string;
  animal_type: string;
  specialty_si: string;
  greeting_si: string;
  avatar_emoji: string;
  color_hex: string;
  is_active: boolean;
}

export interface Subject {
  id: string;
  slug: string;
  name_si: string;
  name_en: string;
  icon: string;
  sort_order: number;
}

export interface QuizOption {
  label_si: string;
  emoji?: string;
  is_correct: boolean;
}

export interface LessonQuiz {
  id: string;
  lesson_id: string;
  question_si: string;
  options: QuizOption[];
  encouragement_si: string;
  sort_order: number;
}

export interface Lesson {
  id: string;
  title_si: string;
  title_en?: string | null;
  description_si?: string | null;
  grade_id: string | null;
  subject_id: string | null;
  teacher_id: string | null;
  embed_url: string;
  embed_type: EmbedType;
  thumbnail_url?: string | null;
  duration_minutes: number;
  is_free_preview: boolean;
  price_lkr: number;
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
  // Joined relations
  grade?: Grade | null;
  subject?: Subject | null;
  teacher?: Teacher | null;
  quizzes?: LessonQuiz[];
}
