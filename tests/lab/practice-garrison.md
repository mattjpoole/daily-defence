# The Art of Defence · Fresh 120 days

Generator and ruleset v4, days 21055–21174. Woodland uses 25% Mixed. Each Garrison soldier can take a turn against an isolated enemy. These dates differ from the [matched Garrison experiment](garrison.md), so differences between reports cannot isolate the effect of that rule.

3510 practice battles across 2,880 histories plus 1080 additional first attempts. Each profile uses six equally weighted preferences on each map. Best retains the most lives within the attempt limit, stopping at perfection. These are simulated players. The [reference bands](simulator.md) have no agreed first or best attempt requirement.

| Profile | Attempts | Win target | Perfect target | First wins | First perfect | Best wins | Best perfect |
|---|---|---|---|---|---|---|---|
| casual | 1 | 60–75% | 5–10% | 65.6% | 24.9% | 65.6% | 24.9% |
| competent | 3 | 85–95% | 20–35% | 99.6% | 78.6% | 100.0% | 85.6% |
| adaptive | 5 | 95–100% | 40–60% | 100.0% | 84.4% | 100.0% | 97.4% |
| expert | 10 | 100–100% | 80–95% | 100.0% | 89.9% | 100.0% | 99.4% |

## Strategy diversity

Competent, four matched execution seeds per date. Each starting preference can adapt during play. Any uses the best outcome in hindsight for that date and seed. All three requires perfection with all three preferences.

| Biome | Days | Magic | Ballistic | Melee | Best single | Any | All three |
|---|---|---|---|---|---|---|---|
| Targets | — | — | — | — | 65–80% | 95–100% | 25–40% |
| All | 120 | 83.1% | 79.8% | 85.2% | 85.2% | 95.6% | 67.3% |
| woodland | 47 | 98.9% | 88.3% | 89.4% | 98.9% | 99.5% | 81.9% |
| marshlands | 73 | 72.9% | 74.3% | 82.5% | 82.5% | 93.2% | 57.9% |

## Variation by day

Counts below use all six preferences per profile. A day with no recorded perfect defence could still have a solution.

| Profile | First wins with all six | First perfect with none | First perfect with all six | No perfect after practice |
|---|---|---|---|---|
| casual | 23 | 43 | 1 | 43 |
| competent | 118 | 4 | 64 | 3 |
| adaptive | 120 | 15 | 99 | 2 |
| expert | 120 | 10 | 105 | 0 |

Days with no perfect result across the 24 practice histories per day — none.

## Results by biome

| Group | Histories | First wins | First perfect | Best wins | Best perfect |
|---|---|---|---|---|---|
| woodland · casual | 282 | 173 (61.3%) | 86 (30.5%) | 173 (61.3%) | 86 (30.5%) |
| woodland · competent | 282 | 282 (100.0%) | 266 (94.3%) | 282 (100.0%) | 275 (97.5%) |
| woodland · adaptive | 282 | 282 (100.0%) | 276 (97.9%) | 282 (100.0%) | 282 (100.0%) |
| woodland · expert | 282 | 282 (100.0%) | 276 (97.9%) | 282 (100.0%) | 282 (100.0%) |
| marshlands · casual | 438 | 299 (68.3%) | 93 (21.2%) | 299 (68.3%) | 93 (21.2%) |
| marshlands · competent | 438 | 435 (99.3%) | 300 (68.5%) | 438 (100.0%) | 341 (77.9%) |
| marshlands · adaptive | 438 | 438 (100.0%) | 332 (75.8%) | 438 (100.0%) | 419 (95.7%) |
| marshlands · expert | 438 | 438 (100.0%) | 371 (84.7%) | 438 (100.0%) | 434 (99.1%) |

## Results by encounter

| Group | Histories | First wins | First perfect | Best wins | Best perfect |
|---|---|---|---|---|---|
| raiders · casual | 60 | 22 (36.7%) | 8 (13.3%) | 22 (36.7%) | 8 (13.3%) |
| raiders · competent | 60 | 60 (100.0%) | 56 (93.3%) | 60 (100.0%) | 57 (95.0%) |
| raiders · adaptive | 60 | 60 (100.0%) | 60 (100.0%) | 60 (100.0%) | 60 (100.0%) |
| raiders · expert | 60 | 60 (100.0%) | 60 (100.0%) | 60 (100.0%) | 60 (100.0%) |
| legion · casual | 78 | 60 (76.9%) | 20 (25.6%) | 60 (76.9%) | 20 (25.6%) |
| legion · competent | 78 | 77 (98.7%) | 49 (62.8%) | 78 (100.0%) | 56 (71.8%) |
| legion · adaptive | 78 | 78 (100.0%) | 78 (100.0%) | 78 (100.0%) | 78 (100.0%) |
| legion · expert | 78 | 78 (100.0%) | 78 (100.0%) | 78 (100.0%) | 78 (100.0%) |
| mixed · casual | 162 | 130 (80.2%) | 55 (34.0%) | 130 (80.2%) | 55 (34.0%) |
| mixed · competent | 162 | 160 (98.8%) | 128 (79.0%) | 162 (100.0%) | 141 (87.0%) |
| mixed · adaptive | 162 | 162 (100.0%) | 123 (75.9%) | 162 (100.0%) | 159 (98.1%) |
| mixed · expert | 162 | 162 (100.0%) | 137 (84.6%) | 162 (100.0%) | 159 (98.1%) |
| swarm · casual | 168 | 101 (60.1%) | 42 (25.0%) | 101 (60.1%) | 42 (25.0%) |
| swarm · competent | 168 | 168 (100.0%) | 154 (91.7%) | 168 (100.0%) | 159 (94.6%) |
| swarm · adaptive | 168 | 168 (100.0%) | 136 (81.0%) | 168 (100.0%) | 162 (96.4%) |
| swarm · expert | 168 | 168 (100.0%) | 155 (92.3%) | 168 (100.0%) | 168 (100.0%) |
| siege · casual | 126 | 89 (70.6%) | 35 (27.8%) | 89 (70.6%) | 35 (27.8%) |
| siege · competent | 126 | 126 (100.0%) | 86 (68.3%) | 126 (100.0%) | 100 (79.4%) |
| siege · adaptive | 126 | 126 (100.0%) | 98 (77.8%) | 126 (100.0%) | 120 (95.2%) |
| siege · expert | 126 | 126 (100.0%) | 108 (85.7%) | 126 (100.0%) | 125 (99.2%) |
| court · casual | 48 | 14 (29.2%) | 5 (10.4%) | 14 (29.2%) | 5 (10.4%) |
| court · competent | 48 | 48 (100.0%) | 43 (89.6%) | 48 (100.0%) | 46 (95.8%) |
| court · adaptive | 48 | 48 (100.0%) | 48 (100.0%) | 48 (100.0%) | 48 (100.0%) |
| court · expert | 48 | 48 (100.0%) | 48 (100.0%) | 48 (100.0%) | 48 (100.0%) |
| flood · casual | 78 | 56 (71.8%) | 14 (17.9%) | 56 (71.8%) | 14 (17.9%) |
| flood · competent | 78 | 78 (100.0%) | 50 (64.1%) | 78 (100.0%) | 57 (73.1%) |
| flood · adaptive | 78 | 78 (100.0%) | 65 (83.3%) | 78 (100.0%) | 74 (94.9%) |
| flood · expert | 78 | 78 (100.0%) | 61 (78.2%) | 78 (100.0%) | 78 (100.0%) |

## Results by preference

| Group | Histories | First wins | First perfect | Best wins | Best perfect |
|---|---|---|---|---|---|
| balanced · casual | 120 | 86 (71.7%) | 28 (23.3%) | 86 (71.7%) | 28 (23.3%) |
| balanced · competent | 120 | 118 (98.3%) | 85 (70.8%) | 120 (100.0%) | 94 (78.3%) |
| balanced · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 116 (96.7%) |
| balanced · expert | 120 | 120 (100.0%) | 107 (89.2%) | 120 (100.0%) | 119 (99.2%) |
| melee · casual | 120 | 57 (47.5%) | 20 (16.7%) | 57 (47.5%) | 20 (16.7%) |
| melee · competent | 120 | 120 (100.0%) | 102 (85.0%) | 120 (100.0%) | 112 (93.3%) |
| melee · adaptive | 120 | 120 (100.0%) | 103 (85.8%) | 120 (100.0%) | 118 (98.3%) |
| melee · expert | 120 | 120 (100.0%) | 109 (90.8%) | 120 (100.0%) | 120 (100.0%) |
| ballistic · casual | 120 | 82 (68.3%) | 45 (37.5%) | 82 (68.3%) | 45 (37.5%) |
| ballistic · competent | 120 | 120 (100.0%) | 96 (80.0%) | 120 (100.0%) | 107 (89.2%) |
| ballistic · adaptive | 120 | 120 (100.0%) | 102 (85.0%) | 120 (100.0%) | 118 (98.3%) |
| ballistic · expert | 120 | 120 (100.0%) | 109 (90.8%) | 120 (100.0%) | 120 (100.0%) |
| magic · casual | 120 | 92 (76.7%) | 40 (33.3%) | 92 (76.7%) | 40 (33.3%) |
| magic · competent | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 106 (88.3%) |
| magic · adaptive | 120 | 120 (100.0%) | 102 (85.0%) | 120 (100.0%) | 117 (97.5%) |
| magic · expert | 120 | 120 (100.0%) | 107 (89.2%) | 120 (100.0%) | 120 (100.0%) |
| reedwatch · casual | 120 | 86 (71.7%) | 28 (23.3%) | 86 (71.7%) | 28 (23.3%) |
| reedwatch · competent | 120 | 119 (99.2%) | 86 (71.7%) | 120 (100.0%) | 93 (77.5%) |
| reedwatch · adaptive | 120 | 120 (100.0%) | 101 (84.2%) | 120 (100.0%) | 116 (96.7%) |
| reedwatch · expert | 120 | 120 (100.0%) | 108 (90.0%) | 120 (100.0%) | 118 (98.3%) |
| stillwater · casual | 120 | 69 (57.5%) | 18 (15.0%) | 69 (57.5%) | 18 (15.0%) |
| stillwater · competent | 120 | 120 (100.0%) | 97 (80.8%) | 120 (100.0%) | 104 (86.7%) |
| stillwater · adaptive | 120 | 120 (100.0%) | 100 (83.3%) | 120 (100.0%) | 116 (96.7%) |
| stillwater · expert | 120 | 120 (100.0%) | 107 (89.2%) | 120 (100.0%) | 119 (99.2%) |

[Practice histories](practice-garrison-days.csv) · [Additional executions](practice-garrison-repeat.csv) · [Run instructions](practice-notes.md)
