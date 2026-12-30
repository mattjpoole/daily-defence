# When does a defence lose lives?

Run `node tests/lab/highlands-pressure.cjs` to regenerate the [first attempts](highlands-pressure.csv). Days 22643–23007 use the natural v5 rotation with the revised Switchback. Each day has four Competent preferences (balanced, ballistic, melee and magic) and a separate Casual balanced run. The first 480 Competent results match the [120-day rotation](highlands-one-ridge.csv) on map, preference, final lives and every wave loss. Preferences on a day share the same challenge.

## Competent first attempts

| Biome | Days | Attempts | Lives lost W1 / W2 / W3 / W4 / W5 | W5 share | W5 breaches / all breaches | Perfect through W4, then lost lives |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Woodland | 127 | 508 | 0 / 0 / 0 / 12 / 207 | 94.5% | 147/150 | 67/505 (13.3%) |
| Marshlands | 108 | 432 | 0 / 0 / 1 / 40 / 449 | 91.6% | 290/301 | 140/421 (33.3%) |
| Highlands | 130 | 520 | 0 / 0 / 4 / 0 / 174 | 97.8% | 87/88 | 65/519 (12.5%) |

The last column counts attempts that entered wave five with ten lives and ended below ten, divided by all attempts entering with ten. Losing perfection rarely meant losing the battle. Only one Competent run ended in defeat, in Marshlands.

Counting each enemy once removes the extra weight of Ogre damage. Wave five still accounted for 98.0% of Woodland breaches, 96.3% in Marshlands and 98.9% in Highlands. Across Highlands, all 436 non-Siege attempts reached wave five intact. Of these, 20/172 Mixed, 21/200 Reivers and 5/64 Awakening attempts lost lives in the final wave. Siege Breakers cost 19 of 83 intact runs their perfect defence.

## Sensitivity to play style

| Biome | Competent balanced W5 share | Casual balanced W5 share | Casual attempts losing lives before W5 |
| --- | ---: | ---: | ---: |
| Woodland | 57/69 (82.6%) | 609/706 (86.3%) | 22/127 |
| Marshlands | 199/219 (90.9%) | 333/485 (68.7%) | 29/108 |
| Highlands | 70/74 (94.6%) | 470/626 (75.1%) | 47/130 |

The Casual profile shows that earlier Highlands waves can already punish weaker openings. Losses stop at defeat, so early defeats also reduce exposure to wave five. These profiles measure simulator decisions, not human difficulty ratings. Across the seven selected human first attempts, 30/31 lives were lost in wave five and five of six intact runs lost perfection there. The maps were deliberately chosen across difficulty levels. Compare retries on those maps before changing the difficulty curve.
