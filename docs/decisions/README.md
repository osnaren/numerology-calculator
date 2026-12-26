# Decision log

Decisions that shape Naazhi, newest first. Short ones live in this table. A decision with real
trade-offs gets its own file from the [decision template](../_templates/decision.md), named
`NNNN-short-title.md`, and a row here linking to it.

| Date       | Decision                                                                                                                                                      | Status     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 2026-12-25 | [0001: Sacred Observatory Cinema direction and Tamil craft system](0001-sacred-observatory-direction.md) (Option A + per-graha worlds + _Panai Olai_ relief)  | Decided    |
| 2026-12-25 | The three landing hero sketches (temple square, sky tonight, lamp) are not the direction; see [hero directions](../design/hero-directions.md)                 | Rejected   |
| 2026-12-25 | The earlier 7-scene cinematic draft is superseded by [0001](0001-sacred-observatory-direction.md)                                                             | Superseded |
| 2026-12-25 | Learning content lives in per-language YAML and Markdown files, validated on every build                                                                      | Built      |
| 2026-12-25 | Planet surfaces are original procedural maps baked in `tools/planet-textures`, so no third-party imagery is shipped                                           | Built      |
| 2026-12-25 | 3D is used only where it can be near-photographic; a planet never sits behind text                                                                            | Built      |
| 2026-12-25 | The first look (busy sky behind text, glass cards) was rejected and replaced by the editorial redesign; see [redesign history](../design/redesign-history.md) | Built      |
| 2026-12-25 | Hosting on Vercel: `main` deploys to production, `develop` to a fixed preview address                                                                         | Built      |
| 2026-12-25 | The repository is renamed `naazhi`; the old single-page app lives on an archive branch and stays on GitHub Pages                                              | Built      |
| 2026-12-25 | The site is called Naazhi (நாழி), after the naazhigai, the old Tamil unit of 24 minutes                                                                       | Built      |
| 2026-12-25 | Sound is made in code with Web Audio (no recorded or generated audio), off by default                                                                         | Built      |
| 2026-12-25 | Panchangam uses Thirukanitham first; other traditions (Vakya) plug in later through the registry                                                              | Decided    |
| 2026-12-25 | Astronomy is computed in-house from published series, not a third-party ephemeris; see [in-house astronomy](../research/in-house-astronomy.md)                | Decided    |
| 2026-12-25 | Numerology offers a system switch; Chaldean, the original app's table, stays the default                                                                      | Built      |
| 2026-12-25 | Names typed in Tamil script are converted to Latin letters before counting                                                                                    | Built      |
| 2026-12-25 | Tamil copy is reviewed by a native reader before launch                                                                                                       | Decided    |
| 2026-12-25 | Tailwind CSS with several themes (Night, Dawn, Temple)                                                                                                        | Built      |
| 2026-12-25 | A pnpm + Turborepo monorepo, Next.js App Router, TypeScript strict                                                                                            | Built      |
| 2026-12-25 | Pull requests merge with a merge commit, never a squash                                                                                                       | Built      |
| 2026-12-25 | Work lands on `develop` through pull requests; `main` is production                                                                                           | Built      |
