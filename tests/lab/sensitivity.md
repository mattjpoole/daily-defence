# How much do the profile rules affect the results?

First attempts on the same 120 v4 days, seeds 20815–20934, with six equally weighted preferences per day. Each row compares 720 battles. The same map, preference and player seed are used within each pair. All 1,440 baseline lives, gold balances and cast counts match the [practice study](practice.md).

These are sensitivity tests of decisions encoded in the simulator. A changed decision can alter targeting, buying opportunities and which random draws are used later. Gains and losses compare the same day and preference. Six preferences on one day share the same battlefield.

## Casual purchasing

Gains and losses below are relative to the original one-purchase cap. Current Casual keeps buying during breaks while the intended action is affordable and preparation time remains. During combat it still reacts only to lost lives for purchases. The last variant retains the original cap and adds delayed combat purchases as funds become available. All retain the same two opening builds, placement, build priorities, skills, casting, hero movement and reaction settings.

| Policy | Win | Perfect | Wins gained / lost | Mean purchases | In combat | Gold at finish | Reached W5 | Mean gold entering W5 | Next purchase affordable at W5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original one-per-break cap | 29.4% | 1.7% | 0 / 0 | 7.5 | 1.7 | 345.7 | 598 | 290.0 | 99.8% |
| Current (multiple purchases in breaks) | 72.2% | 31.5% | 308 / 0 | 11.6 | 0.6 | 209.1 | 663 | 23.2 | 0.0% |
| Original cap plus affordability trigger | 76.0% | 39.7% | 335 / 0 | 13.0 | 7.3 | 158.4 | 681 | 90.7 | 60.8% |

Wave five figures use only battles reaching that wave. Gold at finish includes rewards earned during the final wave. The start figure is taken after purchases and before spawning.

## Competent decisions

Each row changes a single policy from the published model. Nearest sites uses Casual tower placement. Favourite squad uses the preferred hero and spells regardless of briefing, leaving tower and spell execution rules intact. Removing spells or skills entirely tests dependence on those tools. These extremes are diagnostic controls.

| Policy | Win | Perfect | Perfect gained / lost | Mean casts | Combat purchases | Mean lives |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Published | 99.0% | 73.6% | 0 / 0 | 13.3 | 8.4 | 9.1 |
| Buy only during preparation | 98.5% | 69.4% | 18 / 48 | 13.8 | 0.0 | 8.8 |
| No casting | 74.7% | 37.2% | 1 / 263 | 0.0 | 8.1 | 5.8 |
| No skill points | 91.0% | 54.9% | 4 / 139 | 14.7 | 8.4 | 7.4 |
| Nearest entry sites | 99.7% | 74.3% | 42 / 37 | 12.7 | 8.4 | 9.1 |
| Favourite squad | 99.3% | 76.0% | 47 / 30 | 12.6 | 8.5 | 9.1 |

## Competent first-attempt perfection by encounter

| Encounter | Days | Published | Prep buying only | No spells | No skills | Nearest sites | Favourite squad |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| flood | 14 | 38.1% | 29.8% | 10.7% | 9.5% | 38.1% | 46.4% |
| mixed | 52 | 79.5% | 75.0% | 41.7% | 61.5% | 76.9% | 78.5% |
| swarm | 23 | 98.6% | 97.1% | 77.5% | 90.6% | 98.6% | 95.7% |
| siege | 12 | 37.5% | 34.7% | 16.7% | 18.1% | 48.6% | 45.8% |
| court | 6 | 97.2% | 88.9% | 2.8% | 55.6% | 100.0% | 97.2% |
| raiders | 4 | 100.0% | 100.0% | 25.0% | 100.0% | 100.0% | 100.0% |
| legion | 9 | 51.9% | 48.1% | 5.6% | 24.1% | 59.3% | 72.2% |

## How consistent are perfect defences across preferences?

Each day counts once. All six refers to starting preferences. The Competent profile may converge on the same squad and purchases from different starting preferences.

| Encounter | All six perfect | Some perfect | None perfect | All six perfect without spells |
| --- | ---: | ---: | ---: | ---: |
| flood | 1 | 10 | 3 | 0 |
| mixed | 30 | 20 | 2 | 6 |
| swarm | 22 | 1 | 0 | 12 |
| siege | 1 | 7 | 4 | 1 |
| court | 5 | 1 | 0 | 0 |
| raiders | 4 | 0 | 0 | 0 |
| legion | 2 | 7 | 0 | 0 |

## When did the first leak happen?

| Policy | Wave 1 | Wave 2 | Wave 3 | Wave 4 | Wave 5 | Never |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| casual · Current (multiple purchases in breaks) | 32 | 58 | 95 | 82 | 226 | 227 |
| competent · Published | 0 | 0 | 0 | 15 | 175 | 530 |
| competent · No casting | 10 | 8 | 26 | 101 | 307 | 268 |
| competent · No skill points | 0 | 0 | 6 | 85 | 234 | 395 |
| competent · Buy only during preparation | 0 | 0 | 6 | 30 | 184 | 500 |

## Threats and damage

Wave five is measured directly from each generated encounter once. The weakness columns weight each enemy by scaled maximum health, including elites. Spell damage is the share of actual health removed across the whole Competent baseline, excluding overkill.

| Encounter | Mean HP | Nominal spawn span (s) | Weak to melee | Weak to ballistic | Weak to magic | Spell damage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| flood | 7715.6 | 19.3 | 78.6% | 7.7% | 13.7% | 25.1% |
| mixed | 9216.0 | 28.8 | 14.1% | 44.8% | 41.0% | 25.7% |
| swarm | 7860.0 | 16.1 | 3.5% | 85.1% | 11.4% | 26.3% |
| siege | 10155.7 | 26.6 | 4.9% | 44.9% | 50.2% | 24.3% |
| court | 8177.0 | 13.4 | 6.6% | 89.4% | 4.0% | 47.4% |
| raiders | 7379.5 | 16.0 | 5.8% | 85.0% | 9.2% | 48.2% |
| legion | 11769.3 | 16.2 | 2.4% | 6.2% | 91.4% | 33.7% |

## Night Swarm by preference

| Preference | Days | Published perfect | No spells perfect | Favourite squad perfect | Favourite squad wins |
| --- | ---: | ---: | ---: | ---: | ---: |
| balanced | 23 | 23 | 16 | 22 | 23 |
| melee | 23 | 22 | 21 | 21 | 23 |
| ballistic | 23 | 22 | 21 | 22 | 23 |
| magic | 23 | 23 | 17 | 23 | 23 |
| reedwatch | 23 | 23 | 17 | 22 | 23 |
| stillwater | 23 | 23 | 15 | 22 | 23 |

## Withholding one spell

Only Competent squads already carrying Volley on the three ballistic-heavy encounters are included. Each keeps the same squad, with one spell left unused for the corresponding trial. Damage is the average actual damage over all five waves in the full baseline. Both, Volley only and Other only count perfect defences.

| Encounter | Pairs | Both | Volley only | Other only | Volley damage | Other spell damage | Archer damage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| swarm | 138 | 136 | 134 | 125 | 2598.0 | 1593.8 | 5303.6 |
| court | 30 | 29 | 26 | 0 | 6851.3 | 1792.3 | 4113.3 |
| raiders | 20 | 20 | 20 | 17 | 6384.3 | 1632.6 | 3386.3 |

Run `node tests/lab/sensitivity.cjs`, `node tests/lab/volley-check.cjs` and `node tests/lab/sensitivity-report.cjs` from the repository root. [All paired results](sensitivity-days.csv) and [single-spell comparisons](volley-check.csv).
