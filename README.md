# Naazhi · நாழி

**Tamil astrology, beautifully explained.** Naazhi is a learning-first home for Tamil josiyam: a living 3D sky, short lessons, and tools that show their working, in Tamil and English.

> A _naazhigai_ is the old Tamil measure of time: 24 minutes, sixty to a day. Panchangams still count the sky in it.

This repository started as a three-file numerology calculator. It is now a pnpm + Turborepo monorepo built to grow into panchangam, jathagam, porutham and more. See the [roadmap](docs/product/roadmap.md).

## What is live

- **Name numerology** in Chaldean (the original app's table, still the default) and Pythagorean, with Tamil-script names converted before counting, birth and destiny numbers, history on the device and shareable links.
- **The nine grahas**, **numbers 1 to 9** and **five lessons**, all in English and Tamil.
- **Near-photographic grahas** in WebGL: our own baked planet surfaces, a living Sun, Rahu as a total eclipse and Kethu as a blood moon, each in its own instrument-ring frame, all drawn by one shared canvas. Still portraits stand in before WebGL starts or where it is missing.
- **Sound** made live with the Web Audio API (off by default), **haptics** on Android, three **themes**, reduced-motion support.
- **SEO**: locale-prefixed routes, hreflang, canonical URLs, JSON-LD, sitemap, robots, manifest and generated Open Graph images in both scripts.

## Getting started

```bash
corepack enable          # uses the pnpm version pinned in package.json
pnpm install
pnpm dev                 # http://localhost:3000
```

| Command              | What it does                                     |
| -------------------- | ------------------------------------------------ |
| `pnpm dev`           | Run the web app                                  |
| `pnpm build`         | Build every package and the app                  |
| `pnpm lint`          | ESLint across the workspace                      |
| `pnpm typecheck`     | Strict TypeScript across the workspace           |
| `pnpm test`          | Unit tests (Vitest) for the calculation packages |
| `pnpm test:e2e`      | Browser tests (Playwright), after `pnpm build`   |
| `pnpm format`        | Prettier with Tailwind class sorting             |
| `pnpm content:check` | Validate the content files without building      |

Set `NEXT_PUBLIC_SITE_URL` to the production origin so canonical URLs, the sitemap and Open Graph images point at the right domain.

## Layout

```
apps/
  web/              Next.js 16 App Router site (routes, features, SEO)
packages/
  core/             ids, locales, plug-and-play registry
  numerology/       letter systems, reduction, Tamil transliteration
  content/          knowledge base and lessons as YAML/Markdown, English and Tamil
  i18n/             interface messages (next-intl JSON), Tamil numerals
  ui/               design system: themes, tokens, components
  motion/           GSAP, Lenis, split text, haptics, reduced motion
  three/            shared WebGL canvas, planets, shaders
  audio/            Web Audio engine: drone, bells, UI sounds
  config/           shared tsconfig and ESLint
tools/
  planet-textures/  offline baker for the planet surface maps
docs/               product, research, design, architecture, features, guides, decisions
prototypes/         throwaway experiments, outside the build
```

## Docs

- [docs/README.md](docs/README.md): the index of every doc and where a new one goes
- [Handover: working locally](docs/guides/handover.md)
- [Architecture overview](docs/architecture/overview.md) and [adding a tool](docs/guides/adding-a-tool.md)
- [CONTRIBUTING.md](CONTRIBUTING.md) to edit content or translations

## Content note

Naazhi shares Tamil astrology as culture and knowledge, for curiosity and reflection. It does not replace professional advice.
