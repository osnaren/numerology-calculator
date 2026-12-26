# Handover: working locally

**Status:** Current as of the redesign on PR 1 · **Updated:** 2026-12

Everything needed to pick the project up on your own machine: setup, the commands, how the planets,
portraits, content and sound are made, what is weak, what is unverified, and what is still open.

## Setup

You need Node 22 (`.nvmrc`) and pnpm 10 (pinned in `package.json`; `corepack enable` provides it).

```bash
git clone https://github.com/osnaren/naazhi.git
cd naazhi
git switch claude/project-thread-oyd00f   # the branch behind PR 1, until it merges into develop
corepack enable
pnpm install                              # also generates the content modules
pnpm dev                                  # http://localhost:3000
```

## Commands

| Command                                                      | What it does                                        |
| ------------------------------------------------------------ | --------------------------------------------------- |
| `pnpm dev`                                                   | Run the site                                        |
| `pnpm build`                                                 | Production build of every package and the site      |
| `pnpm --filter @naazhi/web start`                            | Serve the production build                          |
| `pnpm lint` / `pnpm typecheck` / `pnpm test`                 | ESLint, strict TypeScript, Vitest                   |
| `pnpm format` / `pnpm format:check`                          | Prettier (CI runs the check)                        |
| `pnpm content:check`                                         | Validate content files without writing              |
| `pnpm --filter @naazhi/web exec playwright install chromium` | Once, before the browser tests                      |
| `pnpm build && pnpm test:e2e`                                | Playwright smoke tests against the production build |

CI (`.github/workflows/ci.yml`) runs, in order: install, `format:check`, `lint`, `typecheck`, `test`,
`build`, then the Playwright tests. Run the same before pushing.

## Environment variables

| Name                   | Where                | Purpose                                                             |
| ---------------------- | -------------------- | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Build and runtime    | Production origin for canonical URLs, sitemap and Open Graph images |
| `NAAZHI_PORTRAITS`     | Dev or start server  | Set to `1` to serve `/[locale]/portrait/[id]` for portrait capture  |
| `PORTRAIT_URL`         | Portrait script      | Base URL of the running site (default `http://localhost:3000`)      |
| `PW_CHROMIUM_PATH`     | Portrait script, e2e | Use a specific Chromium build                                       |
| `PORT`                 | Playwright config    | Port for the test server                                            |
| `CI`                   | Playwright config    | Stricter behaviour in CI                                            |

No secrets are needed to run the site locally.

## Branches and deploys

- `main` is production; `develop` is where work lands. Branch from `develop`, open pull requests into
  `develop`, and merge with a merge commit, never a squash.
- The Vercel project is linked to the GitHub repository. `main` deploys to production and `develop` to a
  fixed preview address; every other push gets its own preview, which needs a Vercel sign-in to open.
  Production updates only once `develop` is merged into `main`.
- `archive/html-calculator` holds the original three-file app. Pointing GitHub Pages at it is a repository
  setting that still needs to be checked.

## Repo map

```
apps/web/                 Next.js 16 site
  src/app/[locale]/       routes, metadata, Open Graph images
  src/components/stage/   StageHost (canvas), Planet, Dial
  src/features/           client islands: numerology, home sections, graha stage
  src/lib/content/        slim per-locale props for client components
  scripts/                capture-portraits.mjs
  public/textures/planets baked planet maps
  public/portraits/       planet stills (webp)
  e2e/                    Playwright smoke tests
packages/
  core/                   ids, locales, plugin registry
  numerology/             letter systems, reduction, Tamil transliteration
  content/                content/ (YAML + Markdown), scripts/generate.mjs, src/generated (gitignored)
  i18n/                   messages/en.json, ta.json; Tamil numerals
  ui/                     themes, tokens, components
  motion/                 GSAP, Lenis, split text, haptics, reduced motion
  three/                  canvas, views, bodies, looks, shaders
  audio/                  Web Audio engine, synths, scenes, cues
  config/                 shared tsconfig and ESLint
tools/planet-textures/    offline baker for the planet maps (outside the workspace)
prototypes/hero-sketches/ rejected hero sketches, not built or linted
docs/                     these docs
```

## How things are made

### Planets

One shared canvas draws every planet through drei `View` windows. Looks per graha are in
`packages/three/src/looks.ts`. Details: [planets and portraits](../features/planets.md).

### Planet maps

```bash
cd tools/planet-textures
npm install
node bake.mjs              # all maps, about 3 minutes
node bake.mjs --only mars
node preview.mjs           # contact sheets in ./previews
```

Same seed, same pixels. See [its README](../../tools/planet-textures/README.md).

### Portraits

Re-capture after changing any planet look, so posters, fallbacks and share cards match:

```bash
pnpm build
NAAZHI_PORTRAITS=1 pnpm --filter @naazhi/web start    # terminal 1
pnpm --filter @naazhi/web portraits                    # terminal 2
```

### Content

YAML and Markdown in `packages/content/content/`, one file per language, validated by
`scripts/generate.mjs` (zod) on install, dev, build, lint, typecheck and test. Interface text is in
`packages/i18n/messages/`. See [CONTRIBUTING](../../CONTRIBUTING.md) and the
[content README](../../packages/content/content/README.md).

### Sound and haptics

`packages/audio` makes every sound live with Web Audio: synths (`synth/` drone, bell, air), ambient
scenes (`scenes/` bed, cosmos, focus, temple) and interface cues (`cues/`). Sound is off until the visitor
turns it on. Haptics (Vibration API, Android only) live in `packages/motion/src/haptics.ts`;
`useFeedback()` in the web app pairs a cue with a haptic pattern.

### Share images

`apps/web/src/lib/og/card.tsx` builds the Open Graph cards with the planet portrait (converted to PNG
with sharp). Text is English only, because the image renderer (Satori) can't shape Tamil script.

## Known weak spots

- The home page is a run of index lists and reads like a table of contents; see the
  [page review](../design/page-review-2026-12.md).
- Nothing in the visual language is specifically Tamil yet.
- Planet shaders use one fixed light direction, so planets can't be lit by a lamp, the Sun or a moving
  light.
- Saturn's polar cap, Jupiter's thin festoons and Kethu's blotchy maria (see [planets](../features/planets.md)).
- Open Graph cards are English only.

## Unverified

- The Tamil copy has not been reviewed by a native reader.
- Which navagraha layout to show (Agama or Vaidika) and how sacred objects may be used need review by
  someone who knows the tradition.
- The astronomy accuracy figures are targets; no engine exists yet.
- Visual checks were made in a software-rendered headless Chromium; check on real GPUs and phones.
- Performance on mid-range phones hasn't been measured.

## Open decisions

- The landing direction: the [hero sketches](../design/hero-directions.md) were rejected, and the
  [storyline](../product/cinematic-storyline.md) and [storyboard](../design/landing-storyboard.md) are
  proposals only.
- Whether to adopt any of the [proposed design system](../design/design-system.md#part-2-proposed-temple-and-lamp-system).
- When to merge PR 1 into `develop`, and `develop` into `main`.
- A custom domain.

## Suggested next steps

1. Review and merge PR 1, so `develop` has the redesign and its preview address shows it.
2. Pick one hero idea and build it to film quality before anything else: one subject, real moving light,
   close to the camera. See "What would lift the look most" in [hero directions](../design/hero-directions.md#what-would-lift-the-look-most).
3. Let planet shaders take a light position (`LIGHT_DIR` in `packages/three/src/bodies.tsx`).
4. Start the in-house sky engine as its own package and pull request, with JPL Horizons fixtures.
5. Get the Tamil copy and the tradition questions reviewed.
