# Adding a tool

**Status:** Built · **Updated:** 2026-12

Also write a feature doc for the tool in [docs/features/](../features/) from the [feature template](../_templates/feature.md).

Say we are adding the daily panchangam.

1. **Calculation package.** Create `packages/panchangam` (copy `packages/numerology`'s `package.json`, `tsconfig.json` and `eslint.config.js`). Keep it pure TypeScript with unit tests. If there are competing traditions, register each as a plugin with `createRegistry` from `@naazhi/core`.
2. **Content.** Add meanings or explanations as files under `packages/content/content/` (a new folder with `meta.yaml` plus `en`/`ta` files, following the existing ones), and a lesson folder if the tool needs one. For a new kind of content, add its interface to `packages/content/src/types.ts`, a loader and schema to `packages/content/scripts/generate.mjs`, and export it from `src/index.ts`. Run `pnpm content:check`.
3. **Messages.** Add interface text to `packages/i18n/messages/en.json`, then `ta.json`. The type check and tests fail until Tamil has every key, and nothing more.
4. **Feature.** Build the interactive part in `apps/web/src/features/panchangam/` as client components.
5. **Route.** Add `apps/web/src/app/[locale]/panchangam/page.tsx`: a server component with `generateMetadata` (via `buildMetadata`), JSON-LD and the feature. If the tool shows a graha, use `<Planet graha="..." />` in its own framed box (never behind text).
6. **Registry.** In `apps/web/src/registry/tools.ts`, give the tool an `href` and set `status: 'live'`. Navigation, the home grid, the roadmap and the sitemap pick it up. If it finishes a roadmap phase, update `packages/content/content/roadmap/`.
7. **Tests.** Unit tests in the package, and a Playwright check in `apps/web/e2e`.
