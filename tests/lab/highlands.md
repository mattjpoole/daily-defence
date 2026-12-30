# Highlands terrain comparison

Run `node tests/lab/highlands.cjs 8` from the repository root. An optional second argument saves per-day results to a CSV. This local comparison covers seeds 20818–20825. Each of the nine roads per seed faces identical v4 Marshlands Mixed and Siege Breakers scripts. The Competent simulator tries balanced, ballistic, melee and magic preferences once each, with the same pre-battle information across maps. The 576 battles measure terrain effects only.

## Results

Road lengths are in game units. Each tower column gives the **mean longest uncovered gap / mean number of sites with separate firing opportunities**. The simulator samples 200 evenly spaced points per road using all eight sites at each range. A site that keeps an enemy in range around a hairpin counts as one continuous opportunity. Encounter columns show **wins / perfect defences / attempts**, with perfect defences included in wins.

| Layout | Length | Garrison (52) | Arcane (68) | Archer (82) | Mixed | Siege Breakers |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Classic Woodland | 744.8 | 79.1 / 2.1 | 39.9 / 2 | 17.5 / 2.1 | 32/27/32 | 32/20/32 |
| The Clearing | 645.1 | 86.6 / 3 | 68.9 / 0 | 54.1 / 0 | 32/24/32 | 32/14/32 |
| The Forest Edge | 841.3 | 93 / 1 | 24.3 / 1 | 0 / 0 | 32/27/32 | 32/16/32 |
| Causeway | 940.4 | 191 / 1.3 | 147.3 / 3.1 | 122.5 / 3.6 | 32/32/32 | 32/22/32 |
| Long Road | 737.4 | 105.6 / 0 | 70.1 / 0 | 43.4 / 0 | 32/24/32 | 31/11/32 |
| Choke Point | 759.3 | 277.4 / 0 | 241.3 / 0 | 212.6 / 0.6 | 32/13/32 | 31/8/32 |
| The Moor | 640.5 | 170.1 / 0.1 | 132.1 / 0.1 | 101.3 / 0.1 | 32/23/32 | 32/13/32 |
| The Glen | 700.3 | 106.4 / 1.4 | 55.9 / 0.8 | 33 / 1.1 | 32/29/32 | 32/17/32 |
| The Switchback | 766.1 | 71.1 / 1.9 | 44.1 / 3.3 | 26.8 / 3.9 | 32/31/32 | 32/23/32 |

All 192 Highlands runs won. The Moor left the longest gaps of the three and had 36 perfect defences in 64 runs. The Glen had 46 and The Switchback had 54. Check whether the ridge sites offer too much coverage before tuning anything. Eight seeds and four simulated preferences cannot establish how often people will win on a first attempt.

## Prototype limits

- Keep roads between 610 and 860 units, individual segments at least 30 units long and the inside of each bend at least 45°. The first prototype produced Moor roads as short as 572 units. The lower bound removes those short crossings.
- Keep site centres 30–50 units from their nearest road segment and at least 44 units apart. Reserve an empty radius of 100 around a point on The Moor to guarantee an Archer coverage gap.
- Enter from any edge, reflect the layout and finish horizontally at the gate. Across 1,000 seeds per family starting at 20818, cycling north, east, south and west, all 3,000 displayed castle approaches matched the simulation. Observed lengths were 610–718 for The Moor, 623–777 for The Glen and 687–833 for The Switchback, rounded to the nearest unit.

## Human playthroughs

The three supplied gameplay logs cover The Siege Breakers on seed 20818, entering from the north, with the Mage. Lives remaining after each wave:

| Layout | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| The Moor | 10 | 10 | 10 | 8 | 0 |
| The Glen | 10 | 10 | 10 | 10 | 5 |
| The Switchback | 10 | 10 | 10 | 10 | 10 |

These runs diverged in the last two waves. The different tower choices and single seed leave the effect of placement open. The visual feedback prompted larger rocky outcrops on clear ground, with lower profiles on The Moor.

## Further comparisons

The [current previews](../../README.md#highlands-local-preview) use Highlands waves. Keep new results separate from these v4 controls. Try saving a spell for a gap on The Moor, concentrating on opposite passes on The Glen and comparing the ridges with the bends on The Switchback. Record first attempts separately from practice.
