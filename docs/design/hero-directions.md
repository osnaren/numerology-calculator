# Hero directions

**Status:** Rejected · **Updated:** 2026-12

Three directions for the landing hero were sketched live on the redesign's planets and compared on
desktop and phone. All three were turned down as "all looks pretty boring". They are kept so they aren't
proposed again unchanged, and because parts of the code may be reused. The code is in
[`prototypes/hero-sketches`](../../prototypes/hero-sketches).

|              | A. Temple square                                                             | B. The sky tonight                                                               | C. The lamp                                                            |
| ------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Idea         | The nine on a stone platform in the Agama shrine layout, Surya in the centre | The nine at their places tonight on rings of 12 rasis, 27 stars and 60 naazhigai | A brass lamp at the centre whose light brings the nine out of the dark |
| Meant to say | This is how Tamil temples keep the planets                                   | Naazhi computes the real sky                                                     | Josiyam is the study of light                                          |

Desktop, top to bottom: A, B, C.

![Three rejected hero sketches on desktop](images/hero-sketch-desktop-rejected.jpg)

Phone, left to right: A, B, C.

![Three rejected hero sketches on a phone](images/hero-sketch-phone-rejected.jpg)

## Why they fell flat

These are the author's reading, not the maintainer's words.

- **Static arrangements, not events.** Each is a still composition of nine spheres; nothing happens to
  the visitor. The burger and can sites that prompted the ask are built around one physical action per
  screen.
- **Nine equal balls read as a diagram.** Same size, same spacing, same lighting: a chart of planets, not
  a scene. There is no scale, no foreground, nothing close to the camera.
- **No light story.** Every planet is lit from the same fixed direction, so the lamp in C doesn't light
  anything, and the Sun in A and B isn't the light source.
- **Dark on dark.** Granite, soot and black space with a faint Tamil word behind: low contrast, no colour
  event.
- **Unfinished materials.** Plain pedestals, no stone texture, thin flames, rendered in a software
  renderer. Fine for comparing ideas, but they looked like what they were.

## What would lift the look most

1. **Give the hero one physical event with real light.** For example, a single graha filling most of the
   screen, close to the camera, turning as you scroll while a real eclipse or sunrise happens across it,
   lit by an actual moving light source, with type behind and in front. One subject done at film quality
   beats nine done adequately.
2. **Add colour and material contrast.** One saturated field per scene (each graha's own colour, kumkum,
   gold leaf) against the dark, and real materials (polished brass, wet stone, gold leaf) lit by an
   environment, so surfaces catch highlights.
