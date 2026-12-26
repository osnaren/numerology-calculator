# Name numerology

**Status:** Built · **Updated:** 2026-12

Type a name and see the number it carries, the graha behind that number, and every step of the counting.

## What the visitor sees

1. A name field, an optional date of birth and a system switch (Chaldean or Pythagorean; Chaldean is
   the default and matches the original app).
2. While typing, the dial around the stage follows the running total.
3. On reveal, the letters count out one by one, the compound number reduces to a single digit, and the
   ruling graha rises inside the dial with its reading.
4. With a date, birth and destiny numbers appear too. Readings are saved on the device, and a result can
   be shared as a link such as `/en/numerology?name=Murugan&system=chaldean`.
5. On phones the form folds into an edit bar after the reveal, so the result gets the screen.

## How it works

| Part                     | Where                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Letter tables, reduction | [`packages/numerology`](../../packages/numerology/src): `analyzeName`, `birthNumber`, `destinyNumber`, `reduce` |
| Tamil-script names       | `tamilToLatin` in the same package converts before counting                                                     |
| Systems as plugins       | Registered with `createRegistry` from `@naazhi/core`; the switch lists whatever is registered                   |
| The page                 | `apps/web/src/app/[locale]/numerology/page.tsx`                                                                 |
| The interactive part     | `apps/web/src/features/numerology/`: `numerology-tool`, `counting`, `reading`, `letter-table`, `name-history`   |
| Number meanings          | `packages/content/content/numbers/<1-9>/` (`meta.yaml`, `en.md`, `ta.md`)                                       |

The Chaldean table: A I J Q Y = 1, B K R = 2, C G L S = 3, D M T = 4, E H N X = 5, U V W = 6, O Z = 7,
F P = 8; nothing is 9. Numbers map to grahas: 1 Suriyan, 2 Chandran, 3 Guru, 4 Rahu, 5 Budhan,
6 Sukran, 7 Kethu, 8 Sani, 9 Sevvai.

## Open questions

- A longer, more ceremonial reveal was proposed with the [storyboard](../design/landing-storyboard.md)
  (scene 6) and not agreed.
