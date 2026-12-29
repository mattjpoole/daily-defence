# Map geometry · 120 matched days

Seeds 20815–20934. On each day the original v4 encounter, enemy queues, previews and timing play on all four road layouts. The Competent profile makes six first attempts per layout, one for each starting preference. All 720 original cases reproduce the [pressure audit](pressure.md). The [biome study](biome-study.md) used different subsets of days per Marshlands family and additional enemy mixes, so its rates answer a different question.

## Results across 2,880 attempts

Win and perfect cover the whole battle. Final fifth and leak count attempts reaching wave five where at least one enemy travelled 80% of the road or reached the castle, respectively. Road length uses game distance units. Travel is the average time in seconds for a wave-five enemy to walk the whole road at its actual speed without holds or damage. Each day has equal weight.

| Layout | Length | Bends | Travel (s) | Win | Perfect | Reached W5 | Final fifth | W5 leak |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland | 744.6 | 8.0 | 29.0 | 100.0% | 86.3% | 720 | 30.7% | 12.1% |
| Causeway | 917.5 | 6.5 | 35.8 | 100.0% | 90.7% | 720 | 22.9% | 9.0% |
| Long Road | 749.3 | 4.0 | 29.2 | 98.3% | 66.4% | 720 | 70.6% | 33.2% |
| Choke | 749.6 | 4.0 | 29.3 | 99.7% | 57.5% | 720 | 65.0% | 41.3% |

## Site potential

Each type is evaluated independently on all eight available sites, before reserving space for the hero. Mean and best measure road length within range of a single site. Repeat sites count pads covering at least two disjoint road stretches. Overlap and concentration measure the share of road covered by at least two or three sites respectively. Peak is the mean maximum number of simultaneous sites. These are geometric opportunities, including stretches where some enemies may be immune.

### Archer

| Layout | Mean | Best | Repeat sites | Overlap | Concentration | Peak | Uncovered |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland | 188.4 | 291.4 | 2.1 | 68.7% | 31.0% | 4.0 | 2.4% |
| Causeway | 184.0 | 293.0 | 3.9 | 52.8% | 17.4% | 3.6 | 12.5% |
| Long Road | 133.1 | 177.0 | 0.0 | 45.6% | 8.7% | 3.0 | 11.1% |
| Choke | 144.8 | 217.3 | 0.6 | 46.6% | 21.8% | 4.0 | 28.3% |

### Arcane

| Layout | Mean | Best | Repeat sites | Overlap | Concentration | Peak | Uncovered |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland | 147.7 | 254.9 | 2.0 | 53.5% | 11.4% | 3.5 | 6.6% |
| Causeway | 130.0 | 222.9 | 2.9 | 31.4% | 5.5% | 3.0 | 23.7% |
| Long Road | 103.7 | 148.0 | 0.0 | 30.4% | 2.9% | 2.7 | 21.8% |
| Choke | 111.0 | 185.4 | 0.0 | 34.5% | 11.1% | 4.0 | 37.0% |

### Garrison

| Layout | Mean | Best | Repeat sites | Overlap | Concentration | Peak | Uncovered |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland | 95.7 | 191.8 | 2.3 | 23.4% | 0.6% | 2.3 | 20.9% |
| Causeway | 67.0 | 136.9 | 1.5 | 8.2% | 0.2% | 2.1 | 49.8% |
| Long Road | 65.8 | 111.8 | 0.0 | 12.2% | 0.5% | 2.2 | 42.0% |
| Choke | 73.0 | 146.2 | 0.0 | 19.5% | 5.5% | 4.0 | 51.7% |

## Towers actually built at the start of wave five

Excludes the hero and spells. Front and back count the mean number of towers able to reach a road point in each half. Rear overlap measures the fraction of the second half covered by two or more towers. Gap is the mean longest continuous uncovered distance. Repeat counts towers covering separate stretches. Coverage uses the same 200 midpoint samples as placement and the unchanged ranges of ruleset v4.

| Layout | Front | Back | Peak | Overlap | Rear overlap | Uncovered | Gap | Repeat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland | 1.3 | 1.3 | 2.8 | 31.8% | 34.1% | 10.1% | 53.4 | 2.0 |
| Causeway | 0.9 | 1.1 | 2.7 | 24.4% | 30.1% | 30.2% | 138.5 | 2.9 |
| Long Road | 0.7 | 1.1 | 2.4 | 18.6% | 28.3% | 30.9% | 124.0 | 0.0 |
| Choke | 1.6 | 0.4 | 3.0 | 27.5% | 4.2% | 41.9% | 251.8 | 0.5 |

## Perfect defences by preference

Each cell has 120 days. The profiles can switch heroes against immunity and adapt purchases. These are preferences, not locked squads.

| Preference | Woodland | Causeway | Long Road | Choke |
| --- | ---: | ---: | ---: | ---: |
| balanced | 72.5% | 83.3% | 54.2% | 55.8% |
| melee | 96.7% | 96.7% | 75.8% | 59.2% |
| ballistic | 95.8% | 97.5% | 70.0% | 50.0% |
| magic | 90.8% | 91.7% | 70.8% | 63.3% |
| reedwatch | 72.5% | 84.2% | 55.8% | 56.7% |
| stillwater | 89.2% | 90.8% | 71.7% | 60.0% |

## Range of difficulty across days

Each day counts once per layout. A split means that at least one preference defended perfectly and at least one did not. None means none of these six first attempts were perfect. This is not proof that a particular map is impossible.

| Layout | All six perfect | Split | None perfect | All six won |
| --- | ---: | ---: | ---: | ---: |
| Woodland | 76 | 44 | 0 | 120 |
| Causeway | 92 | 27 | 1 | 120 |
| Long Road | 43 | 71 | 6 | 114 |
| Choke | 39 | 62 | 19 | 118 |

## Perfect defences by encounter

| Encounter | Days | Woodland | Causeway | Long Road | Choke |
| --- | ---: | ---: | ---: | ---: | ---: |
| flood | 14 | 60.7% | 75.0% | 38.1% | 16.7% |
| mixed | 52 | 91.7% | 93.9% | 73.4% | 68.9% |
| swarm | 23 | 97.8% | 100.0% | 92.8% | 83.3% |
| siege | 12 | 73.6% | 72.2% | 31.9% | 23.6% |
| court | 6 | 97.2% | 97.2% | 61.1% | 55.6% |
| raiders | 4 | 100.0% | 100.0% | 100.0% | 95.8% |
| legion | 9 | 68.5% | 88.9% | 37.0% | 18.5% |

## Matched changes

The same day and preference are compared in both directions. Gains are perfect only on the second layout, losses only on the first.

| From | To | Gained | Lost | Both perfect | Neither |
| --- | ---: | ---: | ---: | ---: | ---: |
| Choke | Causeway | 241 | 2 | 412 | 65 |
| Choke | Long Road | 124 | 60 | 354 | 182 |
| Long Road | Causeway | 187 | 12 | 466 | 55 |
| Woodland | Causeway | 62 | 30 | 591 | 37 |
| Woodland | Choke | 3 | 210 | 411 | 96 |

Switching layouts changes route, pad positions and player decisions together. Individual geometry measurements are explanatory clues. The experiment cannot isolate the independent effect of travel time, coverage or placement choices. These model results do not estimate human success rates.

Run `node tests/lab/geometry.cjs` then `node tests/lab/geometry-report.cjs` from the repository root. [Per-attempt measurements](geometry-days.csv).
