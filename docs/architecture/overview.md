# Architecture overview

**Status:** Built · **Updated:** 2026-12

Naazhi is a pnpm workspace orchestrated by Turborepo. Every package is TypeScript source consumed directly by the app (`transpilePackages`), so there is no build step between packages and types always match.

## Principles

1. **Calculation is pure.** `@naazhi/numerology` (and the future `ephemeris`, `panchangam`, `jathagam`, `porutham`) have no React and no browser APIs. They run in the browser, on the server, in a worker or in tests, and are fully unit tested.
2. **Systems are plugins.** `createRegistry` in `@naazhi/core` holds interchangeable systems: numerology letter tables today, panchangam traditions (Thirukanitha, Vakya) and ayanamsas tomorrow. Adding one is a new object in a registry; the UI lists and switches them automatically.
3. **Content is data, kept out of code.** Meanings, lessons, facts and the roadmap live as YAML and Markdown files in `packages/content/content/`, one file per language. `packages/content/scripts/generate.mjs` validates them with zod and writes typed modules to `packages/content/src/generated/` (gitignored), which `@naazhi/content` exports with a `Localized` value for every language. Editing content never touches a component. See [Content pipeline](#content-pipeline).
4. **One registry for tools.** `apps/web/src/registry/tools.ts` lists every tool, live or planned. Navigation, the home grid, the roadmap page and the sitemap read from it. Roadmap phases are content (`packages/content/content/roadmap/`).
5. **Pages stay server components.** Interactivity lives in small client islands (`features/*`), so content pages ship as static HTML.

## Packages

| Package              | Role                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `@naazhi/core`       | Ids for grahas, rasis, nakshatras; locales and `Localized`; the plugin registry                 |
| `@naazhi/numerology` | Chaldean and Pythagorean tables, `analyzeName`, birth and destiny numbers, Tamil to Latin       |
| `@naazhi/content`    | Grahas, numbers, rasis, nakshatras, lessons and roadmap: YAML/Markdown files plus a generator   |
| `@naazhi/i18n`       | Interface messages as next-intl JSON (`messages/en.json`, `ta.json`), Tamil numerals            |
| `@naazhi/ui`         | Theme variables, Tailwind v4 tokens, accessible components, kolam ornaments                     |
| `@naazhi/motion`     | GSAP setup, Lenis smooth scroll, `SplitText` (grapheme-safe for Tamil), haptics, reduced motion |
| `@naazhi/three`      | One shared R3F canvas and `PlanetView` windows into it: textured planets, Sun, eclipse, rings   |
| `@naazhi/audio`      | Procedural Web Audio: tanpura drone, pads, temple bells, interface cues                         |
| `@naazhi/config`     | Shared `tsconfig` presets and ESLint configs                                                    |

## The web app

```
apps/web/src
  app/[locale]/        routes, metadata, Open Graph images (all statically generated)
  app/sitemap.ts       every page in every language with hreflang alternates
  components/          layout, stage (canvas host, Planet, Dial), shared pieces, providers
  features/<tool>/     client islands per tool (numerology, home chapters)
  i18n/                next-intl routing, request config, navigation helpers
  lib/seo, lib/og      metadata builder, JSON-LD, Open Graph card and fonts
  lib/settings         persisted preferences and the sound + haptic feedback hook
  registry/            the tool registry
  proxy.ts             locale negotiation (Next 16's middleware)
```

## Content pipeline

```
packages/content/
  content/                  the source of truth, edited by hand (see its README.md)
    grahas/<id>/            meta.yaml + en.md + ta.md (frontmatter fields, body = story)
    numbers/<n>/            meta.yaml + en.md + ta.md (body = reading)
    lessons/<slug>/         meta.yaml + en.md + ta.md (body = "## " sections)
    rasis/, nakshatras/     meta.yaml list + en.yaml / ta.yaml keyed by id
    roadmap/, labels/       roadmap phases; element, modality and gana labels
  scripts/generate.mjs      validate content/ and write src/generated/*.ts
  src/generated/            GRAHAS, NUMBERS, RASIS, NAKSHATRAS, LESSONS, PHASES, labels (gitignored)
  src/types.ts              the shapes the generated data must satisfy
  src/index.ts              the public API: constants plus getGraha, findLesson, getPhases...
```

The generator runs on `pnpm install` (postinstall), as the `generate` Turborepo task that `build`, `dev`, `lint`, `typecheck` and `test` depend on, and at the start of the web app's own `dev` and `build` scripts (Vercel runs those directly). It checks ids against `@naazhi/core`, required and unknown fields, list lengths matching across languages, duplicate ids and orders, and English summaries of 160 characters or fewer. `pnpm content:check` validates without writing.

Interface strings are separate: `packages/i18n/messages/<locale>.json`, the standard next-intl format. `Messages` is `typeof en.json`, so a key missing from `ta.json` is a type error and a test catches extra keys.

## Languages

Routes are always prefixed (`/en`, `/ta`). The proxy picks a language on the first visit and a cookie remembers the choice; the switch keeps the current page. Fonts: Instrument Serif, Geist and Geist Mono for Latin, Noto Serif Tamil and Noto Sans Tamil for Tamil, with the Tamil family first on Tamil pages. Tamil text is never letter-spaced, and text animations split by grapheme so syllables never break.

## Themes

Themes are blocks of CSS variables on `data-theme` (`packages/ui/src/styles/themes.css`) mapped to Tailwind colours in `tokens.css`. Night, Dawn and Temple ship today; a new theme is one block of variables and one entry in `themes.ts`.

## Motion, 3D, sound and haptics

- There is one WebGL `<Canvas>` for the whole site (`StageHost`, mounted after the page is idle). Every `<Planet graha="..." />` is a DOM box that draws into it through drei's `View` (a scissor rectangle that follows the element), so a page can show several planets with one GPU context. The canvas sits above page content but below the header; views only draw inside their own boxes, and the design rule is that a planet box never holds text.
- Planet surfaces are original procedural maps baked offline by `tools/planet-textures` into `apps/web/public/textures/planets`. The Sun, Rahu (a total eclipse) and Kethu (a blood moon) are shaders. Looks per graha live in `packages/three/src/looks.ts`.
- `pnpm --filter web portraits` photographs each graha from the live scene into `public/portraits/*.webp`. Those stills show instantly before WebGL starts, stand in where WebGL is missing, fill lists and thumbnails, and appear on the social cards.
- `useFeedback()` pairs a sound cue with a haptic pattern. Sound is off until the person turns it on; haptics use the Vibration API (Android).
- Reduced motion (system or in-app) turns off smooth scrolling and text animations and slows the sky almost to a stop.

## SEO

`buildMetadata()` gives each page its title, description, canonical URL, hreflang alternates (`en-IN`, `ta-IN`, `x-default`), OpenGraph and Twitter tags. Pages add JSON-LD (WebSite, WebApplication, BreadcrumbList, Article, FAQPage). Open Graph images are generated at build time in the page's own script.

## More

- [Planets and portraits](../features/planets.md) in detail
- [Adding a tool](../guides/adding-a-tool.md)
- [Scene system](scene-system.md) _(proposed)_
- [In-house astronomy](../research/in-house-astronomy.md) _(decided, not built)_
