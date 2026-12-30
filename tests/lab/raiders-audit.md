# The Thornwood Raiders · Woodland v4

The three fixed preferences all carry counters. In 216 original attempts the only escape was a Wisp. Even the Magic preference dealt 54.7% of its damage to Goblins through Volley and Archers. A player can therefore counter the encounter without changing the plan.

Magic resistance matters. With no ballistic damage, removing Goblin resistance raised perfect defences from 27 to 70 of 72. The magic-only plan went from zero wins to 72. Changing escort traits made little difference to the three standard plans, although it hurt the no-ballistic plan.

Across the three fixed preferences, raising Goblin base health from 49 to 62 reduced perfect defences from 215 to 198 of 216. Raising speed alone from 18 to 30 reduced them to 135, including four defeats. Ballistic stayed perfect throughout both tests. These changes differ in size and do not rank the two factors per unit. A useful follow-up would compare smaller speed and HP changes against the same victory and strategy targets.

Of the 120 seeds from 20815 to 20934 played as Woodland, 18 drew the Raiders. Four were Woodland in the natural rotation. Each plan has four execution seeds per day, giving 72 first attempts on 18 maps. No retries. The original three fixed plans reproduce all 216 lives and tower orders from the [intelligence audit](woodland-intel.md).

## Who carries the threat?

Goblins include Chieftains. Shares pool each wave across all 18 scripts. Health is measured at spawn, before any damage. Health shares do not capture speed, flight or lives lost per breach.

| Wave | Goblins by count | Goblins by HP | Magic-resistant HP | Magic-weak HP | Mean HP | Days over half Goblin HP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 67.7% | 52.7% | 56.4% | 25.5% | 553 | 13 |
| 2 | 69.7% | 54.1% | 60.1% | 25.4% | 1223 | 10 |
| 3 | 78.3% | 68.4% | 72.6% | 13.5% | 2193 | 18 |
| 4 | 81.8% | 68.8% | 71.7% | 18.0% | 3793 | 18 |
| 5 | 86.9% | 79.3% | 82.5% | 10.5% | 7399 | 18 |

## Final wave in context

| Encounter | Days | Mean enemies | Mean HP | Mean spawn span (s) |
| --- | ---: | ---: | ---: | ---: |
| raiders | 18 | 45.3 | 7399.4 | 16.3 |
| mixed | 52 | 36.0 | 8961.6 | 30.4 |
| swarm | 23 | 40.0 | 7793.4 | 16.2 |
| siege | 12 | 34.5 | 9476.2 | 29.6 |
| court | 15 | 30.7 | 8126.9 | 13.4 |

## Where Goblin damage came from

Damage excludes overkill. A is Archer, S is Arcane and F is Garrison. The first three rows are existing fixed preferences. All later rows use the Mage. Early swaps the second and third builds. No Archers substitutes Arcane towers for Archers. No Ballistic also replaces Volley with Quake. Pure uses only Arcane towers and Meteor, withholding the second spell. These are diagnostic extremes.

| Plan | Tower order | Wins | Perfect | Magic | Archer | Volley | Ballistic in wave 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| melee | FASFFAS | 72 | 72 | 10.6% | 20.6% | 0.0% | 23.1% |
| ballistic | AASAFAS | 72 | 72 | 6.4% | 30.4% | 33.4% | 92.5% |
| magic | SSAFSAS | 72 | 71 | 40.2% | 8.8% | 45.9% | 57.9% |
| early | SASFSAS | 72 | 72 | 35.3% | 18.7% | 44.8% | 64.3% |
| noArchers | SSSFSSS | 72 | 53 | 48.1% | 0.0% | 49.4% | 49.1% |
| noBallistic | SSSFSSS | 65 | 27 | 58.9% | 0.0% | 0.0% | 0.0% |
| pure | SSSSSS | 0 | 0 | 100.0% | 0.0% | 0.0% | 0.0% |

## Isolated combat trials

Each entry is perfect defences / wins out of 72. The simulator loads a private roster per trial, leaving the maps, actual spawn queues, intervals, bounty, skill policy, tower orders and starting execution seeds unchanged. Different kills and income timing can change later decisions.

| Trial | melee | ballistic | magic | early | noArchers | noBallistic | pure |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| original | 72/72 | 72/72 | 71/72 | 72/72 | 53/72 | 27/65 | 0/0 |
| neutral | 72/72 | 72/72 | 72/72 | 72/72 | 72/72 | 70/72 | 56/72 |
| uniform | 72/72 | 72/72 | 72/72 | 72/72 | 42/72 | 11/59 | 0/0 |
| hp62 | 59/72 | 72/72 | 67/72 | 64/72 | 21/62 | 0/38 | 0/0 |
| hp62neutral | 72/72 | 72/72 | 72/72 | 72/72 | 69/72 | 65/72 | 55/66 |
| hp62uniform | 63/72 | 72/72 | 67/72 | 63/72 | 9/59 | 0/14 | 0/0 |
| hp92 | 1/31 | 54/72 | 0/26 | 0/21 | 0/0 | 0/0 | 0/0 |
| speed30 | 35/72 | 72/72 | 28/68 | 22/70 | 0/22 | 0/0 | 0/0 |

Neutral removes only Goblin magic resistance. Uniform gives escorts Goblin weakness and resistance while preserving health, speed, bounties, flight and immunity. HP trials use the base health of a Wolf (62) or Wisp (92) instead of 49, with Chieftains retaining double health. Speed 30 uses Wolf speed instead of 18. These are sensitivity checks, not proposed settings.

Run `node tests/lab/raiders-audit.cjs` then `node tests/lab/raiders-audit-report.cjs` from the project root. [Battle data](raiders-audit-days.csv)
