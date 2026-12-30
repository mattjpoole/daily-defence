# Daily Defence TODO

## v0.3.0 · Battlefields · 26 December 2026

- [x] Pair generator v2 with ruleset v3. Draw the biome independently of its layout pool. Woodland (40%) uses the original waves. Marshlands (60%) has mixed threats half the time, The Flood Pack a quarter and The Drowned Legion a quarter. Keep v1 geography and all earlier combat settings intact for historical games.
- [x] Open with an illustrated briefing for Woodland or Marshlands. Move the battlefield, date, encounter and current streaks there. Keep squad selection focused on one hero and two spells.
- [x] Keep simulation tools, manual overrides and the comparison encounter local. Test the production build independently of the picker.
- [x] Activate generator v2 and ruleset v3 on 26 December 2026 UTC (day 20813). Cover new daily games, existing saves and same-day practice in the release tests.

## v0.4.0 · Achievements & Discovery · 28 December 2026

- [x] Schedule the hosted release for 00:00 UTC on day 20815. Keep Stillwater Causeway on v0.3.0 until the reset, then open Howling Marsh under generator v3 and ruleset v3.
- [x] Add seeded stories, atmospheric encounter descriptions and dynamic battlefield names with shared themes. Check the [release playtest](dev/playtest-0.4.0.html), mobile layouts and a year of names.

- [x] Agree the [starting catalogue and milestones](ACHIEVEMENTS.md) after [five years of simulation](tests/lab/achievement-study.md).
- [x] Implement the 44 starting achievements and preserve progress as new content adds achievements.
- [x] Add The Thornwood Raiders and The Lantern Court to Woodland with a discovery medal each. Keep the original mixed waves on half of Woodland days and use the same seeded encounter odds as Marshlands.
- [x] Test that raising achievement thresholds after a balance change preserves all earned awards and tiers through save migration and reload.
- [x] Pause combat and wave countdowns while browsing achievements. Restore the previous pause state on exit.
- [x] Move Copy result into the sharing menu as Copy text on every platform. Keep Copy link separate and offer More… when native sharing is supported.
- [x] Add Settings from the header, pause menu and results. Move Copy gameplay log from results, pause and Statistics into Settings under Diagnostics. Leave room for future audio settings.

## v0.4.1 · Gameplay log download · 28 December 2026

- [x] Add Download JSON alongside Copy gameplay log in Settings → Diagnostics. Save a timestamped file and verify that it contains the same report without changing the clipboard.

## v0.5.0 · Sound & Spectacle · 29 December 2026

- [x] Add an application version schedule alongside the generator and ruleset schedules. Use the active UTC release to select the displayed version and enable features together. Test midnight rollover without interrupting active battles.
- [x] Remove the temporary v0.4.0 release conditions, including the `discovery` flag, hard-coded v0.3.0 footer and legacy UI branches. Preserve local previews and compatibility with earlier saves.
- [x] Add procedural combat audio for Archer, Garrison, Arcane, Meteor, Volley and Quake. Include persistent mute and volume controls and a [local sound playground](dev/sounds.html).
- [x] Give each hero a distinct attack sound and play a soft cue on successful tower placement.
- [x] Add adaptive Woodland and Marshlands soundtracks with separate music and sound effects controls in Settings.
- [x] Give the five enemies distinct silhouettes and movement. Compare both biomes in the [sprite preview](dev/enemies.html).
- [x] Add directional poses and attacks for the Knight, Ranger, Mage and Garrison soldiers. Check the Ranger’s front-facing bow in the [defender playground](dev/defenders.html).
- [x] Give each tower three distinct silhouettes. Remove battlefield level markers and retain the level in the selected tower’s details. Compare all nine designs in the [tower playground](dev/towers.html).
- [x] Fit the castle to all four approaches. Extend the road into the gatehouse shadow and show beacons, banners, portcullis entry and lost lives during a [siege](dev/defenders.html#castle).

### Release checks

- [x] Run the [release candidate checks](README.md#release-candidate-checks). All 201 gameplay, build, browser, artwork and audio tests passed, including a year of castle layouts and live breaches from four directions.
- [x] Check the loss sequence in a manual playthrough, including the enemy and castle animations.
- [x] Verify cold and cached music loading on both biomes at 1.6 Mbps with 150 ms latency. The separate network test passed. See [the measurements](README.md#music-loading-results).
- [x] Schedule the application for 29 December 2026 at 00:00 UTC (day 20816). Test the switch from Howling Marsh to Silverleaf Bend with generator v3 and ruleset v3.
- [ ] Review the release files, commit and push to `main` for the Cloudflare build.
- [ ] Verify the deployed build identifier and check the hosted version, audio controls and battlefield after activation.

## v0.6.0 · The Art of Defence · Included in v0.7.0

The following checks describe the original v4 deployment. Highlands replaced it before activation.

**Complete · Balance frozen.** [Release notes](releases.md) · [Fresh 120-day results](tests/lab/practice-garrison.md) · [Playtest picker](playtest.html)

### Gameplay and achievements

- [x] Add The Clearing and The Forest Edge alongside Classic Woodland in v4. [Compare 120 days](tests/lab/practice-woodland.md) before changing balance.
- [x] Introduce the Bat in the [v4 playtest](playtest.html?generator=4&playtest=4&seed=20815). Bats fly over Garrison soldiers, ignore melee damage including Quake, take 60% extra ballistic damage and take normal magic damage.
  - [x] Replace the Wolf substitution with a shared population generator for both biomes, six named encounters, elite variants and story clues.
  - [x] Give the six elites [individual artwork and strengths](dev/enemies.html). Compare one and two Ogres per wave on 120 matched days. Use one in the preview, including the rare final-wave Ogre War Chief in The Siege Breakers.
- [x] Adopt 58 HP and speed 24 for v4 Goblins and 116 HP and speed 24 for Chieftains after the [health and speed trials](tests/lab/goblin-grid.md). [Rerun 120 days against the targets](tests/lab/practice-goblin.md).
- [x] Keep Mixed as a deliberate opportunity for balanced defences. Set its v4 chance to 25% in Woodland and retain 40% in Marshlands. The [120-day comparison](tests/lab/mixed-rate.md) found 13 Mixed days in 49 Woodland visits.
- [x] Show the selected enemy’s sprite alongside its details in the pop-up opened from the wave preview.
- [x] In v4, each Garrison soldier can engage an enemy once. Only hand it to another soldier when no other living enemy is in range. Keep three seconds per soldier, up to six seconds at levels 1–2 and nine at level 3. See the [matched comparison](tests/lab/garrison.md) and [fresh 120-day study](tests/lab/practice-garrison.md).
- [x] Add daily discovery medals for The Night Swarm and The Siege Breakers. Each unlocks once across both biomes when wave one starts.
- [x] Add three hero practice medals and Speed Run. Clarify which achievements count in daily challenges and practice.

### Balance and playtesting

- [x] Complete human playtesting on five fresh days. Keep balance frozen. Reedwatch Walk (21071) and Wispwood Pass (21165) rewarded careful play. Cutpurse Bend (21140) and Kingswood Meadow (21111) were enjoyable first-attempt perfect defences. The Old Timber Road (21066) improved from one life to ten in practice.
- [x] Recheck both biomes in the [fresh 120-day simulation](tests/lab/practice-garrison.md) and five human playtests. Retain easier Woodland days in the rotation.
- [x] Compare v3, v4 and a one-Ogre-per-wave trial on [120 matched days](tests/lab/populations.md).
- [x] [Measure the value of Woodland intelligence](tests/lab/woodland-intel.md) across seeds 20815–20934 played as Woodland. Briefing and preview raised perfect defences from 81.3% with general preparation to 90.7%. The Night Swarm accounted for 102 of 135 net gains. Outside it, adapting gained only 2.8 percentage points. Fixed Ballistic alone reached 91.5%.
- [x] Review **Flood Pack composition** after the [signature audit](tests/lab/signature.md). Leave the encounter unchanged for now.
  - [x] Compare preview and first-sight Archer purchases on [the five Flood Pack days with Bats](tests/lab/flood-audit.md). The preview gave time to respond, with a trade-off against Wolves.
  - [x] Playtest 20846. All Bats were stopped. Two Wolves escaped in wave five and an earlier Arcane upgrade achieved perfection in replay. No further playtest of 20881 needed for this review.
- [x] Prototype elite-led groups and encounter-specific timing. Compare [120 matched days and 120 fresh days](tests/lab/encounters.md) and replay the 15 historical Raiders roads.
- [x] Playtest the Raiders, Lantern Court and Night Swarm. The Raiders felt satisfyingly straightforward, the Court rewarded practice and the Swarm felt difficult but fair.

### Release preparation

- [x] Move release history to [releases.md](releases.md) and write the 0.6.0 notes.
- [x] Use a single activation date in [the manifest](js/releases.js) for application 0.6.0, generator v4 and ruleset v4. Keep v0.5.0 features enabled.
- [x] Check the undated candidate. All 224 main checks passed. The separate music loading test passed on both biomes with no additional music downloads on cached visits.
- [x] Schedule activation for 31 December 2026 at 00:00 UTC (day 20818) and date the release notes.
- [x] Verify midnight rollover in a local production build. An idle tab moves from The Silent Reeds (v3) to The Lost Chapel (v4, The Night Swarm). Active battles stay on v3. Saved games and practice use their recorded versions.
- [x] Run the [release candidate checks](README.md#release-candidate-checks) with the final schedule. All 226 main checks and 31 simulator tests passed. The isolated music test passed on both biomes after extending the temporary server's keep-alive timeout.
- [x] Review the release files and push [16f7fe3](https://github.com/mattjpoole/daily-defence/commit/16f7fe33fc4c6ceb4e260843ab5e1e3612c49b84) to `main` for Cloudflare.
- [x] Verify Cloudflare build `v2026.12.30.143231 · 16f7fe3` and the deployed scripts. In Chrome, advance the clock across midnight on the live site and confirm The Lost Chapel opens with The Night Swarm on generator and ruleset v4.

## v0.7.0 · Highlands · 31 December 2026

Keep 0.6.0 combat balance frozen. Aim for a similar spread of difficulty to Woodland and Marshlands, including occasional easier days. Vary the tactical challenge across layout families and encounters so different strategies shine, sensible play usually wins and practice can turn a hard-won victory into a perfect defence.

Use [BIOMES.md](BIOMES.md#highlands) for the design and proposed playtest values. Keep battlefield modifiers, multiple entrances and the review of lives lost per breach in the backlog.

### 1. Set up a reproducible local preview

- [x] Add generator v5 and ruleset v5 to the local preview. Keep production on the existing schedule. Pin [v4 reference maps, waves and outcomes](tests/highlands.cjs) for days 20818–20829.
- [x] Extend the [playtest picker](playtest.html?generator=5&playtest=5&biome=highlands&seed=20818) and [practice simulator](README.md#highlands-local-preview) with biome, layout, entrance and encounter overrides. Verify separate saves, reloads and identical waves across layout changes, scenery draws and story selection.

The encounter preview uses fresh saves, separate from the phase 2 terrain comparisons.

### 2. Build and test the terrain with existing enemies · Complete

- [x] Support arbitrary road angles in the new generator. Use segment lengths and nearest points for placement, clearance and coverage. Validate one entrance, one continuous road, eight usable tower sites and a horizontal or vertical final approach.
- [x] Draw diagonal roads and place scenery clear of them. Check enemy movement, castle alignment, spell clicks and impact effects on slopes and tight bends. Confirm equal travel times on equal-length roads and preserve earlier maps.
- [x] Prototype the [three layout families](BIOMES.md#proposed-highlands-layout-families) with the same Mixed and Siege Breakers waves.
  - [x] **The Moor** — vary gaps beyond Archer reach between three or four isolated outcrops.
  - [x] **The Glen** — place three or four sites at each pass and vary which pass offers better coverage.
  - [x] **The Switchback** — alternate hairpins with two or three parallel stretches. Compare ridge sites with repeated firing opportunities against sustained fire around bends.
- [x] Compare route lengths, gaps and repeat coverage at each tower range with Woodland and Marshlands. Record [geometry limits and 576 simulated battles](tests/lab/highlands.md).
- [x] Play the three terrain previews with v4 control waves by hand. On [seed 20818](tests/lab/highlands.md#human-playthroughs) The Moor fell in wave 5, The Glen finished with five lives and The Switchback with ten. Added larger crags and clustered boulders after playtesting. Revisit recovery and ridge openings across more seeds in phase 6.

### 3. Implement the Highlands enemies · Combat complete

- [x] Add the [proposed stats](BIOMES.md#proposed-enemy-stats-for-070), damage traits, bounties and threat costs. Test wave scaling and one life per breach for all four variants.
- [x] Test Stone Golem ballistic immunity, melee resistance, magic weakness and normal Garrison holds. Give the Ancient Golem 50% more health with the same defences and speed.
- [x] Give Highland Berserkers melee weakness and magic resistance. Trigger Berserk once at or below half health on foot. Test the speed change from 20 to 30 without breaking Garrison engagement.
- [x] Start Mounted Reivers at speed 32. Carry excess damage through to the rider. Test slowing to 20, immediate Berserk, a single hit defeating both stages and a breach at either stage. Count one enemy and award gold only on the rider’s death.
- [x] Verify mid-wave save and resume before and after dismounting and triggering Berserk. Compare combat outcomes with visual effects enabled and disabled.

Run [the v5 combat tests](tests/highlands-combat.cjs) with `node --test tests/highlands-combat.cjs`. They exercise the four variants directly. Compare all four in the [enemy sprite viewer](dev/enemies.html#highlands).

### 4. Generate encounters and the daily rotation · Complete

- [x] Apply the [biome and encounter odds](BIOMES.md#agreed-weightings-for-070) and [population weights](BIOMES.md#enemy-population-weightings-for-070). Give each biome a third of days. Preserve Woodland and Marshlands encounter odds and populations.
- [x] In Highlands draw Mixed (35%, no named encounter), The Reivers (35%), The Siege Breakers (15%) or The Awakening (15%). Exclude Bats, Dire Bats and The Night Swarm. Allow Berserkers outside The Reivers and reserve both Golems for The Awakening.
- [x] Implement [The Awakening](BIOMES.md#proposed-waves-and-timing) with only Wisp, Wolf and Goblin escorts. Cap total Golems at 1/2/4/5/7 and Ancients at 0/0/1/2/2. Enforce caps during wave filling and place escorts between groups from wave 3.
- [x] Implement [The Reivers](BIOMES.md#proposed-reiver-waves-and-timing) with only Wolf, Guard and Goblin escorts. Target groups of four, mounted leaders numbering 0/0/1/2/4 and raider gold shares of 55%, 65% and 75% in waves 3–5.
- [x] Draw one to three escort species for each exclusive encounter. Test all allowed escort combinations against the existing gold and threat budgets, elite counts, spawn order and per-wave timing multipliers with seeded ±5% variation. Sample several years for invalid draws, unintended exclusions and frequency drift.

Run the [five-year rotation audit](tests/highlands-waves.cjs) with `node tests/highlands-waves.cjs`. All 1,825 days from seed 20818 generated successfully. Woodland appeared 573 times, Marshlands 614 and Highlands 638. Highlands drew 236 Mixed days, 213 Reivers, 88 Siege Breakers and 101 Awakenings. The targeted tests covered all 14 escort combinations. Phase 6 will assess difficulty and practice outcomes.

### 5. Bring Highlands into the game · Complete

- [x] Illustrate the frontier with heather, weathered stone, crofts and traces of former prosperity. Add battlefield names, briefing art and stories that signal the day’s terrain and threats.
- [x] Draw the four enemy variants, including a readable Berserk change and dismount. Show their traits and sprites in wave previews. Check mobile and desktop at both speeds and with reduced motion.
- [x] Give all [16 foes](index.html?generator=5&playtest=5&family=glen&encounter=awakening&seed=20818&portrait=elite_berserker) individual portraits and stories in v5 enemy summaries. Keep live stats and add a winged boot for speed.
- [x] Add discovery medals for Highlands, The Awakening and The Reivers. Validate five ranks each for Stone Golems, Highland Berserkers and Bats against [five simulated years](ACHIEVEMENTS.md#enemy-slaying).
- [x] Build [The Last Beacon](dev/highlands.html) as a standalone adaptive music playground with bagpipes entering in wave 3.
- [x] Use The Last Beacon in the Highlands preview with a sampled chanter and synthesised drones. Keep the recorded drones exclusive to the playground’s Sampled option.
- [x] Check audio playback, achievement tracking, results, sharing and diagnostics across all three biomes in [isolated daily runs](tests/highlands-integration.cjs).

The [Highlands preview](README.md#highlands-local-preview) pairs a seeded name with a 300 × 100 landscape for each family. The [sprite tests](tests/enemy-art.cjs) check the mounted, dismounted and Berserk poses at phone and desktop widths, at 1× and 2×, with and without reduced motion.

### 6. Playtest and prepare the release · Complete

- [x] Compare all three layouts against all four Highlands threats on matched seeds, then run a fresh sample of the full rotation. Compare ordinary wins, perfect defences, lives lost by wave and which strategies succeed against the v4 baseline. See the [2,112 simulated first attempts and hand playtest candidates](tests/lab/highlands-balance.md). The [single ridge trial](tests/lab/highlands-balance.md#single-ridge-trial) preserved all 384 matched Switchback wins and reduced perfect defences from 369 to 347.
- [x] Complete [manual playtesting](tests/lab/highlands-balance.md#manual-playtesting) and freeze Highlands balance for 0.7.0. Keep the single ridge on The Switchback and four Mounted Reivers in wave five. All seven maps were won and three perfected across first attempts and practice.
- [x] Prepare the [0.7.0 release notes](releases.md#v070--highlands), [README](README.md) and production build. Verified 70 files including all 16 portraits, the Highlands score and chanter bank. The [release candidate checks](README.md#release-candidate-checks) passed with 265 main tests, 45 simulator tests, an isolated three-biome music test and a five-year rotation audit.
- [x] Schedule 0.7.0, generator v5 and ruleset v5 for 31 December 2026 at 00:00 UTC (day 20818). Retain v4 for saved games and practice.
- [x] Recheck midnight rollover, active battles, historical saves, results and practice with the scheduled build. All 266 main checks and 45 simulator checks passed. The idle briefing moves from The Silent Reeds (v3) to The Lost Chapel (v5, The Night Swarm). Active battles stay on v3. The year-long road and castle checks cover diagonal roads and straight approaches to the gate.
- [x] Deploy [2fdcd9b](https://github.com/mattjpoole/daily-defence/commit/2fdcd9bb53bed0a429a2e3576f902bea34a53e9a) to Cloudflare. The scheduled build passed the isolated slow-connection music check on all three biomes with no extra music downloads on repeat visits.
- [x] Verify hosted build `v2026.12.30.232626 · 2fdcd9b` and all 68 public assets alongside the HTML. In two Chrome tabs opened before deployment, simulate midnight UTC. The idle tab loaded 0.7.0 and The Lost Chapel on v5 while the active battle stayed on v3. Confirmed The Reivers on Cairnmore Moor for 2 January 2027.

## Backlog

### Future experiments

- [ ] Introduce achievements for elite enemies in a future release. Decide how to track elite kills separately while preserving progress towards existing species medals. Count a Mounted Reiver only when the rider falls.
- [ ] Trial Waterlogged in Marshlands separately after measuring Highlands. Keep expanded scouting and multiple entrances as separate follow-ups.
- [ ] Explore a smaller initial instrument download so music starts sooner on a slow first visit.

### Deferred balance and simulator work

- [ ] Review lives lost per breach across all enemies and elite variants. Ogres and Ogre War Chiefs currently cost four lives while every other enemy costs one. Compare how alternative penalties affect the chances of recovering from a breach. Keep the current penalties for 0.7.0.

Reassess the [four balance goals](#balance-goals-for-every-release) after Highlands, biome-specific threats and battlefield modifiers. Judge the value of adapting across the daily rotation. Individual encounters can reward several strategies, and easier Mixed days are intentional.

- [ ] Check whether following encounter clues improves the chance of perfection across the rotation while keeping balanced builds viable.
  - [ ] **Day-to-day adaptation.** Compare a favourite opening with one tailored to the map, biome and encounter clues. Keep later decision rules the same. Check which openings excel on different days and whether balanced play stays viable on Mixed days.
  - [ ] **Within-game adaptation.** On the same map with the same squad and opening, compare sticking to a plan with adjusting purchases and upgrades to wave previews and leaks. Test both openings to see whether early choices affect the value of adapting later. Measure first attempts separately from practice.
  - [ ] Recheck [strategy diversity](tests/lab/woodland-audit.md) by biome on matched and fresh days. Aim for 65–80% perfect with the best single preference, 95–100% with at least one and 25–40% with all three. Track fixed plans separately from preferences that adapt during play.
  - [ ] On matched maps, compare builds that counter the advertised threat, balanced builds and builds that rely on damage the threat resists. Track wins and perfect defences separately for each encounter. Flag any single build that dominates across encounters.
  - [ ] Check all five waves, especially waves 4–5, for escorts or elites that overturn the briefing. Compare health by weakness and resistance, spawn timing, speed and potential lives lost. Use Silverleaf Bend (v3, seed 20816) as a reference case where magic-weak Guards and Ogres accounted for 61% of the Raiders’ final-wave health.

- [ ] Review difficulty progression across all five waves, especially **waves 2 and 3**. Wave 1 should reward sensible placement, wave 2 should encourage spending earned gold and wave 3 should put an unchanged opening at risk. Wave 4 should require a developed defence and wave 5 should test mastery.
  - [ ] Use the [Howling Marsh loss test](dev/balance-2026-12-28.md) as a baseline. Compare unchanged openings, one upgrade and active play across both biomes. Test spawn spacing and enemy composition separately in waves 2 and 3, especially for The Flood Pack. Track lives lost by wave, wins and perfect defences.
- [ ] If revisiting balance, check 20885 and the original Mixed version of Wildrose Clearing (20899). Force Mixed to revisit the [third tower decision](tests/lab/goblin-practice.md) with revised Goblins. The current schedule selects Lantern Court.
- [ ] Review hero and tower balance using the improved simulator and recorded player results. Investigate the Ranger and Mage results before changing balance. Check how often sensible play wins, when practice reveals a perfect defence and whether one squad dominates.
- [ ] Improve the simulator with [the Stillwater strategy and hero movement](#simulator-follow-up--stillwater-and-hero-movement). Compare adaptive purchases, spell choices, timing and skill allocation against recorded play. Model realistic reaction delays, imperfect aim and limited preparation time.

## Balance goals for every release

- **Victory** should be accessible with sensible decisions.
- **Perfect defence** should reward understanding today's particular battlefield and threats.
- **Mastery** should mean being able to adapt across different days.
- **Discovery** should belong to the player.

Compare ordinary wins, perfect defences and how often a different plan beats the best fixed plan on matched days. Check the results against human playtests. Keep multiple entrances on the roadmap alongside combat tuning.

- [x] Build a [local experiment runner](tests/lab/README.md) with isolated settings, wave and unit measurements, and repeatable comparisons against unchanged ruleset v2.
- [x] Model hero selection in the simulator. Compare a familiar fixed hero, a response to the encounter theme and a practice-informed response to the map and planned towers. Keep hidden waves and outcomes out of selection. Measure wins and perfect defences separately, including cases where adapting loses a previously perfect result.
- [x] Run the v3 hero comparison on seeds 20812–20931. Across 1,920 map and build combinations, fixed Mage perfected 698, encounter-aware 612 and strategy-aware 655. Strategy-aware gained 88 perfect results and lost 131 versus Mage. Choke Point improved from 153 to 165. Choosing the best hero after seeing results would yield 799.
- [ ] Investigate why the hero model misses complementary damage, particularly against mixed late waves. Validate any revised policy on fresh seeds and check the three-tower approximation against 20825, where the player expanded and perfected Double Garrison.
- [x] Pilot seeds 20812–20819. Starting gold 100–150 changed purchase timing but no final lives in 360 matched plans per setting. On the two new encounters, reducing resisted damage from 60% to 45% reduced perfect runs from 205 to 181 of 240. The best fixed plan still perfected 15 of 16 maps. Avoid treating difficulty alone as a reason to change balance.
- [ ] Compare starting gold, enemy health, speed and resistances, tower costs and stats, Garrison control, hero progression and spells. Vary one factor at a time before combining changes. Check opening affordability and early pressure alongside final results.
- [ ] Repeat the comparison with multiple entrances when a compatible generator and ruleset support them.

### Simulator follow-up · Stillwater and hero movement

- [x] Revise how the simulator interprets Siege Breakers. Bring an Ogre counter, use biome weights for escorts and compare against the prior [preview-led policy over 120 days](tests/lab/siege-revision.md). The wider encounter composition review remains open.

- [x] Agree the [player simulator specification](tests/lab/simulator.md) covering all nine areas from squad selection through learning across attempts.

- [x] Audit the fixed and adaptive plans and test changing purchases after the opening or first leak. Keep the [Night Swarm recovery comparison](tests/lab/recovery.md) separate from the original benchmark.

- [ ] Add Stillwater as the fifth player strategy. First replay the recorded actions from Stillwater Causeway, seed 20814, generator v2 and ruleset v3. Verify 91 kills, 10 lives and 47 gold. At 197.58 seconds the Mage moved from site 5 to site 1 (zero-based) with six enemies left. No enemy reached her new position. Use this as a check that the simulator recognises an unused reserve.
- [ ] Generalise the opening to other maps. Start with two Arcane towers and a Mage near the entrance, take Meteor and Quake, and train Power, Haste, Power, Haste. Layer two Garrisons and two Archers along the route. Upgrade broadly before specialising. Reserve a site near the keep for the hero and choose sites by road coverage rather than fixed indices.
- [ ] Make squad selection, construction and reserved sites, hero movement, and spell casting independently configurable. Apply movement policies to any strategy and hero. Keep the existing static results as a baseline.
- [ ] Compare four movement policies. **Static** stays put. **Reactive** moves after enemies pass the main defence. **Anticipatory** moves ahead of survivors when the current position has little work left. **Adaptive** periodically reassesses vacant sites, hero range, surviving threats, existing tower coverage and the risk of abandoning the current position.
- [ ] Use only player-visible information and legal moves. Model reaction delays and a minimum time between moves. Keep hidden spawn queues and future results out of decisions.
- [ ] On matched seeds compare seven towers with a static hero, six with a static hero, and six with reactive or anticipatory movement. Hold the squad, spell policy and shared purchase priorities constant. Compare the two static runs to price the spare site, then compare each mobile run with the six-tower static run to isolate movement.
- [ ] Record wins, perfect defences, lives gained or lost, damage after moving and enemies intercepted beyond the main defence. Replay with individual moves omitted to identify helpful, neutral and harmful moves. Repeat across heroes, layouts and threat mixes before drawing conclusions about hero balance.

## Win and perfect defence streaks

- [x] Show current win and perfect streaks in the briefing and both current and best streaks in Statistics. Show how the first daily result affected each streak.
- [x] Calculate both from existing daily results. A win with a leak extends the win streak and breaks the perfect streak. A perfect win extends both. Use the recorded starting lives (`maxLife`, historically 10). Practice runs and playtests do not count.
- [x] Reset both current streaks immediately on defeat or after a missed UTC day. Keep yesterday's streaks visible until today's result. Cover reloads, legacy records and a perfect practice replay after a ranked loss.

## Generator v2 — the battlefield is the first scouting report

Players should learn what to expect from a landscape and still have a reason to inspect today's road, threats and conditions. Reward finding a perfect defence while keeping several ways to win.

### Biomes and geography

- [x] Build generator v2 locally with versioned layout families.
- [x] Freeze each released catalogue, its weights, algorithms and random streams. Add new families in later generator versions so historical seeds keep their original maps.
- [x] Start with Marshlands Causeway on a 400 × 260 field with eight sites, the existing five-wave mix and ruleset v2. Keep Woodland v1 as the control. Defer Waterlogged and new encounters until the geography has been playtested.
- [x] Seed the entry configuration independently of the layout family. Start with one entrance anywhere along a suitable part of any of the four edges. Select a compatible family and a well-separated keep, then generate around those anchors. Vary crossing position, bends, islands and tower coverage within each family.
- [x] Give the local picker biome, family and entry edge overrides. Keep the same seed's unrelated random streams stable and isolate saves for different overrides.
- [x] Pass arrays of entrances and routes through generation, validation and rendering. Each entrance references a route ending at the shared keep. Families declare supported entry counts. Validate every route and reject unsupported combinations.
- [x] Preserve a single-pass layout family alongside Causeway. Vary bends, entry edge, sites and scenery within it. For every site and supported attack radius, intersect the road with the range circle and merge touching intervals along enemy travel. Require at most one continuous firing opportunity. Also check for long hairpins that keep a target in range through the return leg. Allow different towers to cover the same bend.
- [x] Compare single-pass maps with Causeway using matched encounters, including the Reedwatch strategy. Check route length and total coverage so removing repeat attacks does not simply shorten the battle. Across seeds 20812–21176 at Archer range 82, Woodland averaged 2.15 sites with separate firing stretches and Causeway averaged 3.88. Both had at least one such site on every sampled map. Preserve historical Woodland unchanged.
- [x] Offer Classic Woodland as a local layout family. Reuse v1 geometry and scenery with matched v2 encounters.
- [x] Matched v3 comparison on 120 seeds. Original entrance strategy versus Reedwatch perfect counts were 49 vs 106 on Causeway, 3 vs 64 on Long Road and 19 vs 97 on Classic Woodland. Holding the distributed sites, upgrade plan and cluster targeting fixed, swapping the opening order changed no final lives across 360 maps.
- [x] Prototype Choke Point with four overlapping entrance sites. Across v3 seeds 20812–20931, the original plan won 99 with 29 perfect, recorded Reedwatch won 98 with 9 perfect and Reedwatch with cluster casting won 116 with 47 perfect. Buying Garrison first on the same spread improved five results and brought perfect defences to 49. The original plan achieved all 29 perfect defences against the Flood Pack. Average road length was 750 units versus 753 on Long Road.
- [x] Playtest Choke Point against both encounters. Three perfect Flood Pack runs and one win in two Legion runs. Daily Woodland draws with unreachable sites retry within Woodland.
- [ ] Isolate early pressure and site placement on identical roads with shared casting and record early leaks.
- [ ] Later, add Islands, Horseshoe and Floodplain. Compare the tactics each rewards across multiple seeds before adding further biomes.
- [ ] In a later generator and compatible ruleset, add adjacent, parallel and opposing entrances, early or late convergence and seeded routing per wave or enemy. Define distance-to-keep targeting, Garrison assignments, lane previews and mid-wave saves before enabling multiple fronts.

- [x] Choose **Marshlands** as the first new biome. Keep Woodland as the reference.
- [x] Allow developers to playtest a seed or UTC date locally with explicit generator and ruleset versions, independent of daily saves, results and streaks.
- [x] Keep developer tools in Git and exclude their code, styles and pages from Cloudflare assets. Test the generated daily game and the local playtest separately.
- [x] Playtest Marshlands Causeway from all four edges. Compare early Garrison and Archer placement with defending the crossing and the keep. Test several seeds with different terrain and encounters before expanding the set. The following are design candidates.

| Biome | Geography and build sites | Likely encounters | Possible condition |
| --- | --- | --- | --- |
| Woodland | Rivers, bridges and clearings | Goblin hordes and wolf packs | Dense mist reduces ranged reach |
| Marshlands | Dry islands linked by narrow causeways | Wisp gatherings, fast packs or a guarded crossing | Waterlogged slows enemies on a marked stretch |
| Highlands | Ridges, winding passes and rocky outcrops | Armoured columns and late ogre sieges | High ground increases range at marked sites |

- [ ] Let the seed vary terrain, road shape, entrances, keep, hero start, site count and coverage within each biome. Use geographical features to constrain routes and buildable ground. Compare clustered sites at a crossing with scattered sites covering successive bends.
- [ ] Give each biome several themed encounter variants with different selection weights. Vary the dominant enemies, timing of pressure, wave composition and spawn order. Include occasional surprises that the day's scouting clues explain.
- [ ] Give each biome one signature battle condition. Use a separate seeded roll to activate it or leave the day clear. Show the exact effect and highlight affected sites or road sections before squad selection. Keep activation odds and effect sizes open for testing.

### Marshlands encounters

- [x] Playtest the original Causeway mix from each edge. Preserve this mix as a selectable control for paired experiments.
- [x] Select a weighted, compatible encounter independently of the layout. Give each encounter separate streams for pressure, composition and queue order. Allow local overrides without changing geography or sharing checkpoints.
- [x] Prototype The Flood Pack with early wolves and fast groups, and The Drowned Legion with early guards, smaller columns and faster support. Vary the emphasis between waves. Budget both enemy pressure and kill income. Keep ruleset v2, five waves, spawn intervals, starting resources and combat stats unchanged.
- [x] Compare Garrison + Archer, Garrison + Arcane, double Archer, double Arcane and Archer + Arcane at the entrance, crossing and keep. Use matching seeds, Mage, Quake and Meteor. Track wins, perfect defences, leaks, income and ties. Check whether specialisation pays off while generalists remain viable.
- [x] First local comparison, seeds 20812–20859, 2,160 battles. Double Arcane followed by Archer led on perfect defences in all three encounters (126/144 original, 139/144 Flood Pack, 128/144 Drowned Legion). No plan leaked before wave four. Each opening used the same three sites per position, with different final mixes for doubles. See README for reproduction.
- [ ] Measure early pressure through furthest progress and spell use. Test different escorts, queue ordering and earlier pressure within the existing economy. Separate the effect of opening order from final tower mix and check for site selection bias before changing weights.
- [ ] Calibrate the wave budgets and playtest outliers before adding The Wisp Bloom (Wisp and Goblin groups) and The Great Migration (shifting mixed threats). Check that each encounter allows multiple effective approaches.
- [ ] Expand the first-wave cue with terrain and later wave information. Test Waterlogged separately against the same dry encounters.

### Battlefield briefing

- [x] Add a dedicated daily briefing with one landscape and a short description per biome. Show an encounter panel only on named days.
- [x] Let players move between the briefing and squad selection without losing their picks.
- [x] Give each named encounter a short, atmospheric line beneath its title. For The Drowned Legion, try “Rusted shields surface among the reeds. A moment later, they begin to move.” Vary the wording across visits and leave the tactics for players to discover.
- [x] Show a seeded battlefield story on daily and practice visits. Test a year of generated briefings at six screen sizes, including 320 × 568.
- [ ] Explore seeded illustration variants and active condition details for everyone.
- [ ] Keep the public story separate from the retinue's scouting report. A new commander can interpret the landscape and story from day one. See Progression and reputation for optional intelligence.

- [ ] Derive the battlefield name, short story and scouting report from the finished challenge. Explain why the keep is threatened here today through the landscape, signs of enemy activity and unusual conditions. Let players decide how to respond.
- [ ] Leave tower choices, placement, spell timing and ways to exploit the terrain or conditions for players to discover. At Lanternmere, describe the winding causeway and the sound of marching iron in the mist. Leave players to notice that one Archer can cover several stretches of road.
- [ ] Lead with the most useful difference today. Vary the viewpoint, wording and story structure to suit the facts. Show observable clues without prescribing a winning move.
- [ ] Check every story against the actual terrain, spawn queues and modifiers. Review consecutive days and repeated visits to the same biome for repetition, contradictions and accidental tactical spoilers.
- [ ] Use practice mode to let players revisit the same battlefield, try different plans and carry discoveries into future challenges without changing their daily result or streaks. In playtests, ask what players expected from the story and what they discovered for themselves through retries.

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
- [ ] Use commander ranks to attract a retinue. Scouts could reveal threat details, a quartermaster could forecast gold, and a cartographer could label terrain features without recommending build sites.
- [ ] Prototype a reputation-based intelligence section in the briefing. Try no extra report for a new commander, signs of an enemy type from a scout, dominant threats from a veteran scout, and wave composition or reinforcement timing from a master scout.
- [ ] Compare ranked outcomes across reputation levels on identical seeds. Decide how much detail is fair to unlock, including whether exact wave previews should be available to everyone. Keep the same combat rules and resources at every rank.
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

- [x] Match geographical names to the biome, road layout and crossings.
- [x] Link atmospheric and encounter-inspired titles to story themes. Keep natural repeats and verify a year of variety and mobile layouts.
