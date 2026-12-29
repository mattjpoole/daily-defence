# Magic across the new Woodland and Marshlands layouts

Generator and ruleset v4, seeds 20815–20934. All 600 reference runs matched the [Woodland study](practice-woodland.md) on hero, lives, gold and casts. No change to combat or player rules.

## Competent first attempts

Each preference plays each day four times with different seeded execution errors and delays. No practice memory. The 480 attempts per preference cover 120 distinct days. Magic and melee won 480 each, ballistic won 477. Columns below count perfect defences. Damage shares average the original run per day, excluding overkill.

| Biome and encounter | Days | Attempts per preference | Magic | Melee | Ballistic | Magic damage in magic preference |
|---|---:|---:|---:|---:|---:|---:|
| **woodland** | 49 | 196 | 194 | 177 | 181 | 46.4% |
| Mixed | 24 | 96 | 96 | 92 | 90 | 52.4% |
| The Lantern Court | 6 | 24 | 24 | 13 | 15 | 13.2% |
| The Night Swarm | 12 | 48 | 47 | 48 | 48 | 58.5% |
| The Thornwood Raiders | 4 | 16 | 16 | 16 | 16 | 24.3% |
| Siege Breakers | 3 | 12 | 11 | 8 | 12 | 46.0% |
| **marshlands** | 71 | 284 | 185 | 207 | 168 | 49.6% |
| The Flood Pack | 14 | 56 | 23 | 41 | 23 | 53.6% |
| Mixed | 28 | 112 | 84 | 74 | 72 | 45.4% |
| The Night Swarm | 11 | 44 | 44 | 43 | 43 | 48.8% |
| Siege Breakers | 9 | 36 | 16 | 14 | 13 | 51.6% |
| The Drowned Legion | 9 | 36 | 18 | 35 | 17 | 55.1% |

Magic led in Woodland. Melee led in Marshlands, especially against The Flood Pack and The Drowned Legion. All three preferences handled all four Raider days. In The Night Swarm the melee preference switches to the Ranger in response to immunity.

## What the magic preference actually used

On the original 120 attempts, the Mage opened with Arcane, followed by an Archer on 103 days and a Garrison on 17. The spells were Volley and Quake on 97 days, Meteor and Volley on the 23 Night Swarm days. Mean damage shares were 23.8% Mage, 22.5% Arcane towers and 1.9% Meteor. Magic supplied only 13.2% against The Lantern Court and 24.3% against The Thornwood Raiders.

## One matched first attempt per day

The first four rows use normal Competent preferences. The next five controls retain the magic preference spell pair except where explicitly changed. Changing a hero or tower priority allows subsequent placement, skill allocation and spending to respond. The final five runs use the Adaptive profile with either a preset squad and tower order or the normal adaptive policy. Fixed orders include multiple tower types.

| Strategy | Wins /120 | Perfect /120 | Woodland perfect /49 | Marshlands perfect /71 | Mean magic damage share |
|---|---:|---:|---:|---:|---:|
| Magic | 120 | 93 | 49 | 44 | 48.3% |
| Balanced | 117 | 75 | 43 | 32 | 43.0% |
| Ballistic | 119 | 87 | 47 | 40 | 35.3% |
| Melee | 120 | 94 | 44 | 50 | 31.8% |
| Ranger, magic order | 113 | 82 | 47 | 35 | 27.0% |
| Knight, magic order | 119 | 96 | 48 | 48 | 26.4% |
| Mage, ballistic order | 120 | 89 | 46 | 43 | 46.0% |
| Ranger, ballistic order | 118 | 82 | 48 | 34 | 24.5% |
| Mage, magic order, Meteor and Volley | 120 | 99 | 49 | 50 | 55.9% |
| fixed melee | 93 | 43 | 21 | 22 | 37.7% |
| fixed ballistic | 108 | 77 | 39 | 38 | 31.5% |
| fixed magic | 120 | 57 | 25 | 32 | 59.3% |
| fixed balanced | 110 | 69 | 33 | 36 | 50.7% |
| adaptive | 120 | 100 | 49 | 51 | 27.7% |

Switching only the starting hero to Knight gained 14 perfect days and lost 11. Using Meteor and Volley gained 11 perfect days and lost five. Those trade-offs are worth testing across more seeds before adjusting any damage values.

Reproduce from the project root with `node tests/lab/magic.cjs` followed by `node tests/lab/magic-repeat.cjs`. See [1,680 original attempts](magic-days.csv) and [1,080 repeat attempts](magic-repeat-days.csv).
