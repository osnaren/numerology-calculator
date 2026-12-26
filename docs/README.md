# Naazhi docs

Everything about how Naazhi is built, why it looks the way it does, and what is planned. Code-level
how-tos for content and translations live in [CONTRIBUTING.md](../CONTRIBUTING.md); this folder holds
the rest.

New here? Start with the [handover guide](guides/handover.md).

## Map

| Folder                         | What goes in it                                                         |
| ------------------------------ | ----------------------------------------------------------------------- |
| [product/](product/)           | Why Naazhi exists, who it is for, the roadmap and the story of the site |
| [research/](research/)         | Findings from outside the codebase, with sources                        |
| [design/](design/)             | Visual and interaction design: system, reviews, storyboards, images     |
| [architecture/](architecture/) | How the code fits together, and proposed changes to that                |
| [features/](features/)         | One doc per tool or feature: what it does and how it works              |
| [guides/](guides/)             | Step-by-step how-tos for people working on the repo                     |
| [decisions/](decisions/)       | The decision log: what was decided, when and why                        |
| [\_templates/](_templates/)    | Starting points for new docs                                            |

## All docs

**Product**

- [Strategy](product/strategy.md): positioning, audience, tone, the four pillars
- [Roadmap](product/roadmap.md): the phases, as also shown on `/roadmap`
- [Cinematic storyline](product/cinematic-storyline.md): one day told in naazhigai _(proposed)_

**Research**

- [Tamil traditions](research/tamil-traditions.md): navagraha layout, naazhigai, kolam, the square chart, crafts, sound, and what needs care
- [Reference sites](research/reference-sites.md): what the studied 3D showcase sites actually do
- [In-house astronomy](research/in-house-astronomy.md): why and how Naazhi computes the sky itself

**Design**

- [Design system](design/design-system.md): what ships today, and the proposed temple-and-lamp system
- [Redesign history](design/redesign-history.md): the first look, why it was rejected, and the redesign
- [Page review, Dec 2026](design/page-review-2026-12.md): every page, what is weak, what it could become
- [Landing storyboard](design/landing-storyboard.md): seven scenes, phones, reduced motion _(proposed)_
- [Hero directions](design/hero-directions.md): three sketches _(rejected)_
- [3D, 2.5D and illustration](design/media-strategy.md): where each medium belongs _(proposed)_

**Architecture**

- [Overview](architecture/overview.md): packages, content pipeline, languages, themes, 3D, SEO
- [Scene system](architecture/scene-system.md): a director and scene registry for the landing journey _(proposed)_

**Features**

- [Name numerology](features/numerology.md)
- [Planets and portraits](features/planets.md)

**Guides**

- [Handover: working locally](guides/handover.md)
- [Adding a tool](guides/adding-a-tool.md)
- Editing content: [packages/content/content/README.md](../packages/content/content/README.md)
- Regenerating planet maps: [tools/planet-textures/README.md](../tools/planet-textures/README.md)

**Decisions**

- [Decision log](decisions/README.md)
- [0001: Sacred Observatory Cinema direction](decisions/0001-sacred-observatory-direction.md) _(decided)_

## Status labels

Every doc that describes something not yet in the code says so near the top:

| Label          | Meaning                                                     |
| -------------- | ----------------------------------------------------------- |
| **Built**      | In the code on the branch the doc lives on                  |
| **Proposed**   | Written up but not agreed; nothing is built                 |
| **Decided**    | Agreed, not built yet                                       |
| **Rejected**   | Considered and turned down; kept so it isn't proposed again |
| **Superseded** | Replaced by a newer doc, which it links to                  |

## Adding a doc

1. Pick the folder from the map above. If two fit, choose where a reader would look first.
2. Name the file in lowercase kebab-case, by subject, not by date: `panchangam.md`, not `Panchangam_v2.md`.
   Add a year-month suffix only for point-in-time records such as reviews: `page-review-2026-12.md`.
3. Start from a template in [\_templates/](_templates/) and fill in the status line.
4. Put images in an `images/` folder next to the doc, named `<subject>-<view>.jpg` (for example
   `redesign-home-desktop.jpg`). Use JPEG or WebP, at most about 1500 px wide and 300 KB each.
5. Link the doc from this README, and record any decision in the [decision log](decisions/README.md).
6. A new folder is fine when a subject outgrows a single doc (for example `features/panchangam/`
   holding several files and an `images/` folder). Give it a `README.md` as its index.
