# Running the player simulator

Run from the repository root with Node. The report command checks that the CSV contains exactly one history for every combination of day, profile and preference, with valid attempt limits and early stopping.

```sh
node --test tests/lab/player.test.cjs tests/lab/profiles.test.cjs tests/lab/effectiveness.test.cjs
node tests/lab/practice.cjs 120 21055 tests/lab/practice-garrison-days.csv
node tests/lab/magic-repeat.cjs tests/lab/practice-garrison-repeat.csv 21055
node tests/lab/practice-garrison-report.cjs
```

The [fresh study](practice-garrison.md) covers days 21055–21174 with Garrison handovers and 25% Mixed in Woodland. The [earlier Garrison comparison](garrison.md) holds dates fixed to isolate the rule change. Historical v4 studies used earlier preview settings. Pass `legacySiege: true` to reproduce the older Siege squad policy in an individual player run.

Adaptive and Expert now choose the Mage for Siege Breakers. The biome forecast guides spell selection and any spending decision without a preview. Normal purchase and skill decisions use the wave preview as before.

For a single trace use `require('./tests/lab/player.cjs').practice(20815,'expert','melee')`. Each attempt contains the seed, actions with zero-based wave and combat seconds, observed damage, purchases, sales, casts, moves and remaining resources. The CSV uses slash-separated lives and heroes in attempt order. Behaviour columns refer to attempt one except allSales. PerfectAt is blank if unsuccessful.

## Initial modelling choices

- Casual opens with two towers and may make several purchases between waves. Combat spending still requires a life-loss event. The [sensitivity study](sensitivity.md) retains the former one-purchase cap as a control using `onePerBreak: true`.

- Use the [agreed profiles](simulator.md) with a fresh player per day and preference. Pair the player random seed across preferences and profiles for a given day and attempt. The streams can diverge when decisions differ. No prior day or competing player's results enter practice.
- The six preferences supply starting favourites and tower priorities. Reedwatch shares the balanced Mage, Meteor, Quake and construction order. Reedwatch also uses the recorded road coverage template to favour comparable placements. Its bonus is 1 sample for the hero, 0.01 for Casual, 3 samples for Competent and 0.03 placement points for Adaptive and Expert. The [historical replay](reedwatch.cjs) remains a distinct fixed control. Stillwater favours two Arcane towers, alternating Garrison and Archer thereafter, and reserves a site. Profile rules can override preferences, including Competent's complementary opening. Adaptive preferences break squad ties and give a 4% purchase bonus.
- Score the hero twice as heavily as each spell by expected damage multiplier. On retries Adaptive and Expert blend observed preview health and leaks with the briefing estimate at 4 to 1. Weight recent failures in shopping. Expert also uses prior attack counts, damage, breakthrough timing and a 50 gold reserve ahead of a known difficult wave.
- Sample the road at 200 midpoints. Estimate the main defence line as the later end of the first two towers' coverage, at least one third along the road. Reconsider interception beyond this line. Require four seconds between moves. A hit by the moved hero beyond the line counts once per enemy per move. These counts alone do not establish that a move prevented a leak.
- Estimate purchase value from damage per second, current matchup, placement and cost. Give Garrison 20% credit for control and discount repeated tower types. Consider sales only when usable sites run out. Compare replacement gain after resale loss with upgrade benefit. Low contribution means below 40% of average damage per tower using total defence damage as a proxy.
- Budget a second per preparation action for purchases, with time set aside for training. Combat uses the game's 60 Hz steps. Check events every 0.1 seconds and serialise reactions. Sample delays uniformly and aim uniformly within the error disc. Reassess on execution. Casual considers the second spell on 25% of visible group changes. Treat the final 18% of road as urgent.
- Compare Power and Haste using damage already dealt, damage multipliers, potential finishing hits and prior leaks. Skill controls are available through the skills option (hero, spell or hybrid). Other options include selection, placement, shopping, casting, movement, reserve, randomSeed and omitMove (zero-based combat move index).

## Scope

The main run measures the four player profiles. Separate causal experiments such as omitting moves, forcing skill allocations or running fixed historical scripts are outside this matrix. A replay uses the same day with fresh execution noise. To quantify learning alone, compare with a control that repeats without memory. Validate the thresholds against recorded players before using results to tune the game.
