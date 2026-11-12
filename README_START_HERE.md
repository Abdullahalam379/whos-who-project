# Who's Who Pakistan — Phase 1 / Homepage (red & blue identity)

This package replaces the earlier navy/gold website planning pack. **Use it inside the Next.js project you already created. Do not run create-next-app again.**

## Setup (Windows / VS Code / Codex)
1. Unzip this pack. Copy `AGENTS.md`, `WEBSITE_BLUEPRINT.md`, `HOMEPAGE_SPEC.md`, and `BRAND_REFERENCE.md` into the **root of your existing Next.js project**, next to `package.json`. Copy the `docs/reference` folder there too.
2. Open your existing Next.js project in VS Code / Codex.
3. Paste the contents of `FIRST_CODEX_PROMPT.txt` into Codex.
4. Let Codex implement **Gate 1 only**. Run `npm run dev` and review the homepage at `http://localhost:3000`.
5. Provide real assets one at a time when Codex asks. Start with a proper logo, not a low-resolution cropped screenshot.

## Important changes from the old plan
- Brand colors are **red #C1272D, navy #08296C, white #FFFFFF**, approximate from the supplied 2025 brochure. **No gold theme.**
- Codex must respect the existing Next.js installation, folder layout (`app` or `src/app`) and package manager.
- The goal is a **visually excellent homepage first**, not a multi-page application or a member/admin system.
- Real profiles, portraits, institutional affiliations, verified claims and recognition outcomes require approved content.
- If older blueprint files conflict, these new root files take precedence.

Included reference: `docs/reference/whoswho-brochure-2025.pdf` (reference only; don't deploy this file under public/).
