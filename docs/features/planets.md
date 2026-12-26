# Planets and portraits

**Status:** Built · **Updated:** 2026-12

The nine grahas are drawn live in WebGL, near-photographic, from original procedural maps. Still
portraits photographed from the same scene stand in wherever WebGL isn't running.

## Drawing

- **One canvas.** `StageCanvas` in [`packages/three/src/canvas.tsx`](../../packages/three/src/canvas.tsx)
  is a single fixed, transparent WebGL canvas for the whole site, mounted by `StageHost` in the web app.
- **Windows into it.** Each `<Planet graha="..." />` (`apps/web/src/components/stage/planet.tsx`) is a
  DOM box that draws through drei's `View`, a scissor rectangle that follows the element. Many planets,
  one GPU context. The canvas sits above page content and below the header.
- **Looks.** [`looks.ts`](../../packages/three/src/looks.ts) holds each graha's map, bump, tint,
  roughness, spin, tilt, atmosphere, light and ring. Bodies are in `bodies.tsx`; shaders in
  `packages/three/src/shaders/`.
- **Special bodies.** The Sun is a shader (granulation, limb darkening, corona). Rahu is a total eclipse
  with a corona and a diamond-ring flare. Kethu is a blood moon: a tinted Moon map, coppery light, a
  turquoise rim.
- **Glows on a transparent canvas.** Additive effects use custom blending with alpha set to the
  brightest channel, so no dark squares show around them.

## Surfaces

Maps are baked offline by [`tools/planet-textures`](../../tools/planet-textures/README.md) into
`apps/web/public/textures/planets/` (about 2.5 MB in total). They are original procedural art: the NASA
and Solar System Scope sources were unreachable from the build environment, and procedural maps also
avoid licensing questions. Real mission maps can replace them later under the same file names.

## Portraits

`apps/web/scripts/capture-portraits.mjs` opens `/en/portrait/<id>` (served only when
`NAAZHI_PORTRAITS=1`) and saves `apps/web/public/portraits/<id>.webp` at 640 px. They are the poster
before WebGL starts, the fallback without WebGL, list thumbnails, and the planet on Open Graph images.
Re-run it after changing any look; see the [handover guide](../guides/handover.md#portraits).

## Known weak spots

- Saturn's texture has a bright polar cap; the planet is pitched so it is mostly hidden.
- Jupiter's festoons are thin; Kethu's maria look blotchy up close.
- Shaders read `LIGHT_DIR` as a fixed direction, so planets can't yet be lit by a moving or point light
  (this is one reason the hero sketches looked flat).
