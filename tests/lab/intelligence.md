# Does intelligence help?

Seeds 20815–20934, unchanged generator and ruleset v4. Each condition plays the identical 120 original days once without retries or shared memory. All 120 fully adaptive first attempts match the [practice study](practice.md) for the balanced preference on hero, lives, gold, casts and moves.

## First attempts

| Plan | Won | Perfect | Knight | Ranger | Mage | Archer spend | Garrison spend | Arcane spend |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed melee | 94 (78.3%) | 50 (41.7%) | 120 | 0 | 0 | 29.2% | 45.1% | 25.7% |
| Fixed ballistic | 108 (90.0%) | 78 (65.0%) | 0 | 120 | 0 | 58.4% | 15.5% | 26.1% |
| Fixed magic | 120 (100.0%) | 69 (57.5%) | 0 | 0 | 120 | 25.0% | 19.5% | 55.5% |
| Fixed balanced | 112 (93.3%) | 67 (55.8%) | 0 | 0 | 120 | 42.5% | 31.4% | 26.1% |
| Neutral forecast | 110 (91.7%) | 71 (59.2%) | 0 | 120 | 0 | 51.8% | 40.8% | 7.3% |
| Biome | 112 (93.3%) | 71 (59.2%) | 0 | 120 | 0 | 51.0% | 37.8% | 11.2% |
| Encounter | 118 (98.3%) | 85 (70.8%) | 14 | 85 | 21 | 48.5% | 32.4% | 19.1% |
| Preview | 120 (100.0%) | 100 (83.3%) | 14 | 85 | 21 | 51.8% | 24.7% | 23.6% |
| Fully adaptive | 120 (100.0%) | 99 (82.5%) | 14 | 85 | 21 | 50.9% | 24.6% | 24.4% |

Spending includes tower construction and upgrades. Fixed means the squad and intended order of tower types are predetermined. The four fixed plans are strategic alternatives. The neutral forecast is the comparison for adding intelligence with the same flexible purchasing algorithm.

## Matched gains and losses

| Change | Wins gained | Wins lost | Perfect gained | Perfect lost |
| --- | ---: | ---: | ---: | ---: |
| Neutral forecast → Biome | 4 | 2 | 11 | 11 |
| Biome → Encounter | 8 | 2 | 20 | 6 |
| Encounter → Preview | 2 | 0 | 18 | 3 |
| Preview → Fully adaptive | 0 | 0 | 5 | 6 |
| Fixed melee → Fully adaptive | 26 | 0 | 53 | 4 |
| Fixed ballistic → Fully adaptive | 12 | 0 | 24 | 3 |
| Fixed magic → Fully adaptive | 0 | 0 | 33 | 3 |
| Fixed balanced → Fully adaptive | 8 | 0 | 36 | 4 |

A gain or loss counts one day where the outcome switched. A win includes perfect defence. Only the 68 named days receive a signature clue. The 52 mixed days reproduce the biome result exactly.

## Hold the squad fixed and allow full adaptation afterwards

These controls change only the squad selected before the first preview. All later decisions have the same information and rules as full adaptation. Spell order is retained because it can break ties in targeting.

| Squad rule | Wins | Perfect | Mean melee damage | Mean ballistic damage | Mean magic damage |
| --- | ---: | ---: | ---: | ---: | ---: |
| Neutral squad | 120 (100.0%) | 93 (77.5%) | 11.8% | 54.6% | 33.6% |
| Biome squad | 120 (100.0%) | 93 (77.5%) | 14.9% | 57.6% | 27.5% |
| Mage + Meteor + Volley | 120 (100.0%) | 101 (84.2%) | 11.4% | 43.8% | 44.8% |
| Ranger + Volley + Meteor | 120 (100.0%) | 93 (77.5%) | 11.8% | 54.6% | 33.6% |
| Knight + Quake + Meteor | 120 (100.0%) | 96 (80.0%) | 30.2% | 32.4% | 37.5% |
| Fully adaptive | 120 (100.0%) | 99 (82.5%) | 18.1% | 52.2% | 29.7% |

| Change | Wins gained | Wins lost | Perfect gained | Perfect lost |
| --- | ---: | ---: | ---: | ---: |
| Fixed magic → Mage + Meteor + Volley | 0 | 0 | 35 | 3 |
| Neutral squad → Biome squad | 0 | 0 | 2 | 2 |
| Biome squad → Fully adaptive | 0 | 0 | 7 | 1 |
| Mage + Meteor + Volley → Fully adaptive | 0 | 0 | 7 | 9 |

## Perfect defences by encounter

| Encounter | Days | Fixed magic | Neutral forecast | Biome | Encounter | Preview | Fully adaptive | Mage + Meteor + Volley |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| flood | 14 | 2 | 0 | 1 | 6 | 8 | 7 | 4 |
| mixed | 52 | 35 | 36 | 37 | 37 | 42 | 42 | 47 |
| swarm | 23 | 15 | 15 | 13 | 23 | 23 | 22 | 22 |
| siege | 12 | 4 | 4 | 5 | 1 | 9 | 9 | 9 |
| court | 6 | 0 | 6 | 5 | 5 | 5 | 6 | 6 |
| raiders | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| legion | 9 | 9 | 6 | 6 | 9 | 9 | 9 | 9 |

## Siege Breakers · briefing versus actual threat

The simulator assigns 60% of its encounter forecast to the lead before adding biome weights. Ogres and War Chiefs actually account for 23.0% of total scaled HP on average on the 12 Siege Breakers days. They cost four lives per escape, so HP alone cannot determine the right priority. The 60% estimate is a simulator assumption, not a promise made by the story.

| Plan | Mean Archer spend | Mean Garrison spend | Mean Arcane spend | Defeats | Perfect |
| --- | ---: | ---: | ---: | ---: | ---: |
| Biome | 425 | 256 | 152 | None | 5 |
| Encounter | 46 | 284 | 458 | 20844, 20901 | 1 |
| Preview | 404 | 152 | 279 | None | 9 |
| Fully adaptive | 383 | 165 | 290 | None | 9 |

## Alternative solutions

On 9 days at least one fixed approach achieved perfection where full adaptation missed it. Conversely, on 5 days full adaptation was perfect while every fixed plan fell short. This comparison describes available routes. Picking the best plan after seeing results is not a playable strategy.

| Day | Encounter | Perfect fixed alternatives |
| --- | ---: | ---: |
| 20819 | flood | melee, magic |
| 20821 | siege | ballistic |
| 20827 | mixed | ballistic, balanced |
| 20834 | mixed | melee, magic, balanced |
| 20846 | flood | melee |
| 20880 | swarm | ballistic, magic |
| 20886 | mixed | balanced |
| 20920 | flood | melee |
| 20929 | mixed | balanced |

## When extra information lost perfection

| Change | Days on which the previous plan alone held all lives |
| --- | ---: |
| Neutral forecast → Biome | 20840 (swarm), 20847 (swarm), 20852 (mixed), 20854 (swarm), 20858 (mixed), 20880 (swarm), 20883 (legion), 20902 (swarm), 20905 (swarm), 20917 (legion), 20930 (court) |
| Biome → Encounter | 20850 (siege), 20867 (siege), 20896 (court), 20904 (siege), 20907 (siege), 20932 (siege) |
| Encounter → Preview | 20827 (mixed), 20834 (mixed), 20929 (mixed) |
| Preview → Fully adaptive | 20817 (mixed), 20819 (flood), 20880 (swarm), 20920 (flood), 20922 (mixed), 20931 (flood) |

## Repeatability

Three further first attempts use different timing and targeting seeds on each map. No memory carries across runs. Each entry counts perfect defences out of 120. These are repeated executions of the same days.

| Plan | Original | Repeat 1 | Repeat 2 | Repeat 3 | Overall perfect | Overall wins |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed magic | 69 | 70 | 68 | 70 | 277 (57.7%) | 479 (99.8%) |
| Encounter | 85 | 87 | 87 | 84 | 343 (71.5%) | 470 (97.9%) |
| Preview | 100 | 96 | 99 | 101 | 396 (82.5%) | 480 (100.0%) |
| Fully adaptive | 99 | 94 | 99 | 96 | 388 (80.8%) | 480 (100.0%) |
| Mage + Meteor + Volley | 101 | 97 | 103 | 97 | 398 (82.9%) | 480 (100.0%) |

## What was held constant

Every player uses Adaptive placement, a spare site, movement, casting, purchase events, reaction times and aim errors. All can target visible enemies and respond to breakthroughs. The experiment varies information used for squad and investment planning. Different decisions can change later random draws, spending and targets. These results measure specific rules in the simulator, not human player rates.

Fixed plans use the existing preferred squad and tower sequence, evaluating upgrades and skills with pooled weights. They cannot sell to change their composition. The neutral forecast uses the sum of both affinity tables and freely chooses towers. Biome substitutes the local table. Encounter assigns 60% to the signature threat plus 40% by biome. Preview retains the briefing squad and replaces the forecast for purchases and training with current visible wave health. Full adaptation adds observed damage for training and replacement, and live threat weighting on purchase reviews. No plan sees the first wave before committing a squad.

A stage changing several tactical decisions measures their joint effect. Losing perfection on a day is a reason to inspect the decision, not proof the clue was inaccurate. The [three Choke solutions](choke-solutions.md) remain separate examples of creative play on forced layouts.

Reproduce from the repository root with `node tests/lab/intelligence.cjs`, `node tests/lab/intelligence.cjs --repeat` and `node tests/lab/intelligence-report.cjs`. [Original runs](intelligence-days.csv) and [repeated executions](intelligence-repeat.csv).
