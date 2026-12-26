# Daily Defence TODO

## Win and perfect defence streaks

- [x] Show current and best streaks for both daily wins and perfect defences before squad selection and in Statistics. Show how the first daily result affected each streak.
- [x] Calculate both from existing daily results. A win with a leak extends the win streak and breaks the perfect streak. A perfect win extends both. Use the recorded starting lives (`maxLife`, historically 10). Practice runs and playtests do not count.
- [x] Reset both current streaks immediately on defeat or after a missed UTC day. Keep yesterday's streaks visible until today's result. Cover reloads, legacy records and a perfect practice replay after a ranked loss.

## Generator v2 — the battlefield is the first scouting report

Players should learn what to expect from a landscape and still have a reason to inspect today's road, threats and conditions. Reward finding a perfect defence while keeping several ways to win.

### Biomes and geography

- [x] Choose **Marshlands** as the first new biome. Keep Woodland as the reference.
- [x] Allow developers to playtest a seed or UTC date locally with explicit generator and ruleset versions, independent of daily saves, results and streaks.
- [x] Keep developer tools in Git and exclude their code, styles and pages from Cloudflare assets. Test the generated daily game and the local playtest separately.
- [ ] Prototype Marshlands and test several seeds with different terrain and encounters before expanding the set. The following are design candidates.

| Biome | Geography and build sites | Likely encounters | Possible condition |
| --- | --- | --- | --- |
| Woodland | Rivers, bridges and clearings | Goblin hordes and wolf packs | Dense mist reduces ranged reach |
| Marshlands | Dry islands linked by narrow causeways | Wisp gatherings, fast packs or a guarded crossing | Waterlogged slows enemies on a marked stretch |
| Highlands | Ridges, winding passes and rocky outcrops | Armoured columns and late ogre sieges | High ground increases range at marked sites |

- [ ] Let the seed vary terrain, road shape, entrances, keep, hero start, site count and coverage within each biome. Use geographical features to constrain routes and buildable ground. Compare clustered sites at a crossing with scattered sites covering successive bends.
- [ ] Give each biome several themed encounter variants with different selection weights. Vary the dominant enemies, timing of pressure, wave composition and spawn order. Include occasional surprises that the day's scouting clues explain.
- [ ] Give each biome one signature battle condition. Use a separate seeded roll to activate it or leave the day clear. Show the exact effect and highlight affected sites or road sections before squad selection. Keep activation odds and effect sizes open for testing.

### Daily story and scouting

- [ ] Derive the battlefield name, short story and scouting report from the finished challenge. Explain why the keep is threatened here today. Include a specific clue that could change a squad, placement or spell decision, such as which crossing is exposed or when reinforcements arrive.
- [ ] Lead with the most useful difference today. Vary the viewpoint, wording and story structure to suit the facts. Keep the story visible alongside the map without an extra dismissal step. Let players inspect all five waves, enemy strengths and weaknesses, and active conditions before choosing a squad.
- [ ] Check every clue against the actual terrain, spawn queues and modifiers. Review consecutive days and repeated visits to the same biome for repeated openings, stale clues and contradictions. In playtests, ask what players inferred and whether the hint changed their plan.

### Generation and validation

- [ ] Generate in order from the UTC day. Select the biome, lay out geography and sites, choose a compatible encounter, build waves and spawn queues, then roll the biome condition. Derive scenery, naming and briefing from the completed challenge. Validate the result and compare strategies.
- [ ] Keep biome definitions and encounter weights in the generator. Put combat effects in a compatible versioned ruleset. First test geography and encounters with existing v2 mechanics, then test each condition on and off against otherwise identical maps.
- [ ] Compare multiple seeds per biome and the same opening across biomes. Track wins, perfect defences, remaining lives and which strategy performed best. Check whether different plans excel on different days within one biome. Include the left-side hero with Garrison and Archer, Garrison and Arcane, and distributed level-two towers, with and without spells.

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
- [ ] In generator v2, derive independent seeds for biome, layout, scenery, names, encounter type, wave composition, spawn order, condition activation and story wording. Verify that editing art or prose leaves gameplay unchanged and that everyone gets the same daily clues.
- [x] Version rulesets independently of generators. Preserve starting resources, combat mechanics, balance and spawn timings. Test past challenges against known outcomes.
- [x] Give the application a semantic version and keep the automatic build identifier.
- [x] Load only the selected generator and ruleset on demand, including from the filesystem. Test UTC changeovers and keep mechanics within the ruleset.
- [ ] If the simulator selects daily seeds, use a reproducible candidate order, scoring rules and fallback. Keep the selected seed and version for each day.

## Daily strategy and scouting

- [x] Benchmark left-side-only tower placement against unrestricted placement on the same maps. With the Mage on the left and no spells, seven level-two towers won 365/365 maps with 280 perfect defences. Four left-side towers prioritising full upgrades won 269/365 with 50 perfect defences. See `tests/placement.cjs`.

- [ ] Compare strategies with realistic reaction delays, imperfect aim and limited preparation time before changing balance.

## Progression and reputation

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
- [ ] Explore later biomes including Badlands, Frozen North, Volcanic Wastes, Coastlands and Ruins once the first new biome has been playtested.
- [ ] Simulate several strategies on candidate maps to screen out overly easy or difficult challenges. Keep the daily selection identical for everyone.

## Map names

- [ ] Choose the first word to match the terrain, such as Briarwood for woodland, Frostspire for snowy mountains or Emberfall for volcanic terrain.
- [ ] Choose the second word to match the layout, such as Crossing for multiple bridges, Hollow for an enclosed valley or Pass for a narrow choke point.
