# Hero sketches (rejected)

Three throwaway sketches of a landing-page hero, made to compare directions. All three were rejected
("all looks pretty boring"). They are kept only as a record and a starting point for experiments. They
are **not** part of the app, the workspace or the build: nothing here is linted, type-checked or
deployed.

| Sketch | Idea                                                                                       |
| ------ | ------------------------------------------------------------------------------------------ |
| `a`    | Navagraha mandapam: the nine grahas on a stone platform in the Agama layout, Surya centred |
| `b`    | The sky tonight: the nine on rings of 12 rasis, 27 nakshatras and 60 naazhigai             |
| `c`    | The lamp: a kuthuvilakku turned on a lathe in code, five shader flames, the nine behind it |

Screenshots and the reasoning are in [docs/design/hero-directions.md](../../docs/design/hero-directions.md).

## What is worth reusing

- `Lamp`: the brass lamp built from a lathe profile (`LatheGeometry`), brass `meshStandardMaterial` and
  a drei `Environment` made of `Lightformer`s, so it needs no HDR download.
- `Flame`: a billboarded flame shader with flicker, additive-blended so it works on a transparent canvas.
- `skyNow()`: a rough geocentric, sidereal position model (mean elements, Lahiri approximation). It is
  only good enough for a sketch; the real engine is still to be written.

## Running them

1. Copy `hero-sketches.tsx` to `packages/three/src/hero-sketches.tsx` (it imports `./bodies`,
   `./starfield` and `./looks` from there).
2. Copy `page.tsx` to `apps/web/src/app/[locale]/proto/page.tsx`.
3. Run `NAAZHI_PORTRAITS=1 pnpm dev` and open `/en/proto?d=a` (or `b`, `c`; add `&m=1` for the phone
   framing).
4. Delete both copies before committing.
