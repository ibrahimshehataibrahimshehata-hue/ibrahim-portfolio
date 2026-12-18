# Ibrahim Shehata · portfolio website

Personal portfolio and CMS: Next.js 16 + Payload CMS 3 + PostgreSQL, styled with Tailwind CSS 4.

## What is where
- `src/app/(frontend)` – public website (home, about, CV, experience, projects, gallery, certificates, skills, videos, profiles, contact, search, privacy).
- `src/app/(payload)` – admin at `/admin` (Payload). Custom **Photo inbox** at `/admin/inbox`.
- `src/collections`, `src/globals` – content model. `src/access` – who may read/change what.
- `src/lib/data.ts` – every public query runs with access control on: drafts, unapproved photos and private documents never reach a page.

## Rules built into the CMS
- Every upload lands in the inbox, private. Only **approved** photos can appear on the site; photos flagged **sensitive** cannot be approved.
- Exact duplicate photos are refused; visually near-identical ones are flagged for comparison.
- Uploaded photos are re-encoded (removes GPS/EXIF) with WebP and AVIF sizes made at upload.
- A project cannot be published until "publication cleared" is ticked. Documents show only when "approved for publication".
- Contact messages are readable by the owner only. Spam protection: honeypot, timing check, rate limit by hashed IP, optional Cloudflare Turnstile.
- Google Analytics loads only if the owner enables it **and** the visitor accepts.

## Run locally
```bash
cp .env.example .env   # then fill PAYLOAD_SECRET and DATABASE_URL
npm install
npm run dev            # http://localhost:3000, admin at /admin (first account becomes owner)
npm run seed           # adds only the facts given in the brief
```

## Tests
```bash
# uses a separate *_test database and obviously fake “[Sample]” content
DATABASE_URL=postgres://…/portfolio_test npx payload run tests/fixtures/sample.ts   # 19 data/access rule checks
BASE_URL=http://localhost:3001 node tests/e2e/smoke.cjs                              # browser checks
```

## Deploying

Step-by-step free deployment on Vercel (Neon database, Vercel Blob files): [docs/DEPLOY.md](docs/DEPLOY.md).
Production builds run `npm run vercel-build`: database migrations, then `src/scripts/setup-production.ts`
(creates the owner account and loads the approved content on a brand-new database only), then `next build`.
After changing a collection's fields, create a migration with storage switched on (the storage adapter adds columns):
`BLOB_READ_WRITE_TOKEN=vercel_blob_rw_x_y npm run payload migrate:create <name>`, and commit it.

## Optional services (all have free tiers; none are required to run)
S3-compatible storage (Supabase Storage / Cloudflare R2), Cloudflare Turnstile, Resend email, Google Drive/Photos pickers. See `.env.example`.
