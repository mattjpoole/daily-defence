# Named encounters · v4 preview

**On the original 120 maps, Adaptive gained 38 perfect days over Competent, up from 15.** On the next 120 maps the gap was 40 days. These are simulator results with the [same profiles](profiles.md) and existing unit stats, including one Ogre slot per wave. Expert takes the best of six completed attempts.

## What changed

The preview preserves the daily population, encounters, first two waves and mixed queues on 365 checked seeds from 20815. The other changes apply to named waves 3–5.

- The five non-siege encounters aim to spend 55%, 65% and 75% of the wave bounty on the advertised enemy before filling the remaining slots. One, two and four elite leaders head groups of their own species. Escorts appear between groups. A supporting Ogre appears only in wave 4 if selected.
- The Siege Breakers put their first Ogre about two-thirds of the way through the column, with the existing chance of a War Chief in the finale.
- Late waves use shorter spawn intervals, especially for Raiders and the Swarm. The Siege Breakers retain their original pacing. The game still applies the seeded spacing variation and the same threat and gold limits.

## Matched comparison

Cells show wins / perfect defences. The first three columns use identical seeds 20815–20934. The last column uses fresh seeds 20935–21054.

| Profile | Earlier v4 | Composition and order only | With tighter spacing | Fresh days |
| --- | ---: | ---: | ---: | ---: |
| Casual | 9 / 0 | 9 / 1 | 5 / 0 | 8 / 1 |
| Competent | 115 / 84 | 116 / 91 | 110 / 59 | 113 / 61 |
| Adaptive | 120 / 99 | 120 / 106 | 120 / 97 | 120 / 101 |
| Expert | 120 / 106 | 120 / 111 | 120 / 104 | 120 / 110 |

Competent and Adaptive still exceed the perfect-defence targets. Casual struggles too much to treat this as validated difficulty. Tighter spacing did more to differentiate plans than changing the enemy mix alone.

## Which plans succeeded?

Combined wins / perfect defences on 240 days. Each column represents a whole plan, including spells and placement. For example, the magic specialist still uses Volley and Archers.

| Encounter | Days | Balanced | Ballistic | Magic | Melee | Adaptive |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Thornwood Raiders | 16 | 16/16 | 16/15 | 16/16 | 16/14 | 16/16 |
| Lantern Court | 15 | 12/0 | 15/14 | 9/0 | 14/4 | 15/13 |
| Flood Pack | 21 | 21/8 | 5/1 | 20/8 | 21/10 | 21/14 |
| Drowned Legion | 16 | 16/6 | 16/5 | 16/12 | 9/1 | 16/14 |
| Night Swarm | 41 | 34/15 | 41/33 | 41/24 | 0/0 | 41/37 |
| Siege Breakers | 32 | 28/7 | 15/2 | 28/17 | 19/6 | 32/22 |
| Mixed | 99 | 96/68 | 78/56 | 96/68 | 78/37 | 99/82 |

Magic was the best fixed plan overall at 145 perfect days. Adaptive achieved 198. The Swarm punished the melee plan on every day, and the Court defeated the balanced plan three times. Both deserve human checks. The Raiders still reward too many plans equally.

[Daily results](encounter-days.csv) give final lives. [Wave metrics](encounter-waves.csv) give health shares, mean movement speed, approximate time between first and last spawn and the cost of letting every enemy through, before the ten-life cap. Resistance shares include immunity.

## Silverleaf Bend

[Try the Raiders on the same road](../../index.html?seed=20816&generator=4&playtest=4&family=classic&encounter=raiders). This is an explicit preview override. The natural v4 seed is mixed. Wave 5 has 36 Goblins, four Chieftains, three Guards and two Wolves.

With the [audit's fixed placement](effectiveness.md), Mage plus Arcane finished with six lives after one Chieftain and three Goblins breached the keep. Mage plus Archer finished with ten. Across all 15 historical Raiders roads with the encounter forced in v4, Goblins and Chieftains caused 44 of 51 breaches. In the v3 audit Ogres caused 54 of 57. The same 90 setups yielded 89 victories in each version. This comparison includes the generator and ruleset differences between v3 and v4.

## Repeat the preview

```sh
node tests/lab/profiles.cjs 120 20815 matched.json
node tests/lab/profiles.cjs 120 20935 fresh.json
node tests/lab/encounters.cjs 240 20815
node tests/lab/raiders.cjs
```

The previous v4 and composition-only figures are historical snapshots. The local picker uses the tighter spacing and a separate checkpoint key. No hosted cutoff has been set.
