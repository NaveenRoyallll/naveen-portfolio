# Naveen Kumar Veeramsetty — Personal Portfolio & CMS

A responsive, full-stack personal portfolio and private Admin CMS built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **Supabase** (PostgreSQL, Auth, Storage, Row Level Security).

## Academic Background

> **Naveen Kumar Veeramsetty** — B.Tech Computer Science and Engineering student at **GITAM University, Bengaluru**, initially pursuing the **CSE Core** curriculum and transitioning to the **CSE – Artificial Intelligence and Machine Learning (AI/ML)** track from the beginning of the **3rd year onwards** (Expected Graduation: 2028 · Editable CGPA: 9.76).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Framer Motion, Lucide React
- **Validation & Markdown**: Zod, `react-markdown`, `remark-gfm`
- **Backend**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage, RLS)
- **Deployment**: GitHub + Vercel (`vercel.json` SPA rewrites & security headers)

## Folder Structure

```text
├── public/
│   ├── images/profile/
│   │   ├── naveen-portrait-original.jpg   # Original uploaded portrait (preserved)
│   │   └── naveen-portrait.png            # Lossless circular cutout
│   ├── robots.txt
│   └── sitemap.xml
├── supabase/
│   ├── schema.sql                         # Full DB schema, triggers, RLS, Storage bucket
│   └── seed.sql                           # Accurate editable initial seed data
├── src/
│   ├── components/
│   │   ├── admin/                         # 18 CMS modules & reusable Admin UI
│   │   ├── layout/                        # Sticky Navbar & Editorial Footer
│   │   ├── portfolio/                     # Public portfolio sections
│   │   └── shared/                        # PortraitFrame, Lightbox, CommandPalette, Terminal, Guide
│   ├── context/                           # Theme, Toast, Auth, Portfolio data providers
│   ├── data/initialData.ts                # Starter defaults (dev/initial view)
│   ├── lib/                               # Supabase client, Zod validation, utilities
│   ├── pages/                             # Home, Case Study, Blog, Certificates, Gallery, Resume, 404, Admin
│   └── types/portfolio.ts                 # Strict TypeScript domain models
├── .env.example
├── vercel.json
└── README.md
```

## Prerequisites

- Node.js 20+ and npm
- A free [Supabase](https://supabase.com) account & project (for production database, auth, and storage)
- A [GitHub](https://github.com) account and [Vercel](https://vercel.com) account (for deployment)

## Local Development

```bash
npm install
npm run dev
```

Verify linting and production build:

```bash
npm run lint
npm run build
```

> **Note on Dev-Only Local Preview**: When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not set **during local development (`npm run dev`)**, `/admin/login` offers a clearly badged **Dev-Only Local Preview** backed by `localStorage` so you can inspect all 18 CMS modules. This fallback is **strictly disabled in production builds** and whenever Supabase credentials are configured.

## Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase keys:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_SITE_URL=https://YOUR_PRODUCTION_DOMAIN
VITE_CONTACT_WEBHOOK_URL=
```

> **Security**: Never commit `.env` and never put `SUPABASE_SERVICE_ROLE_KEY` in any frontend env file.

## Supabase Setup

1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates all tables, indexes, `updated_at` triggers, strict **Row Level Security (RLS)** policies, and the `portfolio-media` storage bucket (25 MB limit, MIME allowlist).
3. Run [`supabase/seed.sql`](./supabase/seed.sql) to insert the initial editable portfolio data (including accurate **CSE Core → 3rd-year AI/ML track** records).
4. In **Authentication → Users → Add User**, create your admin account (email + strong password).
5. Copy that user's **UUID** and register it in `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, email, role)
   VALUES ('<AUTH_USER_UUID>', '<YOUR_EMAIL>', 'owner');
   ```
6. Reload the site and sign in at `/admin/login`.

## Security Model

- Admin routes (`/admin`) require a valid Supabase Auth session **and** membership in `public.admin_users`.
- PostgreSQL RLS enforces `public.is_admin()` on all write/update/delete policies and restricts public reads to published rows (`is_published = true`).
- `contact_messages` permits anonymous `INSERT` (with length constraints) and restricts `SELECT/UPDATE/DELETE` strictly to admins.
- `activity_logs` are admin-only.
- Storage uploads validate file type (`JPG`, `JPEG`, `PNG`, `WEBP`, `PDF`, `MP4`) and max size (`25 MB`) both client-side and via Supabase Storage bucket constraints; only admins can upload, update, or delete files.

## Production Deployment (GitHub + Vercel)

1. Replace `YOUR_PRODUCTION_DOMAIN` in:
   - `index.html` (`<link rel="canonical">`)
   - `public/robots.txt`
   - `public/sitemap.xml`
   - **Admin → SEO** (canonical URL)
2. Commit and push to GitHub (`.env` is gitignored):
   ```bash
   git init
   git add .
   git commit -m "Initial production-ready portfolio"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
3. In **Vercel**, import the GitHub repository (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
4. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_SITE_URL`
5. Click **Deploy**.
6. Post-deployment checks:
   - Open `/`, `/projects/heartcare-ai`, `/blog`, `/certificates`, `/gallery`, `/resume`, and refresh nested routes.
   - Open an invalid path (e.g. `/does-not-exist`) to verify the 404 page renders.
   - Sign in at `/admin/login` with your Supabase admin user, update a record, refresh, and verify persistence.
   - Upload your Resume PDF in **Admin → Resume** and verify online preview + download.
   - Submit a test message via the Contact form and verify it appears in **Admin → Contact Messages**.

## Troubleshooting

- **"Signed in, but this account is not registered in public.admin_users"**: Run the `INSERT INTO public.admin_users ...` query in Supabase SQL Editor using the exact UUID from **Authentication → Users**.
- **"Production configuration required" on `/admin/login`**: Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in Vercel Environment Variables and trigger a redeploy.
- **Image/PDF upload fails**: Confirm `portfolio-media` bucket exists in **Supabase Storage** and that the storage RLS policies from `supabase/schema.sql` ran without error.
