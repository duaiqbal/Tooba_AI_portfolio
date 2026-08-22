<<<<<<< HEAD
# Tooba Iqbal — AI Engineer Portfolio & Content Management System

A full, working Next.js 14 (App Router) application: a public portfolio site and
a private authenticated dashboard, both driven by one generic, database-backed
content model. Nothing on the public site is hard-coded — every section is
editable from the dashboard, and new content types can be added as data (a new
`SectionType` row) with no code change.

## What's here

**Public site**
- `/` — hero (animated titles), about, skills, featured projects, learning
  journey, certifications, experience, education, timeline, footer/contact
- `/projects`, `/projects/[slug]` — full project detail (problem, solution,
  features, tech stack, AI/ML details, architecture, screenshots, links,
  results, what I learned, future improvements)
- `/learning`, `/learning/[slug]` — learning topics grouped by category, with
  notes, resources, and related projects
- `/certificates` — gallery with image preview and inline PDF viewing
- `/login` — credentials sign-in

Every public page only renders `SectionItem`s with `visibility: PUBLIC` on a
`SectionType` that has `visibleOnPublicSite: true` — private and draft content
is filtered out at the query level (`lib/data.ts`), not hidden in the browser.

**Dashboard** (`/dashboard/*`, protected by `middleware.ts` + a server-side
session check in `app/dashboard/layout.tsx`)
- Overview: portfolio completion %, item counts, public/private/draft/media
  counts, recent activity, onboarding empty states
- Profile editor, animated titles manager, social links manager
- Generic content management for all nine types (Education, Experience,
  Projects, Academic Work, Learning, Skills, Certifications, Achievements,
  Resources) at `/dashboard/{route}` — create, edit, delete, duplicate,
  reorder (up/down), and publish/unpublish/draft/archive — all built once on
  top of the existing `ContentEditor` + `SectionType.fieldsSchema` pattern,
  not per-type pages
- Media Library (`/dashboard/media`) — search, filter by category, toggle
  visibility, delete
- Settings — change password

**Not included on purpose** (per the scope call already made): a separate
Research/Publications/Events section (use Achievements or a custom
`SectionType`), drag-and-drop reordering (up/down arrows instead — one fewer
dependency), a light/dark toggle (dark-first only), and GitHub auto-sync.

## Setup

1. Create a Supabase project (free tier). Copy `.env.example` → `.env` and
   fill in `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
   Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.
2. In Supabase → Storage, create two buckets: `portfolio-public` (public) and
   `portfolio-private` (private).
3. `npm install`
4. `npx prisma migrate dev --name init`
5. `npm run prisma:seed` — creates your login and loads starting content.
   **Note the password it prints and change it from `/dashboard/settings`
   after your first login.**
6. `npm run dev` — visit `http://localhost:3000`.

### Route check
After setup, none of these should 404: `/`, `/projects`, `/learning`,
`/certificates`, `/login`, `/dashboard`, `/dashboard/profile`,
`/dashboard/projects`, `/dashboard/learning`, `/dashboard/certifications`,
`/dashboard/media`.

## Architecture notes

- **Generic content model** (`SectionType` + `SectionItem`, `prisma/schema.prisma`):
  one place to add visibility, ordering, and CRUD logic instead of nine+
  separate tables. Adding a tenth content type is a new `SectionType` row with
  its own `fieldsSchema` — the dashboard list/create/edit pages and the
  `ContentEditor` form work for it immediately.
- **Dashboard URL ↔ content-type key mapping** (`lib/routes.ts`): the content
  API and seed data use singular keys (`project`, `certification`); dashboard
  URLs use the friendlier plural segments from the spec (`/dashboard/projects`).
  This file is the only place that translates between the two.
- **Auth**: NextAuth credentials provider, JWT session. `middleware.ts` blocks
  page access to `/dashboard/*`; every dashboard-facing API route additionally
  calls `requireSession()` (`lib/auth.ts`) and returns 401 without one — the
  real enforcement is server-side, not client-side hiding.
- **Storage**: Supabase Storage behind a `StorageProvider` interface
  (`lib/storage.ts`) — swapping providers later means one new class.
- **Toasts / confirm dialogs**: hand-rolled (`components/Toast.tsx`,
  `components/ConfirmDialog.tsx`) to avoid adding dependencies for something
  this small.

## Known follow-ups

- Zod validation of `SectionItem.data` against each `fieldsSchema` is flagged
  as a TODO in `app/api/content/[typeKey]/route.ts` — the API currently trusts
  the shape the dashboard form sends.
- "Replace file" on an existing media slot uploads a new `Media` row and
  re-points the reference; the old row isn't auto-deleted (clean it up from
  the Media Library if you want).
- This was built and reviewed without a live `npm install`/`next build` pass
  (no network access in the build environment) — run the route check above
  after your first `npm run dev` and fix anything version-specific to your
  installed package versions.
=======
# Tooba_AI_portfolio
AI Engineer portfolio showcasing my projects, skills, learning journey, academic work, certifications, and technical experience.
>>>>>>> 6bae2c3e2c38940fe1d950ce754c72320fa6c619
