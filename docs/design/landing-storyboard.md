# Landing storyboard

**Status:** Proposed, not agreed · **Updated:** 2026-12

The scene-by-scene version of the [cinematic storyline](../product/cinematic-storyline.md). Its hero
sketches were [rejected](hero-directions.md), so use it as a reference for structure (one job per scene,
phone and reduced-motion versions), not for the look.

Seven scenes plus a loader, one scroll, one canvas, about 9 to 11 screens. Each scene is pinned while it
plays, scroll runs both ways, and each scene has one thing to touch. Sound is off until turned on.

| #         | What the visitor sees and does                                                    | What moves                                                                                                  | Sound                                           | Copy idea                                                                |
| --------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------ |
| 0 Loader  | A copper bowl on dark water that fills and sinks as the page loads                | The water line is the progress bar; when it sinks, the logo rises and moves into the header                 | One water drop                                  | "One naazhigai. Twenty-four minutes." (only if loading is slow)          |
| 1 Dawn    | A dark stone threshold from above; a 7 by 7 dot grid appears                      | Scrolling draws a sikku kolam through the dots in one stroke; it closes into the Naazhi mark                | Powder hiss, a far crow, a bell                 | "Before sunrise, every Tamil home draws a line that has to close."       |
| 2 Lamp    | A brass kuthuvilakku in the dark; touch its wick                                  | The flame catches; warm light spreads and the page turns from ink to lamplight                              | A match strike, then a low drone                | "Jyotisha means the study of light."                                     |
| 3 Nine    | Seven grahas rise one by one, then two shadows                                    | They settle into the shrine square, Surya in the centre; giant Tamil names behind, copy in front            | A tone per graha; Rahu and Kethu only a hush    | "Seven lights you can see. Two shadows you can't."                       |
| 4 Measure | The square opens into tonight's sky: 27 stars as a ring, a 60-step naazhigai ring | The bowl sinks and the ring turns to now; grahas slide to their computed places; a plate reads Madras, 1869 | Water; a drum tap on each naazhigai mark        | "Our elders measured the day in naazhigai. Naazhi still does the maths." |
| 5 Chart   | The ring folds flat into the 12-box square chart                                  | Each graha drops into its box; the centre holds today's date                                                | Paper settling                                  | "A jathagam is this sky, written down at one moment."                    |
| 6 Name    | One input in the empty centre                                                     | Each letter becomes a dot; one line loops them and closes; the number appears and its graha lights          | A pluck per letter; a rising reed for the close | "Every name carries a number." Button opens the calculator, name filled  |
| 7 Night   | A ledge of lamps, one per tool; lit ones are live                                 | Hover lights a lamp; the footer kolam closes                                                                | Crickets; the drone fades                       | "Today's panchangam. Your rasi palan. Your jathagam."                    |

## Phones

- Every scene is laid out again for an upright screen: subject in the top 60%, copy and the one action in
  thumb reach.
- Scenes snap one at a time; drags become taps.
- Lower pixel ratio; a baked image replaces the live starfield.
- The name input opens a bottom sheet so the keyboard never covers the reveal.

## Reduced motion and no WebGL

- Reduced motion: each scene is a still frame with a cross-fade.
- No WebGL: the baked planet portraits stand in for live planets; rings are SVG.
- All copy is real text in the page, so search engines and screen readers get the story in order.
