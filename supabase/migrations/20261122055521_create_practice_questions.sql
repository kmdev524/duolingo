/*
# Create database-backed practice questions

1. New Tables
- `practice_questions` stores the actual questions learners see in practice sessions.
- `id` is a generated unique identifier.
- `question_key` is a stable unique key for seeded questions and safe re-runs.
- `practice_slug` connects each question to a question type in `practice_catalog`.
- `prompt` stores the question text.
- `answer_options` stores the selectable answer choices as a JSON array.
- `correct_answer` stores the correct choice.
- `explanation` stores the instant feedback shown after answering.
- `sort_order` controls the order inside a question type.
- `is_free` marks questions available in the sampler.
- `created_at` records when the question was created.

2. Security
- Row level security is enabled.
- This is a no-sign-in, single-tenant practice portal, so the question bank is intentionally shared.
- Anonymous and authenticated visitors can read and add questions through the app.
- Update and delete policies are explicitly denied because this feature only adds new questions and avoids destructive browser actions.

3. Seed Data
- Adds starter questions for reading, listening, writing, and speaking practice.
- Seed rows use stable question keys and update their content safely when this migration is re-run.

4. Important Notes
- The question options are validated as a JSON array at the database boundary.
- Each question must belong to an existing practice type.
- No learner accounts, scores, or private records are created here.
*/

CREATE TABLE IF NOT EXISTS public.practice_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_key text NOT NULL UNIQUE,
  practice_slug text NOT NULL REFERENCES public.practice_catalog(slug) ON DELETE RESTRICT,
  prompt text NOT NULL,
  answer_options jsonb NOT NULL CHECK (jsonb_typeof(answer_options) = 'array'),
  correct_answer text NOT NULL,
  explanation text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_free boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS practice_questions_slug_order_idx
  ON public.practice_questions (practice_slug, sort_order, created_at);

ALTER TABLE public.practice_questions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.practice_questions TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read practice questions" ON public.practice_questions;
CREATE POLICY "Public can read practice questions"
ON public.practice_questions FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can add practice questions" ON public.practice_questions;
CREATE POLICY "Public can add practice questions"
ON public.practice_questions FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public cannot edit practice questions" ON public.practice_questions;
CREATE POLICY "Public cannot edit practice questions"
ON public.practice_questions FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public cannot delete practice questions" ON public.practice_questions;
CREATE POLICY "Public cannot delete practice questions"
ON public.practice_questions FOR DELETE
TO anon, authenticated
USING (false);

INSERT INTO public.practice_questions (
  question_key,
  practice_slug,
  prompt,
  answer_options,
  correct_answer,
  explanation,
  sort_order,
  is_free
)
VALUES
  (
    'read-and-select-accomplish',
    'read-and-select',
    'The new library will help students ___ their vocabulary before test day.',
    jsonb_build_array('accommodate', 'accompany', 'accomplish', 'accumulate'),
    'accomplish',
    '“Accomplish” means to successfully complete something.',
    1,
    true
  ),
  (
    'read-and-select-precise',
    'read-and-select',
    'The researcher used ___ measurements to compare the two materials.',
    jsonb_build_array('precise', 'private', 'peaceful', 'previous'),
    'precise',
    '“Precise” means exact and accurate.',
    2,
    true
  ),
  (
    'read-and-select-sustain',
    'read-and-select',
    'Small daily habits can help people ___ their progress over time.',
    jsonb_build_array('sustain', 'surrender', 'surround', 'subtract'),
    'sustain',
    '“Sustain” means to continue or maintain something.',
    3,
    true
  ),
  (
    'fill-in-the-blanks-community',
    'fill-in-the-blanks',
    'A strong sense of ___ can make a new student feel welcome.',
    jsonb_build_array('community', 'chemistry', 'capacity', 'currency'),
    'community',
    '“Community” describes a group of people who share a place or connection.',
    1,
    true
  ),
  (
    'listen-and-type-practical',
    'listen-and-type',
    'Choose the sentence that best matches the recording: The workshop begins at nine.',
    jsonb_build_array('The workshop begins at nine.', 'The workshop ended at nine.', 'The workshop begins at noon.', 'The workshop moved to Friday.'),
    'The workshop begins at nine.',
    'Listen for the time phrase “at nine” and the present-tense verb “begins.”',
    1,
    true
  ),
  (
    'write-about-the-photo-observation',
    'write-about-the-photo',
    'Write two or three sentences describing a busy city street after rainfall.',
    jsonb_build_array('People and cars move along a wet street while reflections shine on the pavement.', 'The street is empty and covered in snow.', 'A quiet beach is far from any buildings.', 'The room is prepared for a formal dinner.'),
    'People and cars move along a wet street while reflections shine on the pavement.',
    'A strong response describes visible details clearly and uses specific nouns and verbs.',
    1,
    true
  ),
  (
    'speak-about-the-photo-detail',
    'speak-about-the-photo',
    'Speak for 30 seconds about a photo showing students working together on a project.',
    jsonb_build_array('Describe the people, their actions, and why collaboration may help them.', 'Only name the colors in the image.', 'Say that no one is doing anything.', 'Read the question silently and stop.'),
    'Describe the people, their actions, and why collaboration may help them.',
    'A complete speaking response covers what you see and adds a reasonable interpretation.',
    1,
    true
  )
ON CONFLICT (question_key) DO UPDATE SET
  practice_slug = EXCLUDED.practice_slug,
  prompt = EXCLUDED.prompt,
  answer_options = EXCLUDED.answer_options,
  correct_answer = EXCLUDED.correct_answer,
  explanation = EXCLUDED.explanation,
  sort_order = EXCLUDED.sort_order,
  is_free = EXCLUDED.is_free;