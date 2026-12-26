# Strategy

**Status:** Decided, partly built · **Updated:** 2026-12

Naazhi is a place to learn the sky as Tamil tradition reads it, not one more calculator. Every result
explains itself, in Tamil and English.

## The gap

Sites such as Prokerala, Tamilcube, OnlineJyotish and AstroSage already own searches like "free
jathagam" and "porutham". They are dense portals of tables and ads, and their results never explain
themselves. One more calculator would lose to them.

## The angle: every result is a doorway

A visitor gets an answer and, with it, why it is so: the graha behind a number, the story and symbol of
a nakshatra, and the arithmetic that produced it.

| Pillar    | What it means                                                                                       | Status            |
| --------- | --------------------------------------------------------------------------------------------------- | ----------------- |
| Explore   | The grahas, rasis and nakshatras, shown well enough to be worth looking at                          | Partly built      |
| Learn     | Short lessons, a glossary later, and a "how this was calculated" view on every tool                 | Partly built      |
| Calculate | The tools Tamil families use (name number, panchangam, jathagam, porutham), with answers that teach | Name number built |
| Today     | A daily panchangam per city: the reason to come back, and the strongest search page type            | Planned           |

## Positioning

**Read the sky the way our elders did.** Shown, not sold: the sky as Tamil elders read it, measured as
they measured it, explained so anyone can follow.

## Tone

- Rooted in Tamil tradition, calm and respectful.
- No predictions on the landing page, no fear, no dosham scares, no paid remedies.
- Meanings are worded as what tradition holds, not as fact.
- A short note that the content is cultural and educational.

## Audience

- Tamil families who already use panchangams and jathagams and want them explained.
- Tamil speakers abroad who grew up with the terms but never learnt the system.
- Curious non-Tamil readers who want a clear, well-made introduction.

## Search

The long-term moat is hundreds of genuinely useful static pages in both languages: 27 nakshatras, 12
rasis, 9 grahas, numbers 1 to 9 and compound numbers, 12 Tamil months, the 60 Tamil years, festivals,
and daily panchangam per city. What is built:

- Locale-prefixed routes (`/en`, `/ta`) with hreflang and `x-default`, canonical URLs.
- Sitemap and robots generated from the tool registry and content.
- JSON-LD: WebSite, WebApplication, BreadcrumbList, Article, FAQPage.
- Generated Open Graph images with the real planet portraits (English text; the image renderer can't
  shape Tamil script).
- Static generation for every content page.

Still to do: keyword research in both languages before writing new content (for example பெயர் எண்
கணிதம், நட்சத்திரம், ராசி), and a custom domain.

## Related

- [Roadmap](roadmap.md)
- [Cinematic storyline](cinematic-storyline.md) _(proposed)_
- [Decision log](../decisions/README.md)
