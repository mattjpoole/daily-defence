# Simulator review · Night Swarm recovery

The 0/41 Melee result describes a fixed purchasing plan. The simulator used a Knight, Quake and Meteor and opened with Garrison plus Archer. It planned three Garrisons, two Archers and two Arcane towers. All 41 runs built three Garrisons. Only 32 survived to buy all seven towers. The Knight, soldiers and Quake cannot damage Bats.

## What each simulated player actually does

| Plan | Hero | Spells | Purchase order or decision rule |
| --- | --- | --- | --- |
| Casual | Knight | Meteor, Volley | Archer, Garrison, Arcane, Archer, Archer, Garrison. At most two tower upgrades. Trains once and casts only Meteor, at most once per wave. |
| Competent | Mage | Meteor, Quake | Archer, Arcane, Garrison, Archer, Garrison, Archer, Arcane |
| Ballistic | Ranger | Volley, Meteor | Archer, Archer, Arcane, Archer, Garrison, Archer, Arcane |
| Magic | Mage | Meteor, Volley | Arcane, Arcane, Archer, Garrison, Arcane, Archer, Arcane |
| Melee | Knight | Quake, Meteor | Garrison, Archer, Arcane, Garrison, Garrison, Archer, Arcane |
| Adaptive | From encounter | From encounter | Uses current preview health and matchups, road coverage and tower diversity. Can move the hero to intercept survivors. |
| Reedwatch | Mage | Quake, Meteor | Adapts sites to the road. Replays a recorded purchase schedule including mid-wave spending and uses cluster targeting. |
| Expert | Varies | Varies | Best completed result from six attempts, excluding Casual. A practice benchmark, not a single attempt. |

The specialists and Competent choose good sites for their fixed tower order. They spend between waves, train hero Power twice then Haste twice, and target groups of three or more susceptible enemies every 0.75 seconds if a spell is ready. They never sell towers or move the hero after initial placement. Adaptive uses the same training and purchase windows by default, with different targeting and reactive movement. On Night Swarm it commits to Ranger, Volley and Meteor before seeing wave 1.

## Controlled comparison

Eight policies on each of the 41 Night Swarm days among seeds 20815–21054 produced 328 battles. All kept the Knight, Quake, Meteor, hero position, training and casting rules. All but the last row kept the same two initial towers and sites. Each cell is wins / perfect defences out of 41.

| When purchasing starts following the current preview | Between waves only | Also during combat |
| --- | ---: | ---: |
| Never, keep the original order | 0 / 0 | 3 / 0 |
| After losing a life | 3 / 0 | 9 / 0 |
| Before wave 2 | 35 / 13 | 37 / 21 |
| Before wave 1 | 38 / 24 | 40 / 26 |

The first lost life occurred in waves 1 through 5 on 4, 1, 13, 9 and 14 days respectively. In 23 runs there was no breach until wave 4 or later. The leak trigger responds to any lost life and does not identify the enemy. It cannot restore a perfect defence.

The live policy checks at 0.75-second intervals and allows one purchase every 1.5 seconds after it engages, with normal between-wave spending. It uses only the current displayed composition, never future queues. It cannot sell a bad investment. Earlier purchases also change available gold and later choices. The results measure recovery under these specific rules, not human win probabilities.

## Reproduce and extend

Run `node tests/lab/recovery.cjs recovery.json` and `node --test tests/lab/profiles.test.cjs`. The original 41 control runs reproduced the prior hero, spells, purchases, movement, casts and wave results. The JSON records remaining lives, gold, tower decisions, movements and mid-wave purchases.

The optional third argument to `play(day, mode, options)` in [profiles.cjs](profiles.cjs) separates squad selection, purchase adaptation, mid-wave purchases, reaction interval, movement and spell targeting. Defaults preserve earlier studies. The recovery comparison changes only shopping and timing.

Before using these profiles to set difficulty, validate spending and response times against human gameplay logs. In particular, compare the time of the first visible threat, the first breach and the first corrective purchase. Then test selling, skill allocation, reserved sites and the Stillwater movement policies separately. Keep the fixed plans as controls.
