# The Art of Defence · Practice over 120 matched days

Generator 4 and ruleset 4, seeds 20815–20934. 3859 battles across 2,880 independent histories. See [per-day results](practice-woodland-days.csv), [previous practice study](practice-current.md) and [implementation notes](practice-notes.md).

Every profile plays all six preferences on each day. Overall rates weight preferences equally. Each profile has 720 histories on 120 maps. These are paired simulations, not 720 different days or an estimate of the actual player mix. A perfect defence is also a win. Best retains the most lives within the practice budget.

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| casual | 720 | 494 (68.6%) | 197 (27.4%) | 494 (68.6%) | 197 (27.4%) | 0 |
| competent | 720 | 713 (99.0%) | 517 (71.8%) | 720 (100.0%) | 576 (80.0%) | 59 |
| adaptive | 720 | 720 (100.0%) | 596 (82.8%) | 720 (100.0%) | 682 (94.7%) | 86 |
| expert | 720 | 720 (100.0%) | 610 (84.7%) | 720 (100.0%) | 699 (97.1%) | 89 |

## Woodland compared with the same days on Classic

Families have equal selection weights. Each row compares the same dates before and after the change. All Marshlands and retained Classic histories matched the previous run in every field.

| Layout | Days | Profile | First wins | First perfect | Best perfect |
|---|---:|---|---:|---:|---:|
| All Woodland | 49 | casual | 243 (82.7%) → 217 (73.8%) | 146 (49.7%) → 116 (39.5%) | 146 (49.7%) → 116 (39.5%) |
| All Woodland | 49 | competent | 294 (100.0%) → 294 (100.0%) | 285 (96.9%) → 272 (92.5%) | 288 (98.0%) → 277 (94.2%) |
| All Woodland | 49 | adaptive | 294 (100.0%) → 294 (100.0%) | 280 (95.2%) → 290 (98.6%) | 294 (100.0%) → 294 (100.0%) |
| All Woodland | 49 | expert | 294 (100.0%) → 294 (100.0%) | 279 (94.9%) → 294 (100.0%) | 294 (100.0%) → 294 (100.0%) |
| Classic | 9 | casual | 47 (87.0%) → 47 (87.0%) | 29 (53.7%) → 29 (53.7%) | 29 (53.7%) → 29 (53.7%) |
| Classic | 9 | competent | 54 (100.0%) → 54 (100.0%) | 54 (100.0%) → 54 (100.0%) | 54 (100.0%) → 54 (100.0%) |
| Classic | 9 | adaptive | 54 (100.0%) → 54 (100.0%) | 51 (94.4%) → 51 (94.4%) | 54 (100.0%) → 54 (100.0%) |
| Classic | 9 | expert | 54 (100.0%) → 54 (100.0%) | 54 (100.0%) → 54 (100.0%) | 54 (100.0%) → 54 (100.0%) |
| The Clearing | 20 | casual | 103 (85.8%) → 90 (75.0%) | 62 (51.7%) → 43 (35.8%) | 62 (51.7%) → 43 (35.8%) |
| The Clearing | 20 | competent | 120 (100.0%) → 120 (100.0%) | 119 (99.2%) → 108 (90.0%) | 119 (99.2%) → 110 (91.7%) |
| The Clearing | 20 | adaptive | 120 (100.0%) → 120 (100.0%) | 120 (100.0%) → 119 (99.2%) | 120 (100.0%) → 120 (100.0%) |
| The Clearing | 20 | expert | 120 (100.0%) → 120 (100.0%) | 120 (100.0%) → 120 (100.0%) | 120 (100.0%) → 120 (100.0%) |
| The Forest Edge | 20 | casual | 93 (77.5%) → 80 (66.7%) | 55 (45.8%) → 44 (36.7%) | 55 (45.8%) → 44 (36.7%) |
| The Forest Edge | 20 | competent | 120 (100.0%) → 120 (100.0%) | 112 (93.3%) → 110 (91.7%) | 115 (95.8%) → 113 (94.2%) |
| The Forest Edge | 20 | adaptive | 120 (100.0%) → 120 (100.0%) | 109 (90.8%) → 120 (100.0%) | 120 (100.0%) → 120 (100.0%) |
| The Forest Edge | 20 | expert | 120 (100.0%) → 120 (100.0%) | 105 (87.5%) → 120 (100.0%) | 120 (100.0%) → 120 (100.0%) |

### Competent Woodland first attempts

- Before — all six preferences perfect on 43 of 49 days. Magic preference perfect on 48 of 49 days.
- After — all six preferences perfect on 37 of 49 days. Magic preference perfect on 49 of 49 days.

## Practice and targets

| Profile | Win target | Perfect target | First perfect on attempt 1 through 10 | Never perfect | Wins recovered |
|---|---|---|---|---:|---:|
| casual | 60–75% | 5–10% | 197 | 523 | 0 |
| competent | 85–95% | 20–35% | 517 / 39 / 20 | 144 | 7 |
| adaptive | 95–100% | 40–60% | 596 / 64 / 11 / 4 / 7 | 38 | 0 |
| expert | 100–100% | 80–95% | 610 / 50 / 28 / 8 / 2 / 0 / 0 / 1 / 0 / 0 | 21 | 0 |

The bands are reference points. First attempts measure accessibility. Best attempts combine strategy revisions with another chance to execute under different seeded delays and errors. A gain cannot be attributed solely to learning.

## Matched differences

| Compared profiles | First perfect gained | First perfect lost | Best perfect gained | Best perfect lost |
|---|---:|---:|---:|---:|
| competent vs casual | 330 | 10 | 388 | 9 |
| adaptive vs competent | 129 | 50 | 120 | 14 |
| expert vs adaptive | 39 | 25 | 23 | 6 |

## First-attempt behaviour

| Profile | Mean casts | Mean combat moves | Interceptions | Mean damage after moves | Mean unspent gold | Sales | Gold lost to sales |
|---|---:|---:|---:|---:|---:|---:|---:|
| casual | 8.56 | 0.00 | 0 | 0.00 | 201.44 | 0 | 0 |
| competent | 13.80 | 0.66 | 548 | 103.44 | 104.18 | 11 | 165 |
| adaptive | 14.83 | 0.69 | 334 | 36.29 | 84.02 | 0 | 0 |
| expert | 15.26 | 0.69 | 325 | 35.33 | 71.40 | 0 | 0 |

## By preference

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| balanced · casual | 120 | 93 (77.5%) | 38 (31.7%) | 93 (77.5%) | 38 (31.7%) | 0 |
| balanced · competent | 120 | 117 (97.5%) | 75 (62.5%) | 120 (100.0%) | 88 (73.3%) | 13 |
| balanced · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 113 (94.2%) | 13 |
| balanced · expert | 120 | 120 (100.0%) | 103 (85.8%) | 120 (100.0%) | 116 (96.7%) | 13 |
| melee · casual | 120 | 58 (48.3%) | 17 (14.2%) | 58 (48.3%) | 17 (14.2%) | 0 |
| melee · competent | 120 | 120 (100.0%) | 94 (78.3%) | 120 (100.0%) | 104 (86.7%) | 10 |
| melee · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 114 (95.0%) | 14 |
| melee · expert | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 118 (98.3%) | 18 |
| ballistic · casual | 120 | 78 (65.0%) | 47 (39.2%) | 78 (65.0%) | 47 (39.2%) | 0 |
| ballistic · competent | 120 | 119 (99.2%) | 87 (72.5%) | 120 (100.0%) | 95 (79.2%) | 8 |
| ballistic · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 114 (95.0%) | 14 |
| ballistic · expert | 120 | 120 (100.0%) | 101 (84.2%) | 120 (100.0%) | 117 (97.5%) | 16 |
| magic · casual | 120 | 95 (79.2%) | 36 (30.0%) | 95 (79.2%) | 36 (30.0%) | 0 |
| magic · competent | 120 | 120 (100.0%) | 93 (77.5%) | 120 (100.0%) | 103 (85.8%) | 10 |
| magic · adaptive | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 116 (96.7%) | 18 |
| magic · expert | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 116 (96.7%) | 16 |
| reedwatch · casual | 120 | 93 (77.5%) | 38 (31.7%) | 93 (77.5%) | 38 (31.7%) | 0 |
| reedwatch · competent | 120 | 117 (97.5%) | 76 (63.3%) | 120 (100.0%) | 88 (73.3%) | 12 |
| reedwatch · adaptive | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 112 (93.3%) | 14 |
| reedwatch · expert | 120 | 120 (100.0%) | 103 (85.8%) | 120 (100.0%) | 116 (96.7%) | 13 |
| stillwater · casual | 120 | 77 (64.2%) | 21 (17.5%) | 77 (64.2%) | 21 (17.5%) | 0 |
| stillwater · competent | 120 | 120 (100.0%) | 92 (76.7%) | 120 (100.0%) | 98 (81.7%) | 6 |
| stillwater · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 113 (94.2%) | 13 |
| stillwater · expert | 120 | 120 (100.0%) | 103 (85.8%) | 120 (100.0%) | 116 (96.7%) | 13 |

## By biome

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| marshlands · casual | 426 | 277 (65.0%) | 81 (19.0%) | 277 (65.0%) | 81 (19.0%) | 0 |
| marshlands · competent | 426 | 419 (98.4%) | 245 (57.5%) | 426 (100.0%) | 299 (70.2%) | 54 |
| marshlands · adaptive | 426 | 426 (100.0%) | 306 (71.8%) | 426 (100.0%) | 388 (91.1%) | 82 |
| marshlands · expert | 426 | 426 (100.0%) | 316 (74.2%) | 426 (100.0%) | 405 (95.1%) | 89 |
| woodland · casual | 294 | 217 (73.8%) | 116 (39.5%) | 217 (73.8%) | 116 (39.5%) | 0 |
| woodland · competent | 294 | 294 (100.0%) | 272 (92.5%) | 294 (100.0%) | 277 (94.2%) | 5 |
| woodland · adaptive | 294 | 294 (100.0%) | 290 (98.6%) | 294 (100.0%) | 294 (100.0%) | 4 |
| woodland · expert | 294 | 294 (100.0%) | 294 (100.0%) | 294 (100.0%) | 294 (100.0%) | 0 |

## By encounter

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| flood · casual | 84 | 60 (71.4%) | 8 (9.5%) | 60 (71.4%) | 8 (9.5%) | 0 |
| flood · competent | 84 | 83 (98.8%) | 32 (38.1%) | 84 (100.0%) | 49 (58.3%) | 17 |
| flood · adaptive | 84 | 84 (100.0%) | 46 (54.8%) | 84 (100.0%) | 73 (86.9%) | 27 |
| flood · expert | 84 | 84 (100.0%) | 44 (52.4%) | 84 (100.0%) | 78 (92.9%) | 34 |
| mixed · casual | 312 | 252 (80.8%) | 120 (38.5%) | 252 (80.8%) | 120 (38.5%) | 0 |
| mixed · competent | 312 | 312 (100.0%) | 239 (76.6%) | 312 (100.0%) | 259 (83.0%) | 20 |
| mixed · adaptive | 312 | 312 (100.0%) | 250 (80.1%) | 312 (100.0%) | 291 (93.3%) | 41 |
| mixed · expert | 312 | 312 (100.0%) | 263 (84.3%) | 312 (100.0%) | 308 (98.7%) | 45 |
| swarm · casual | 138 | 85 (61.6%) | 36 (26.1%) | 85 (61.6%) | 36 (26.1%) | 0 |
| swarm · competent | 138 | 138 (100.0%) | 136 (98.6%) | 138 (100.0%) | 138 (100.0%) | 2 |
| swarm · adaptive | 138 | 138 (100.0%) | 133 (96.4%) | 138 (100.0%) | 138 (100.0%) | 5 |
| swarm · expert | 138 | 138 (100.0%) | 136 (98.6%) | 138 (100.0%) | 138 (100.0%) | 2 |
| siege · casual | 72 | 25 (34.7%) | 5 (6.9%) | 25 (34.7%) | 5 (6.9%) | 0 |
| siege · competent | 72 | 72 (100.0%) | 27 (37.5%) | 72 (100.0%) | 41 (56.9%) | 14 |
| siege · adaptive | 72 | 72 (100.0%) | 53 (73.6%) | 72 (100.0%) | 66 (91.7%) | 13 |
| siege · expert | 72 | 72 (100.0%) | 53 (73.6%) | 72 (100.0%) | 61 (84.7%) | 8 |
| court · casual | 36 | 8 (22.2%) | 2 (5.6%) | 8 (22.2%) | 2 (5.6%) | 0 |
| court · competent | 36 | 36 (100.0%) | 31 (86.1%) | 36 (100.0%) | 33 (91.7%) | 2 |
| court · adaptive | 36 | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 0 |
| court · expert | 36 | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 0 |
| raiders · casual | 24 | 23 (95.8%) | 12 (50.0%) | 23 (95.8%) | 12 (50.0%) | 0 |
| raiders · competent | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| raiders · adaptive | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| raiders · expert | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| legion · casual | 54 | 41 (75.9%) | 14 (25.9%) | 41 (75.9%) | 14 (25.9%) | 0 |
| legion · competent | 54 | 48 (88.9%) | 28 (51.9%) | 54 (100.0%) | 32 (59.3%) | 4 |
| legion · adaptive | 54 | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 0 |
| legion · expert | 54 | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 0 |
