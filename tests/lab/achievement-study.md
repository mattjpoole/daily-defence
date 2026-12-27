# Achievement pacing over one year

## Five fresh years with frozen milestones

The combined design shortened the longest reward gap in 24 of 25 matched profile runs compared with the 12-tier participation schedule. The remaining run tied. Seven runs stayed within the 14-played-day guideline for the whole year. The team accepted the current milestones for v0.4.0 with occasional longer gaps. The longest stretch in each run appears below, excluding absences and counting a day with multiple practice sessions once.

| Profile | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | Mean reward days | Annual tier unlocks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Loyalist | 14 | 16 | 16 | 19 | 14 | 83.6 | 114–118 |
| Explorer | 16 | 19 | 14 | 19 | 16 | 105.8 | 150–156 |
| Strategist | 15 | 16 | 16 | 12 | 16 | 95.4 | 133–137 |
| Casual | 11 | 13 | 13 | 15 | 19 | 56.2 | 89–91 |
| Perfectionist | 16 | 18 | 17 | 20 | 18 | 95.4 | 135–136 |

Across 8,085 official plays and 3,012 practice runs, there were 23 gaps over target. Eighteen ended in the final quarter. The Perfectionist missed the target in every year despite frequent practice. The Casual played 157 days per year and waited up to 46 calendar days. Year 5 Casual tied the previous longest played gap and had one fewer reward day. The other 24 runs gained reward days.

The maps cover day seeds 21179–23003 inclusive (27 December 2027 to 24 December 2032). Each block restarts progress and the play schedule. All profiles face the same maps within a block. Results describe five distinct map sequences with fixed strategies, not 25 independent player samples. No thresholds were adjusted during validation. A future experiment could test spacing rewards between daily completions 250 and 300, and cover the period after the last practice tier.

Run the following commands from the repository root to create the raw logs, summary CSV, daily CSV and offline report.

```sh
node tests/lab/achievement-year.cjs 1825 validation-runs.json 21179
node tests/lab/achievement-validation.cjs validation-runs.json validation
```

## Updated trial with four cumulative achievements

The catalogue now uses the combined schedule. Later changes the spell, tower and enemy milestones on top of the 12-tier participation schedule. Cumulative adds four daily totals to that participation schedule. Combined applies both changes, with 198 tiers across 44 achievements. The extra counters require fresh battle logs from the current year script.

| Profile | Participation gap | Later alone | Cumulative alone | Combined gap | Combined played days without reward | Reward days before → after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Loyalist | 48 | 25 | 23 | 14 | 14 | 62 → 84 |
| Explorer | 31 | 26 | 19 | 13 | 13 | 94 → 109 |
| Strategist | 33 | 23 | 18 | 13 | 13 | 83 → 93 |
| Casual | 30 | 31 | 30 | 25 | 10 | 52 → 53 |
| Perfectionist | 24 | 21 | 17 | 14 | 14 | 80 → 97 |

Gaps are longest calendar intervals unless expressed in played days. The four new totals count daily kills, earned gold, waves cleared and towers built. The simulation checks earned gold against bounties and wave payouts. Completed waves count even on a loss. First-game medians stayed at 5, 5, 5, 3 and 4 respectively.

These thresholds were tuned on this year. A first pass pushed the Casual gap to 57 calendar days. Restoring earlier middle ranks for spells and construction and staggering cumulative thresholds helped. The final gold target of 232,500 is especially sensitive to the sample. Test on independent maps before treating a 14-played-day maximum as reliable.

## Earlier experiment

Across 2,232 battles (1,617 daily starts and 615 replays), raising only the first thresholds made little difference after the first week. The Explorer reached 59 unlocks by day 30 with either schedule. Only four more days paid out after day 180 on either schedule. The five-rank trial raised that to 30 days, though it still left a 31-day gap.

## Higher entry levels, 127 possible tier unlocks

Columns through day 365 are cumulative. A single achievement can contribute several tiers.

| Profile | Day 1 | 7 | 30 | 90 | 180 | 365 | Reward days | Longest gap (days) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Loyalist | 8 | 32 | 48 | 63 | 69 | 73 | 34 | 106 |
| Explorer | 8 | 33 | 59 | 81 | 99 | 103 | 54 | 107 |
| Strategist | 9 | 32 | 56 | 77 | 85 | 91 | 46 | 94 |
| Casual | 8 | 15 | 37 | 61 | 69 | 83 | 46 | 41 |
| Perfectionist | 8 | 33 | 54 | 71 | 78 | 82 | 38 | 93 |

## Staggered five-rank trial, 164 possible tier unlocks

| Profile | Day 1 | 7 | 30 | 90 | 180 | 365 | Reward days | Longest gap (days) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Loyalist | 7 | 25 | 42 | 59 | 73 | 89 | 59 | 52 |
| Explorer | 5 | 26 | 49 | 76 | 96 | 127 | 90 | 31 |
| Strategist | 6 | 25 | 48 | 72 | 89 | 108 | 78 | 33 |
| Casual | 5 | 6 | 28 | 51 | 61 | 79 | 49 | 30 |
| Perfectionist | 7 | 26 | 48 | 67 | 86 | 100 | 71 | 28 |

## How often a reward appears

Each quarter covers 91 days, with 92 in the last. The last three columns show median first-game unlocks after rescoring every played daily battle as a fresh account, excluding replays. These measure variation by starting map with the same scripted play, not beginner skill.

| Profile | Daily wins / plays | Perfect daily | Trial reward days by quarter | Original median | Raised median | Trial median |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Loyalist | 239 / 365 | 46 | 33 / 11 / 9 / 6 | 17 | 5 | 5 |
| Explorer | 233 / 365 | 51 | 41 / 19 / 18 / 12 | 16 | 7 | 5 |
| Strategist | 279 / 365 | 42 | 42 / 17 / 13 / 6 | 18 | 8 | 5 |
| Casual | 45 / 157 | 7 | 21 / 11 / 10 / 7 | 13 | 4 | 3 |
| Perfectionist | 157 / 365 | 30 | 40 / 17 / 8 / 6 | 16 | 5 | 4 |

The Casual's longest dry spell fell from 17 to 12 played games. Their schedule makes three consecutive daily wins impossible. The Perfectionist represents persistence, not superior skill. Its fixed daily build lost often and generated unusually many replays. Practice had no effect on daily streaks or combat totals.

The Explorer's best quarter for sustained late rewards was still uneven. In the last quarter 12 reward days coexisted with a month-long gap. For a steadier cadence, test more late milestones tied to completed dailies and show progress to the next reachable tier. Retain separate measures for frequency and worst gap.

This is a design experiment. No game or save behaviour changes. One deterministic play history per profile, on the same natural daily challenges from 27 December 2026 through 26 December 2027 UTC (seeds 20814–21178, generator 2, ruleset 3). Each starts with an empty achievement history. Future releases could change these outcomes.

## Reproduce from the repository root

```sh
node tests/lab/achievement-year.cjs 365 achievement-runs.json
node tests/lab/achievement-pacing.cjs achievement-runs.json achievement-days.csv
```

The first command plays the battles with the game's combat and action code at 30 steps per second. Observers in a disposable VM count casts and kills, including kills from a single spell impact. No sales occur, so final towers and their levels give construction and upgrade counts. The second command scores the same logs seven ways, using the catalogue in its current order. Each CSV row describes one calendar day. Blank daily lives means absent, zero means defeat. The final number after a tiered name is its rank.

## Player assumptions

All use the lab's placement heuristic, which anchors the first site as if for a Garrison even on single-type builds. Each buys three towers before upgrading in order. Cluster aiming targets the densest visible group of at least three enemies. Unsplit skills maximise hero Power then Haste. Split skills put the final two points into first-spell Haste.

- **Loyalist** plays daily with Mage, Garrison and two Arcane towers at the entrance, Quake and Meteor, cluster aiming and unsplit skills.
- **Explorer** plays daily, using seeded choices of hero, spell pair, location and one of six builds including two single-type builds. Alternates split and unsplit skills.
- **Strategist** plays daily near the crossing. Knight, two Garrisons and Arcane for the Pack. Mage, Garrison and two Arcane for the Legion. Mage and one of each tower otherwise. Spell pair follows the encounter. Split skills.
- **Casual** plays three fixed days per week with seeded selections, split skills, either no spells cast or basic group aiming. Group aiming buys between waves only.
- **Perfectionist** plays daily with Mage, two Garrisons and Arcane at the entrance, Quake and Meteor. Replays any imperfect day and every third day with the Loyalist build at the crossing. When both attempts fall short of perfect, tries Knight with three tower types at the entrance.

Only the Perfectionist practises. Each practice improvement counts once per battlefield. A defeat followed by a perfect replay qualifies for both improvements. An official defeat or missed day ends both streaks. Discoveries count once per biome or named encounter. Tactical challenges work in either mode. All other progress is daily only.

## Reading the results

Every tier counts as an unlock, including several on the same day. A reward day has at least one unlock. Longest gaps include the end of the year. The first four policies score the initial 40 achievements. The original uses the initial thresholds, raised changes just the first milestones, and paced tries five ranks for repeatable activities. The additional participation policy applies the agreed 12 tiers for Reporting for Duty and Practitioner to the paced trial. The original and staggered tables preserve the earlier results.

These are scenarios, not measured player behaviour. Instant targeting, three-tower investment, scripted choices and limited practice strategies affect results. The profiles do not chase the next reward. The first day is a single map.
