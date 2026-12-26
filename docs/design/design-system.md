# Design system

**Status:** Part 1 built · Part 2 proposed, not agreed · **Updated:** 2026-12

## Part 1: what ships today

An editorial, observatory-journal look: ink and ivory, hairline grids, solid surfaces, one warm accent,
and real planets in framed instrument rings.

### Themes

Themes are blocks of CSS variables in [`packages/ui/src/styles/themes.css`](../../packages/ui/src/styles/themes.css),
mapped to Tailwind names in `tokens.css`. Components only use the Tailwind names.

| Token         | Night     | Dawn      | Temple    |
| ------------- | --------- | --------- | --------- |
| Background    | `#08080b` | `#f2ede3` | `#110806` |
| Surface       | `#101014` | `#faf7f0` | `#1a0d09` |
| Ink           | `#ede7d9` | `#17151c` | `#fbf1dc` |
| Muted         | `#7d776b` | `#7a7366` | `#a8906d` |
| Gold (accent) | `#d9a74c` | `#9b6a17` | `#f2bf4e` |
| Kungumam      | `#d9553d` | `#b8402b` | `#ff5b3d` |

Each graha's own colour is set as `--graha` on its pages and tints a soft radial wash
(`.planet-wash` in the web app's `globals.css`).

### Type

| Role               | Latin                           | Tamil                                |
| ------------------ | ------------------------------- | ------------------------------------ |
| Display            | Instrument Serif                | Noto Serif Tamil                     |
| Body               | Geist                           | Noto Sans Tamil                      |
| Labels and numbers | Geist Mono, upper case, tracked | Noto Sans Tamil, never letter-spaced |

### Components and rules

- Hairline borders, solid cards (no glass, no blur), mono eyebrow labels.
- Primary button: ink on the page colour; secondary: outline.
- `Planet`: a DOM box that draws one graha through the shared canvas, with a still portrait as its
  poster. `Dial`: the 108-tick instrument ring around a planet, with numerals.
- A planet never sits behind text; text never sits over a planet.
- Containers: `max-w-7xl` to `100rem`, generous side padding.

Screenshots of the current look are in [redesign history](redesign-history.md).

## Part 2: proposed temple-and-lamp system

Proposed together with the [cinematic storyline](../product/cinematic-storyline.md) and not agreed.
Every element takes its form from a documented craft (see [Tamil traditions](../research/tamil-traditions.md)),
so the site reads as Tamil without any deity image.

### Colours

| Token         | Hex       | Drawn from               | Use                                   |
| ------------- | --------- | ------------------------ | ------------------------------------- |
| Granite       | `#121010` | Temple floor stone       | Page ground, night scenes             |
| Soot          | `#1c1916` | Lamp-black on palm leaf  | Cards, panels                         |
| Ghee          | `#f2e6cc` | Lamp flame and old paper | Body text, light theme ground         |
| Brass         | `#c2944a` | Kuthuvilakku, art plate  | Buttons, active states, rules         |
| Gold leaf     | `#e2b45c` | Thanjavur painting       | Highlights only                       |
| Bronze patina | `#4d6a5f` | Chola bronze             | Secondary accent, links on dark       |
| Kumkum        | `#a8281d` | Threshold red            | Warnings, Sevvai, one stroke per page |
| Kolam white   | `#ece7de` | Rice powder              | Kolam lines, dot grids                |

### Lines, buttons, cursor, motion

- **Kolam stroke:** 1.25 px, round caps, drawn on with a moving point; dividers, loaders, the footer.
- **Pulli grid:** a faint dot lattice under sections, the same grid the kolam uses.
- **Moulding edge:** a stepped edge from temple plinth mouldings instead of rounded corners.
- **Primary button:** a brass plate with an engraved label that sinks a little on press.
- **Secondary button:** a kolam outline that draws itself closed on hover.
- **Cursor:** a small flame on dark scenes, lighting the page around it. **Touch:** a ring of eight
  dots that fades.
- **Focus:** a brass double outline, always visible.
- **Motion:** things land with weight and a slight overshoot; page changes as a lamp dimming and
  relighting or a kolam line wiping across.

### Type, illustration, sound

- A high-contrast Tamil display serif to pair with Instrument Serif (to be chosen; shaping must be
  checked by a Tamil reader).
- Tamil numerals ௧ to ௯ beside Arabic ones on dials, chapters and results.
- One-weight line drawings, like a stylus on palm leaf, for the shrine plan, the delta map, the square
  chart and lesson diagrams.
- Sound in code: a low drone, a bell at scene changes, a reed voice for reveals, drum taps for the
  naazhigai ring. Off by default; haptics mirror the taps on phones.
