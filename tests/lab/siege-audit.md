# Siege Breakers · reading the briefing

The strongest explanation is that the simulator commits twice to the same counter. It selects an anti-Ogre squad, then keeps buying as though Ogres dominate each wave. The same squad performs well when purchases and training follow the preview.

## What the player sees

The [briefing](../../ui.js) shows the biome, map name and local story, The Siege Breakers title, Ogre artwork and one of two [clues](../../js/stories.js).

> A handprint spans the width of the gatehouse door.

> Each distant footfall shakes loose a little mortar.

Both correctly signal Ogres. Neither specifies how many, when they arrive or what accompanies them. Squad selection happens before the first preview. Later previews show counts and types with enemy details on tap. The simulator gets the lead type directly. These runs cannot tell us how a person reads the text.

## Actual wave composition

Across all 12 original v4 Siege Breakers days in seeds 20815–20934, the [generator](../../js/generators/v4.js) limits Ogres to one per wave and excludes them from the opening. From wave three it places the Ogre about two thirds through the spawn order. Other named leads can form large parties. An Ogre costs four lives if it escapes.

| Wave | Days with Ogre | War Chiefs | Total enemies | Ogre HP share | Ballistic-weak HP share |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 0 | 88 | 0.0% | 59.5% |
| 2 | 9 | 0 | 110 | 38.3% | 38.0% |
| 3 | 12 | 0 | 167 | 33.3% | 39.1% |
| 4 | 12 | 0 | 248 | 24.1% | 44.6% |
| 5 | 12 | 2 | 373 | 18.4% | 44.9% |

The HP columns pool scaled health within each wave, including elites. The average of the 12 per-day Ogre shares is 23%. HP alone does not capture life cost or how hard a single durable target is to kill.

## Matched first attempts

Each row uses the same 12 days with four execution seeds, totalling 48 attempts. The biome rule chooses Ranger with Meteor and Volley in Marshlands or Volley and Quake in Woodland. The encounter rule chooses Mage with Meteor and Quake. Columns for purchases show mean gold spent including upgrades. Escapes are enemy counts across the 48 attempts, ending at defeat.

| Squad | Spending and training | Wins | Perfect | Ogres escaped | Escorts escaped | Archer | Garrison | Arcane |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ranger | Biome alone | 48 | 22 | 32 | 20 | 419 | 252 | 152 |
| Ranger | 20% lead | 45 | 23 | 25 | 28 | 246 | 272 | 293 |
| Ranger | 40% lead | 48 | 19 | 8 | 48 | 144 | 289 | 385 |
| Ranger | 60% lead | 48 | 17 | 7 | 61 | 45 | 322 | 471 |
| Ranger | Wave preview | 47 | 15 | 32 | 16 | 426 | 161 | 252 |
| Mage | Biome alone | 48 | 26 | 8 | 63 | 410 | 255 | 148 |
| Mage | 20% lead | 48 | 15 | 6 | 74 | 267 | 286 | 273 |
| Mage | 40% lead | 44 | 9 | 3 | 142 | 130 | 301 | 375 |
| Mage | 60% lead | 41 | 4 | 0 | 221 | 44 | 283 | 463 |
| Mage | Wave preview | 48 | 36 | 8 | 49 | 400 | 158 | 280 |

A lead percentage reserves that fraction of the forecast for Ogres and allocates the rest by biome, including its ordinary Ogre weight. The standard 60% rule therefore gives Ogres 62% in Woodland and about 65% in Marshlands. The 20% and 40% rows are diagnostic assumptions only. The preview uses current scaled health proportions for each type. All cases share Adaptive execution, purchasing events, movement, placement and casting. Combat feedback into spending and skills is disabled throughout, as in the original preview comparison.

## Where lives went

With the Mage and 60% lead forecast, 145 Wisps and 74 Bats accounted for 219 of 221 escapes. Wisps resist magic. Bats ignore melee. Both are weak to ballistic damage. All Ogre escapes with the preview-led Mage squad were War Chiefs.

The original two defeats were on Long Road. Seed 20844 lost four lives in wave four and six in wave five to Bats and Wisps. Seed 20901 opened with two entirely Wisp waves and finished with 26 Wisps and one Ogre. The Ogre never leaked in either defeat. The earlier forced Choke experiment on 20844 used a different layout and policy.

| Day | Layout | Ogre waves | Mage + 60% lives by wave | Mage + preview lives by wave |
| --- | ---: | ---: | ---: | ---: |
| 20821 | longroad | 2, 3, 4, 5 | 10/10/10/9/4 | 10/10/10/9/1 |
| 20844 | longroad | 2, 3, 4, 5 | 10/10/10/6/0 | 10/10/10/10/4 |
| 20850 | classic | 2, 3, 4, 5 | 10/10/10/10/9 | 10/10/10/10/10 |
| 20856 | choke | 2, 3, 4, 5 | 10/10/10/10/10 | 10/10/10/10/10 |
| 20864 | classic | 2, 3, 4, 5 | 10/10/10/10/5 | 10/10/10/10/10 |
| 20867 | classic | 2, 3, 4, 5 | 10/10/10/10/6 | 10/10/10/10/10 |
| 20889 | choke | 2, 3, 4, 5 | 10/10/10/10/1 | 10/10/10/10/2 |
| 20901 | longroad | 3, 4, 5 | 10/10/10/7/0 | 10/10/10/10/10 |
| 20904 | longroad | 2, 3, 4, 5 | 10/10/10/10/7 | 10/10/10/10/10 |
| 20907 | causeway | 2, 3, 4, 5 | 10/10/10/10/8 | 10/10/10/10/10 |
| 20915 | longroad | 3, 4, 5 | 10/10/10/10/8 | 10/10/10/10/10 |
| 20932 | longroad | 3, 4, 5 | 10/10/10/8/5 | 10/10/10/10/10 |

## Recommendation

Retain the encounter and current balance while testing whether players understand the distinction between a dangerous single enemy and a mass attack. A possible story hint is “Quick footsteps fill the silence between the heavy ones.” In future simulator work, test treating the lead as a reason to bring a counter and use the preview to decide how heavily to invest. There is no evidence for one universal replacement percentage.

Run `node tests/lab/siege-audit.cjs` then `node tests/lab/siege-report.cjs`. The 480 trials reproduce 108 existing controls on lives, gold, casts, tower expenditure and squad. [Wave data](siege-waves.csv) · [Trial results](siege-runs.csv) · [Original intelligence audit](intelligence.md).
