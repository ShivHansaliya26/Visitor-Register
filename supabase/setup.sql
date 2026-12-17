/*
  Visitor Register - database setup / update

  HOW TO USE: Supabase -> SQL Editor -> New query -> paste this whole file -> Run.
  (If a "Potential issue detected" box appears, click "Run query". It is
  expected because the file contains DROP POLICY lines.)

  SAFE TO RUN AGAIN: it never deletes your houses or visits. It works for a
  brand-new project AND for a project that has the earlier version of the tables.

  Tables:
    houses   -> one row per house, each with a unique House ID
    visits   -> one row per visitor entry made by the guard
*/

-- 1. Houses
CREATE TABLE IF NOT EXISTS public.houses (
  house_id    text PRIMARY KEY,     -- unique ID of the house, e.g. H101
  owner_name  text NOT NULL,
  address     text NOT NULL,        -- e.g. "Block A, House 101"
  mobile      text NOT NULL
);

-- 2. Visits (the guard's register)
CREATE TABLE IF NOT EXISTS public.visits (
  visit_id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  house_id       text NOT NULL REFERENCES public.houses(house_id) ON DELETE CASCADE,
  visitor_type   text NOT NULL DEFAULT 'Guest',   -- Courier, Delivery, Relative, Guest, Service, Other
  visitor_name   text,
  visitor_mobile text,
  people_count   integer NOT NULL DEFAULT 1 CHECK (people_count >= 1),
  purpose        text NOT NULL,
  approval       text CHECK (approval IN ('Approved', 'Denied')),
  approved_by    text,
  visit_time     timestamptz NOT NULL DEFAULT now(),   -- date & time of visit
  left_time      timestamptz,                          -- filled when the visitor leaves
  created_at     timestamptz DEFAULT now()
);

-- 3. For projects that already have the earlier version of "visits":
--    add the new columns, fill old rows, then make the fields compulsory.
ALTER TABLE public.visits ADD COLUMN IF NOT EXISTS visitor_mobile text;
ALTER TABLE public.visits ADD COLUMN IF NOT EXISTS approved_by text;
ALTER TABLE public.visits ADD COLUMN IF NOT EXISTS approval text
  CHECK (approval IN ('Approved', 'Denied'));

UPDATE public.visits SET visitor_name   = 'Not recorded' WHERE visitor_name   IS NULL;
UPDATE public.visits SET visitor_mobile = '0000000000'   WHERE visitor_mobile IS NULL;
UPDATE public.visits SET approval       = 'Approved'     WHERE approval       IS NULL;

ALTER TABLE public.visits ALTER COLUMN visitor_name   SET NOT NULL;
ALTER TABLE public.visits ALTER COLUMN visitor_mobile SET NOT NULL;
ALTER TABLE public.visits ALTER COLUMN approval       SET NOT NULL;

-- 4. Security rules (Row Level Security)
ALTER TABLE public.houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read houses"   ON public.houses;
DROP POLICY IF EXISTS "public add houses"    ON public.houses;
DROP POLICY IF EXISTS "public remove houses" ON public.houses;
DROP POLICY IF EXISTS "public read visits"   ON public.visits;
DROP POLICY IF EXISTS "public add visits"    ON public.visits;
DROP POLICY IF EXISTS "public update visits" ON public.visits;

CREATE POLICY "public read houses"   ON public.houses FOR SELECT TO public USING (true);
CREATE POLICY "public add houses"    ON public.houses FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "public remove houses" ON public.houses FOR DELETE TO public USING (true);

CREATE POLICY "public read visits"   ON public.visits FOR SELECT TO public USING (true);
CREATE POLICY "public add visits"    ON public.visits FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "public update visits" ON public.visits FOR UPDATE TO public USING (true);

-- 5. Permissions (newer Supabase projects need these explicitly)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.houses TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.visits TO anon, authenticated;
NOTIFY pgrst, 'reload schema';

-- 6. Sample houses so you can test straight away
INSERT INTO public.houses (house_id, owner_name, address, mobile) VALUES
  ('H101', 'Ramesh Kumar',  'Block A, House 101', '9876500001'),
  ('H102', 'Sunita Sharma', 'Block A, House 102', '9876500002'),
  ('H201', 'Anil Verma',    'Block B, House 201', '9876500003')
ON CONFLICT (house_id) DO NOTHING;
