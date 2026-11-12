# WHO'S WHO PAKISTAN — PUBLIC WEBSITE BLUEPRINT

**Status:** Proposed design and implementation specification for review (not owner-approved). **Updated 10 November 2026 with user-supplied brand brochure: red/navy/white overrides old gold palette. Gate 1 follows HOMEPAGE_SPEC.md.**  
**Scope:** Phase 1: public-facing website only.  
**Working name:** Who's Who Pakistan; brochure uses this name and its red/navy/white identity, but confirm exact official wordmark artwork.  
**Not included in this build:** member portal, authentication, application processing, auditor workflows, admin panel, payment, recognition decisions.

## 1. Product definition and guiding principles

Build the **public-facing publication and discovery layer** of a selective, evidence-based professional recognition platform. The public should be able to understand Who's Who Pakistan, discover approved personalities, search/filter biographies, see individually supported recognition labels, read interviews, understand selection methodology, and learn how to be considered.

Do **not** make an open self-published people directory. Registering/applying is not the same as approval, verification, inclusion, or recognition. Do not show the whole profile as “fully verified” without an approved verification policy. A published profile can have zero recognition labels.

The purpose of the site is **documentation + discoverability + trust**, not sales hype or exaggerated national claims. Treat user-provided AI draft answers as the **working product interpretation**, not as formally approved institutional policy.

Design principle: *the visual quality of an editorial publication; the structural reliability of an institutional registry; the clarity of an accessible web application.*

## 2. Explicit scope boundaries

### Build now
- Responsive public website, its pages, navigation, search/filter interactions, polished loading/empty/error states and reusable layout system.
- Content types and data-access contracts for profiles, sectors, recognition-label explanations and editorial stories.
- Internal local content fixture mode for development and preview; **fictional demo records only**, unmistakably labeled and excluded from indexing.
- Public-facing SEO, metadata, sitemap/robots, accessibility and performance foundations.
- Contact and application-information pages with only approved contact details and a working form **if** a legitimate submission endpoint/privacy handling is supplied. Otherwise a non-submission informational page.

### Not yet
- Do not implement member login, dashboard, file uploads, auditor dashboard, super-admin, scoring engine, recognition awards, payments, or a new CRM.
- Do not wire a fake “apply now” submission that discards information.
- Do not implement public follow, messaging, endorsements or a social feed.
- Do not prematurely select a CMS or build a custom admin CMS. Keep content fetching behind interfaces, so the future backend can replace the temporary adapter.

## 3. UX: people, jobs and top journeys

**Public visitor:** discovers a specific person or profession → opens an editorial-quality verified/approved profile → reads biography, significant achievements and any recognition detail → explores related people or interviews.

**Prospective applicant:** learns purpose → reads eligibility / selection process → follows an active, legitimate application route if available, otherwise sees transparent “applications opening later / contact details to be confirmed.”

**Editor/internal stakeholder in phase one:** supplies approved source content through structured project data until a CMS is connected in a later phase.

## 4. Visual identity and art direction

**Direction:** modern editorial / national reference publication. Quietly prestigious, intellectual, timeless, exceptionally readable. Not a flashy events poster, crypto fintech landing page, or awards-show trophy showcase.

**Brochure-based palette (official visual reference, sampled approximations):**
- Primary deep navy: `#08296C` — headlines, navigation, dark footer.
- Primary brand red: `#C1272D` — clear calls to action and selective editorial accents.
- White: `#FFFFFF` — main canvas.
- Mist blue: `#EDF3FA` — subtle cool panels.
- Cool off-white: `#F6F8FB` — supporting neutral backgrounds.
- Text: `#17243A`; secondary: `#55647A`; border: `#DFE5EE`.
- **No gold / warm-ivory theme.** This supersedes the earlier tentative design palette.

**Typography:** `Newsreader` for large editorial headlines and pull quotes; `Manrope` or `DM Sans` for UI, buttons and body. Load via `next/font/google`, keep sensible fallbacks, avoid layout shift.

**Layout:** 12-column responsive grid, spacious 1120–1240px content container, strong vertical rhythm, excellent mobile layout. Portraits styled as archival editorial photography; restrained motion and subtle transitions. No glassmorphism, animated numbers, unnecessary carousels, 3D globes, heavy gradients, autoplay video or scroll hijacking.

**Hero:** headline and short body on the left; genuine permissioned portraits/editorial photograph on the right with tasteful red/navy graphic framing. In Gate 1 use a premium designed typographic/graphic fallback (not fictional photography). If hero image is not yet supplied, use a typographic editorial treatment or neutral design geometry—never invent famous Pakistani people, generate fake endorsements or use unlicensed stock photos.

**Profile images:** actual subject photos with usage rights/permission, consistent portrait crop; neutral fallback silhouette/initials only when acceptable and clearly intentional.

## 5. Information architecture and routes

Top navbar (desktop): **Explore People | Professions | Recognition | Stories | About**. One right-side CTA: **How to Be Considered** until applications actually work; then “Apply for Consideration.” Search icon opens search. Mobile: accessible menu, primary CTA visible or within menu. Footer includes methodology, contact, legal, privacy.

| Route | Purpose | Minimum content / functionality |
|---|---|---|
| `/` | Home | Editorial hero, quick people search, featured profiles (only approved), professions, selection explanation, recognition overview, stories, CTA, footer |
| `/people` | Directory | Search by name; filters for profession/sector, location, recognition (approved labels only); sort; pagination; empty states; URL-shareable filters |
| `/people/[slug]` | Public profile | Approved name/photo, headline, location, narrative, timeline, key contributions, verified claim summaries where allowed, recognition labels with explanations, approved interview links, editorial update date |
| `/professions` | Sectors landing | Browse eligible professional areas with descriptions and counts ONLY if based on genuine published records |
| `/professions/[slug]` | Sector detail | Sector introduction and approved people (possibly deferred until enough approved content) |
| `/recognition` | Recognition overview | Explain difference between profile inclusion, claim verification, and optional recognition; policies and links to currently active labels only |
| `/recognition/[slug]` | Label detail | Purpose, published criteria, non-automatic review process, what the label does/does not mean; ship only after criteria officially approved |
| `/stories` | Editorial hub | Interviews, features, professional journeys; content filters if valuable |
| `/stories/[slug]` | Article | Full editorial story, author/updated date if applicable, permissions, related people |
| `/about` | About | Mission, editorial purpose, scope and operator identity *only when verified/approved* |
| `/how-it-works` | Selection | Entry routes (apply/nomination/invitation), evidence review, selection, recognition separately, publication and update steps, clear caveats |
| `/eligibility` | Eligibility | Who may be considered, meaning of merit, exceptions and example scenarios, explicitly subject to owner policy approval |
| `/contact` | Contact | Approved email/contact details; form only if backed by real consent/storage/anti-spam workflow |
| `/apply` | Entry | Information + clear future integration boundary; do not fake a member portal |
| `/privacy`, `/terms`, `/accessibility` | Policy pages | Actual reviewed legal/accessibility content, no generated legal fiction |
| `not-found`, error/loading states | Quality | Accessible recovery paths and clear messages |

Navigation can link to *How It Works* under About; priority should be no more than 5 main links. Hide routes not ready for publication from top navigation without falsifying content.

## 6. Homepage — approved layout *proposal*, section by section

1. **Slim utility/header:** logo, nav, search, “How to Be Considered”. Sticky only if light and non-intrusive.
2. **Editorial hero:** eyebrow “WHO'S WHO PAKISTAN”; H1 **“Documenting achievement. Recognizing contribution.”**; short explanatory text; primary CTA “Explore People”; secondary “How Selection Works.” Visual: real supplied portrait composition or neutral type-led design.
3. **Quick discovery:** prominent search input “Search people, professions or contributions”; search routes to `/people?q=...`. No fake number of members.
4. **Featured personalities:** editorial cards of actual *approved* public profiles, not random public figures. Conditional: if none exist, replace with “What you'll discover” editorial explainer, not fabricated profiles.
5. **Explore professions:** 6–8 sector tiles (e.g., Business & Entrepreneurship, Medicine & Healthcare, Education & Research, Engineering & Technology, Arts & Culture, Public Service, Social Impact, Sports). Source answer names are preliminary taxonomy only.
6. **What makes an entry meaningful?:** succinct credibility/selection block: professional history, documented contributions and transparent review; link to How It Works.
7. **Recognition explained:** separate feature on selected for inclusion vs recognition label; use only approved examples, no claim of automatic awards or score.
8. **Conversations & stories:** editorial cards for actual approved interviews/articles; hide or replace if none supplied.
9. **Invitation to be considered:** gentle call-to-action explaining open applications, nominations and invitations *as proposed*; CTA only to a legitimate route.
10. **Footer:** navigation, institutional identity once verified, published policies, contact.

### Draft homepage copy (NOT final owner-approved copy)

**Eyebrow:** WHO'S WHO PAKISTAN  
**Headline:** Documenting achievement. Recognizing contribution.  
**Subhead:** Explore the professional journeys, accomplishments and contributions of individuals selected for inclusion in Who's Who Pakistan. Profiles and recognition are considered through a structured review process.  
**Primary CTA:** Explore People  
**Secondary CTA:** How Selection Works

**Discovery heading:** Find the people behind the work.  
**Discovery helper:** Explore distinguished individuals by name, profession, field of work and location.

**About heading:** More than a name in a directory.  
**About body:** Who's Who Pakistan is conceived as a curated record of professional lives and contributions. Public inclusion is distinct from registering an account, and special recognition titles are considered separately.

**Recognition heading:** Recognition has a reason.  
**Recognition body:** Recognition labels, where awarded, relate to specific accomplishments reviewed against defined criteria. An approved profile does not automatically carry a title.

**How it works steps:** Submit or be nominated → Document professional work → Evidence and merit review → Approved publication, with recognition where applicable.

**CTA heading:** Have a professional story worth documenting?  
**CTA body:** Learn what Who's Who Pakistan considers and how eligible individuals may submit their achievements for review.  
**CTA label:** How to Be Considered

**Editorial guardrails:** never claim to be an “official national authority,” “independently verified” or “Pakistan's most trusted” without substantiation. Never publish personal details, CNIC or private evidence. All supplied copy goes in a centralized editable content file for easy review.

## 7. Public profile page specification

**At top:** portrait, full display name, professional headline, primary sector, location (publicly consented only), optional “Profile published/updated on” and **specific, accurate verified information** indicator. Avoid a blanket blue check mark implying all claims are verified.

**Core sections:** Overview / professional narrative; Career timeline; Selected accomplishments (each linked to internal source record, not necessarily public); Areas of contribution; Education or licensing only where legitimate and approved; Recognition labels (optional, with link to criteria); Interviews & published stories (optional); Editorial update date; correction/report mechanism.

**Do not show:** phone, private address, personal references, identity numbers, raw uploaded PDFs, auditor notes or internal scores. No recognition badges without a decision record. Preserve edit/review histories in future backend; public site consumes only published snapshots.

**Example public distinctions:**
- *Published profile*: included through a documented selection decision.
- *Verified claim*: clearly scoped evidence-backed piece of background information.
- *Recognition title*: separately evaluated label under approved criteria.

## 8. Directory design and behavior

Desktop: top page introduction + full-width search + filters in sidebar or filter row + generous 3-column portrait cards. Tablet 2 columns; mobile single-column cards with collapsible accessible filters.

Profile card: photo, name, professional headline, profession/sector, location if approved, one concise contribution statement, optional recognition chips (no more than 1–2 plus count). Card leads to profile. No made-up ranking or score.

URL search params are canonical/shareable (`?q=...&sector=...&location=...&recognition=...&page=...`). Server-rendered initial results; client-side filters only where useful. Handle no matches with reset button. Never expose draft/rejected profiles.

## 9. Content / taxonomy / publication data contract

Model public records separately from future operational applicant/evidence records. Source-of-truth editorial fields should be validated and typed.

Suggested public types (TypeScript):
- `PublicPerson`: `id`, `slug`, `displayName`, `headline`, `sectorIds`, `profession`, `location?`, `portrait?`, `summary`, `biographySections[]`, `careerTimeline[]`, `highlights[]`, `recognitionSlugs[]`, `storySlugs[]`, `lastReviewedAt?`, `publishedAt`, `status: 'published' | 'unpublished'`, `permissionToPublish`.
- `Sector`: `slug`, `name`, `shortDescription`, `published`.
- `RecognitionLabel`: `slug`, `name`, `description`, `criteriaVersion`, `criteriaSummary`, `published`, `policyApproved`.
- `Story`: `slug`, `title`, `standfirst`, `heroImage`, `author?`, `publishedAt`, `body`, `associatedPersonSlugs[]`, `published`.

Production query adapter **must** return published, consented records only; no demo data in production. Add `getPublicPeople`, `getPersonBySlug`, `getSectors`, `getPublishedLabels`, `getPublishedStories`, `getStoryBySlug` as abstracted functions. Internals can later be powered by CMS/API without rewriting pages.

Canonical source answers propose ~30 labels but only 12 had draft assessment criteria. Do not make the recognition directory claim all 30 labels are active or awarded.

## 10. Suggested Next.js implementation architecture

Use latest patched **Next.js 16.x Active LTS** (reconfirm before installing), TypeScript strict, App Router, React Server Components by default, Tailwind CSS and CSS variables for tokens; use `next/image`, `next/font`, Metadata API and route-based code splitting. Add accessible client components only for interactive search, filter, menu and disclosure controls. Use a supported Node LTS release appropriate to installed Next.js.

Avoid premature packages. Use Zod when validating imported content/config or query params; use accessible primitives for menu/dialog if needed; no unnecessary complex state library. Prefer static/ISR behavior for editorial content; design invalidation for future updates. Do not force all routes to dynamic or client-side rendering.

Proposed source tree:

```text
src/
  app/
    (public)/
      page.tsx
      people/page.tsx
      people/[slug]/page.tsx
      professions/page.tsx
      professions/[slug]/page.tsx
      recognition/page.tsx
      recognition/[slug]/page.tsx
      stories/page.tsx
      stories/[slug]/page.tsx
      about/page.tsx
      how-it-works/page.tsx
      eligibility/page.tsx
      apply/page.tsx
      contact/page.tsx
      privacy/page.tsx
      terms/page.tsx
    layout.tsx
    not-found.tsx
    sitemap.ts
    robots.ts
    opengraph-image.tsx  # only if useful and approved
  components/
    layout/          # header, footer, mobile-nav
    common/          # buttons, containers, section headers
    people/          # profile card, list, biography, directory filters
    editorial/       # story card, content sections
  content/
    site-copy.ts     # all reviewed static copy in one place
    demo/            # clearly labeled, development only
  lib/
    data/            # public read interfaces + local adapter
    schemas/         # zod / TS validation
    seo/             # per-page metadata, structured data helpers
    utils/
  styles/
    globals.css
public/
  images/
    brand/
    hero/
    people/
    stories/
```

**Architecture rules:** data access is separated from presentation; text is not scattered through components; no client imports of private or unpublished data; all routes must support no-content states; image paths and attribution are central fields; future auth/admin integration cannot break public URL structure.

SEO: descriptive title/description per page, canonical URLs, sitemap filtered to published pages, robots disallow preview/demo, `Person`, `ProfilePage`, `Article` structured data only where accurate, Open Graph card images once source assets exist. Accessibility target: WCAG 2.2 AA, real keyboard navigation and visible focus, sufficient contrast, alt text, reduced motion and logical headings.

Performance: set budgets for LCP/CLS/INP, responsive optimized images, avoid needless client hydration and dependencies; test mobile, slow connections and no-JS visibility for primary content. Security: no leaked secrets, validate/sanitize future user-derived content, headers, ensure unpublished data never serialized into public page payloads.

## 11. Asset intake: Codex must request real assets one at a time

**Never invent logos, portray specific real people with synthetic headshots, fabricate testimonials, or silently use stock.** Codex should request a concrete asset at the moment a particular component is approved and ready. It must give filename, folder, format, minimum dimensions and intended usage. If unavailable, continue using a clearly designed typographic fallback and tag asset as pending.

Proposed intake sequence:
1. **Brand wordmark**: ask for SVG preferred / transparent PNG; save `public/images/brand/logo.svg` or approved equivalent. If no logo, use accessible text wordmark (explicitly temporary).
2. **Favicon**: ask for SVG or square PNG (at least 512 x 512), save `src/app/icon.png` or `src/app/icon.svg`. Can derive from approved logo only with permission.
3. **Hero artwork**: prefer 2200 x 1300+ landscape with subject(s) on right and safe space left, or supply 2–3 authorized portraits for a designed editorial composition. Save `public/images/hero/home-hero.*`. Explain crop for desktop/mobile.
4. **Approved personalities**: for each real published profile, ask for full name, public profession/headline, approved 2-sentence summary, permissioned vertical portrait ideally 800 x 1000+, achievements with sources/review status, consent/publication decision.
5. **Interview/story covers**: 1200 x 675+ image, title, byline, body, publication rights.
6. **Institutional graphics & OG image**: only after brand/design approval. Social preview ideally 1200 x 630.
7. **Legal and contact**: official entity name, editorial contact, approved privacy/terms/selection policy.

No asset request should be made merely to progress layout construction: code the well-designed fallback first, and ask only when integrating the real component. No repeated questions for supplied assets.

## 12. Content sourcing, publication permissions and truth rules

Do not fill gaps with AI “facts” about real profiles. A real person's achievements or labels must be explicitly approved, evidence-backed, and permissioned. If approved person data is unavailable, show a well-designed **pre-launch editorial site** with about/process/eligibility and disabled or empty discovery—not a fake populated institution. Do not assert any existing institution, governing council, committee operations or awards are live if they haven't been established.

Legal claims (nonprofit, registered body, official recognition authority, third-party endorsements) require owner-provided evidence before publication. Owner must approve final copy, policy claims, images, profiles and recognition criteria.

## 13. Build and review milestones (strict one-stage-at-a-time)

**Gate 0 — Agree blueprint:** Scope, pages, tone, content policy, nav, working brand name; document open owner decisions.

**Gate 1 — Visual foundation:** Scaffold Next.js, TypeScript, fonts, theme tokens, container, header/footer, design system, homepage *without real profiles*. Demonstrate mobile and desktop screenshot. Review visual direction.

**Gate 2 — Public content pages:** Build About, How It Works, Eligibility, Recognition overview and Contact using explicitly draft/approved copy. Verify public statements.

**Gate 3 — Directory and profile templates:** Build filter/search, public profile templates, empty states, published-only data adapter and noindex demo fixtures.

**Gate 4 — Editorial content:** Stories/interviews, sectors, label detail pages when real approved content exists. Integrate assets individually.

**Gate 5 — Production QA:** Accessibility, mobile/responsive, SEO metadata, analytics/privacy choice, privacy/terms approval, QA against no fake people/stats, build/lint/typecheck/tests, route audit, deployment readiness.

Do not skip a gate or begin admin/member dashboards in this project. After each milestone, report completed routes, content/asset requests, screenshots, tests, open questions and what is deliberately deferred.

## 14. Quality acceptance criteria

- Home page looks intentionally designed on 360px mobile, tablet and large desktop; no horizontal scroll or malformed typography.
- Navigation and directory search function with keyboard and screen readers; URL filters can be shared.
- No fictional person, achievement, label, count, partner, award or claim is presented as real.
- All public person data is `published` and publication-permitted; rejected/draft data cannot leak.
- Public profiles show labels only if explicitly approved and supported.
- Hero, portraits and fonts optimized; responsive image sizes and visual fallbacks.
- Every public route has useful title/description and coherent no-content/error states.
- `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, and applicable automated tests pass.
- Accessibility review targets WCAG 2.2 AA, with documented manual keyboard checks.
- Future database/CMS swap does not require rewriting presentational components.

## 15. Owner-facing decisions still pending

1. Official institution name, legal/operator identity, brand logo and brand guidelines.
2. Is the published directory allowed to include professionally verified but not exceptionally distinguished people? Working interpretation: **no**, inclusion must itself be selective and merit-based.
3. Public wording/claims around “verified”, approval and committee constitution.
4. Public criteria for inclusion and each currently active recognition label.
5. Whether applications/nominations are open at website launch; actual destination and privacy process.
6. Real approved personalities, photographs, publication permissions and interview texts available for launch.
7. Contact methods, privacy/terms and corrections procedure.
8. English-only launch versus Urdu support (architect with localization in mind, don't ship unapproved machine translations).
9. CMS/data source at launch, hosting/domain and image storage.
10. Scope of editorial stories, profile cross-linking and featured sections.

**Key product decision for review:** first release builds a polished public website that is architecturally ready to receive approved records later. It does not pretend the member and auditor machinery already exists.


## Source of brand colors and approved copy status
See `BRAND_REFERENCE.md` and `HOMEPAGE_SPEC.md`. The user's 2025 brochure controls brand visual references, but claims of affiliations, global recognition, membership services, direct entry policy, or prior named endorsements require new owner approval for web publication.
