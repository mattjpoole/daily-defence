# Why does Woodland play differently?

The same 120 days (20815–20934), six starting preferences and Competent first attempts as the [wave pressure audit](pressure.md). Each seed is played on both maps with both sets of enemy weights and both encounter pools. The 5,760 combinations use 3,600 simulations after identical battles are reused. All 720 original outcomes match the audit on encounter, final lives, gold, furthest progress, final-fifth entry and wave-five leaks.

## Observed and paired results

The original comparison used different days for each biome. The paired comparison gives each biome all 120 days. A leak means at least one enemy reached the castle during wave five. Final fifth means at least one enemy reached 80% of the road. 0 combinations ended before wave five. Such cases count as defeats and cannot register a wave-five leak.

| Runs | Days | Attempts | Final fifth | Leak | Perfect | Win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original marshlands | 71 | 426 | 62.9% | 41.3% | 57.5% | 98.4% |
| Original woodland | 49 | 294 | 14.6% | 3.1% | 96.9% | 100.0% |
| Paired woodland | 120 | 720 | 15.6% | 5.4% | 94.2% | 100.0% |
| Paired marshlands | 120 | 720 | 64.0% | 36.5% | 62.2% | 99.0% |

## Separating the effects

Values after the two rates are percentage points from switching Woodland to Marshlands. Each contribution averages the change from switching one factor across all six possible orders. This shares interactions between factors and adds up to the paired gap before rounding. It describes the model on these seeds. It cannot assign a unique cause to interactions or predict real player rates.

| Group | Days | Woodland | Marshlands | Gap (pp) | Map | Affinity | Encounter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Wave five leak | 120 | 5.4% | 36.5% | +31.1 | +15.4 | +6.4 | +9.3 |
| Final fifth | 120 | 15.6% | 64.0% | +48.5 | +24.8 | +9.8 | +13.9 |
| Lost perfection at any point | 120 | 5.8% | 37.8% | +31.9 | +15.8 | +7.1 | +9.0 |

### All eight combinations

| Map | Affinity | Pool | Final fifth | Leak | Perfect | Mean wave five HP | Ballistic-weak HP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| W | W | W | 15.6% | 5.4% | 94.2% | 8450 | 64.3% |
| W | W | M | 28.5% | 10.8% | 88.8% | 8917 | 42.3% |
| W | M | W | 26.0% | 9.9% | 89.6% | 8808 | 65.0% |
| W | M | M | 38.8% | 16.3% | 81.8% | 9296 | 42.4% |
| M | W | W | 41.4% | 16.7% | 81.7% | 8450 | 64.3% |
| M | W | M | 53.3% | 27.4% | 72.2% | 8917 | 42.3% |
| M | M | W | 47.5% | 22.5% | 75.3% | 8808 | 65.0% |
| M | M | M | 64.0% | 36.5% | 62.2% | 9296 | 42.4% |

### Switching just one factor

Each range shows the smallest and largest change in the overall wave-five leak rate when the other two factors are held at each of their four possible settings. Opposing changes can cancel in the average.

| Factor | Other two Woodland | Other two Marshlands | Minimum | Maximum |
| --- | ---: | ---: | ---: | ---: |
| Map and sites | +11.2 | +20.3 | +11.2 | +20.3 |
| Enemy affinities | +4.4 | +9.2 | +4.4 | +9.2 |
| Encounter pool | +5.4 | +14.0 | +5.4 | +14.0 |

### Wave-five leaks by encounter pairing

Woodland encounter first. The same named draw applies under either pool on 87 days. Only 33 days switch encounter. Changing that draw includes the lead, elite mix, party spacing, encounter-specific random draws and any player response to the briefing.

| Group | Days | Woodland | Marshlands | Gap (pp) | Map | Affinity | Encounter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| raiders-flood | 18 | 0.0% | 64.8% | +64.8 | +17.1 | +5.1 | +42.6 |
| mixed-mixed | 52 | 4.8% | 28.8% | +24.0 | +14.7 | +9.3 | +0.0 |
| swarm-swarm | 23 | 0.7% | 5.8% | +5.1 | +3.6 | +1.4 | +0.0 |
| siege-siege | 12 | 26.4% | 68.1% | +41.7 | +31.9 | +9.7 | +0.0 |
| court-legion | 15 | 4.4% | 51.1% | +46.7 | +20.2 | +3.0 | +23.5 |

### Wave-five leaks by starting preference

| Group | Days | Woodland | Marshlands | Gap (pp) | Map | Affinity | Encounter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| balanced | 120 | 7.5% | 48.3% | +40.8 | +12.9 | +12.5 | +15.4 |
| melee | 120 | 6.7% | 24.2% | +17.5 | +18.1 | +2.2 | -2.8 |
| ballistic | 120 | 2.5% | 35.0% | +32.5 | +23.9 | +2.2 | +6.4 |
| magic | 120 | 3.3% | 34.2% | +30.8 | +12.8 | +8.2 | +9.9 |
| reedwatch | 120 | 7.5% | 48.3% | +40.8 | +13.1 | +12.6 | +15.1 |
| stillwater | 120 | 5.0% | 29.2% | +24.2 | +11.5 | +0.7 | +11.9 |

## Terrain with identical waves

Compare each Marshlands family with the Woodland counterpart for exactly the same seeds, preferences, enemy queues and spawn timings. All affinity and encounter combinations have equal weight. Sites and tactics are selected again for the new road. The final columns show the mean best single site for each level-one tower, in road units sampled at 200 points. Coverage measures firing opportunity, not damage.

| Map | Days | Woodland leak | Map leak | Map gap (pp) | Road length | Archer | Arcane | Garrison |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Woodland | 120 | 10.6% | 10.6% | +0.0 | 745 | 291 | 255 | 192 |
| Marshlands | 120 | 10.6% | 25.8% | +15.2 | 796 | 223 | 180 | 130 |
| causeway | 33 | 8.7% | 6.4% | -2.3 | 926 | 287 | 210 | 127 |
| longroad | 41 | 10.9% | 27.3% | +16.5 | 752 | 180 | 150 | 114 |
| choke | 46 | 11.7% | 38.2% | +26.5 | 742 | 217 | 186 | 147 |

## Method and limits

Map changes the route, pads and starting site while preserving the full enemy script. Affinity changes the weights for drawing species with a fixed encounter, retaining the generator’s budgeting and promotion rules. The encounter pool changes which encounter the same day draws. Each hybrid is assembled in the lab only. Combat uses v4 without tuning. All six preferences share a day, so they are not six independent samples of terrain.

The player seed stays paired. Purchases, movement and spells can diverge as the battle unfolds. No practice memory is shared. The map effect includes the response of this particular placement policy. A comparison of terrain families is descriptive because different seeds draw the three Marshlands families.

Run `node tests/lab/biome-study.cjs` then `node tests/lab/biome-report.cjs` from the repository root. [Per-combination CSV](biome-days.csv).
