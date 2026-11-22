/*
# Create practice question catalog

1. New Tables
- `practice_catalog` stores the question types shown in the practice portal.
- `id` is a generated stable identifier.
- `slug` is the unique machine-readable key used by the app.
- `section` stores Reading, Writing, Listening, or Speaking.
- `title` stores the learner-facing question type name.
- `description` stores the short supporting label.
- `icon_key` stores the visual icon key used by the interface.
- `sort_order` controls the display order.
- `is_free` marks the sampler questions available on the free plan.

2. Security
- Row level security is enabled.
- The catalog is intentionally public because this no-sign-in portal shares the same question catalog with every visitor.
- Anonymous and authenticated visitors can read the catalog. Write policies are included for complete CRUD policy coverage, but no write grants are exposed to the browser.

3. Seed Data
- Inserts the 13 question types represented in the portal and updates their display metadata safely when this migration is re-run.

4. Important Notes
- No learner accounts or private progress records are created in this migration.
- All seed records use stable slugs so they remain safe to rebuild in another environment.
*/

CREATE TABLE IF NOT EXISTS public.practice_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  section text NOT NULL CHECK (section IN ('Reading', 'Writing', 'Listening', 'Speaking')),
  title text NOT NULL,
  description text NOT NULL,
  icon_key text NOT NULL,
  sort_order integer NOT NULL,
  is_free boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.practice_catalog ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.practice_catalog TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read practice catalog" ON public.practice_catalog;
CREATE POLICY "Public can read practice catalog"
ON public.practice_catalog FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can insert practice catalog" ON public.practice_catalog;
CREATE POLICY "Public can insert practice catalog"
ON public.practice_catalog FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "Public can update practice catalog" ON public.practice_catalog;
CREATE POLICY "Public can update practice catalog"
ON public.practice_catalog FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public can delete practice catalog" ON public.practice_catalog;
CREATE POLICY "Public can delete practice catalog"
ON public.practice_catalog FOR DELETE
TO anon, authenticated
USING (false);

INSERT INTO public.practice_catalog (slug, section, title, description, icon_key, sort_order, is_free)
VALUES
  ('read-and-select', 'Reading', 'Read and Select', 'Premium', 'search', 1, false),
  ('fill-in-the-blanks', 'Reading', 'Fill in the Blanks', 'Premium', 'equals', 2, false),
  ('read-and-complete', 'Reading', 'Read and Complete', 'Premium', 'list', 3, false),
  ('listen-and-type', 'Listening', 'Listen and Type', 'Premium', 'headphones', 4, false),
  ('interactive-reading', 'Reading', 'Interactive Reading', 'Premium', 'book', 5, false),
  ('interactive-listening', 'Listening', 'Interactive Listening', 'Premium', 'volume', 6, false),
  ('write-about-the-photo', 'Writing', 'Write About the Photo', 'Premium', 'image', 7, false),
  ('interactive-writing', 'Writing', 'Interactive Writing', 'Premium', 'pen', 8, false),
  ('speak-about-the-photo', 'Speaking', 'Speak About the Photo', 'Premium', 'mic', 9, false),
  ('read-then-speak', 'Speaking', 'Read, Then Speak', 'Premium', 'mic', 10, false),
  ('interactive-speaking', 'Speaking', 'Interactive Speaking', 'Premium', 'message', 11, false),
  ('writing-sample', 'Writing', 'Writing Sample', 'Premium', 'file', 12, false),
  ('speaking-sample', 'Speaking', 'Speaking Sample', 'Premium', 'mic', 13, false)
ON CONFLICT (slug) DO UPDATE SET
  section = EXCLUDED.section,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  icon_key = EXCLUDED.icon_key,
  sort_order = EXCLUDED.sort_order,
  is_free = EXCLUDED.is_free;