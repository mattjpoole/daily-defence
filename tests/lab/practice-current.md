# The Art of Defence · Practice over 120 matched days

Generator 4 and ruleset 4, seeds 20815–20934. 3886 battles across 2,880 independent histories. See [per-day results](practice-current-days.csv), [Siege comparison](siege-revision.md) and [implementation notes](practice-notes.md).

Every profile plays all six preferences on each day. Overall rates weight preferences equally. Each profile has 720 histories on 120 maps. These are paired simulations, not 720 different days or an estimate of the actual player mix. A perfect defence is also a win. Best retains the most lives within the practice budget.

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| casual | 720 | 520 (72.2%) | 227 (31.5%) | 520 (72.2%) | 227 (31.5%) | 0 |
| competent | 720 | 713 (99.0%) | 530 (73.6%) | 720 (100.0%) | 587 (81.5%) | 57 |
| adaptive | 720 | 720 (100.0%) | 586 (81.4%) | 720 (100.0%) | 682 (94.7%) | 96 |
| expert | 720 | 720 (100.0%) | 595 (82.6%) | 720 (100.0%) | 699 (97.1%) | 104 |

## Practice and targets

| Profile | Win target | Perfect target | First perfect on attempt 1 through 10 | Never perfect | Wins recovered |
|---|---|---|---|---:|---:|
| casual | 60–75% | 5–10% | 227 | 493 | 0 |
| competent | 85–95% | 20–35% | 530 / 37 / 20 | 133 | 7 |
| adaptive | 95–100% | 40–60% | 586 / 69 / 16 / 4 / 7 | 38 | 0 |
| expert | 100–100% | 80–95% | 595 / 50 / 37 / 14 / 2 / 0 / 0 / 1 / 0 / 0 | 21 | 0 |

The bands are reference points. First attempts measure accessibility. Best attempts combine strategy revisions with another chance to execute under different seeded delays and errors. A gain cannot be attributed solely to learning.

## Matched differences

| Compared profiles | First perfect gained | First perfect lost | Best perfect gained | Best perfect lost |
|---|---:|---:|---:|---:|
| competent vs casual | 306 | 3 | 362 | 2 |
| adaptive vs competent | 115 | 59 | 109 | 14 |
| expert vs adaptive | 40 | 31 | 23 | 6 |

## First-attempt behaviour

| Profile | Mean casts | Mean combat moves | Interceptions | Mean damage after moves | Mean unspent gold | Sales | Gold lost to sales |
|---|---:|---:|---:|---:|---:|---:|---:|
| casual | 8.31 | 0.00 | 0 | 0.00 | 209.14 | 0 | 0 |
| competent | 13.33 | 0.55 | 545 | 98.71 | 103.72 | 11 | 165 |
| adaptive | 14.19 | 0.57 | 289 | 36.13 | 77.73 | 0 | 0 |
| expert | 14.56 | 0.60 | 304 | 34.97 | 64.04 | 0 | 0 |

## By preference

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| balanced · casual | 120 | 98 (81.7%) | 43 (35.8%) | 98 (81.7%) | 43 (35.8%) | 0 |
| balanced · competent | 120 | 117 (97.5%) | 79 (65.8%) | 120 (100.0%) | 91 (75.8%) | 12 |
| balanced · adaptive | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 113 (94.2%) | 15 |
| balanced · expert | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 116 (96.7%) | 16 |
| melee · casual | 120 | 63 (52.5%) | 18 (15.0%) | 63 (52.5%) | 18 (15.0%) | 0 |
| melee · competent | 120 | 120 (100.0%) | 97 (80.8%) | 120 (100.0%) | 105 (87.5%) | 8 |
| melee · adaptive | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 114 (95.0%) | 16 |
| melee · expert | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 118 (98.3%) | 20 |
| ballistic · casual | 120 | 79 (65.8%) | 55 (45.8%) | 79 (65.8%) | 55 (45.8%) | 0 |
| ballistic · competent | 120 | 119 (99.2%) | 89 (74.2%) | 120 (100.0%) | 97 (80.8%) | 8 |
| ballistic · adaptive | 120 | 120 (100.0%) | 99 (82.5%) | 120 (100.0%) | 114 (95.0%) | 15 |
| ballistic · expert | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 117 (97.5%) | 19 |
| magic · casual | 120 | 99 (82.5%) | 51 (42.5%) | 99 (82.5%) | 51 (42.5%) | 0 |
| magic · competent | 120 | 120 (100.0%) | 92 (76.7%) | 120 (100.0%) | 103 (85.8%) | 11 |
| magic · adaptive | 120 | 120 (100.0%) | 96 (80.0%) | 120 (100.0%) | 116 (96.7%) | 20 |
| magic · expert | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 116 (96.7%) | 18 |
| reedwatch · casual | 120 | 98 (81.7%) | 43 (35.8%) | 98 (81.7%) | 43 (35.8%) | 0 |
| reedwatch · competent | 120 | 117 (97.5%) | 80 (66.7%) | 120 (100.0%) | 91 (75.8%) | 11 |
| reedwatch · adaptive | 120 | 120 (100.0%) | 97 (80.8%) | 120 (100.0%) | 112 (93.3%) | 15 |
| reedwatch · expert | 120 | 120 (100.0%) | 101 (84.2%) | 120 (100.0%) | 116 (96.7%) | 15 |
| stillwater · casual | 120 | 83 (69.2%) | 17 (14.2%) | 83 (69.2%) | 17 (14.2%) | 0 |
| stillwater · competent | 120 | 120 (100.0%) | 93 (77.5%) | 120 (100.0%) | 100 (83.3%) | 7 |
| stillwater · adaptive | 120 | 120 (100.0%) | 98 (81.7%) | 120 (100.0%) | 113 (94.2%) | 15 |
| stillwater · expert | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 116 (96.7%) | 16 |

## By biome

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| marshlands · casual | 426 | 277 (65.0%) | 81 (19.0%) | 277 (65.0%) | 81 (19.0%) | 0 |
| marshlands · competent | 426 | 419 (98.4%) | 245 (57.5%) | 426 (100.0%) | 299 (70.2%) | 54 |
| marshlands · adaptive | 426 | 426 (100.0%) | 306 (71.8%) | 426 (100.0%) | 388 (91.1%) | 82 |
| marshlands · expert | 426 | 426 (100.0%) | 316 (74.2%) | 426 (100.0%) | 405 (95.1%) | 89 |
| woodland · casual | 294 | 243 (82.7%) | 146 (49.7%) | 243 (82.7%) | 146 (49.7%) | 0 |
| woodland · competent | 294 | 294 (100.0%) | 285 (96.9%) | 294 (100.0%) | 288 (98.0%) | 3 |
| woodland · adaptive | 294 | 294 (100.0%) | 280 (95.2%) | 294 (100.0%) | 294 (100.0%) | 14 |
| woodland · expert | 294 | 294 (100.0%) | 279 (94.9%) | 294 (100.0%) | 294 (100.0%) | 15 |

## By encounter

| Group | Histories | First wins | First perfect | Best wins | Best perfect | New perfect |
|---|---:|---:|---:|---:|---:|---:|
| flood · casual | 84 | 60 (71.4%) | 8 (9.5%) | 60 (71.4%) | 8 (9.5%) | 0 |
| flood · competent | 84 | 83 (98.8%) | 32 (38.1%) | 84 (100.0%) | 49 (58.3%) | 17 |
| flood · adaptive | 84 | 84 (100.0%) | 46 (54.8%) | 84 (100.0%) | 73 (86.9%) | 27 |
| flood · expert | 84 | 84 (100.0%) | 44 (52.4%) | 84 (100.0%) | 78 (92.9%) | 34 |
| mixed · casual | 312 | 257 (82.4%) | 125 (40.1%) | 257 (82.4%) | 125 (40.1%) | 0 |
| mixed · competent | 312 | 312 (100.0%) | 248 (79.5%) | 312 (100.0%) | 268 (85.9%) | 20 |
| mixed · adaptive | 312 | 312 (100.0%) | 251 (80.4%) | 312 (100.0%) | 291 (93.3%) | 40 |
| mixed · expert | 312 | 312 (100.0%) | 263 (84.3%) | 312 (100.0%) | 308 (98.7%) | 45 |
| swarm · casual | 138 | 96 (69.6%) | 51 (37.0%) | 96 (69.6%) | 51 (37.0%) | 0 |
| swarm · competent | 138 | 138 (100.0%) | 136 (98.6%) | 138 (100.0%) | 138 (100.0%) | 2 |
| swarm · adaptive | 138 | 138 (100.0%) | 127 (92.0%) | 138 (100.0%) | 138 (100.0%) | 11 |
| swarm · expert | 138 | 138 (100.0%) | 130 (94.2%) | 138 (100.0%) | 138 (100.0%) | 8 |
| siege · casual | 72 | 28 (38.9%) | 6 (8.3%) | 28 (38.9%) | 6 (8.3%) | 0 |
| siege · competent | 72 | 72 (100.0%) | 27 (37.5%) | 72 (100.0%) | 41 (56.9%) | 14 |
| siege · adaptive | 72 | 72 (100.0%) | 48 (66.7%) | 72 (100.0%) | 66 (91.7%) | 18 |
| siege · expert | 72 | 72 (100.0%) | 50 (69.4%) | 72 (100.0%) | 61 (84.7%) | 11 |
| court · casual | 36 | 15 (41.7%) | 5 (13.9%) | 15 (41.7%) | 5 (13.9%) | 0 |
| court · competent | 36 | 36 (100.0%) | 35 (97.2%) | 36 (100.0%) | 35 (97.2%) | 0 |
| court · adaptive | 36 | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 36 (100.0%) | 0 |
| court · expert | 36 | 36 (100.0%) | 30 (83.3%) | 36 (100.0%) | 36 (100.0%) | 6 |
| raiders · casual | 24 | 23 (95.8%) | 18 (75.0%) | 23 (95.8%) | 18 (75.0%) | 0 |
| raiders · competent | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| raiders · adaptive | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| raiders · expert | 24 | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 24 (100.0%) | 0 |
| legion · casual | 54 | 41 (75.9%) | 14 (25.9%) | 41 (75.9%) | 14 (25.9%) | 0 |
| legion · competent | 54 | 48 (88.9%) | 28 (51.9%) | 54 (100.0%) | 32 (59.3%) | 4 |
| legion · adaptive | 54 | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 0 |
| legion · expert | 54 | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 54 (100.0%) | 0 |
