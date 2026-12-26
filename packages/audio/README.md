# @naazhi/audio

Live-synthesised sound for Naazhi. Every sound is generated in the browser with
the Web Audio API: no audio files and no third-party audio libraries.

The mood is a temple at night: a tanpura drone, distant bells, soft shimmering
pads. It should be calm and spacious, never harsh or loud.

**Everything is off by default.** No `AudioContext` exists until the user turns
sound on, and `enable()` must be called from a user gesture.

## API

```ts
import { getAudioEngine } from '@naazhi/audio';

const audio = getAudioEngine(); // lazy singleton; inert on the server

button.addEventListener('click', () => audio.enable()); // user gesture
audio.play('tick', { pitch: 2 }); // semitone offset, gain 0..1, pan -1..1
audio.play('chime');
audio.setScene('temple'); // crossfades; remembered while disabled
audio.setVolume(0.5); // 0..1, clamped and smoothed
audio.disable(); // fades out, then suspends the context
```

| Member                        | Notes                                                            |
| ----------------------------- | ---------------------------------------------------------------- |
| `enabled`, `volume`, `scene`  | Read-only state.                                                 |
| `enable()`                    | Creates/resumes the context, fades in, starts the current scene. |
| `disable()`                   | Fades out, stops the scene, suspends the context.                |
| `play(cue, opts?)`            | No-op while disabled, hidden or before a context exists.         |
| `setScene(scene, fade?)`      | `cosmos` (default), `focus`, `temple`, `silence`.                |
| `subscribe(fn)`               | Fires on enabled/volume/scene change; returns an unsubscribe.    |
| `dispose()`                   | Stops everything and closes the context.                         |
| `createEngine(factory, env?)` | Build an engine with an injected `AudioContext` factory (tests). |

The engine never throws into the UI: unknown cues or scenes are ignored and a
failing cue only logs a warning.

### React (`@naazhi/audio/react`, client components only)

```tsx
import { useAudio, useAmbientScene } from '@naazhi/audio/react';

function SoundToggle() {
  const { enabled, toggle } = useAudio(); // useSyncExternalStore under the hood
  return (
    <button onClick={toggle} aria-pressed={enabled}>
      Sound
    </button>
  );
}

function Calculator() {
  useAmbientScene('focus'); // while mounted; previous scene restored on unmount
  const { play } = useAudio();
  // …
}
```

`useAudio()` returns `{ enabled, volume, enable, disable, toggle, setVolume, play, setScene }`;
all functions are stable. Nested `useAmbientScene` calls stack (innermost wins)
and StrictMode's double mount collapses into one crossfade.

## Sound design

All pitches are tuned to **Sa = C#3** (Pa a just 3:2 above), so cues and beds
never clash.

### Signal chain

```
voices ─┬─▶ bus ─────────────────────────┐
        └─▶ reverb send ─▶ hall IR ──────┴─▶ master (volume) ─▶ trim ─▶ compressor ─▶ limiter
```

- **Reverb**: a generated 4.6 s stereo impulse response (decaying noise whose
  lowpass closes over the tail, so it darkens like stone), then EQ.
- **Compressor** gently glues layers; the **limiter** is only a safety net.
- Levels are conservative: volume 1 still leaves plenty of headroom.

### Scenes (`src/scenes`)

| Scene     | What you hear                                                                                                                 |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `cosmos`  | Tanpura plucked Pa, Sa′, Sa′, Sa every 4.5 s; faint detuned-sine pad drifting on slow LFOs; a tiny high bell every 8 to 20 s. |
| `focus`   | Low warm drone (Sa in two octaves, a quiet Pa) with a breathing lowpass, plus a very faint pad. No events.                    |
| `temple`  | Tanpura, a hush of band-passed pink noise "air", and a distant deep bell every 14 to 32 s.                                    |
| `silence` | The current bed fades out.                                                                                                    |

**Tanpura** (`synth/tanpura.ts`): two detuned sawtooths per string through a
soft asymmetric waveshaper. The _jawari_ buzz is imitated by a lowpass that
blooms open just after the pluck and a resonant band that glides upward as the
string decays.

**Bell** (`synth/bell.ts`): additive synthesis with inharmonic partials (hum,
prime, minor-third tierce, quint, nominal and upper partials). Upper partials
decay faster, and twin partials a hertz or two apart beat against each other
for the slow "waah" of a temple bell. `brightness` moves it from close to far.

### Cues (`src/cues`)

| Cue      | Sound                                                      |
| -------- | ---------------------------------------------------------- |
| `tap`    | Soft glass ping over a rounded wooden body.                |
| `hover`  | A barely audible puff of air with a glint.                 |
| `toggle` | Two soft notes, Sa then Pa.                                |
| `tick`   | Short bright pluck; walk a scale with `pitch`.             |
| `reveal` | ~1.5 s rising shimmer swell with a sweeping noise band.    |
| `chime`  | Temple-bell strike, ~3 s of ring.                          |
| `whoosh` | Band-passed noise sweeping up and across the stereo field. |
| `error`  | Soft, low, descending two-tone.                            |

### Housekeeping

- Every sound is a **voice** (`synth/voice.ts`) that owns its nodes and
  disconnects them when its last source fires `onended`.
- At most **12** cues play at once; extras are dropped, not queued. Ambient beds
  have their own cap.
- `hover`, `tick`, `tap`, `toggle`, `whoosh` and `error` have minimum repeat
  intervals so fast input never piles up.
- Hidden tabs fade out and suspend; the scene resumes when the tab is visible
  again (if sound is still enabled).

## Extending

- **New cue**: add a module in `src/cues/` exporting a `CueDefinition`, register
  it in `src/cues/index.ts`, add the name to `SoundCue`.
- **New scene**: add a module in `src/scenes/` that builds a `Bed`, register it
  in `src/scenes/index.ts`, add the name to `AmbientScene`.

## Scripts

`pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest in Node: tests drive the
engine with a fake `AudioContext`).
