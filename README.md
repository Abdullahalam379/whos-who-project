# Who's Who Pakistan

A responsive public editorial website prototype built in the existing Next.js App Router project.

## Run locally

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

## Demo Mode

Demo Mode uses fictional profile and story examples stored only in `lib/data/mock-content.ts`. Sample profiles and stories are visibly labeled, and metadata is set to `noindex, nofollow, noarchive` when the mode is enabled. These examples are not real people, claims, recognitions, interviews, or publication decisions.

For a local preview, copy `.env.example` to `.env.local` (or create `.env.local` with `DEMO_MODE=true`) **before starting or building**:

```powershell
Copy-Item .env.example .env.local
npm run dev
```

To use production content mode, set `DEMO_MODE=false` or remove the variable from `.env.local`, then restart/rebuild. The production content adapter currently has no published records, so people and stories show their designed empty states. Demo mode is a build-time setting for statically prerendered pages: create separate preview and production builds with the appropriate environment value.

```powershell
$env:DEMO_MODE='true'; npm run build
$env:DEMO_MODE='false'; npm run build
```

The application does not accept applications, nominations, contact submissions, or user accounts. It does not connect to a CMS or database.

## Public routes

`/`, `/people`, `/people/[slug]`, `/professions`, `/recognition`, `/stories`, `/stories/[slug]`, `/about`, `/how-it-works`, `/eligibility`, `/apply`, and `/contact`.

## Verification

```powershell
npm run lint
npx tsc --noEmit
npm run build
```
