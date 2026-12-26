# Naazhi — Repository & Design Guardrails (`AGENTS.md`)

Naazhi (`நாழி`) is a bilingual (English & Tamil) Tamil astronomy, numerology, and cultural
learning observatory built as a pnpm + Turborepo monorepo with Next.js App Router, Tailwind CSS v4,
React Three Fiber, GSAP + Lenis, and procedural Web Audio.

## Architectural Principles

1. **Calculation is pure.** Engines in `packages/core`, `packages/numerology`, and future astronomy
   packages must have zero React and zero browser DOM dependencies, and must be unit tested with Vitest.
2. **Content is data.** Learning copy lives in `packages/content/content/` (YAML/Markdown) validated
   by `pnpm content:check`; UI strings live in `packages/i18n/messages/{en,ta}.json` with strict
   parity between locales.
3. **One tool registry.** `apps/web/src/registry/tools.ts` is the single source of truth for live
   and planned instruments.
4. **Server components first.** Pages stay Server Components; interactivity lives in focused client
   islands under `apps/web/src/features/` or `apps/web/src/components/`.

## Visual & Cultural Guardrails (ADR 0001)

- **Direction:** *Sacred Observatory Cinema* — carved temple granite (`#0C0A09`), Nachiarkoil
  brass (`#C99642`), Thanjavur gold leaf (`#EDC46E`), Chola bronze patina (`#487366`), threshold
  *kaavi*/kumkum (`#BC3423`), wet rice-flour kolam (`#EFE9DE`), warm *Panai Olai* palm-leaf relief
  surfaces (`#F1E6CE` / `#1B1510`), and dynamic **per-graha colour worlds** (`GRAHA_WORLDS`).
- **No generic UI:** Use the bespoke Tamil craft primitives in `@naazhi/ui` — Engraved Brass Plate
  (`Button` primary), Living Kolam Frame (`Button` outline/kolam), `OlaiSurface`, `AdhishthanaRule`,
  `KuduFrame`, algorithmic `SikkuKolam`, and `SouthIndianChart`. Avoid generic rounded-pill SaaS chrome.
- **Tamil typography:** Never apply `letter-spacing` to Tamil text (`:lang(ta)` enforces
  `letter-spacing: normal`). Split animated text by grapheme cluster (`@naazhi/motion` `SplitText`)
  so Tamil syllables never break. Pair `Instrument Serif` with `Tiro Tamil` / `Noto Serif Tamil`,
  and `Geist` with `Noto Sans Tamil`.
- **Cultural respect:** Never place deity imagery or sacred murtis on buttons, loaders, or
  throwaway decorative surfaces. Express grahas through astronomy, light, geometry, craft materials,
  and colour. Frame traditional interpretations respectfully as what Tamil tradition holds.
- **3D & motion quality:** One shared WebGL `<Canvas>` (`StageCanvas`). Never read DOM layout inside
  `useFrame`. Always provide instant still portraits, reduced-motion fallbacks, keyboard controls,
  and dedicated upright-phone layouts.
- **Audio:** 100% procedural Web Audio in `@naazhi/audio` (no audio files), always off until opted in.

## Validation Commands

- `pnpm typecheck` — TypeScript strict check across all packages and `apps/web`
- `pnpm lint` — ESLint across workspace
- `pnpm test` — Vitest unit suites across packages
- `pnpm build` — Full content generation + Next.js production build
