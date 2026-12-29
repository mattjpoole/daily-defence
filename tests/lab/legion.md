# The Drowned Legion and the value of changing strategy

## Why the Knight succeeds

The Competent Melee preference reads the Guard threat and takes Meteor and Volley. Its skill rule checks whether the hero deals less than half damage to the dominant threat in the upcoming wave. Guards and Veteran Guards take 40% melee and 160% magic damage. On all 36 baseline runs the Knight diverted all four points to Meteor, improving both damage and cooldown. The Magic preference starts with the Mage, Volley and Quake and upgrades the Mage.

Across the Knight baseline runs, Guards and Veterans absorbed 86.3% of all damage dealt. Of the damage to those two enemy types, Meteor dealt 57.6%, Arcane towers 9.6% and all melee sources combined 7.1%, including 3.3% from the Knight. These figures pool actual damage, capped at remaining health. One Veteran escaped.

## Matched first attempts

Nine natural Legion days in 20815–20934, four execution seeds each. Every row below uses Meteor and Volley. The two skill columns show perfect defences out of 36 with the hero or Meteor fully trained. All 288 battles in this table were victories. Tower preference guides purchases, with normal responses to previews, funds and combat.

| Tower preference | Hero | Hero skills | Meteor skills |
|---|---|---:|---:|
| Melee | Knight | 15 | 35 |
| Melee | Mage | 22 | 35 |
| Magic | Knight | 19 | 36 |
| Magic | Mage | 34 | 36 |

With the Magic preference and Mage skills, replacing Quake with Meteor alongside Volley raised perfect defences from 18 to 34. With Melee purchases and Meteor skills, both heroes achieved 35. The skill decision matters more here than the hero label. These trials give no reason to weaken Guard resistance. They leave open whether Meteor is too strong across other encounters.

Run `node tests/lab/legion.cjs` from the project root. The [720 trials](legion-days.csv) include all combinations of both heroes, two purchase preferences and four ordered spell pairs under normal training, plus opposite training choices for Meteor and Volley. M means Meteor, V means Volley and Q means Quake. The 72 standard Melee and Magic results reproduced the prior audit. Observational damage logging does not change decisions or combat.

## How much does changing preference add?

From the [original](magic-days.csv) and [repeat](magic-repeat-days.csv) studies, compare Magic, Melee and Ballistic on each identical day and execution seed. The best single preference is chosen across the biome. Any preference counts each case once if at least one achieved perfection. This is a hindsight upper bound for these three choices, not a prediction of human success.

| Biome | Best single preference | Any preference | All three perfect | Only one perfect |
|---|---:|---:|---:|---:|
| Woodland | Magic 194/196 | 196/196 | 168/196 | 8/196 |
| Marshlands | Melee 207/284 | 243/284 | 136/284 | 62/284 |

Woodland's gap is just 1.0 percentage point versus 12.7 in Marshlands. Magic missed only 20859 on execution seed 3 and 20864 on seed 1. In 85.7% of Woodland cases all three preferences were perfect. Investigate those overlapping successes before adjusting individual units.

Each Competent preference can adapt. In the separate single-seed Adaptive profile controls with preset squads and purchase orders, fixed Magic achieved 25/49 Woodland perfect defences, fixed Ballistic led with 39/49, and the union of four fixed plans reached 46/49. Those controls use a different player policy. Compare within each set.
