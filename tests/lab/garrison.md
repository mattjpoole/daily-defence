# Garrison handovers on 120 days

V4, days 20815–20934. Each case uses the same map, waves, starting preference and random seed across all four rules. All 2,880 ordinary first attempts under the current rule match the previous results for this schedule. These are simulated first attempts. The six preferences per profile are equally weighted, so the rates do not estimate the player population.

Each duel still lasts up to three seconds. Soldiers walk into position and only one can claim a given enemy at once. Bats remain immune. Current allows one duel per Garrison per enemy. The alternatives allow each soldier one duel per enemy. Priority is checked when acquiring a target.

- **Alone** requires no other living enemy in range, including Bats or enemies already held.
- **Other targets first** prioritises available enemies this Garrison has yet to fight, then allows a handover.
- **Front enemy first** picks the furthest eligible enemy along the road even if a fresh target is available.

Better and worse count paired changes in remaining lives. Perfect gains and losses count crossings of the ten-life threshold. Ogre repeats include War Chiefs.

## All ordinary first attempts (2880 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 89.8% | 62.3% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 90.8% | 65.9% | 213 | 48 | 112 | 7 | 6477 | 2306 | 485 |
| Other targets first | 90.9% | 65.9% | 267 | 71 | 121 | 15 | 8685 | 2476 | 665 |
| Front enemy first | 90.7% | 65.9% | 313 | 119 | 137 | 33 | 10447 | 2640 | 651 |

## casual (720 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 60.3% | 21.1% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 64.0% | 23.5% | 90 | 27 | 18 | 1 | 1792 | 520 | 0 |
| Other targets first | 64.4% | 24.3% | 110 | 38 | 24 | 1 | 2305 | 567 | 0 |
| Front enemy first | 63.6% | 24.2% | 132 | 58 | 29 | 7 | 2776 | 596 | 0 |

## competent (720 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 99.0% | 67.1% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 99.0% | 72.4% | 66 | 10 | 44 | 6 | 1490 | 553 | 7 |
| Other targets first | 99.0% | 72.2% | 69 | 17 | 45 | 8 | 1806 | 589 | 6 |
| Front enemy first | 99.0% | 72.4% | 87 | 31 | 53 | 15 | 2213 | 640 | 5 |

## adaptive (720 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 100.0% | 79.4% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 100.0% | 83.9% | 39 | 8 | 32 | 0 | 1618 | 623 | 249 |
| Other targets first | 100.0% | 83.2% | 49 | 12 | 32 | 5 | 2285 | 669 | 332 |
| Front enemy first | 100.0% | 81.5% | 48 | 19 | 25 | 10 | 2736 | 703 | 338 |

## expert (720 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 100.0% | 81.4% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 100.0% | 83.9% | 18 | 3 | 18 | 0 | 1577 | 610 | 229 |
| Other targets first | 100.0% | 84.0% | 39 | 4 | 20 | 1 | 2289 | 651 | 327 |
| Front enemy first | 100.0% | 85.4% | 46 | 11 | 30 | 1 | 2722 | 701 | 308 |

## woodland (1176 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 88.8% | 73.1% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 89.3% | 76.6% | 61 | 6 | 41 | 0 | 2769 | 906 | 306 |
| Other targets first | 89.5% | 76.7% | 68 | 10 | 42 | 0 | 4001 | 931 | 429 |
| Front enemy first | 89.0% | 77.0% | 78 | 22 | 49 | 4 | 4855 | 942 | 436 |

## marshlands (1704 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 90.6% | 54.8% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 91.8% | 58.5% | 152 | 42 | 71 | 7 | 3708 | 1400 | 179 |
| Other targets first | 91.8% | 58.5% | 199 | 61 | 79 | 15 | 4684 | 1545 | 236 |
| Front enemy first | 91.8% | 58.2% | 235 | 97 | 88 | 29 | 5592 | 1698 | 215 |

## Competent melee (120 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 100.0% | 74.2% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 100.0% | 75.8% | 10 | 4 | 4 | 2 | 456 | 127 | 0 |
| Other targets first | 100.0% | 76.7% | 10 | 4 | 5 | 2 | 569 | 148 | 0 |
| Front enemy first | 100.0% | 79.2% | 17 | 5 | 8 | 2 | 723 | 162 | 0 |

## Competent magic (120 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 100.0% | 72.5% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 100.0% | 78.3% | 10 | 0 | 7 | 0 | 158 | 52 | 0 |
| Other targets first | 100.0% | 76.7% | 9 | 1 | 6 | 1 | 191 | 55 | 0 |
| Front enemy first | 100.0% | 76.7% | 9 | 3 | 6 | 1 | 231 | 60 | 0 |

## Competent ballistic (120 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 99.2% | 63.3% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 99.2% | 65.8% | 8 | 2 | 5 | 2 | 166 | 52 | 0 |
| Other targets first | 99.2% | 66.7% | 12 | 2 | 6 | 2 | 194 | 53 | 0 |
| Front enemy first | 99.2% | 65.8% | 12 | 4 | 6 | 3 | 222 | 60 | 0 |

# Placement comparison

Separate Competent trials with fixed squad and tower order, hero skills and normal purchase timing. Rear placement prioritises Garrison coverage in the final third of the path, falling back to the latest reach. Other towers choose from the remaining sites. Compare rules within each placement.

## standard placement (240 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 82.9% | 41.7% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 83.3% | 42.5% | 20 | 11 | 5 | 3 | 803 | 223 | 3 |
| Other targets first | 83.3% | 43.8% | 28 | 14 | 8 | 3 | 1095 | 262 | 3 |
| Front enemy first | 82.9% | 44.6% | 29 | 25 | 11 | 4 | 1337 | 278 | 3 |

212 current-rule cases built a Garrison reaching the final third.

## standard placement with Ogres in Siege Breakers (32 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 96.9% | 31.3% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 100.0% | 43.8% | 8 | 1 | 4 | 0 | 186 | 102 | 0 |
| Other targets first | 100.0% | 43.8% | 9 | 2 | 4 | 0 | 229 | 117 | 0 |
| Front enemy first | 100.0% | 46.9% | 9 | 3 | 5 | 0 | 264 | 123 | 0 |

## rear placement (240 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 80.4% | 31.7% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 82.9% | 35.0% | 33 | 8 | 9 | 1 | 452 | 201 | 4 |
| Other targets first | 82.5% | 35.0% | 36 | 9 | 9 | 1 | 512 | 206 | 5 |
| Front enemy first | 83.8% | 35.0% | 39 | 13 | 9 | 1 | 560 | 209 | 6 |

234 current-rule cases built a Garrison reaching the final third.

## rear placement with Ogres in Siege Breakers (32 cases)

| Rule | Win | Perfect | Better | Worse | Perfect gains | Perfect losses | Repeats | Ogre repeats | Third duels |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Current | 84.4% | 31.3% | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Alone | 96.9% | 34.4% | 9 | 0 | 1 | 0 | 141 | 97 | 0 |
| Other targets first | 93.8% | 34.4% | 8 | 0 | 1 | 0 | 151 | 99 | 0 |
| Front enemy first | 93.8% | 34.4% | 8 | 1 | 1 | 0 | 162 | 100 | 0 |

Run from the repository root with `node tests/lab/garrison.cjs`, `node tests/lab/garrison.cjs 120 alone`, then `node tests/lab/garrison-report.cjs`. See [matched trials](garrison-days.csv) and [Alone trials](garrison-alone.csv).
