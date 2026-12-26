# Naazhi Hybrid Soundscape Tracks

Naazhi includes **6 built-in generative Carnatic Raga & Sanctum Web Audio soundscapes**
(_Mohanam Dawn_, _Kalyani Starlight_, _Hamsadhwani Glow_, _Sanctum Temple_, _Cosmic Tanpura_,
and _Deep Olai Study_) with zero external audio footprint.

To add your own licensed or CC0 recorded `.mp3` / `.ogg` ambient tracks (e.g., bansuri flute,
veena alapana, or temple bells):

1. Place your `.mp3` or `.ogg` file inside `apps/web/public/audio/` (e.g. `margazhi-flute.mp3`).
2. Register it in `apps/web/public/audio/tracks.json`:

```json
[
  {
    "id": "margazhi-flute",
    "nameEn": "Margazhi Bansuri",
    "nameTa": "மார்கழிப் புல்லாங்குழல்",
    "moodEn": "Recorded ambient flute · CC0",
    "moodTa": "இசைப் பதிவு · புல்லாங்குழல்",
    "src": "/audio/margazhi-flute.mp3"
  }
]
```

Every entry added to `tracks.json` automatically appears inside the header **Naazhi Soundscape Player**
alongside the 6 generative Carnatic ragas and shares the same master volume and mute controls.
