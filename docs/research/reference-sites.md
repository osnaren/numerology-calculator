# Reference sites

**Status:** Research · **Updated:** 2026-12

What a few much-shared "3D website" showcases actually do, so Naazhi copies the method and not the
look. None of their code or assets can be reused: their sources are private and their repositories
carry no licence.

## Uniq Burger

[Repository](https://github.com/alagappan567/uniq-burger-3d-website-showcase) (screenshots, prompts and
pseudocode only; the source is private and there is no licence file).

- Mostly photographic 2.5D, not live 3D: cut-out food photos layered in front of and behind giant type,
  a soft leaf-shadow overlay, strong flat colour walls, snap scrolling.
- One job per screen (swipe, stack, turn, drop, tear), and a separate upright layout per section on
  phones, with buttons in thumb reach.
- Lessons it states: start with the subject looking good; give each section one job; test on a phone
  and a slow device from the start; things should land with weight.

A shared Instagram reel of the site could not be played from the research environment; only its caption
was readable, so it isn't assessed here.

## Kilnhouse

[Write-up](https://github.com/alagappan567/kilnhouse-tin-can-playbook) by the same developer; the most
useful of the set because it explains the build.

- Same stack as Naazhi: Next.js, React Three Fiber and drei, GSAP with ScrollTrigger, Lenis, zustand.
- One fixed transparent WebGL canvas for the whole page; giant type on a layer behind it and copy on a
  layer in front.
- A single plain object (the "rig") holds every pose and effect value; one paused GSAP timeline, scrubbed
  by scroll, tweens the rig; the render loop damps toward it. Separate pose sets for desktop, phone and
  short phone.
- Performance rules worth adopting: never read layout in a frame; animate transform and opacity only;
  compile shaders and upload textures behind the loader with a time cap; mount once and toggle
  visibility; bake anything that doesn't change; phones get fewer particles, not worse ones; stop
  rendering what can't be seen.

## Vikram & Nila

[Write-up](https://github.com/alagappan567/vikram-nila-wedding-showcase): a Tamil wedding invitation as
a walk through a temple, from gopuram to pillared hall to temple tank.

- Same single-canvas, scroll-to-camera approach.
- Uses scanned temple models, several licensed CC BY-NC, which a commercial site could not use.
- Its lighting reads like a game engine, below the bar set for Naazhi's 3D.

## What Naazhi takes

| Technique                                     | Weight                   | Fit                                         |
| --------------------------------------------- | ------------------------ | ------------------------------------------- |
| Cut-out photos layered with giant type (2.5D) | Light                    | Good for objects (lamp, palm leaf, bronze)  |
| One canvas, one scroll timeline, one rig      | One WebGL context        | Yes; Naazhi's stage canvas is halfway there |
| Type behind the subject, copy in front        | Free (CSS layers)        | Yes                                         |
| Scanned 3D sets                               | 10 to 40 MB, slow phones | No: weight, licences and quality            |
| Shaders for light, liquid, smoke              | Light in bytes           | Yes, for flame, eclipse, water              |
| A separate phone layout per section           | Design time only         | Yes; started on the calculator              |
