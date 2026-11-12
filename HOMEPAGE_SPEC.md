# Homepage build specification — Gate 1 only

## Purpose
Make the first visible public website page for Who's Who Pakistan in an **existing** Next.js App Router project. This release's job is to establish brand expression, design quality, messaging clarity and the information structure. No members/admin interface yet.

**Design keywords:** prestigious, editorial, inspiring, modern, confident, human, readable.
**Avoid:** generic SaaS hero, invented awards/metrics, fake people, login UI, gold colors, trophy-heavy visuals, random stock, auto-play carousels, glitter/glassmorphism, abstract dashboards, dark-mode-first aesthetic.

## Visual system
- Palette: navy `#08296C`, red `#C1272D`, white `#FFFFFF`; soft cool off-white `#F6F8FB`, pale blue `#EDF3FA`, text `#17243A`, muted text `#55647A`, border `#DFE5EE` as neutral supporting tokens.
- No metallic gold. Brochure reference uses deep navy/red/white; exact colors are approximations pending vector artwork.
- Type: propose `DM Sans` or `Manrope` for UI/body, and `Newsreader` (or a similar tasteful serif) for editorial large headlines. The wordmark must use approved logo, not a faux copy. Use `next/font` with fallback; do not break offline builds.
- Desktop: max-width ~1200px; 12-column composition; strong alignment, generous breathing space; hero headline ~64–80px depending viewport; mobile 36–46px.
- Nav: transparent/white background, navy text, slim navy/red underline active cues, red CTA. Sticky only if it doesn't obscure content. Mobile menu accessible.
- Buttons: one main red primary CTA, navy or outlined secondary. Large clickable targets, visible keyboard focus states.
- Motion: subtle entrance/hover only; honor `prefers-reduced-motion`, no mandatory heavy animation dependency.

## Homepage sections — build in this order
1. **Header:** temporary *text-based* "WHO'S WHO PAKISTAN" mark (clearly replaceable), accessible desktop/mobile navigation to on-page anchors. Do not link to unbuilt routes. Primary CTA "How to Be Considered" scrolls to informative section, not a fake application.
2. **Hero:** elegant 2-column design, restrained navy/red shape / editorial frame on right **until real asset supplied**. Eyebrow "WHO'S WHO PAKISTAN". Proposed H1: **"Documenting achievement. Recognizing contribution."** Supporting text: "Discover the professional journeys, accomplishments and contributions of individuals selected for inclusion in Who's Who Pakistan." Secondary small reference line **"It's About You"** can appear tastefully; do not overuse. CTA #discover and #how-it-works. Never imply real profiles exist if none supplied.
3. **Discovery bar:** polished prominent search framing. Without real records and a route, do not render an enabled fake search field. Show discoverability preview with explanatory copy and a non-interactive styled search preview explicitly captioned **"Directory search will be available as approved profiles are published."** Optionally implement a real `/people` empty-state route if you need functional navigation; do NOT build a fake dataset just to make it seem live.
4. **Areas of distinction:** 6 profession tiles (Business & Enterprise; Medicine & Health; Science & Technology; Education & Research; Arts & Culture; Public & Social Service) as topical labels with refined iconography. These are draft taxonomies, not claimed public member counts. No pretend click behavior.
5. **Our purpose / why it matters:** editorial 2-column block, explain documentation, credible review and storytelling. Draft 3 short pillars: "Document achievement", "Recognize contribution", "Preserve professional stories"; avoid unverifiable certification promises.
6. **How it works:** four simple proposed process stages: "Submit or be nominated" → "Provide professional information" → "Undergo review" → "Approved profiles may be published". Add understated note: special recognition, where applicable, is a separate review. Explicitly mark as **proposed process pending confirmation** in copy file and site preview as appropriate.
7. **Editorial / stories area:** no imaginary story titles, faces or dates. If no approved story data, show a designed editorial explainer of the type of publication expected, not fabricated cards.
8. **CTA / Footer:** concise section "A professional journey worth documenting?" link to #how-it-works (or verified official route when supplied). Footer: brand, nav anchors, brochure historical tagline with optional wording review marker, simple copyright year handled correctly, no invented address/social handles/endorsements.

## Copy system
Place all draft copy in `content/site-copy.ts` or `src/content/site-copy.ts` depending the actual project structure. Values should be typed. Comment `// DRAFT — owner approval required` at top. Keep nav section labels/SEO copy centralized as practical. Do not hardwire institutional claims into components.

## Suggested component boundaries (adapt to existing structure)
- `components/layout/site-header.tsx`
- `components/layout/site-footer.tsx`
- `components/home/hero.tsx`
- `components/home/discovery.tsx`
- `components/home/profession-areas.tsx`
- `components/home/purpose.tsx`
- `components/home/process.tsx`
- `components/home/editorial.tsx`
- `components/home/invitation.tsx`
- `components/ui/section-container.tsx` / button or heading primitives only if reused.

Server Components by default, Client Components only for menu interaction, no global state for static home. Prefer native browser anchors, semantic landmarks, `next/link` when linking to actual Next routes, and `next/image` for approved real photos.

## Gate 1 acceptance criteria
- Homepage is cohesive and clearly WHO'S WHO branded in red/navy/white.
- Looks deliberate, professional, and balanced from ~375px mobile to 1440px desktop. No horizontal scroll, clipping, text overlaps or visual noise.
- Header and mobile menu work with mouse/keyboard/touch; all buttons/links actually navigate/scroll to existing targets.
- No real-person claims/images without approval, no fake member cards/counters/logos/reviews.
- Good readable text contrast, tab order, labels and reduced-motion behavior.
- SEO title/description accurate as draft; no made-up affiliations; ensure preview content cannot accidentally imply actual awarded titles.
- `npm run lint`, TypeScript check (`npx tsc --noEmit`) and `npm run build` pass, or report exact failures and why.
- Codex stops, summarizes changes, gives `npm run dev` preview instructions, and requests **only the official logo** as the next asset, with exact path/formats. Wait for visual feedback before moving to other pages.
