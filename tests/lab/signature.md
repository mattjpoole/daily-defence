# Does the signature enemy dominate the encounter?

All 120 original v4 days, seeds 20815–20934. The 52 mixed days have no named lead. The five non-Siege encounters account for 56 days and Siege Breakers for 12. Elites count with their base type. A majority means strictly more than half. Each day has equal weight, with health scaled for its wave.

**Siege Breakers is the exception.** On the other 56 days the signature species accounted for most enemies and most health across the battle, including every wave from three onwards. The opening two waves are a less reliable guide to what follows. Treat the briefing as a reason to bring a counter, then check the preview for escorts that can bypass it.

## Composition across all five waves

| Encounter | Lead | Days | Mean headcount share | Mean HP share | Mean life cost share | Days with both count and HP majority |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Thornwood Raiders | goblin | 4 | 77.7% | 68.8% | 77.7% | 4 |
| Lantern Court | wisp | 6 | 74.4% | 80.4% | 73.9% | 6 |
| Flood Pack | wolf | 14 | 79.4% | 70.5% | 78.2% | 14 |
| Drowned Legion | guard | 9 | 76.4% | 86.3% | 74.8% | 9 |
| Night Swarm | bat | 23 | 76.1% | 71.5% | 75.3% | 23 |
| Siege Breakers | ogre | 12 | 4.6% | 23.0% | 16.1% | 0 |

Life cost is the potential damage to the keep if every enemy escaped. It counts four lives per Ogre, including a War Chief. None of these shares measures how difficult an individual enemy is to kill.

## How the clue holds up wave by wave

The [generator](../../js/generators/v4.js) gives the five non-Ogre leads a growing minimum share of the bounty budget in waves three through five. It caps Ogres separately. Budget shares are distinct from actual headcount and health.

| Wave | Non-Siege waves | Count majority | HP majority | Both | Sole largest group by count |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 56 | 38 | 37 | 36 | 50 |
| 2 | 56 | 45 | 36 | 34 | 53 |
| 3 | 56 | 56 | 56 | 56 | 56 |
| 4 | 56 | 56 | 56 | 56 | 56 |
| 5 | 56 | 56 | 56 | 56 | 56 |

| Mean lead HP share | Wave 1 | Wave 2 | Wave 3 | Wave 4 | Wave 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Thornwood Raiders | 63.8% | 39.4% | 63.2% | 69.2% | 76.1% |
| Lantern Court | 66.3% | 67.7% | 75.0% | 76.3% | 87.3% |
| Flood Pack | 49.1% | 55.4% | 64.7% | 66.6% | 78.8% |
| Drowned Legion | 84.5% | 78.1% | 82.5% | 80.5% | 91.3% |
| Night Swarm | 51.6% | 51.8% | 63.8% | 69.7% | 79.6% |
| Siege Breakers | 0.0% | 37.2% | 33.6% | 24.2% | 18.5% |

## Squad choice versus spending and training

Each entry counts perfect defences across four paired timing and aim seeds per day. Each trial is a fresh Adaptive first attempt. The first term names the squad rule and the second the spending and training rule. Biome uses local affinities. Lead assigns 60% to the signature enemy and the remaining 40% by biome. Preview uses the current visible wave health after squad selection.

| Encounter | Trials per plan | Biome / biome | Lead / biome | Lead / lead | Lead / preview | Biome / preview |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Thornwood Raiders | 16 | 16 | 16 | 16 | 16 | 16 |
| Lantern Court | 24 | 20 | 20 | 23 | 20 | 20 |
| Flood Pack | 56 | 1 | 10 | 26 | 32 | 16 |
| Drowned Legion | 36 | 26 | 33 | 36 | 36 | 36 |
| Night Swarm | 92 | 49 | 70 | 91 | 91 | 91 |
| Siege Breakers | 48 | 22 | 26 | 4 | 36 | 15 |

### Matched changes with the lead squad held fixed

Gains and losses compare preview-led spending and training against the 60% lead forecast. Repeated executions share the same maps. They are not independent samples of encounter design.

| Encounter | Wins gained | Wins lost | Perfect gained | Perfect lost | Lead escapes under forecast | Escort escapes under forecast | Lead escapes with previews | Escort escapes with previews |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Thornwood Raiders | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Lantern Court | 0 | 0 | 0 | 3 | 0 | 1 | 0 | 4 |
| Flood Pack | 0 | 0 | 9 | 3 | 38 | 62 | 23 | 33 |
| Drowned Legion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Night Swarm | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |
| Siege Breakers | 7 | 0 | 32 | 0 | 0 | 221 | 8 | 49 |

Flood Pack illustrates the risk of overlooking escorts. Of 62 escort escapes under the signature forecast, 61 were Bats, including 15 in wave two. Preview-led decisions reduced Bat escapes to 31. On Lantern Court the three extra imperfect runs with preview-led decisions were one Wolf escape on day 20896 and two Ogre escapes on day 20930. They came from only two maps.

### Changing only the assumed lead weight

| Lead squad | Trials | Biome | 20% lead | 40% lead | 60% lead | Preview |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Thornwood Raiders | 16 | 16 | 16 | 16 | 16 | 16 |
| Lantern Court | 24 | 20 | 23 | 23 | 23 | 20 |
| Flood Pack | 56 | 10 | 24 | 24 | 26 | 32 |
| Drowned Legion | 36 | 33 | 34 | 34 | 36 | 36 |
| Night Swarm | 92 | 70 | 87 | 91 | 91 | 91 |
| Siege Breakers | 48 | 26 | 15 | 9 | 4 | 36 |

These are sensitivity checks. A strong result for one weight on a handful of maps is insufficient to set a universal percentage.

## Do early exceptions explain the value of previews?

| Non-Siege opening | Days | Forecast perfect | Preview perfect | Gained | Lost |
| --- | ---: | ---: | ---: | ---: | ---: |
| No HP majority in at least one opening wave | 30 | 101 | 106 | 6 | 1 |
| HP majority in both opening waves | 26 | 91 | 89 | 3 | 5 |

The comparison follows each day through the whole battle. It cannot attribute a change to the opening wave alone. Even a minority escort can require another counter.

## Reproduce

Run `node tests/lab/signature-audit.cjs` then `node tests/lab/signature-report.cjs`. The study uses 2300 simulations for 2720 comparisons, reusing identical squads, forecasts and execution seeds within a day. All 480 [Siege Breakers](siege-audit.md) comparisons and 612 [intelligence audit](intelligence.md) controls reproduce. The existing player, game and generator code remain unchanged.

[Wave data](signature-waves.csv) uses wave zero for each full day. [Run data](signature-runs.csv) records escape types and timing by wave.
