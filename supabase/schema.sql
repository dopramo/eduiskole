-- Edu Iskole LK - Modular Database Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/gqyppvspcfacepxvvydh/sql)

-- 1. Grades (පෙරපාසල - 5 ශ්‍රේණිය)
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_si text not null,
  name_en text not null,
  age_range text not null,
  emoji text not null default '🎒',
  color_theme text not null default 'amber',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Animal Teachers (අපේ ගුරුවරු)
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_si text not null,
  name_en text not null,
  animal_type text not null,
  specialty_si text not null,
  greeting_si text not null,
  avatar_emoji text not null default '🐱',
  color_hex text not null default '#F59E0B',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Subjects (විෂය ක්ෂේත්‍ර)
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_si text not null,
  name_en text not null,
  icon text not null default '📚',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Lessons (පාඩම් සහ Embed Links)
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  title_si text not null,
  title_en text,
  description_si text,
  grade_id uuid references public.grades(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  teacher_id uuid references public.teachers(id) on delete set null,
  embed_url text not null,
  embed_type text not null default 'youtube' check (embed_type in ('youtube', 'vimeo', 'iframe', 'direct_video')),
  thumbnail_url text,
  duration_minutes int not null default 4,
  is_free_preview boolean not null default true,
  price_lkr int not null default 0,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Kid-friendly Interactive Mini-Quizzes (පාඩම අවසානයේ පොඩි ප්‍රශ්න)
create table if not exists public.lesson_quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  question_si text not null,
  options jsonb not null default '[]'::jsonb,
  encouragement_si text not null default 'ශා! ඔයා හරිම දක්ෂයි!',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 6. Parent Feedback (දෙමාපිය ප්‍රතිචාර - Pilot feedback)
create table if not exists public.parent_feedback (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete set null,
  parent_name text,
  rating int check (rating >= 1 and rating <= 5),
  comment text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.grades enable row level security;
alter table public.teachers enable row level security;
alter table public.subjects enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_quizzes enable row level security;
alter table public.parent_feedback enable row level security;

-- Public Read Policies (Kids & Parents can view published content)
drop policy if exists "Public read active grades" on public.grades;
create policy "Public read active grades" on public.grades for select using (is_active = true);

drop policy if exists "Public read active teachers" on public.teachers;
create policy "Public read active teachers" on public.teachers for select using (is_active = true);

drop policy if exists "Public read subjects" on public.subjects;
create policy "Public read subjects" on public.subjects for select using (true);

drop policy if exists "Public read published lessons" on public.lessons;
create policy "Public read published lessons" on public.lessons for select using (is_published = true);

drop policy if exists "Public read lesson quizzes" on public.lesson_quizzes;
create policy "Public read lesson quizzes" on public.lesson_quizzes for select using (true);

drop policy if exists "Public insert parent feedback" on public.parent_feedback;
create policy "Public insert parent feedback" on public.parent_feedback for insert with check (true);

-- Seed Initial Grades
insert into public.grades (slug, name_si, name_en, age_range, emoji, color_theme, sort_order) values
  ('preschool', 'පෙරපාසල', 'Preschool', 'වයස 3–5', '🧸', 'amber', 1),
  ('grade-1', '1 ශ්‍රේණිය', 'Grade 1', 'වයස 5–6', '🌱', 'emerald', 2),
  ('grade-2', '2 ශ්‍රේණිය', 'Grade 2', 'වයස 6–7', '🦋', 'sky', 3),
  ('grade-3', '3 ශ්‍රේණිය', 'Grade 3', 'වයස 7–8', '🎨', 'violet', 4),
  ('grade-4', '4 ශ්‍රේණිය', 'Grade 4', 'වයස 8–9', '🚀', 'rose', 5),
  ('grade-5', '5 ශ්‍රේණිය', 'Grade 5', 'වයස 9–10', '🏆', 'orange', 6)
on conflict (slug) do nothing;

-- Seed Initial Animal Teachers
insert into public.teachers (slug, name_si, name_en, animal_type, specialty_si, greeting_si, avatar_emoji, color_hex) values
  ('poos-guru', 'පූස් ගුරුතුමා', 'Cat Teacher', 'Cat', 'සිංහල අකුරු, වචන, කියවීම සහ කතා', 'ආයුබෝවන් පුංචි යාළුවේ! අද අපි ලස්සන කතාවක් එක්ක අකුරු ඉගෙන ගමුද?', '🐱', '#F59E0B'),
  ('balu-guru', 'බලු ගුරුතුමා', 'Dog Teacher', 'Dog', 'ගණිත ගැටලු, පියවරෙන් පියවර විසඳුම් සහ අංක ක්‍රීඩා', 'හලෝ යාළුවේ! අපි සෙල්ලමෙන් ඉලක්කම් ගණන් කරමුද?', '🐶', '#0EA5E9'),
  ('hawa-guru', 'හාවා ගුරුතුමිය', 'Rabbit Teacher', 'Rabbit', 'පරිසරය, සත්ත්ව හා ශාක ලෝකය, එදිනෙදා පුරුදු', 'සුබ දවසක්! අද අපේ වත්තේ ගස් කොළන්, සත්තු ගැන බලමුද?', '🐰', '#10B981'),
  ('bakamunu-guru', 'බකමූණු ගුරුතුමා', 'Owl Teacher', 'Owl', 'ඉතිහාස කතා සහ ශ්‍රී ලංකාවේ අමතර සාමාන්‍ය දැනුම', 'ආයුබෝවන්! අපේ රටේ පරණ ලස්සන කතාවක් අහමුද?', '🦉', '#8B5CF6')
on conflict (slug) do nothing;

-- Seed Initial Subjects
insert into public.subjects (slug, name_si, name_en, icon, sort_order) values
  ('sinhala', 'සිංහල', 'Sinhala', '📖', 1),
  ('maths', 'ගණිතය', 'Mathematics', '🔢', 2),
  ('environment', 'පරිසරය', 'Environment', '🌿', 3),
  ('stories-songs', 'කතා සහ ගීත', 'Stories & Songs', '🎵', 4),
  ('history-gk', 'ඉතිහාසය හා දැනුම', 'History & GK', '🏛️', 5)
on conflict (slug) do nothing;
