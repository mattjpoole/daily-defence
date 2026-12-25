# Daily Defence TODO

## Architecture and regression prevention

Each UTC day selects one generator and one ruleset. Support the pairs that the release schedules select, including historical days. When a generator depends on new mechanics or enemies, schedule the compatible ruleset for the same day or earlier.

### Before further balance work

- [x] Give the browser and simulator the same fixed combat timestep. Ruleset v2 uses 60 Hz independently of rendering and the wall-clock countdown. Historical v1 timing is preserved. New challenges use ruleset v2 with generator v1 from 25 December 2026 UTC.
- [x] Test identical player inputs across frame rates and game speeds. In the 30-day towers-only comparison starting 25 December 2026, stepping at 30, 60 and 120 Hz changed remaining lives on 15 days and flipped victory on 7 under v1. Under v2 all three rates matched the v1 60 Hz outcome every day.

### Before generator v2

- [x] Define the challenge data shared by generation, combat and rendering. Include battlefield dimensions, routes, entrances, keep, tower sites, hero start, terrain features, waves and modifiers.
- [x] Test the day before and the day of every generator or ruleset change. Validate the scheduled pair against representative seeds, checking enemy IDs, modifiers, traversable routes, hero placement and agreement between wave previews and spawn queues.
- [x] Draw terrain from challenge data. Remove assumptions about the entrance, river and bridge position at `route[4]`.
- [x] Preserve the random number sequence, path movement and distance calculations used by historical versions. Keep regression checks for known maps and combat outcomes.

### Upcoming milestones

- [x] Before further combat changes, separate damage, projectile impacts and wave completion from visual effects. Verify that changing or disabling animations leaves outcomes unchanged.
- [ ] Alongside generator v2, let simulator strategies evaluate available sites, coverage and enemies. Retain the original strategies as benchmarks.
- [x] Before publishing v2, handle tabs opened before a new schedule was deployed. Test UTC rollover without interrupting active runs and preserve offline and filesystem play.
- [ ] Before persistent progression, define a save schema and migrations. Separate mutable progress from the challenge regenerated using the recorded day and versions. Test resuming older saves mid-wave.

## Reproducible challenges

- [x] Preserve the original generator as v1. Use the UTC day as its seed and record the generator version in saves, results and diagnostics.
- [ ] In v2, derive independent seeds for layout, scenery, names, encounter type, wave composition, spawn order and modifiers. Check that cosmetic changes cannot alter gameplay.
- [x] Version rulesets independently of generators. Preserve starting resources, combat mechanics, balance and spawn timings. Test past challenges against known outcomes.
- [x] Give the application a semantic version and keep the automatic build identifier.
- [x] Load only the selected generator and ruleset on demand, including from the filesystem. Test UTC changeovers and keep mechanics within the ruleset.
- [ ] If the simulator selects daily seeds, use a reproducible candidate order, scoring rules and fallback. Keep the selected seed and version for each day.

## Daily strategy and scouting

- [ ] Benchmark left-side-only tower placement against unrestricted placement on the same maps. Hold the hero start and upgrade priorities constant, compare runs with and without spells, and record wins, perfect defences and lives remaining.

- [ ] Vary encounters with hordes, armoured groups, fast packs, wisps, sieges and early pressure. Test whether different strategies excel on different days.
- [ ] Show a scouting report before squad selection, derived from the actual waves. Give new players enough information to plan without prescribing a solution.
- [ ] Let players inspect all five waves and enemy strengths and weaknesses before starting.
- [ ] Experiment with occasional battlefield conditions and clearly marked sites that reward particular tower placements.
- [ ] Compare strategies with realistic reaction delays, imperfect aim and limited preparation time before changing balance.

## Progression and reputation

- [ ] Track current and longest win and perfect streaks separately. Decide when a loss should reset the displayed streak.
- [ ] Award permanent reputation once per daily challenge for participation, waves cleared, victory, perfect defence and streak milestones. Exclude practice and archive replays.
- [ ] Use commander ranks to attract a retinue. Scouts could reveal threat details, a quartermaster could forecast gold, and a cartographer could highlight key sites.
- [ ] Explore cosmetic rewards and tactical choices while keeping the daily battlefield, starting resources and combat rules fair for newcomers.

## Challenge archive

- [ ] Add a calendar showing wins, perfect defences, losses and locked days. Replay the original challenge without affecting daily results, streaks or reputation.
- [ ] Explore archive access earned through regular play or milestones, separate unlock tokens, optional ads or paid access. Keep reputation independent of spending.
- [ ] Consider account sync and server-side entitlement checks before offering paid unlocks.

## Deployment

During early development, set each new generator or ruleset cutoff to the UTC day the release is pushed to Git. Preserve versions recorded in saves and results.

- [ ] Before wider promotion, agree how to reach new players and plan release scheduling.

Keep each Cloudflare build watch exclusion in a separate entry so documentation-only pushes skip builds.

- [x] Configure Cloudflare Workers Builds to run `node --test game.test.cjs` before deploying from `main` and block deployment if any test fails.

## Gameplay analytics

- [ ] When the audience grows, revisit Cloudflare Workers and D1 for gameplay analytics. Track starts, wins, losses, perfect defences and share attempts separately for daily and practice runs. Keep reports private and gameplay independent of analytics availability.

## Garrison combat

- [ ] Consider whether enemies should damage Garrison soldiers. Compare that with the current mechanic, where each soldier holds and attacks one enemy for up to three seconds without taking damage.

## Map generation

- [ ] Generate paths on a grid with limits on route length, bends and spacing.
- [ ] Add multiple entrances so enemies can approach from different directions.
- [ ] Let paths split and rejoin to create choke points.
- [ ] Vary the number and position of tower sites while keeping them clear of roads and water.
- [ ] Add desert, snowy mountain, volcanic, swamp and coastal maps alongside woodland.
- [ ] Simulate several strategies on candidate maps to screen out overly easy or difficult challenges. Keep the daily selection identical for everyone.

## Map names

- [ ] Choose the first word to match the terrain, such as Briarwood for woodland, Frostspire for snowy mountains or Emberfall for volcanic terrain.
- [ ] Choose the second word to match the layout, such as Crossing for multiple bridges, Hollow for an enclosed valley or Pass for a narrow choke point.
