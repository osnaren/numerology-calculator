# 0001. Sacred Observatory Cinema direction and Tamil craft system

**Status:** Decided · **Date:** 2026-12-25

## Context

After the editorial redesign (`3b22543`), the planets were high quality but every page read as a
monochrome Swiss-editorial table of contents with generic rounded pill controls and five consecutive
list sections on the home page. Three initial landing hero sketches (`docs/design/hero-directions.md`)
were rejected because nine static equal spheres under fixed lighting felt lifeless and dark-on-dark.
The maintainer asked for a genuinely cinematic, ethereal, unmistakably Tamil experience with custom
buttons, lines, palm-leaf (_Panai Olai_) surfaces, algorithmic _Sikku Kolam_ geometry, temple
architecture motifs, and a clear separation between the cinematic landing journey and dedicated
utility-first tool and atlas pages.

## Decision

Adopt **Option A — Sacred Observatory Cinema** as Naazhi's canonical visual and architectural
direction:

1. **Palette & contrast pacing:** Carved temple granite (`#0C0A09`), lamp soot (`#161210`),
   Nachiarkoil polished brass (`#C99642`), Thanjavur gold leaf (`#EDC46E`), Chola bronze patina
   (`#487366`), threshold _kaavi_/kumkum (`#BC3423`), and wet rice-flour kolam (`#EFE9DE`), paired
   with **dynamic per-graha colour worlds** where planets take the stage and warm **_Panai Olai_
   palm-leaf relief surfaces** (`#F1E6CE` / `#1B1510`) for charts, readings, and lesson diagrams.
2. **Typography:** `Instrument Serif` paired with `Tiro Tamil` (classical literary Tamil serif) for
   display headlines, `Noto Serif Tamil` (variable) for monumental carved-stone backdrops and
   multi-weight serif accents, `Geist` + `Noto Sans Tamil` (variable) for body/UI with zero Tamil
   letter-spacing, and `Kavivanar` sparingly for single-line _Olai_ manuscript epigraphs. Tamil
   numerals (`௧`–`௯`) appear alongside Arabic numerals on dials, dividers, and the Naazhigai clock.
3. **Bespoke Tamil craft UI:** Replace generic rounded pills with Engraved Brass Plate
   (_Cheppu Pattayam_) primary buttons, hover-closing Living Kolam secondary buttons, stitched
   _Panai Olai_ segmented tabs and manuscript cards, stepped Chola _adhishthana_ dividers, minimal
   _kudu_ corner brackets, an algorithmic _Sikku Kolam_ generator (including deterministic
   name-to-kolam signatures), and a reusable 12-box South Indian _Rasi Kattam_ chart.
4. **3D Director + Dual-Mode Stage:** Extend `@naazhi/three` with dynamic per-frame light direction,
   a single damped `SceneRig` scrubbed by ScrollTrigger for full-viewport cinematic acts (starting
   with an interactive Rahu/Surya **Eclipse → First Light & Live Naazhigai** hook and a procedural
   PBR **Brass Astrolabe**), while preserving `<View.Port />` scissor portals for inner pages.
5. **Information architecture:** Keep `/` as a 7-act cinematic doorway with stateful handoff
   (e.g., `/numerology?name=...`) and build dedicated utility-first pages for all calculators,
   `/tools`, and the full encyclopedia atlas (`/grahas`, `/rasis`, `/nakshatras`, `/numbers`,
   `/learn`) behind grouped pillar navigation (_Today_, _Tools_, _Explore_, _Learn_).

## Options considered

| Option                           | For                                                                                       | Against                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **A. Sacred Observatory Cinema** | Ethereal, museum-grade craft; dramatic light & _Olai_ contrast; room for per-graha worlds | Requires bespoke UI primitives, dynamic 3D lighting, and dual-mode stage rig     |
| B. Vibrant Tamil Editorial       | High-energy colour-blocked walls per section (closer to fast-food 3D showcase sites)      | Risks feeling loud or festive-poster-like rather than serene and spiritual       |
| C. Architectural Granite & Gold  | Ultra-minimal monastic stillness                                                          | Risks repeating dark-on-dark fatigue across long scroll journeys                 |
| Scanned 3D temple walkthroughs   | Immediate architectural literalism                                                        | 10–40 MB models, CC BY-NC licensing traps, poor mobile FPS, game-engine lighting |

## Consequences

- **Easier:** Every future tool (Panchangam, Jathagam, Porutham, Live Sky) inherits a cohesive,
  unmistakably Tamil visual language, reusable _Panai Olai_ & _Rasi Kattam_ primitives, and a
  scalable pillar navigation without cluttering the home page.
- **Harder:** Every cinematic act must maintain explicit desktop, upright-phone, reduced-motion,
  and no-WebGL compositions, and all cultural motifs must stay respectful (never using deity
  imagery on buttons, loaders, or throwaway surfaces).
- **Revisit if:** Native Tamil cultural review flags any specific motif (Agama vs. Vaidika layout,
  font legibility on older Android devices, or brass-lamp treatment) for refinement.
