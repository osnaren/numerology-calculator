# In-house astronomy

**Status:** Decided, not built · **Updated:** 2026-12

Naazhi will compute planet positions itself, from published series, rather than depend on a third-party
astrology or ephemeris library. The methods are published science, and doing it in-house keeps the
project clear of the Swiss Ephemeris AGPL licence.

## Methods

| Need               | Method                                                            |
| ------------------ | ----------------------------------------------------------------- |
| Time               | Julian day, Delta T, time zones                                   |
| Sun and planets    | VSOP87 series (published tables from the Paris observatory)       |
| Moon               | ELP-2000 series as given in Jean Meeus, _Astronomical Algorithms_ |
| Rahu and Kethu     | Mean and true lunar node                                          |
| Ayanamsa           | Lahiri (Chitrapaksha), matched to the standard published values   |
| Sunrise and sunset | With refraction and the upper-limb rule used by Tamil panchangams |

## Expected accuracy

Planets within a few arcseconds and the Moon within about 10 arcseconds over 1800 to 2200. The Moon moves
about half an arcsecond per second, so thithi and nakshatra end times should land within roughly 20
seconds of Swiss Ephemeris: far finer than the minute-level times printed in Tamil calendars. These are
targets, not measured results; the engine doesn't exist yet.

## How to prove it

- Test fixtures from NASA JPL Horizons for planet positions.
- Day-by-day checks against published Tamil panchangams.
- Both run in CI on every pull request.

## Packages it implies

```
packages/
  astro-core/     time, coordinates, ayanamsa
  ephemeris/      Sun, Moon, planets, nodes, rise and set
  panchangam/     thithi, yogam, karanam, kalams, Tamil calendar
  jathagam/       charts, navamsam, dasa and bhukti
  porutham/       the ten poruthams
```

All pure TypeScript, no React and no browser APIs, so they run in the browser, on the server or in a
worker. Panchangam traditions (Thirukanitha first, Vakya later) are plugins in the `@naazhi/core`
registry.

The rough position model in [`prototypes/hero-sketches`](../../prototypes/hero-sketches) is not this
engine; it was only good enough for a sketch.
