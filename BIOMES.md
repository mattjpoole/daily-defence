# Daily Defence biomes

Woodland and Marshlands describe the game as of [0.6.0](releases.md#v060--the-art-of-defence). Highlands is the [design for 0.7.0](TODO.md#v070--highlands).

## Woodland

Timber wagons take the western road through stands of oak and pine. Between the trees, the country opens into hay meadows and clearings. Where the road meets the river, a wooden bridge carries the wagons past the mill. Foresters, charcoal burners and millers know these woods well. When their carts come back empty, the watch at the keep knows to bar the gates.

**Threats.** Goblins and Wolves are common in the woods. Woodland’s exclusive encounters are **The Thornwood Raiders**, led by Goblins, and **The Lantern Court**, led by Wisps.

| Layout family | Where to make a stand |
| --- | --- |
| Classic Woodland | Look for bends where a tower can catch the same enemies again farther along the timber road. |
| The Clearing | The road skirts three sides of an open glade. Decide how much to spend on the first approach and what to keep for the far turn. |
| The Forest Edge | The road follows the forest boundary. Build inside the perimeter and weigh the long straights against the two outer corners. |

## Marshlands

Narrow causeways link islands of dry ground across a maze of reeds and dark water. Fishing families tend their nets beside the ferry landings, and grain carts wait for the water to fall below the old road stones. In thick mist the islanders steer by the sound of bells. Some say they can still hear the one in the sunken chapel.

**Threats.** Guards and Wisps are common in the marshes. The two exclusive encounters are **The Flood Pack**, led by Wolves, and **The Drowned Legion**, led by Guards.

| Layout family | Where to make a stand |
| --- | --- |
| Causeway | Follow the winding road across the water. A well-placed tower can cover more than one stretch. |
| Long Road | Each tower gets a single firing opportunity as enemies pass. Spread the defence so survivors come under fresh fire on the way to the keep. |
| Choke Point | Several sites cover the approach together. Decide when to stop reinforcing the entrance and start building beyond the crossing. |

## Highlands

On the kingdom’s sparsely settled frontier, purple heather runs across windswept moors broken by rocky outcrops. Roads climb through winding mountain passes and drop into sheltered glens. A handful of crofts still send smoke above the valley floor. Beside them, the grass grows over the foundations of a market square. The old road is wide enough for two laden carts to pass, and a lone watchman now tends the beacon where a whole garrison once stood.

**Landscape and colour.** Draw on the Scottish Highlands. Use muted greens and heather purple across the open moor, weathered grey stone on the heights and touches of autumn gold in the glens.

### Proposed Highlands layout families

#### The Moor

A gently sloping road sweeps across open heath with few sharp turns. Scatter the eight tower sites across three or four isolated rocky outcrops. Leave stretches of road beyond the reach of even an Archer and vary the length and position of those gaps each day.

Players decide which outcrops to reinforce and where to intercept survivors. A well-timed spell can catch a group crossing open ground between defensive positions.

#### The Glen

The road squeezes through a narrow pass, opens into a sheltered valley and narrows again on the way to the keep. Place three or four sites around each pass, with any remaining sites on the valley floor. Vary the angles of the approaches so either pass can offer the stronger position.

Players can commit to one stronghold or divide their resources between two defensive lines. A stronger exit pass gives them a reason to let enemies cross the valley before making their stand.

#### The Switchback

Two or three roughly parallel stretches of road climb the mountainside, joined by tight hairpin bends. Place some sites on ridges between stretches and others beside the bends. Vary the spacing so a ridge tower can engage the same enemy on successive passes, while a tower at a hairpin can keep it in range through the turn.

Players weigh repeated attacks against sustained fire. In the Phase 6 trial, each seed keeps one of the two central ridge sites. The other moves towards the outside of its hairpin. The ridge choice stays the same across encounters and practice attempts.

#### Shared layout constraints

- Keep one entrance, one continuous road to the castle and eight tower sites.
- Allow straight segments at arbitrary angles, including horizontal and vertical runs. Keep bends readable at game scale and leave enough space for the road edges, tower sites and scenery to remain distinct.
- Keep the final approach to the castle horizontal or vertical so the road meets the existing gatehouse cleanly.
- Measure actual road length along every segment and use the shortest distance to the road when placing towers and scenery. Check that spell targeting and visual effects align with the displayed road.
- Aim for road lengths comparable to existing layouts. Compare coverage gaps and repeated firing opportunities at each tower range on matched encounters.
- Preserve historical map generation and existing combat behaviour.

### Enemy population and encounters

| Prevalence | Enemies |
| --- | --- |
| Common | Highland Berserkers, Guards and Wolves |
| Uncommon | Goblins, Wisps and Ogres |
| Only during The Awakening | Stone Golems and their elite variant, Ancient Golems |
| Excluded | Bats and Dire Bats |

Keeping the Golems for **The Awakening** gives returning players something rare to discover. They are the only enemy family in Highlands with a damage immunity.

| Daily threat | Availability in Highlands |
| --- | --- |
| The Awakening | Exclusive to Highlands. Stone Golems lead the encounter. Ogres cannot appear. |
| The Reivers | Exclusive to Highlands. Highland Berserkers can also appear on other days. |
| The Siege Breakers | Shared with Woodland and Marshlands. Ogres descend through the mountain passes. |
| Mixed | No named encounter. Draw from the common and uncommon enemies above. |

**The Night Swarm** stays in Woodland and Marshlands. Their four exclusive encounters remain in their home biomes.

### Proposed enemy stats for 0.7.0

These are starting values for playtesting, before wave scaling. Threat is the cost against the wave budget. Each breach costs one life.

| Enemy | Base HP | Base speed | Gold | Threat |
| --- | ---: | ---: | ---: | ---: |
| Stone Golem | 240 | 10 | 18 | 24 |
| Ancient Golem | 360 | 10 | 27 | 36 |
| Highland Berserker | 84 | 20, then 30 when Berserk | 7 | 9 |
| Mounted Reiver | 60 mount + 84 rider | 32 mounted, then 20 or 30 on foot | 11 | 14 |

### The Awakening

*For centuries the standing stones have watched over the glen. This morning, the shepherd counted one fewer on the hillside. Now the ground is trembling.*

**Stone Golems** lead this Highlands-exclusive encounter. Forgotten magic has roused the standing stones, and magic can unravel the enchantment that holds them together. Arrows shatter against their stone skin. Garrison soldiers can hold them in place while Arcane towers attack.

| Trait | Stone Golem and Ancient Golem |
| --- | --- |
| Melee | Resistant, takes 40% of normal damage |
| Ballistic | Immune, takes no damage |
| Magic | Weak, takes 160% of normal damage |
| Garrison | Normal hold time |

The **Ancient Golem** has 50% more health. Its speed, defences, Garrison hold time and castle damage stay the same.

#### Proposed waves and timing

Only **Wisps, Wolves and Goblins** can escort the Golems. Draw one to three escort species for the day using their Highlands weights. This limits The Awakening to four species in total, counting Ancient Golems as Stone Golems.

| Wave | Stone Golem cap | Ancient Golem cap | Total Golem cap | Spawn interval multiplier | Seconds between spawns |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 0 | 1 | 100% | 1.37 |
| 2 | 2 | 0 | 2 | 100% | 1.25 |
| 3 | 3 | 1 | 4 | 110% | 1.23 |
| 4 | 3 | 2 | 5 | 100% | 1.00 |
| 5 | 5 | 2 | 7 | 90% | 0.78 |

Keep the existing gold and threat budgets. Golem counts can vary up to these caps. Spend the remaining budget on escorts even when the usual signature enemy target would call for more Golems. At the wave 5 caps, five Stone Golems and two Ancient Golems use 144 gold and 192 threat points.

From wave 3, aim for pairs of Golems, with Ancient Golems leading where possible. Send escorts between groups so they can overtake the stones. The intervals apply to individual spawns across the whole wave, rounded here before the usual seeded ±5% variation.

### The Reivers

*The warning beacon burns above the glen. The cattle have been driven off, the crofts lie empty, and the sound of hooves carries across the moor.*

**Highland Berserkers** lead this Highlands-exclusive raid. Lightly armoured and armed with axes and round shields, they pick up speed when wounded. Garrison soldiers can intercept them before they break through.

| Trait | Highland Berserker and Mounted Reiver, mounted or on foot |
| --- | --- |
| Melee | Weak, takes 160% of normal damage |
| Ballistic | Takes normal damage |
| Magic | Resistant, takes 40% of normal damage |

**Berserk** triggers once on foot when the fighter’s health reaches 50% or less (42 base HP). Speed rises by 50%, from 20 to 30, with a visible change in appearance and running animation. Further hits grant no extra speed. Resistances and Garrison engagement stay the same.

The **Mounted Reiver** fights in two stages.

1. **Mounted.** The Reiver charges at speed 32. Damage to the mount cannot trigger Berserk.
2. **On foot.** When the mount falls, carry any excess damage from the hit over to the rider’s full health. The rider slows to speed 20 unless the hit leaves them at half health or less, in which case they immediately go Berserk at speed 30. Enough excess damage can defeat both in one hit.

Count the mount and rider as one enemy for achievements and breaches. Award 11 gold once, only when the rider dies. A breach at either stage costs one life.

#### Proposed Reiver waves and timing

Only **Wolves, Guards and Goblins** can accompany the raiders. Draw one to three supporting species for the day using their Highlands weights. Wolves run with the hunting parties, armoured Guards follow on foot and Goblins trail behind in search of loot.

| Wave | Composition | Mounted Reiver target | Raider share of gold budget | Spawn interval multiplier | Seconds between spawns |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | Raiding scouts | 0 | No fixed target | 100% | 1.37 |
| 2 | Berserker warbands | 0 | No fixed target | 100% | 1.25 |
| 3 | First mounted leader | 1 | 55% | 90% | 1.01 |
| 4 | Reinforcements | 2 | 65% | 75% | 0.75 |
| 5 | Full cavalry assault | 4 | 75% | 60% | 0.52 |

From wave 3, aim for groups of four raiders, with Mounted Reivers leading where possible and escorts between groups. Count both Highland Berserkers and Mounted Reivers towards the minimum raider share of the wave’s gold target, subject to the existing gold and threat budgets. The intervals apply to individual spawns across the whole wave, rounded here before the usual seeded ±5% variation.

Playtest **four Mounted Reivers in wave 5** first. If the final assault proves too difficult, try three on the same battlefields.

## The daily rotation

### Agreed weightings for 0.7.0

Choose Woodland, Marshlands or Highlands with equal probability (⅓ each). Then use the selected biome’s column below. **Mixed** means no named encounter. A dash means the encounter cannot appear in that biome.

| Daily threat | Woodland | Marshlands | Highlands |
| --- | ---: | ---: | ---: |
| Mixed | 25% | 40% | 35% |
| The Thornwood Raiders | 18.75% | — | — |
| The Lantern Court | 18.75% | — | — |
| The Flood Pack | — | 15% | — |
| The Drowned Legion | — | 15% | — |
| The Night Swarm | 18.75% | 15% | — |
| The Siege Breakers | 18.75% | 15% | 15% |
| The Reivers | — | — | 35% |
| The Awakening | — | — | 15% |

Across the full rotation, Mixed accounts for one third of days, down slightly from 34% in 0.6.0. The Awakening accounts for 5% of days, or once every 20 days on average.

Aim for a similar spread of difficulty in each biome. Vary the road and the threats so different strategies have their day. Sensible play should usually earn a victory. Leave room for an occasional easy perfect defence and for harder days when practice reveals how to stop the one enemy that slipped through.

### Enemy population weightings for 0.7.0

Each day draws two to five distinct species. A named encounter guarantees its lead species first. The generator then uses the relative weights below to fill the remaining places. On Mixed days it draws the entire population this way. A dash excludes a species from the draw. Wave composition determines how many of each species appear.

| Enemy | Woodland | Marshlands | Highlands |
| --- | ---: | ---: | ---: |
| Goblin | 6 | 1 | 2 |
| Wolf | 6 | 3 | 6 |
| Guard | 3 | 6 | 6 |
| Wisp | 1 | 6 | 2 |
| Ogre | 1 | 3 | 1 |
| Bat | 3 | 3 | — |
| Highland Berserker | — | — | 4 |
| Stone Golem | — | — | The Awakening only |

**The Awakening** guarantees Stone Golems and draws escorts only from Wisps, Wolves and Goblins. Stone Golems and Ancient Golems never appear on other days. **The Siege Breakers** still guarantees Ogres in all three biomes regardless of their weight.

**The Reivers** guarantees Highland Berserkers and draws escorts only from Wolves, Guards and Goblins.
