# Naazhi content

Everything the site teaches lives here as plain text files: YAML for facts and short fields, Markdown for paragraphs. You never need to touch a component to fix a sentence, add a translation or write a lesson.

Each language has its own file (`en` English, `ta` Tamil). Facts that are the same in every language live once, in `meta.yaml`.

```
content/
  grahas/<id>/         the nine grahas (suriyan, chandran, ... kethu)
    meta.yaml          number, glyph, owns, exalted, nakshatras, dasa years, colours
    en.md, ta.md       frontmatter: name, epithet, summary, signifies, weekday, colour,
                       gem, metal, grain, direction, deity, nature, temple
                       body: the story, one paragraph per block
  numbers/<1-9>/
    meta.yaml          n, graha, friendly numbers
    en.md, ta.md       frontmatter: title, summary, keywords, strengths, challenges
                       body: the reading, one paragraph per block
  lessons/<slug>/
    meta.yaml          slug, order (reading order), minutes (reading time)
    en.md, ta.md       frontmatter: title, description, faq (list of q / a)
                       body: "## Heading" starts a section, paragraphs follow it
  rasis/
    meta.yaml          the 12 rasis in zodiac order: glyph, lord, element, modality...
    en.yaml, ta.yaml   name, symbol, summary, keyed by rasi id
  nakshatras/
    meta.yaml          the 27 nakshatras in zodiac order: lord, gana, rasis...
    en.yaml, ta.yaml   name, deity, symbol, yoni, summary, keyed by nakshatra id
  roadmap/
    meta.yaml          phases: n and status (live, building or planned)
    en.yaml, ta.yaml   title and summary, keyed by phase number
  labels/
    en.yaml, ta.yaml   names for elements, modalities and ganas
```

Ids (`suriyan`, `mesham`, `aswini`...) come from `packages/core/src/ids.ts` and double as URL slugs. Do not rename them.

Graha correspondences (colour, gem, metal, grain, direction, deity) follow common Tamil temple practice; where traditions differ, the most widely used choice is given. Nakshatra lords follow the Vimshottari cycle, and deity, symbol, gana and yoni follow the standard tables used in Tamil almanacs and porutham.

## Writing rules

- **Paragraphs are plain text.** Separate them with one blank line. Markdown formatting (bold, links, lists) is not rendered, so do not use it. Lines inside one paragraph are joined with a space.
- **Every language has the same shape.** Lists (`signifies`, `keywords`, `faq`...), story and reading paragraphs, and lesson sections must have the same number of items in `en` and `ta`, so a translation lines up item by item.
- **Summaries and descriptions stay short.** English `summary` and lesson `description` must be 160 characters or fewer; they appear on cards and in search results.
- **Quote YAML when in doubt.** A value containing `: ` or starting with a quote, `[`, `{`, `#`, `*` or `-` needs quotes: `summary: 'Fire: the first element'`.
- **`weekday: null`** is how Rahu and Kethu say they have no weekday. Use `null` in every language or none.

## Checking your change

From the repository root:

```sh
pnpm content:check      # validate everything, write nothing
pnpm content:generate   # validate and regenerate packages/content/src/generated/
```

A problem names the file and the field:

```
✗ Content check failed with 2 problems:

  packages/content/content/grahas/sani/ta.md → signifies: has 5 items but en has 6; every language needs the same number
  packages/content/content/numbers/3/en.md → summary: is 170 characters; keep it to 160 or fewer
```

`pnpm install`, `pnpm dev`, `pnpm build`, `pnpm typecheck` and `pnpm test` all regenerate the files first, so the site always shows what is in this folder. Never edit `src/generated/`.

## Adding a lesson

1. Create `lessons/<slug>/` with a lowercase, dash-separated slug.
2. Add `meta.yaml`:

   ```yaml
   slug: tamil-months
   order: 6
   minutes: 5
   ```

3. Add `en.md` and `ta.md`:

   ```md
   ---
   title: The Tamil months
   description: How the twelve Tamil months follow the Sun through the rasis.
   faq:
     - q: When does the Tamil year begin?
       a: On the first of Chithirai, when the Sun enters Mesham.
   ---

   ## Following the Sun

   First paragraph of this section.

   Second paragraph.

   ## Another section

   ...
   ```

4. Run `pnpm content:check`. The lesson appears on `/learn` in the position given by `order`.

## Adding a language

1. Add the locale code to `LOCALES` in `packages/core/src/locales.ts`.
2. Copy every `en.md` / `en.yaml` in this folder to `<locale>.md` / `<locale>.yaml` and translate it.
3. Add `packages/i18n/messages/<locale>.json` for the interface text.
4. Run `pnpm content:check`; it lists every file still missing.
