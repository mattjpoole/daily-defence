# Player profiles · 120 matched days

**Adapting improved perfect defences in Marshlands by 16 days and cost one in Woodland.** A single balanced plan already perfected 46 of 49 Woodland days. All 14 days where none of the six practice plans achieved perfection were in Marshlands.

Seeds 20815–20934 used the unchanged v4 preview with one Ogre slot per wave. Seven independent battles per seed produced 840 outcomes. Expert reuses six of these attempts. See [remaining lives by day](profile-days.csv). Zero means defeat and ten means perfect.

| Profile | Wins | Win target | Perfect | Perfect target |
| --- | ---: | ---: | ---: | ---: |
| Casual | 9/120 (7.5%) | 60–75% | 0/120 (0%) | 5–10% |
| Competent | 115/120 (95.8%) | 85–95% | 84/120 (70%) | 20–35% |
| Adaptive | 120/120 (100%) | 95–100% | 99/120 (82.5%) | 40–60% |
| Expert | 120/120 (100%) | 100% | 106/120 (88.3%) | 80–95% |

## What changes with the threats?

Each entry counts perfect days. The three specialist columns change the squad and tower order together. The same placement and casting policy applies to the balanced plan and specialists.

| Group | Days | Balanced | Ballistic | Magic | Melee | Reedwatch | Adaptive | Expert |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All | 120 | 84 | 62 | 82 | 37 | 83 | 99 | 106 |
| Woodland | 49 | 46 | 39 | 44 | 23 | 44 | 45 | 49 |
| Marshlands | 71 | 38 | 23 | 38 | 14 | 39 | 54 | 57 |
| Without Ogres | 65 | 57 | 56 | 52 | 29 | 54 | 58 | 62 |
| With Ogres | 55 | 27 | 6 | 30 | 8 | 29 | 41 | 44 |
| Mixed | 52 | 37 | 30 | 34 | 18 | 37 | 44 | 45 |
| The Flood Pack | 14 | 10 | 2 | 10 | 5 | 9 | 12 | 13 |
| The Drowned Legion | 9 | 4 | 3 | 3 | 0 | 4 | 7 | 7 |
| The Night Swarm | 23 | 20 | 16 | 23 | 4 | 20 | 20 | 23 |
| The Siege Breakers | 12 | 3 | 2 | 4 | 1 | 5 | 7 | 8 |
| The Lantern Court | 6 | 6 | 5 | 4 | 6 | 4 | 6 | 6 |
| The Thornwood Raiders | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 4 |

The balanced Competent plan had the most perfect days among fixed plans. Adaptive gained 19 and lost four relative to it. Practice added seven perfect days beyond Adaptive. All six plans were perfect on 23 days. Exactly one was perfect on 12 days, including nine for Adaptive. Seed 20858 rewarded only Ballistic, 20914 only Magic and 20867 only Reedwatch. The CSV breaks ties in practice order and never counts a tie as an exclusive success.

The Night Swarm is a useful test case. The magic plan perfected every day, including seven where the ballistic plan leaked. Magic also carries Volley and builds Archers. This comparison cannot isolate the damage type responsible. The next experiment should hold each road and economy fixed, vary one threat feature at a time, and compare the same plans on each version. Look for changes in which plan achieves perfection while preserving ordinary victories. Small encounter samples and the association between biomes, geometry and enemies limit causal conclusions.

## How to interpret the profiles

- **Casual** keeps the starting Knight, buys near the entrance, opens Archer and Garrison, then adds at most one tower per wave. It attempts two tower upgrades, trains once and casts Meteor at most once per wave. It lost twice in wave 3, 27 times in wave 4 and 82 times in wave 5. Check its unspent resources and behaviour against human logs before changing difficulty.
- **Competent** uses Mage, Meteor and Quake with a fixed balanced tower order. It favours long road coverage, trains Power then Haste, spends between waves and aims at groups every 0.75 seconds when spells are available. The specialist alternatives favour Archer/Ranger, Arcane/Mage or Garrison/Knight.
- **Adaptive** chooses a squad from the named encounter, defaulting to the balanced squad on mixed days. It weights tower purchases and upgrades by current preview health, damage matchups, coverage and existing towers. It prioritises effective spell hits and Ogres, and can move to an empty site ahead of a survivor every four seconds. It moved on 59 days. Its choices never use hidden queues or future outcomes.
- **Expert** keeps the highest remaining lives after trying Adaptive, Competent, Ballistic, Magic, Melee and the previous Reedwatch Mage benchmark. This measures a limited practice search, not first-attempt skill or proof of a map's maximum score. Reedwatch reproduced its previous 118 victories and 83 perfect defences.

These are deterministic models. The targets are comparisons, never inputs to decisions. Reproduce with `node tests/lab/profiles.cjs 120 20815 results.json`. Run `node --test tests/lab/profiles.test.cjs` for profile checks.
