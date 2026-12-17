# Visitor Register (Residential)

A gate register for a residential society. Every house has a unique **House ID**.
When a courier, delivery person or relative arrives, the guard selects/types the
House ID and records: visitor type, name (optional), number of people, purpose,
and date & time of visit.

Built with React + Vite + Tailwind (website) and Supabase (online database).

## Pages
- **New Entry** - the guard's form
- **Records** - all visits, with search, date filter and a "mark left" button
- **Houses** (admin) - log in, then add or remove houses

## Setup
1. Install Node.js (LTS) from https://nodejs.org
2. Create a free Supabase project. SQL Editor -> paste `supabase/setup.sql` -> Run
3. Copy `.env.example` to `.env`. Fill in the Project URL (ends in `.supabase.co`, nothing after it) and the anon key
4. `npm install`, then `npm run dev`

## Admin login (demo only)
`admin` / `admin123` - change it in `src/pages/Admin.tsx`. This is not real
security; before real use add Supabase Auth and tighten the policies in `setup.sql`.
