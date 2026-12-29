# Flood Pack · is there time to counter Bats?

The original 120-day v4 sample has 14 Flood Pack days. Five include Bats, four on Choke and one on Causeway. Each of the 20 trials per comparison below uses one of those five days and one of four matched execution seeds. Each is a first attempt. No extra scouting, gold, map changes or altered spawn timings.

**The preview provides time for a counter on these five days.** Waiting until the enemy is visible often leaves too little cash for an immediate response. The cost of the Archer matters because Wolves can still break through. A single extra Archer priority early on does not reliably cover the rear in wave five.

## Numbers and warning

The [game UI](../../ui.js) shows enemy types and counts after squad selection. The opening build is untimed. Subsequent breaks allow 15 seconds, even at double speed. Spawn times below are game seconds from wave launch, measured in the engine. Players cannot see those times in advance. Earliest arrival is the earliest possible Bat arrival at the keep without damage or holds.

| Day | Map | Bats W1–5 | First preview | Gold before purchases | First spawn (s) | Earliest arrival (s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 20815 | causeway | 2 / 4 / 0 / 0 / 1 | 1 | 150 | 8.22 | 41.77 |
| 20822 | choke | 0 / 1 / 4 / 2 / 2 | 2 | 65 | 13.22 | 38.85 |
| 20846 | choke | 2 / 2 / 1 / 2 / 1 | 1 | 150 | 0.02 | 25.27 |
| 20875 | choke | 1 / 0 / 3 / 1 / 4 | 1 | 150 | 2.75 | 28.47 |
| 20881 | choke | 3 / 5 / 3 / 4 / 4 | 1 | 150 | 0.02 | 25.33 |

| Wave | Days with Bats | Total Bats | Dire Bats | First spawn range (s) | Wolf forecast escapes | Standard preview escapes | Sight escapes | Warning escapes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 4 | 8 | 0 | 0.02–8.22 | 2 | 0 | 2 | 0 |
| 2 | 4 | 12 | 0 | 3.87–13.22 | 15 | 1 | 4 | 0 |
| 3 | 4 | 11 | 0 | 6.22–7.37 | 0 | 0 | 1 | 0 |
| 4 | 4 | 9 | 0 | 5.15–12.02 | 14 | 4 | 0 | 0 |
| 5 | 5 | 12 | 0 | 3.63–16.52 | 30 | 26 | 4 | 4 |

The counts include elites once per day. Escape figures sum all four executions. There were 52 Bats across 21 distinct waves, or 208 opportunities for a Bat to escape per policy.

## Outcomes on the five affected days

| Purchasing rule | Bat escapes | Wolf escapes | Other escapes | Wins / 20 | Perfect / 20 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wolf forecast | 61 | 2 | 1 | 20 | 0 |
| Standard preview | 31 | 9 | 2 | 20 | 4 |
| First sight | 11 | 12 | 0 | 20 | 7 |
| Preview warning | 4 | 18 | 0 | 20 | 9 |
| No extra rear priority | 27 | 10 | 1 | 20 | 3 |
| Wait until wave two | 9 | 10 | 0 | 20 | 9 |
| Standard preview + warning | 6 | 14 | 0 | 20 | 11 |
| Standard preview + wave five only | 16 | 11 | 0 | 20 | 7 |

## Where the gold goes

A new Archer or a level-one Archer upgrade costs 50 gold. The following counts cover all Bat waves over four executions. Gold is measured at the cue, before a response. A response is optional if coverage already meets the rule. A later purchase may still arrive too late to shoot.

| Trigger | Cues | At least 50 gold | Purchases prioritised | Bought before launch | Bought during combat | Unfulfilled |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Preview warning | 84 | 83 | 68 | 67 | 1 | 0 |
| First sight | 84 | 19 | 68 | 0 | 60 | 8 |
| Standard preview + warning | 84 | 78 | 61 | 55 | 6 | 0 |

The timing policies share the same opening resources. Once they make different purchases, the resulting kills and gold also diverge. The comparison measures the full cost of waiting. It does not isolate an effect of spawn time alone.

## Perfect defences by day

| Day | Wolf forecast | Standard preview | First sight | Preview warning | Combined |
| --- | ---: | ---: | ---: | ---: | ---: |
| 20815 | 0/4 | 4/4 | 2/4 | 3/4 | 3/4 |
| 20822 | 0/4 | 0/4 | 2/4 | 1/4 | 3/4 |
| 20846 | 0/4 | 0/4 | 1/4 | 0/4 | 0/4 |
| 20875 | 0/4 | 0/4 | 2/4 | 1/4 | 2/4 |
| 20881 | 0/4 | 0/4 | 0/4 | 4/4 | 3/4 |

**20846 is the best follow-up for human playtesting.** It opens with two Bats and has only one in wave five. The combined policy had no leaks until wave five but an Alpha Wolf escaped in all four trials. On 20881, which has the most Bats, the warning policy achieved four perfect defences. Quantity alone is a poor explanation for the difference.

## What was tested

All runs use Knight, Meteor and Quake with the existing Adaptive execution settings. Knight, Quake and Garrisons cannot damage Bats. The Wolf forecast keeps the original signature weights throughout. Standard preview uses the current wave’s health mix for spending and training. These controls reproduce the [signature audit](signature.md) lives and escaping enemies in all 112 original trials across 14 days.

First sight and preview warning use the same Wolf forecast with one targeted purchase priority per Bat wave. They differ in when the priority activates. First sight reacts when a Bat appears on the road, subject to normal delays, missed opportunities and affordability. Preview warning can act before launch. Neither knows the spawn order. Use the longest available Archer coverage for a first Archer, then upgrade one to level two on a subsequent warning. In waves four and five, favour covering the rear half if possible, adding a second Archer when needed. The reserved hero site stays free. Ordinary purchasing otherwise continues.

The smaller response removes the extra rear priority. The delayed response ignores wave-one warnings. Combined adds the warning to ordinary preview planning. The final variant adds it only during wave five. These are optional lab interventions. They leave default player behaviour and the game unchanged.

Run `node tests/lab/flood-audit.cjs` and `node tests/lab/flood-report.cjs` from the project root. [Per-wave timings, resources and escapes](flood-waves.csv).
