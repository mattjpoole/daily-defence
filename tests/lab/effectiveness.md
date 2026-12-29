# Combat effectiveness audit

## Silverleaf Bend · 29 December 2026

The daily game used v3 Thornwood Raiders on seed 20816. The v4 preview of that seed is a different, mixed encounter. This study uses the daily waves for Silverleaf Bend and compares v4 separately. No player recordings were supplied for the two runs, so the simulations test possible explanations.

**Archers counter Goblins, but the late waves favour magic.** Goblins account for 49 of 108 enemies but only 4,087 of 18,032 health after wave scaling. Wave 5 alone contains 54% of the entire battle's health.

| Wave | Goblins | Wolves | Guards | Ogres | Goblin share of health | Total health |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 6 | 3 | 0 | 0 | 61% | 480 |
| 2 | 15 | 2 | 0 | 0 | 86% | 1,134 |
| 3 | 9 | 6 | 5 | 0 | 29% | 2,490 |
| 4 | 12 | 11 | 6 | 0 | 28% | 4,147 |
| 5 | 7 | 17 | 7 | 2 | 10% | 9,781 |

In wave 5, Wolves and Ogres resist ballistic attacks. Guards and Ogres are weak to magic. Arcane beats Archer on all three, which together represent 90% of the health in that wave. Each Ogre reaching the keep also costs four lives.

## Unit matchups

Nominal damage per second with uninterrupted targets, using actual hit damage divided by the configured attack delay. Heroes are untrained. Garrison includes every soldier attacking simultaneously, which requires multiple reachable enemies. Combat runs at 60 Hz, so real cooldowns can round up to a tick. These figures exclude travel, downtime, holding and overkill.

| Unit | Range | Delay (s) | Goblin | Wolf | Guard | Wisp | Ogre | Bat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Archer 1 | 82 | 0.48 | 30.0 | 7.5 | 18.8 | 30.0 | 7.5 | 30.0 |
| Arcane 1 | 68 | 1.15 | 10.8 | 27.0 | 43.1 | 10.8 | 43.1 | 27.0 |
| Garrison 1 | 52 | 0.65 | 27.7 | 44.3 | 11.1 | 27.7 | 27.7 | 0 |
| Ranger | 78 | 0.54 | 29.6 | 7.4 | 18.5 | 29.6 | 7.4 | 29.6 |
| Mage | 68 | 1.20 | 8.7 | 21.7 | 34.7 | 8.7 | 34.7 | 21.7 |
| Knight | 56 | 0.70 | 25.7 | 41.1 | 10.3 | 25.7 | 25.7 | 0 |

Bats appear only in v4. Elite matchups carry over except the Elder Wisp takes 20% of magic damage instead of 40%. Against Bats, Archer's level-one damage advantage per site is only 11%, despite the weakness indicator. The Archer also has more reach and costs less. Against Goblins its damage advantage is 178%.

### Sustained damage per 100 gold

Includes purchase and upgrades. Columns with identical damage multipliers are combined. Compare within a column. Values assume enough targets to use all attacks.

| Tower | Total gold | Goblin / Wisp | Wolf | Guard | Ogre | Bat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Archer 1 | 50 | 60.0 | 15.0 | 37.5 | 15.0 | 60.0 |
| Archer 2 | 100 | 53.3 | 13.3 | 33.3 | 13.3 | 53.3 |
| Archer 3 | 200 | 38.3 | 9.6 | 24.0 | 9.6 | 38.3 |
| Arcane 1 | 75 | 14.4 | 35.9 | 57.5 | 57.5 | 35.9 |
| Arcane 2 | 125 | 15.6 | 39.0 | 62.3 | 62.3 | 39.0 |
| Arcane 3 | 225 | 12.5 | 31.3 | 50.1 | 50.1 | 31.3 |
| Garrison 1 | 60 | 46.2 | 73.8 | 18.5 | 46.2 | 0 |
| Garrison 2 | 110 | 44.8 | 71.6 | 17.9 | 44.8 | 0 |
| Garrison 3 | 210 | 35.2 | 56.3 | 14.1 | 35.2 | 0 |

Arcane gains efficiency at level 2 because the 50-gold upgrade adds 25 power to a 75-gold tower. Archer's same-price upgrade adds seven power to a 50-gold tower. Archer still leads against Goblins at every level. Garrison's third soldier increases group capacity but cannot attack an already engaged enemy.

### Spell damage per target per cast

| Spell | Radius | Cooldown (s) | Goblin / Wisp | Wolf | Guard | Ogre | Bat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Meteor | 55 | 22 | 34 | 85 | 136 | 136 | 85 |
| Volley | 85 | 17 | 86.4 | 21.6 | 54 | 21.6 | 86.4 |
| Quake | 45 | 19 | 100 | 160 | 40 | 100 | 0 |

Quake can outperform Volley per Goblin even though it deals neutral damage. Volley has the larger area. Meteor and Volley have impact delays, so the number of enemies inside the target area at impact matters.

## What happened in combat

On Silverleaf Bend, every primary plan reached wave 5 with all ten lives. Here are the final results using the same hero position, build sites, upgrade priorities, Meteor and Quake.

| Ranged towers | Mage | Ranger | Breaches with Ranger |
| --- | ---: | ---: | --- |
| Archer | 10 | 2 | Two Ogres with 392 and 667 HP left |
| Arcane | 10 | 6 | One Ogre with about 2 HP left |
| Mixed | 10 | 2 | Two Ogres with 232 and 858 HP left |

Each defence also used two Garrisons. The Mage adds the damage type that covers the toughest late targets. With the Ranger, an Archer-heavy build duplicates the same weakness. The difference between two and six lives was a single breach, and the Arcane run came within a hit of perfection.

### Isolating the first tower

I swapped only the first Archer for Arcane in the mixed plan. I kept the other purchases on the same schedule and held back the 25 gold saved by the Archer. On Silverleaf Bend, I rotated the seven tower sites through the purchase order and used both heroes. Average actual damage by that one tower across 14 matched pairs follows.

| First tower | Waves 1–2 | Waves 3–5 | Against Goblins across all waves |
| --- | ---: | ---: | ---: |
| Archer | 538 | 1,950 | 1,139 |
| Arcane | 327 | 2,676 | 461 |

Archer removed 2.47 times as much Goblin health. Arcane made up the difference on the escorts. By final lives, Arcane led in five pairs, Archer in two and seven tied. All seven Mage pairs tied at ten lives. The swap study isolates tower performance but deliberately removes the cheaper tower's opportunity to reinvest its saving.

### Across the 15 scheduled Raiders days

All 15 v3 Raiders days in seeds 20815–20934 used the same two-Ogre finale. Ogres accounted for **54 of 57 breaches** across the 90 primary runs. In 31 of the 33 imperfect runs, only Ogres reached the keep. These figures count perfect defences out of 15. Purchases here use actual available gold.

| Hero | Archer | Arcane | Mixed |
| --- | ---: | ---: | ---: |
| Mage | 13 | 15 | 15 |
| Ranger | 0 | 10 | 4 |

With the standard site order, the separate single-tower swap across these 15 days and two heroes gave Arcane more lives in eight pairs and tied in 22. That result includes the standard Silverleaf Bend pair for each hero.

## Does the finding carry over to the preview?

In v4, the better tower depends on the hero. The same 120 days gave these results. Each cell is wins / perfect defences.

| Hero | Archer | Arcane | Mixed |
| --- | ---: | ---: | ---: |
| Mage | 114 / 87 | 110 / 51 | 119 / 88 |
| Ranger | 87 / 53 | 119 / 78 | 112 / 71 |

**Switching from Archer to Arcane cost the Mage 36 perfect finishes overall but gained the Ranger 25.** The hero's contribution changes which tower complements the squad. A blanket magic nerf would risk weakening a pairing already struggling on many days.

| Preview encounter | Archer left more lives | Same lives | Arcane left more lives |
| --- | ---: | ---: | ---: |
| Mixed | 36 | 44 | 24 |
| The Flood Pack | 5 | 4 | 19 |
| The Drowned Legion | 4 | 2 | 12 |
| The Night Swarm | 8 | 29 | 9 |
| The Siege Breakers | 5 | 5 | 14 |
| The Lantern Court | 9 | 2 | 1 |
| The Thornwood Raiders | 0 | 7 | 1 |
| Total | 67 | 93 | 80 |

Each day contributes two comparisons, one per hero. There are only four v4 Raiders days. The Night Swarm has a large number of ties despite the Bat's ballistic weakness. This test holds spells constant. It cannot separate escort composition from geography or show the best possible build.

### How much damage becomes useful?

Across 240 mixed v4 battles, the observations below count only damage that removed health. The attack-time measure sums cooldown windows capped at wave end, divided by deployed time. It includes time waiting to spawn, travel and gaps between targets in the denominator. Each soldier contributes separate time.

| Unit | Effective damage per battle | Damage per gold | Overkill | Attack-time share |
| --- | ---: | ---: | ---: | ---: |
| Archer towers | 4,579 | 18.35 | 5.9% | 38.4% |
| Arcane towers | 3,854 | 19.27 | 7.8% | 39.2% |
| Garrisons | 1,728 | 8.29 | 3.6% | 18.7% |
| Mage | 3,683 | — | 11.4% | 39.0% |
| Ranger | 3,334 | — | 7.5% | 39.4% |
| Meteor | 2,531 | — | 9.8% | — |
| Quake | 1,970 | — | 25.5% | — |

Tower rows aggregate all sites of the type. Hero averages include only the 120 runs using that hero. Damage per gold divides total useful damage by total gold spent, including upgrades. It depends on purchase timing and position. Garrisons also held enemies for 91.6 combined soldier-seconds per battle, which the damage column cannot value.

Archer's longer range did not produce substantially higher attack time here. Of 85,413 arrows launched by towers, 83,221 registered damage. Arcane applied all 21,116 attacks immediately. Overkill measures excess damage on landed hits only. A projectile that never lands is counted separately.

## Reproduction and limits

Run from the repository root with Node. The audit uses the existing instrumented combat engine and makes no balance or release changes.

```sh
node --test tests/lab/effectiveness.test.cjs
node tests/lab/effectiveness.cjs audit.json 120 20815
node tests/lab/audit-summary.cjs audit.json
```

The 894 runs comprise 720 v4 battles, 90 v3 Raiders battles, 60 v3 single-tower swap battles and 24 extra Silverleaf Bend rotations. They are repeated strategies on matched maps, not independent player observations. Tests compare observed and plain game results, damage accounting and purchase schedules.

The hero gets the highest road coverage at radius 68. Remaining sites are ranked by coverage at radius 68 for both ranged types and 52 for Garrisons. In zero-based indices Silverleaf Bend uses hero site 6 and tower sites 1, 0, 2, 5, 4, 7, 3. This shared positioning may miss sites that specifically favour long-range Archers. The first two towers are ranged. The third and fifth are Garrisons. Mixed uses Archer, Arcane, Garrison, Archer, Garrison, Archer, Arcane. Plans expand to four towers, upgrade the first two, then build out and upgrade as gold permits. Heroes train Power twice then Haste twice. Spells target clusters of at least three valid enemies at 0.75-second decision intervals.

**Next test.** Keep the road, rewards and opening fixed. Compare different proportions of armoured and fast escorts in the last two waves. Track how often the better ranged tower switches for each hero, whether a mixed defence still wins, and which enemies breach the keep. This tests encounter identity before changing universal damage multipliers.
