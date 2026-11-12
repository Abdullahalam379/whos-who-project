# Codex instructions — Who's Who Pakistan public website

Read `HOMEPAGE_SPEC.md`, `BRAND_REFERENCE.md`, and `WEBSITE_BLUEPRINT.md` before editing code. The user already ran `npx create-next-app@latest` with recommended defaults. **Work in the existing repository; never recreate the project.**

## Priority / scope
Phase one = complete **public website only**. Implement all public routes continuously; do not stop at individual gates. No member area, login, auditor/admin panel, private database, payment, upload, social network or invented members.

## Respect the existing environment
- Inspect `package.json`, directory layout, `app/` vs `src/app/`, Tailwind version, CSS files and lint scripts *before* modifying files.
- Preserve the existing package manager and lockfile; prefer built-in browser/CSS capabilities to extra dependencies.
- Follow current official Next.js App Router conventions: strict TypeScript, React Server Components by default, minimal client JS, semantic HTML, metadata, accessible navigation, responsive layout, use `next/font` when appropriate.
- Do not force a Next.js version reinstall/upgrade as part of this gate.

## Branding (non-negotiable)
- Read brochure reference at `docs/reference/whoswho-brochure-2025.pdf` if tooling permits; `BRAND_REFERENCE.md` summarizes key visuals.
- Brand colors: **navy `#08296C`, red `#C1272D`, white `#FFFFFF`** (sampled approximations; refine if official source asset supplies different codes). No old gold theme.
- Visual tone: sophisticated digital encyclopedia with human achievements; retain brochure's energetic red/blue identity but use modern whitespace, clear typographic hierarchy and restraint.
- Logo/favicon: DO NOT invent a replacement icon or extract a low-res logo from brochure for final use. Show high-quality text-only temporary wordmark until approved logo arrives.

## Content integrity
- The supplied 3 project answers are *working direction*, NOT approved operational guarantees.
- No fabricated people, profile images, testimonials, counts, awards, recognition assignments, operating committees, professional credentials, affiliations, paid services or social links.
- Only actual public/published-approved records may appear as people cards in eventual production.
- Don't implement fake working searches or forms. All visible clickable controls must work, or be clearly labeled as previews/non-interactive.
- Keep text drafts and UI labels centralized and easy to approve/edit. Preserve official brochure taglines as quotations when referenced; do not silently rewrite.

## Work process
1. Inspect files, summarize existing project state briefly.
2. Implement **Gate 1** according to `HOMEPAGE_SPEC.md`: token setup, typography, header/mobile nav, hero, discovery preview, profession areas, purpose, proposed process, honest editorial empty-state, invitation and footer.
3. Implement all public routes using shared typed content and a published-only data access layer. Keep absent records empty and explain inactive services.
4. Verify responsive layout and keyboard navigation; run lint, TypeScript check and production build. Report actual changes, results, and remaining content dependencies.

If an unexpected blocker appears, explain precisely and propose the smallest safe resolution. Avoid questions already answered by these documents.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
