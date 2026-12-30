# The Art of Defence · Practice over 120 matched days

Generator 4 and ruleset 4, seeds 20815–20934. 3935 battles across 2,880 independent histories. See [per-day results](practice-goblin-days.csv), [previous practice study](practice-woodland.md) and [implementation notes](practice-notes.md).

Every profile plays all six preferences on each day. Overall rates weight preferences equally. Each profile has 720 histories on 120 maps. These are paired simulations, not 720 different days or an estimate of the actual player mix. A perfect defence is also a win. Best retains the most lives within the practice budget.

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| casual | 720 | 472 (65.6%) | 179 (24.9%) | 472 (65.6%) | 179 (24.9%) | 0 |
| competent | 720 | 711 (98.8%) | 500 (69.4%) | 720 (100.0%) | 569 (79.0%) | 69 |
| adaptive | 720 | 720 (100.0%) | 596 (82.8%) | 720 (100.0%) | 681 (94.6%) | 85 |
| expert | 720 | 720 (100.0%) | 599 (83.2%) | 720 (100.0%) | 699 (97.1%) | 100 |

## Goblin change · 49 HP and 18 speed → 58 HP and 24 speed

Chieftains retain double health. All 1,512 histories on the 63 days without Goblins matched the previous run in every recorded field. See the [parameter trials](goblin-grid.md) and [three-day follow-up](goblin-practice.md).

| Profile | First wins | First perfect | Best wins | Best perfect |
|---|---:|---:|---:|---:|
| casual | 68.6% → 65.6% | 27.4% → 24.9% | 68.6% → 65.6% | 27.4% → 24.9% |
| competent | 99.0% → 98.8% | 71.8% → 69.4% | 100.0% → 100.0% | 80.0% → 79.0% |
| adaptive | 100.0% → 100.0% | 82.8% → 82.8% | 100.0% → 100.0% | 94.7% → 94.6% |
| expert | 100.0% → 100.0% | 84.7% → 83.2% | 100.0% → 100.0% | 97.1% → 97.1% |

## Strategy diversity

Compare Magic, Ballistic and Melee starting preferences under Competent play. The first attempts above supply one execution per day. [Three additional executions](practice-goblin-repeat.csv) bring the sample to 480 matched cases across 120 days. Best single is the highest rate for one preference across the group. Any is an upper bound from choosing the best of the three in hindsight. All three counts cases where every preference was perfect.

| Group | Cases | Magic | Ballistic | Melee | Best single | Any | All three |
|---|---:|---:|---:|---:|---:|---:|---:|
| Target | — | — | — | — | 65–80% | 95–100% | 25–40% |
| All before | 480 | 79.0% | 72.7% | 80.0% | 80.0% | 91.5% | 63.3% |
| All after | 480 | 77.1% | 70.8% | 77.1% | 77.1% | 90.2% | 59.0% |
| woodland before | 196 | 99.0% | 92.3% | 90.3% | 99.0% | 100.0% | 85.7% |
| woodland after | 196 | 94.9% | 88.3% | 84.2% | 94.9% | 98.0% | 76.5% |
| marshlands before | 284 | 65.1% | 59.2% | 72.9% | 72.9% | 85.6% | 47.9% |
| marshlands after | 284 | 64.8% | 58.8% | 72.2% | 72.2% | 84.9% | 46.8% |

## Practice and targets

| Profile | Win target | Perfect target | First perfect on attempt 1 through 10 | Never perfect | Wins recovered |
|---|---|---|---|---:|---:|
| casual | 60–75% | 5–10% | 179 | 541 | 0 |
| competent | 85–95% | 20–35% | 500 / 46 / 23 | 151 | 9 |
| adaptive | 95–100% | 40–60% | 596 / 57 / 17 / 4 / 7 | 39 | 0 |
| expert | 100–100% | 80–95% | 599 / 53 / 30 / 8 / 3 / 1 / 4 / 1 / 0 / 0 | 21 | 0 |

The bands are reference points. First attempts measure accessibility. Best attempts combine strategy revisions with another chance to execute under different seeded delays and errors. A gain cannot be attributed solely to learning.

## Matched differences

| Compared profiles | First perfect gained | First perfect lost | Best perfect gained | Best perfect lost |
|---|---:|---:|---:|---:|
| competent vs casual | 332 | 11 | 399 | 9 |
| adaptive vs competent | 142 | 46 | 126 | 14 |
| expert vs adaptive | 31 | 28 | 24 | 6 |

## First-attempt behaviour

| Profile | Mean casts | Mean combat moves | Interceptions | Mean damage after moves | Mean unspent gold | Sales | Gold lost to sales |
|---|---:|---:|---:|---:|---:|---:|---:|
| casual | 8.62 | 0.00 | 0 | 0.00 | 197.49 | 0 | 0 |
| competent | 13.90 | 0.69 | 542 | 102.35 | 103.05 | 9 | 135 |
| adaptive | 14.83 | 0.70 | 324 | 34.39 | 74.54 | 0 | 0 |
| expert | 15.33 | 0.72 | 307 | 34.48 | 64.27 | 0 | 0 |

## By preference

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| balanced · casual | 120 | 90 (75.0%) | 33 (27.5%) | 90 (75.0%) | 33 (27.5%) | 0 |
| balanced · competent | 120 | 116 (96.7%) | 73 (60.8%) | 120 (100.0%) | 86 (71.7%) | 13 |
| balanced · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 113 (94.2%) | 13 |
| balanced · expert | 120 | 120 (100.0%) | 101 (84.2%) | 120 (100.0%) | 116 (96.7%) | 15 |
| melee · casual | 120 | 55 (45.8%) | 13 (10.8%) | 55 (45.8%) | 13 (10.8%) | 0 |
| melee · competent | 120 | 120 (100.0%) | 90 (75.0%) | 120 (100.0%) | 101 (84.2%) | 11 |
| melee · adaptive | 120 | 120 (100.0%) | 99 (82.5%) | 120 (100.0%) | 113 (94.2%) | 14 |
| melee · expert | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 118 (98.3%) | 20 |
| ballistic · casual | 120 | 75 (62.5%) | 47 (39.2%) | 75 (62.5%) | 47 (39.2%) | 0 |
| ballistic · competent | 120 | 119 (99.2%) | 82 (68.3%) | 120 (100.0%) | 95 (79.2%) | 13 |
| ballistic · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 114 (95.0%) | 14 |
| ballistic · expert | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 117 (97.5%) | 19 |
| magic · casual | 120 | 90 (75.0%) | 33 (27.5%) | 90 (75.0%) | 33 (27.5%) | 0 |
| magic · competent | 120 | 120 (100.0%) | 89 (74.2%) | 120 (100.0%) | 103 (85.8%) | 14 |
| magic · adaptive | 120 | 120 (100.0%) | 99 (82.5%) | 120 (100.0%) | 116 (96.7%) | 17 |
| magic · expert | 120 | 120 (100.0%) | 99 (82.5%) | 120 (100.0%) | 116 (96.7%) | 17 |
| reedwatch · casual | 120 | 90 (75.0%) | 33 (27.5%) | 90 (75.0%) | 33 (27.5%) | 0 |
| reedwatch · competent | 120 | 116 (96.7%) | 74 (61.7%) | 120 (100.0%) | 86 (71.7%) | 12 |
| reedwatch · adaptive | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 112 (93.3%) | 14 |
| reedwatch · expert | 120 | 120 (100.0%) | 101 (84.2%) | 120 (100.0%) | 116 (96.7%) | 15 |
| stillwater · casual | 120 | 72 (60.0%) | 20 (16.7%) | 72 (60.0%) | 20 (16.7%) | 0 |
| stillwater · competent | 120 | 120 (100.0%) | 92 (76.7%) | 120 (100.0%) | 98 (81.7%) | 6 |
| stillwater · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 113 (94.2%) | 13 |
| stillwater · expert | 120 | 120 (100.0%) | 102 (85.0%) | 120 (100.0%) | 116 (96.7%) | 14 |

## By biome

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| marshlands · casual | 426 | 272 (63.8%) | 77 (18.1%) | 272 (63.8%) | 77 (18.1%) | 0 |
| marshlands · competent | 426 | 419 (98.4%) | 242 (56.8%) | 426 (100.0%) | 297 (69.7%) | 55 |
| marshlands · adaptive | 426 | 426 (100.0%) | 304 (71.4%) | 426 (100.0%) | 387 (90.8%) | 83 |
| marshlands · expert | 426 | 426 (100.0%) | 310 (72.8%) | 426 (100.0%) | 405 (95.1%) | 95 |
| woodland · casual | 294 | 200 (68.0%) | 102 (34.7%) | 200 (68.0%) | 102 (34.7%) | 0 |
| woodland · competent | 294 | 292 (99.3%) | 258 (87.8%) | 294 (100.0%) | 272 (92.5%) | 14 |
| woodland · adaptive | 294 | 294 (100.0%) | 292 (99.3%) | 294 (100.0%) | 294 (100.0%) | 2 |
| woodland · expert | 294 | 294 (100.0%) | 289 (98.3%) | 294 (100.0%) | 294 (100.0%) | 5 |

## By encounter

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| flood · casual | 84 | 60 (71.4%) | 8 (9.5%) | 60 (71.4%) | 8 (9.5%) | 0 |
| flood · competent | 84 | 83 (98.8%) | 31 (36.9%) | 84 (100.0%) | 49 (58.3%) | 18 |
| flood · adaptive | 84 | 84 (100.0%) | 46 (54.8%) | 84 (100.0%) | 73 (86.9%) | 27 |
| flood · expert | 84 | 84 (100.0%) | 44 (52.4%) | 84 (100.0%) | 78 (92.9%) | 34 |
| mixed · casual | 312 | 249 (79.8%) | 109 (34.9%) | 249 (79.8%) | 109 (34.9%) | 0 |
| mixed · competent | 312 | 310 (99.4%) | 230 (73.7%) | 312 (100.0%) | 254 (81.4%) | 24 |
| mixed · adaptive | 312 | 312 (100.0%) | 249 (79.8%) | 312 (100.0%) | 290 (92.9%) | 41 |
| mixed · expert | 312 | 312 (100.0%) | 254 (81.4%) | 312 (100.0%) | 308 (98.7%) | 54 |
| swarm · casual | 138 | 80 (58.0%) | 39 (28.3%) | 80 (58.0%) | 39 (28.3%) | 0 |
| swarm · competent | 138 | 138 (100.0%) | 136 (98.6%) | 138 (100.0%) | 138 (100.0%) | 2 |
| swarm · adaptive | 138 | 138 (100.0%) | 134 (97.1%) | 138 (100.0%) | 138 (100.0%) | 4 |
| swarm · expert | 138 | 138 (100.0%) | 134 (97.1%) | 138 (100.0%) | 138 (100.0%) | 4 |
| siege · casual | 72 | 23 (31.9%) | 4 (5.6%) | 23 (31.9%) | 4 (5.6%) | 0 |
| siege · competent | 72 | 72 (100.0%) | 22 (30.6%) | 72 (100.0%) | 40 (55.6%) | 18 |
| siege · adaptive | 72 | 72 (100.0%) | 53 (73.6%) | 72 (100.0%) | 66 (91.7%) | 13 |
| siege · expert | 72 | 72 (100.0%) | 53 (73.6%) | 72 (100.0%) | 61 (84.7%) | 8 |
| court · casual | 36 | 8 (22.2%) | 1 (2.8%) | 8 (22.2%) | 1 (2.8%) | 0 |
| court · competent | 36 | 36 (100.0%) | 30 (83.3%) | 36 (100.0%) | 33 (91.7%) | 3 |
| court · adaptive | 36 | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 0 |
| court · expert | 36 | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 0 |
| raiders · casual | 24 | 12 (50.0%) | 4 (16.7%) | 12 (50.0%) | 4 (16.7%) | 0 |
| raiders · competent | 24 | 24 (100.0%) | 22 (91.7%) | 24 (100.0%) | 23 (95.8%) | 1 |
| raiders · adaptive | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| raiders · expert | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| legion · casual | 54 | 40 (74.1%) | 14 (25.9%) | 40 (74.1%) | 14 (25.9%) | 0 |
| legion · competent | 54 | 48 (88.9%) | 29 (53.7%) | 54 (100.0%) | 32 (59.3%) | 3 |
| legion · adaptive | 54 | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 0 |
| legion · expert | 54 | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 0 |
