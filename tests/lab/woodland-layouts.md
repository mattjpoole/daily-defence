# Woodland layout comparison

Run `node tests/lab/woodland-layouts.cjs` from the repository root. [Battle results](woodland-layouts.csv) · [Sketches](../../dev/woodland-layouts.html)

The 49 natural Woodland days in 20815–20934 each use their own Classic map and the same three fixed sketches. Each map plays the original v4 waves and timing with six Competent first-attempt preferences. All 294 Classic lives and gold results match the geometry audit. The three sketches have no bridge. The Reedwatch coverage helper now measures road length directly. The CSV uses 0 for no first leak.

| Layout | Won | Perfect | All six perfect (days) | Some perfect (days) | None perfect (days) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Classic | 294 | 285 (96.9%) | 43 | 6 | 0 |
| The Clearing | 294 | 257 (87.4%) | 32 | 17 | 0 |
| The Switchback | 294 | 294 (100%) | 49 | 0 | 0 |
| The Forest Edge | 294 | 274 (93.2%) | 38 | 11 | 0 |

## Perfect first attempts by preference

| Layout | Balanced | Melee | Ballistic | Magic | Reedwatch | Stillwater |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Classic | 47 | 47 | 49 | 48 | 47 | 47 |
| The Clearing | 41 | 43 | 39 | 48 | 41 | 45 |
| The Switchback | 49 | 49 | 49 | 49 | 49 | 49 |
| The Forest Edge | 45 | 42 | 46 | 49 | 45 | 47 |

Keep Classic, The Clearing and The Forest Edge for the next design pass. Their strongest preferences differ, but the magic preference still achieves 145/147 perfect defences across the three. Preferences include player reactions and execution variation. These results cannot isolate the effect of individual tower types.

The Clearing produced 25 imperfect attempts where the other three layouts were perfect for the same day and preference. The Forest Edge produced 10 and Classic produced 3. Only three first leaks came before wave five, all in wave four. All 12 Night Swarm days were perfect across every layout and preference. Test another set of road and site positions before generalising from one example per proposed family.
