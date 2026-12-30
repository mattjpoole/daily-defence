# Highlands first attempts

The [original 2,112 battles](highlands-balance.csv) used two central ridge sites on The Switchback. Run `node tests/lab/highlands-balance.cjs` from the repository root to repeat the study with the [single ridge trial](highlands-one-ridge.csv). Each battlefield gets one Competent attempt per preference. The player can change heroes and spells for immunities and buys from wave previews. A ballistic preference against Golems can still use magic. These are correlated simulations and do not measure human win rates or the benefit of practice.

Wins include perfect defences. **Any** and **All** count battlefields perfected by at least one or all four preferences respectively. Preference columns show wins / perfect defences. W1–W5 count total lives lost, stopping at defeat.

## Matched Highlands

Seeds 20818–20841 each face all twelve combinations. The runner checks that each encounter keeps the same population, queues and intervals across families and that each family retains its road and sites across threats.

| Battlefield | Runs | Wins | Perfect | Any | All | Balanced | Ballistic | Melee | Magic | W1 | W2 | W3 | W4 | W5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Moor · Mixed | 96 | 96 | 88 | 24 | 17 | 24/20 | 24/23 | 24/23 | 24/22 | 0 | 0 | 0 | 0 | 16 |
| Moor · Siege | 96 | 95 | 61 | 19 | 7 | 24/10 | 24/16 | 24/19 | 23/16 | 0 | 4 | 9 | 8 | 123 |
| Moor · Awakening | 96 | 96 | 85 | 24 | 16 | 24/23 | 24/20 | 24/23 | 24/19 | 0 | 0 | 0 | 0 | 18 |
| Moor · Reivers | 96 | 96 | 70 | 24 | 7 | 24/21 | 24/10 | 24/17 | 24/22 | 0 | 0 | 0 | 0 | 55 |
| Glen · Mixed | 96 | 96 | 94 | 24 | 22 | 24/23 | 24/24 | 24/24 | 24/23 | 0 | 0 | 0 | 0 | 8 |
| Glen · Siege | 96 | 96 | 75 | 24 | 13 | 24/14 | 24/22 | 24/22 | 24/17 | 0 | 0 | 4 | 4 | 76 |
| Glen · Awakening | 96 | 96 | 92 | 24 | 22 | 24/24 | 24/22 | 24/24 | 24/22 | 0 | 0 | 0 | 0 | 10 |
| Glen · Reivers | 96 | 96 | 91 | 24 | 20 | 24/22 | 24/22 | 24/23 | 24/24 | 0 | 0 | 0 | 0 | 7 |
| Switchback · Mixed | 96 | 96 | 94 | 24 | 22 | 24/22 | 24/24 | 24/24 | 24/24 | 0 | 0 | 0 | 0 | 8 |
| Switchback · Siege | 96 | 96 | 84 | 23 | 17 | 24/18 | 24/21 | 24/23 | 24/22 | 0 | 0 | 0 | 0 | 45 |
| Switchback · Awakening | 96 | 96 | 96 | 24 | 24 | 24/24 | 24/24 | 24/24 | 24/24 | 0 | 0 | 0 | 0 | 0 |
| Switchback · Reivers | 96 | 96 | 95 | 24 | 23 | 24/24 | 24/24 | 24/23 | 24/24 | 0 | 0 | 0 | 0 | 2 |

## Full rotation

Both versions use days 22643–22762 with their own natural selections. Biome and encounter frequencies can differ on the same dates.

| Battlefield | Runs | Wins | Perfect | Any | All | Balanced | Ballistic | Melee | Magic | W1 | W2 | W3 | W4 | W5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| v4 | 480 | 479 | 369 | 116 | 67 | 120/80 | 119/93 | 120/100 | 120/96 | 0 | 0 | 5 | 20 | 341 |
| v5 | 480 | 479 | 394 | 114 | 76 | 119/91 | 120/99 | 120/104 | 120/100 | 0 | 0 | 1 | 20 | 258 |
| v4 Woodland | 216 | 216 | 192 | 54 | 37 | 54/43 | 54/49 | 54/48 | 54/52 | 0 | 0 | 0 | 4 | 73 |
| v5 Marshlands | 144 | 143 | 87 | 30 | 12 | 35/18 | 36/23 | 36/23 | 36/23 | 0 | 0 | 1 | 12 | 175 |
| v4 Marshlands | 264 | 263 | 177 | 62 | 30 | 66/37 | 65/44 | 66/52 | 66/44 | 0 | 0 | 5 | 16 | 268 |
| v5 Woodland | 152 | 152 | 139 | 38 | 28 | 38/34 | 38/34 | 38/36 | 38/35 | 0 | 0 | 0 | 8 | 33 |
| v5 Highlands | 184 | 184 | 168 | 46 | 36 | 46/39 | 46/42 | 46/45 | 46/42 | 0 | 0 | 0 | 0 | 50 |

## What to play next

Both rotations won 479/480 attempts. Perfect defences rose from 76.9% to 82.1%. All four preferences perfected 76 days in v5 against 67 in v4, while the number with at least one perfect fell from 116 to 114. All six v5 days without a perfect were in Marshlands. This sample points to more easy days alongside a stubborn difficult tail.

- **Switchback, The Awakening** produced 96 perfect defences in 96 attempts. Try it alongside **Moor 20827** with limited Arcane investment. Only the melee preference perfected that Moor battle. Check what the towers actually contribute before drawing conclusions about strategy variety.
- **Moor 20818, The Reivers** ended on 6, 6, 8 and 10 lives in table order. Try four Mounted Reivers again after practice. The ballistic preference perfected 10/24 Moor seeds against 22/24 for magic. All losses came in wave five. Keep three riders as a fallback.
- **Moor 20829, Siege Breakers** ended on 6, 6, 6 and 0 lives. Replay it against the same encounter on the other roads. Siege caused the only matched defeat and all matched losses before wave five.

Force the family and encounter for these seeds in the local picker. The natural rotation can draw a different challenge. No balance changes were made.

## Single ridge trial

On each of the 24 matched Switchbacks and 14 natural Switchbacks, the road and seven sites stayed fixed. The eighth site moved towards the outside of a hairpin. In a separate 365-seed geometry check starting at 20818, 190 kept the earlier ridge and 175 kept the later one. At base Archer range, the retained site covered an average of 312 road units and the relocated site 120.

| Perfect defences | Two ridges | One ridge |
| --- | ---: | ---: |
| Mixed | 94/96 | 92/96 |
| Siege Breakers | 84/96 | 74/96 |
| The Awakening | 96/96 | 92/96 |
| The Reivers | 95/96 | 89/96 |
| All matched Switchbacks | 369/384 | 347/384 |
| Natural Switchbacks | 56/56 | 54/56 |
| Full v5 rotation | 394/480 | 392/480 |

All 384 matched attempts still won. Perfect defences fell from 96.1% to 90.4%, close to The Glen at 91.7%. Of the 96 seed and threat pairs, 93 had at least one perfect strategy (previously 95) and 75 had four (previously 86). Lives lost rose from 55 to 110, with four in wave four and 106 in wave five. The ballistic preference saw the largest drop in perfect results, from 93 to 82. The full rotation still had 479 wins and 114 of 120 days with at least one perfect. All results outside The Switchback were unchanged.

### Which ridge matters more?

The 24 seeds happened to keep the earlier ridge 19 times. To separate site choice from seed difficulty, another 384 attempts inverted the ridge choice in the simulator only. The [paired results](highlands-ridges.csv) show remaining lives with both sites, only the earlier site and only the later site on each identical road.

Keeping the earlier ridge gave 340/384 perfect defences (88.5%). Keeping the later one gave 361/384 (94.0%). All won. The largest difference was The Reivers at 85 versus 94. With equal weighting the estimate is 91.3% perfect. The seeded variation gives us an easier and a harder version of the same family. Try Siege Breakers on 20819 (early) and 20827 (late) before tuning further.

## Manual playtesting

The seven selected v5 maps covered all three families and four threats. Each score is lives remaining out of ten. A dash means no further attempt was recorded. Replay each seed with the listed family and threat selected in the local picker.

| Battlefield | Seed | Family | Threat | First | Practice 1 | Practice 2 |
| --- | ---: | --- | --- | ---: | ---: | ---: |
| Cairnmore Hollow | 20827 | Glen | Mixed | 10 | — | — |
| Kingswell Pass | 20827 | Switchback | The Reivers | 0 | 4 | 8 |
| The Sheltered Glen | 20823 | Glen | The Awakening | 8 | — | — |
| Greyfell Moor | 20818 | Moor | The Reivers | 5 | — | — |
| The Heather Road | 20827 | Moor | The Awakening | 5 | 3 | 10 |
| The Eagle’s Perch | 20819 | Switchback | The Siege Breakers | 6 | 10 | — |
| The Drovers’ Road | 20829 | Moor | The Siege Breakers | 5 | — | — |

Six first attempts won, one perfectly. Practice brought that to seven wins and three perfect defences across twelve runs. On The Heather Road, adding an Archer in wave two alongside a Garrison and Arcane tower helped cover the Wisps that breached both earlier defences. The Eagle’s Perch was perfected despite all four simulated preferences losing four lives. On Kingswell Pass, an Archer-heavy defence with four Volley upgrades held until a Mounted Reiver and a Wolf broke through in wave five. A perfect human defence against The Reivers remains unconfirmed.

Freeze Highlands balance for 0.7.0. Keep the single ridge, current enemy stats and wave timings, and four Mounted Reivers. The improvement on Kingswell Pass and first-attempt victory on Greyfell Moor gave us enough confidence to skip the three-rider fallback. The [wave comparison](highlands-pressure.md) also supports keeping the existing difficulty curve.
