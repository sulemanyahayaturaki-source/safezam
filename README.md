# SafeZam

Drug Abuse Prevention and Awareness Web Application for **Zamfara State, Nigeria**, aligned with **UN Sustainable Development Goal 3 (Good Health and Well-being)**.

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, React Router, Lucide React
- **Backend:** Supabase (PostgreSQL, Auth, Row Level Security, Storage) via `@supabase/supabase-js`
- **Hosting:** Netlify (static SPA with route fallback)

## Environment Variables

Create a `.env` file locally (or add these in **Netlify → Site configuration → Environment variables**):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
VITE_APP_URL=https://your-site.netlify.app
```

> **Security notice:** Never expose your Supabase `service_role` secret key in frontend code or `VITE_*` variables.

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not configured, SafeZam starts in a clearly labeled **local demonstration mode** using in-memory data so all navigation, educational views, bookmarks, and CRUD flows can be previewed safely without fabricating credentials.

## Supabase Database Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and run the migration files in order:
   1. `supabase/migrations/001_initial_schema.sql` — 10 PostgreSQL tables (`profiles`, `categories`, `articles`, `drug_risks`, `prevention_tips`, `support_services`, `health_facilities`, `awareness_programs`, `bookmarks`, `feedback`), UUID primary keys, indexes, constraints, timestamps, and role-escalation protection triggers.
   2. `supabase/migrations/002_rls_and_storage.sql` — Row Level Security policies for all 10 tables plus `article-covers` and `avatars` Storage buckets.
   3. `supabase/migrations/003_seed_demo_data.sql` *(optional)* — Sample educational records flagged `is_demo = true` with `NULL` unverified contact fields.
3. In **Authentication → URL Configuration**, set your Site URL and add `https://your-site.netlify.app/auth/reset-password` and `http://localhost:3000/auth/reset-password` to Redirect URLs.
4. Promote an authorized administrator in the SQL Editor (users can never self-assign admin privileges from the client):

```sql
update public.profiles
set role = 'admin'
where email = 'authorized-admin@example.org';
```

## Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Production Build

```bash
npm run lint
npm run build
```

Output is emitted to `dist/`.

## Deploying to Netlify

1. Push this repository to GitHub.
2. In Netlify, choose **Add new site → Import an existing project** and select the repository.
3. Confirm build settings (auto-detected from `netlify.toml`):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_APP_URL` under **Environment variables**.
5. Deploy. Both `netlify.toml` and `public/_redirects` route all client-side React Router paths to `/index.html` with HTTP `200` so direct links and page refreshes work reliably.

## Data Verification Policy

SafeZam does not invent statistics, street addresses, or telephone numbers. Any seeded placeholder facilities, helplines, or awareness programmes are explicitly marked as **demonstration data** until verified and updated by authorized administrators inside the Admin Dashboard.
