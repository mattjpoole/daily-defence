# The Art of Defence · Population studies

## Individual elites and Ogre limits

The local v4 preview now allows **one Ogre per wave**. A War Chief can take that slot only in wave 5 of The Siege Breakers. In 365 days from seed 20815, seven days featured a War Chief and the largest total was four Ogres per battle. Try The Bell Marsh, seed 20844, in the [picker](../../playtest.html?generator=4&playtest=4&seed=20844).

The comparison repeated seeds 20815–20934 with the same Reedwatch plan and three heroes as the first study. Each cap had 360 active runs plus 120 unchanged openings. Ogres include the War Chief. All 120 populations stayed the same between caps, though escorts and order can change when the wave budget is refilled.

| Settings | Active wins / 360 | Perfect / 360 | Days all three lost / 120 |
| --- | ---: | ---: | ---: |
| Previous uniform elites, cap 1 | 341 | 250 | 1 |
| Individual elites, cap 1 | 342 | 219 | 1 |
| Individual elites, cap 2 | 305 | 196 | 5 |

| Active runs | Cap 1 wins / perfect | Cap 2 wins / perfect |
| --- | ---: | ---: |
| Mage (120) | 118 / 83 | 112 / 81 |
| Knight (120) | 114 / 72 | 102 / 62 |
| Ranger (120) | 110 / 64 | 91 / 53 |
| Woodland (147) | 147 / 132 | 141 / 121 |
| Marshlands (213) | 195 / 87 | 164 / 75 |
| With Ogres (165) | 147 / 65 | 110 / 42 |
| Without Ogres (195) | 195 / 154 | 195 / 154 |

The one-Ogre limit kept victory accessible while the new elites reduced perfect defences on non-Ogre days from 180 to 154. Woodland still had 132 perfect finishes out of 147. Seed 20885 defeated all three plans under both limits. The unchanged openings first leaked in waves 1, 2 and 3 on 27, 71 and 22 days under both limits.

| Elite | Base HP | Speed | Special trait |
| --- | ---: | ---: | --- |
| Goblin Chieftain | 98 | 18 | Double health |
| Alpha Wolf | 99 | 37.5 | 25% faster |
| Veteran Guard | 324 | 14 | 2.3× health |
| Elder Wisp | 147 | 23 | Reduces magic damage by 80% |
| Dire Bat | 112 | 36 | 20% faster, immune to melee |
| Ogre War Chief | 1,160 | 12 | Double health, four lives per breach |

All six retain the former 1.5× bounty and threat cost. See [animated comparisons](../../dev/enemies.html).

Run both limits from the repository root.

```sh
node tests/lab/populations.cjs 120 20815 1
node tests/lab/populations.cjs 120 20815 2
node --test tests/aerial.cjs
```

## First population study (historical)

The main balance issue is the gap between days with Ogres and days without them. The same three plans perfected 180 of 195 battles without Ogres. On days with Ogres they perfected only 13 of 165 in the initial preview.

### Matched results

Seeds 20815–20934 cover 71 Marshlands and 49 Woodland days. Each active run uses the Reedwatch purchase schedule, coverage-based placement, cluster casting with Meteor and Quake, and one of three heroes. The simulator skips immune enemies when counting Quake targets. A perfect defence finishes with ten lives.

| Configuration | Wins / 360 | Perfect / 360 | Days all three lost / 120 |
| --- | ---: | ---: | ---: |
| Scheduled v3 | 357 | 170 | 0 |
| Local v4 | 267 | 193 | 18 |
| v4 with at most one Ogre per wave | 341 | 250 | 1 |

| Active runs | v3 wins / perfect | v4 wins / perfect | Capped wins / perfect |
| --- | ---: | ---: | ---: |
| Mage (120) | 120 / 79 | 100 / 73 | 119 / 96 |
| Knight (120) | 119 / 66 | 88 / 60 | 113 / 82 |
| Ranger (120) | 118 / 25 | 79 / 60 | 109 / 72 |
| Woodland (147) | 147 / 86 | 135 / 118 | 147 / 140 |
| Marshlands (213) | 210 / 84 | 132 / 75 | 194 / 110 |

The initial v4 population included Ogres on 55 days, with 3–11 Ogres per battle across those days. The cap retains the same maps, encounters and species on all 120 days. It also changes escort composition and queue order as the generator refills the budget. Seed 20889, The Siege Breakers, defeated all three plans even with the cap. The Night Swarm won 62/69 for the defenders before the cap and 69/69 with it.

### Early pressure

A separate control places a Garrison, Knight and Arcane tower at the three sites nearest the entrance and makes no further purchases, moves, skill upgrades or casts. Each row accounts for all 120 days.

| First life lost | Wave 1 | Wave 2 | Wave 3 | Wave 4 | Wave 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| v3 control | 12 | 57 | 47 | 4 | 0 |
| v4 control, with or without cap | 27 | 71 | 22 | 0 | 0 |

With active play only one of 360 v4 runs leaked in wave 1. Wave 3 caused the first leak in 63 runs, up from three in v3. These plans use fixed purchases and spells. They cannot establish human win rates or whether a losing battlefield has a winning strategy.

### Generator checks

Over seeds 20815–21179, 142 of 365 days were mixed. The population sizes of two, three, four and five species occurred on 38, 118, 160 and 49 days respectively. Every selected species appeared. Each queue matched its preview and respected both budgets.

| Days with species | Goblin | Wolf | Guard | Wisp | Ogre | Bat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland (151) | 130 | 107 | 102 | 55 | 46 | 109 |
| Marshlands (214) | 48 | 131 | 159 | 160 | 132 | 136 |

Named encounters take 60% of draws, equally weighted among four compatible encounters per biome. The Night Swarm and The Siege Breakers are shared. The other four retain their original homes. A named lead occupies one population slot. Other slots use the agreed affinity weights without replacement. The generator retries an infeasible population while preserving its size and encounter.

The trial uses 1.6× elite health, 1.5× bounty and threat cost rounded to integers, unchanged speed and inherited damage matchups. Bats cost eight threat points. Ogres are eligible from wave 2 in The Siege Breakers and wave 3 elsewhere. Each wave scales its usual spawn interval by a seeded 95–105%. Current combat health and speed growth remain in place.

The original uncapped preview has been superseded. Running `node tests/lab/populations.cjs 120 20815` now compares scheduled v3 against the current local v4 preview.
