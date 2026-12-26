# 3D, 2.5D and illustration

**Status:** Proposed, not agreed · **Updated:** 2026-12

The rule behind it is already decided: 3D is used only where it can be near-photographic. This doc
proposes where each medium belongs.

| Element                                 | Medium                | Why                                        | Made how                                                                       |
| --------------------------------------- | --------------------- | ------------------------------------------ | ------------------------------------------------------------------------------ |
| Nine grahas                             | Live 3D               | They turn, catch light and move into place | Built: baked maps, Sun, eclipse and blood-moon shaders                         |
| Brass lamp (kuthuvilakku)               | Live 3D               | A light source                             | Turned shape: a lathe profile in code, brass material, flame shader (sketched) |
| Copper water bowl                       | Live 3D               | Fills and sinks as a loader                | Lathe profile, water shader                                                    |
| Sky rings and square chart              | Live 3D lines, or SVG | Must fold from ring to square              | Lines on the same canvas; SVG fallback                                         |
| Kolam                                   | 2D, drawn in code     | Draws itself; can respond to a name        | Generated from the pulli rules; SVG stroke animation                           |
| Granite, palm-leaf, gold-leaf surfaces  | 2.5D textures         | Ground and cards                           | Baked images with light layers                                                 |
| Delta map, shrine plan, lesson diagrams | Line illustration     | Teaching, not spectacle                    | SVG                                                                            |
| Giant Tamil type behind subjects        | 2.5D                  | Depth for free                             | CSS layers behind the canvas                                                   |

## Assets

None needs buying. The lamp and bowl are turned shapes, so code can model them sharply at any size. If
photographic material is wanted later for the 2.5D layers:

- CC0 libraries such as Poly Haven are safe to use.
- Many temple scans on Sketchfab are non-commercial only; check each licence.
- Image generators (for example Higgsfield, Canva, Figma) cost credits on their own plans.
