# Riku Moni Dutta - Portfolio

A product design portfolio website with its own admin area for managing content.

**About this copy**

- The case studies are omitted: their text, images, videos, client logos and database rows.
- Where a case study would appear, the site says "Case study details are private".
- The original repository and its history are private.
- Direct contact details and the live site address are not included.
- Built with Lovable and AI tools, including Claude.

## My role

I directed AI tools to build this site. I do not write the code by hand.

## Main features

| Feature | Where it lives |
| --- | --- |
| Home page: hero, pinned scroll story, accordion | `src/components/pf/HomeBody.tsx` |
| Scroll, accordion and video behaviour, with reduced-motion support | `src/components/pf/motion.ts` |
| Header, mobile menu and footer | `src/components/pf/PfLayout.tsx` |
| Public page styling | `src/styles/portfolio.css` |
| About page | `src/components/pf/AboutBody.tsx` |
| Work grid and hover previews | `src/components/pf/WorkBody.tsx`, `src/components/pf/TilePreview.tsx` |
| Case study page layout | `src/components/pf/CaseStudyView.tsx`, `src/routes/work.$slug.tsx` |
| Skills, certificates and photo gallery | `src/routes/skills.tsx`, `src/routes/achievements.tsx`, `src/routes/photos.tsx` |
| Contact form, saved to the database | `src/components/pf/PfContactForm.tsx` |
| Page metadata, sitemap and robots file | `src/lib/seo.ts`, `src/routes/sitemap[.]xml.tsx`, `src/routes/robots[.]txt.tsx` |
| Admin sign-in and access check | `src/routes/admin.login.tsx`, `src/components/AdminGate.tsx`, `src/lib/admin.ts` |
| Admin pages | `src/routes/admin.*.tsx`, `src/components/admin/` |
| Block-based case study editor with autosave | `src/components/CaseStudyForm.tsx`, `src/components/case-study/` |
| Image resizing and upload | `src/lib/upload.ts` |
| Database client and server error handling | `src/integrations/supabase/`, `src/server.ts` |
| Database tables and access rules | `supabase/migrations/` |

## Built with

TanStack Start (React 19, server rendering), TypeScript, Tailwind CSS v4, Supabase (database,
sign-in and file storage) and a Netlify build setup.

## Run it

You need Node.js and, for database features, your own Supabase project.

```bash
npm install
cp .env.example .env   # add your Supabase address and public key
npm run dev            # http://localhost:8080
```

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build |
| `npm run typecheck` | Type check |
| `npm run lint` | Code style check |

Without a database, skills, certificates, photos, the profile photo and the admin area have no data.

**Known database issue:** two files in `supabase/migrations/` both create the `pages` table
(`20260526120000_pages_nav.sql` and `20260527133841_3f069626-013f-4a27-8580-a344badba6ef.sql`),
so a fresh setup may fail. The database files have not been run from scratch against a new project
for this copy.

## Usage

Shared so the work can be reviewed. The design, text and code are not offered for reuse. The Creato
Display font keeps its own licence (`public/fonts/creato-display/OFL-LICENSE.txt`).
