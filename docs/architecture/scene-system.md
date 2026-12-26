# Scene system

**Status:** Proposed, not agreed · **Updated:** 2026-12

A small layer on top of the existing stage canvas that would let a page play scroll-driven scenes (the
[landing storyboard](../design/landing-storyboard.md), or any future cinematic page) without new
plumbing each time. It follows the pattern described in the Kilnhouse write-up (see
[reference sites](../research/reference-sites.md#kilnhouse)): one canvas, one timeline, one rig.

```mermaid
flowchart TB
  subgraph Pages["Pages (apps/web)"]
    J[Home journey]
    T[Tool pages]
    L[Learn pages]
  end
  subgraph Scenes["Scene system (packages/three)"]
    S[Stage canvas<br/>one WebGL context, built]
    R[Scene registry<br/>poses, assets, sound, still frame]
    D[Director<br/>one scroll timeline drives one rig]
  end
  subgraph Engines["Engines (pure TypeScript)"]
    Sky[Sky engine<br/>planned]
    N[Numerology<br/>built]
    A[Sound score<br/>packages/audio, built]
  end
  subgraph Sources["Sources (files in the repo)"]
    C[Content files<br/>built]
    P[Asset pipeline<br/>maps and portraits built]
    K[Design tokens<br/>built]
  end
  Pages --> Scenes --> Engines --> Sources
```

## Parts

- **Scene registry.** A scene is a folder that declares its desktop and phone poses, the assets it needs,
  its sound cues, and a still frame for reduced motion and missing WebGL. Registering it places it on the
  timeline.
- **Director.** One paused GSAP timeline, scrubbed by ScrollTrigger, tweening one plain rig object. The
  render loop damps toward the rig, so the scroll mapping stays exact and motion stays smooth both ways.
- **Lighting.** Planet shaders would take a light position instead of the fixed `LIGHT_DIR`, so a scene
  can light grahas from a lamp or the Sun.
- **Copy.** Scene copy lives in the content files like everything else, so the story can be translated
  and edited without code.

## Budgets it would hold

- First screen under about 200 KB of script; 3D assets under about 4 MB on desktop and 1.5 MB on phones.
- 60 fps on a mid-range phone; shaders compiled behind the loader; scenes asleep when off screen.
- Every scene's copy is real text in the page; every interaction has a keyboard and tap version.

These are targets, not measurements.
