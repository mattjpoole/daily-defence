# Daily Defence

A five-wave tower defence challenge that changes at midnight UTC. Open [index.html](index.html) in a modern browser, or serve this directory as a static website. No dependencies or build step are required.

![A daily battlefield with a bridge, build sites and a blue keep](desktop.png)

## Play

1. Read the daily story in the illustrated battlefield briefing, then select **Choose your squad**. Pick one hero and two spells. **Back to briefing** preserves your picks.
2. Select **Prepare defence** and check **Up next** for enemy weaknesses. A weakness increases damage by 60%. Resistance reduces it by 60% in v3 and 40% in earlier rulesets.
3. Choose a tower and tap a stone site. Tap a built tower to upgrade it or sell it for 75% of the investment. Use **Edit squad** to change your picks before wave one. Tap the hero and an empty site to reposition.
4. Start the wave. Archers fire arrows that deal damage on impact. Arcane towers channel a beam for an instant hit. Garrison soldiers intercept one enemy each for up to three seconds, then disengage. A level three Garrison fields three soldiers instead of two. Select a spell and tap the battlefield to hit a group.
5. Kills pay gold. Each of the first four waves also awards 25 gold and a skill point. Spend points on power or cooldown reductions in **Skills**.

Survive with at least one life to win. A perfect defence keeps all ten. Green squares in a shared result mark flawless waves, yellow marks cleared waves with leaks, red marks defeat and black marks unplayed waves.

## Daily format

Every player gets the same date-seeded road, sites and enemy order. Take as long as you like to plan wave one. Each later wave starts automatically after 15 seconds, including while choosing skills or reading enemy details. The timer stays at normal speed even during 2× play. Send a wave early when ready, or pause to freeze the countdown. All combat upgrades reset each day.

Only the first result each UTC day counts. A victory extends the **win streak**. Keeping every life also extends the **perfect streak**. A win with leaks resets only the perfect streak. A defeat or missed UTC day resets both. Yesterday's streaks stay visible while today's run is unfinished. Statistics shows current and best streaks from the daily results saved in this browser. Practice and playtests leave those records intact.

The game uses the device clock and browser local storage. Saves and records are local to the browser and origin. Some browsers restrict storage for local files. There is no server-side score verification or account sync.

### Achievements & Discovery · v0.4.0

Open the header trophy to see the [50 achievements and their milestones](ACHIEVEMENTS.md). **Within reach** highlights up to three upcoming tiers. Tap the trophy beside the wave controls to see this run’s unlocks, newest first. The gold dot clears when reviewed. Browsing achievements or Settings freezes combat and the countdown. Closing the screen returns to the previous pause state.

Biome and encounter discoveries unlock when the first daily wave starts. Enemy objectives appear on first sight. Tactical challenges reveal their names and artwork when earned. Finish a practice run with each hero, win or lose, to earn their individual practice medals. Earlier practice saves lack hero details. Practice runs can also earn tactical medals. Only the first daily result advances other totals. Each practice improvement counts once per daily battlefield. The local challenge picker is excluded.

The game stores permanent ranks and practice progress in `ddAchievements`, active progress in `ddGame` and completed daily counts in `ddResults`. Earlier results contribute recorded plays, wins, perfect defences, streaks, kills and cleared waves. Missing details such as individual enemy kills and spell casts cannot be inferred. Raising a threshold never removes an earned rank.

Use **Share your result → Copy text** to copy the full message or **Copy link** for the game URL. Devices with supported native sharing also offer **More…**.

### Application and challenge versions

The application schedule in `js/releases.js` starts at v0.4.1. Hosted games select the latest release whose first UTC day has arrived. Its version and features stay together until the next challenge opens. An active battle continues across midnight. The footer and gameplay log include the build identifier.

Opening the files directly previews the last application entry even on historical seeds. From v0.5.0, copied and downloaded gameplay logs include the application, generator and ruleset versions in `context.release`. Keep each entry’s full set of enabled features when adding a new version.

A challenge uses the number of whole UTC days since 1 January 1970 as its seed. The generator and ruleset have independent schedules in `js/releases.js`. New runs select the entry with the latest start day on or before the challenge date. Saved games and practice runs use the versions recorded in the checkpoint or result. Missing versions in older records default to v1. New results include starting lives so statistics can count perfect defences without loading historical rulesets.

The browser requests the selected pair in parallel and reuses loaded scripts for the life of the tab. The Node simulator reads each file synchronously on first use. In the simulator, `Simulation.createGame(day)` follows the schedule and `Simulation.createGame(day, 1, 1)` explicitly selects the original pair.

Open [playtest.html](playtest.html) from disk or select **Choose seed** in the local briefing or below the game. Enter a seed or pick its UTC date, then choose the generator and ruleset. The picker defaults to generator v3 and ruleset v3. Each combination has a separate unranked checkpoint. Reloading the URL keeps the same challenge across midnight. For example, `index.html?seed=20812&generator=1&playtest=2` opens 25 December 2026 using generator v1 and ruleset v2. Hosted games ignore these options.

[playtest-v2.html](playtest-v2.html) remains a shortcut for today's v1 map with ruleset v2 and its existing `ddPlaytestV2` checkpoint. Open `index.html` normally to return to daily play.

## Sound & Spectacle · v0.5.0

Sound & Spectacle activates on 29 December 2026 at 00:00 UTC (day 20816) with Silverleaf Bend. This update keeps generator v3, ruleset v3 and the existing daily and practice saves.

### Enemy sprites

Open [the sprite comparison](dev/enemies.html) from disk for animated close-ups and a moving column on both battlefields. Select Right, Front, Left or Back for the close-ups. On the map, enemies turn automatically at corners. Switch between Original and Updated, pause the column, preview hits or check the phone layout. The comparison uses fixed spacing to show all five enemies together. In combat, footfalls follow distance travelled and the Wisp floats with the game clock. Reduced motion keeps the poses still.

### Defenders and castle

The Knight, Ranger, Mage and Garrison soldiers turn to face their targets. As enemies approach the castle, its banners turn red and warning beacons light up. Enemies that cost you lives pass under the portcullis and fade into the shadow of the gatehouse. The heart shows how many lives the breach costs. Reduced motion keeps the warning and damage cues still.

Open [the defender playground](dev/defenders.html) to compare attack poses or [jump to the castle](dev/defenders.html#castle) to replay a breach from each direction. Woodland approaches from the left. The other directions use Marshlands maps.

The castle and its approach are drawn on a copy of the route. The simulation and saved games use the original coordinates. Spell clicks near the road are mapped back to those coordinates. Run `node --test tests/defender-art.cjs` with Playwright available to check placement and combat rendering.

### Tower upgrades

The shop, upgrade cards and battlefield share the nine tower sprites. Select a tower to read its level. Flags and crystals animate unless reduced motion is enabled. The [tower playground](dev/towers.html) compares both sets of artwork on Woodland and Marshlands and can show the old level markers for comparison.

### Adaptive music

The first click starts loading the music. You can choose a squad, build towers and start combat while it downloads. On a slow connection the first wave may begin before you hear the score. Combat effects are synthesised separately.

Woodland plays *Under the Rowan* and Marshlands plays *The Sunken Road*. The music joins the current stage of the battle when ready. Instruments enter as each wave starts, ease back between waves and return to the planning arrangement on the results screen. Music continues quietly during pauses, suspends in a hidden tab and keeps its tempo at 2× combat speed.

Settings has independent Music and Sound effects sliders and mute switches. Music starts at 30% and stores its preferences in `ddMusic`. Muted music skips loading the samples on a fresh visit. The game and playgrounds share the scores and player in [js/music](js/music). Run `node --test tests/game-music.cjs` to check the built game with Chrome and Playwright.

### Music playgrounds

Open [The Sunken Road](dev/marshlands.html) for Marshlands. A 125-second tour in D minor and 4/4 opens with bassoon, flute and sustained strings. Wave 1 introduces plucked double bass, Wave 2 adds marching drums, and the later waves bring short bows, horn calls and a gong. Each stage lasts eight bars. Choose a wave to audition it indefinitely.

Open [Under the Rowan](dev/woodland.html) from disk and press Play for a 76-second tour from planning to Wave 5. Click a stage to stay there, or use Between waves to let the rhythm recede. The seven parts share a 48-bar score in 6/8. You can solo, mute and adjust each part independently. Wave 5 adds the Finale part with horn calls, high violins and extra cello and drum strokes. Enable Combat to audition the music with attacks and spells. Switching combat to 2× leaves the score at its original tempo.

The [instrument samples](dev/woodland-samples.md) are bundled for offline playback. Both playgrounds are separate from the game and excluded from the hosted build. Run `node --test tests/woodland-music.cjs` with Chrome and Playwright to check both scores and their shared controls.

### Combat sound

Open [index.html](index.html) from disk to play with sound. Tower attacks, hero attacks, spells and successful tower placements use the playground’s default Mix A settings. Menus have no sound effects. Settings → Sound effects starts at 40% and remembers mute and volume in `ddCombatSound`. Effects pause with combat and skip attacks already in a loaded save.

Open [dev/sounds.html](dev/sounds.html) from disk. Keys 1–6 play the three tower attacks and three spells. Keys 7–9 play Knight, Ranger and Mage. Press 0 for tower placement. Choose a hero to hear alongside the towers during a simulated busy wave. Compare mixes A and B, switch between 1× and 2×, or press Space to stop. Copy and Reset affect one sound at a time. Variation controls random pitch, level and duration changes. Stereo controls the spread of attacks across the battlefield.

Press 3 for Arcane or 9 for Mage to hear the in-game beam duration (360 ms at 1× or 180 ms at 2×). Hold H or the continuous beam button to sustain the selected beam. Decay adjusts the fade after release.

Web Audio synthesises the effects locally. The loop uses staggered tower attacks and casts a selected spell every five simulated seconds for auditioning. It runs independently of combat and stores edits in `ddSoundPlayground1`. The hosted v0.4.1 game stays silent. Run `node --test tests/sounds.cjs` with the same Chrome and Playwright setup as the browser checks.

## Battlefield generation and release history

**Battlefield names · v0.4.0** use independent seeded choices in generator v3. On named days the weights are 60% geographical, 25% atmospheric and 15% encounter-inspired. Mixed days keep the first two weights in the ratio 60 to 25. Geographical titles match the biome and road. Atmospheric and encounter titles share a theme with the story opening. Repeats are allowed. See the [title catalogue](js/generators/names.js) and [story openings](js/stories.js).

Run `node tests/lab/names.cjs battlefield-names.csv 20814 365` for a year of old and new titles, themes, stories and encounter lines. The 365-day preview sample produced 239 distinct titles, up from 65, with one consecutive repeat.

**Battlefield stories · v0.4.0** replace the static biome description. The finished layout supplies the setting and entrance, and the encounter supplies signs of the threat. Each named encounter has ten possible atmospheric lines. Mixed waves get a story without an encounter panel. The UTC day selects the wording independently of gameplay and player history, including in practice. Edit [the story catalogue](js/stories.js) to add variations.

**Woodland encounters · v0.4.0** uses generator v3 with ruleset v3 from 28 December 2026 UTC (day 20815). The same seeds still pick Woodland 40% of the time and Marshlands 60%. Woodland now uses the Marshlands encounter draw. Half of Woodland days keep the original mixed waves. A quarter feature goblin groups in [The Thornwood Raiders](playtest.html?seed=20816&generator=3&playtest=3) and a quarter feature wisps in [The Lantern Court](playtest.html?seed=20823&generator=3&playtest=3). Each has a one-time daily discovery medal when wave one starts. Spawn intervals and Marshlands waves are unchanged.

**Battlefields · v0.3.0** pairs generator v2 and ruleset v3 for new daily games from 26 December 2026 UTC (day 20813).

The seed picks Marshlands (60%) or Woodland (40%) before drawing a layout. Marshlands draws equally from Causeway, Long Road and Choke Point. Woodland keeps the original waves and spawn order. If a site is more than 82 units from the road, the daily generator draws another Woodland layout while retaining the day’s waves. Selecting Classic explicitly keeps the original layout. The briefing shows the biome illustration, date, battlefield, description and current streaks. Named encounters add a separate panel with an enemy icon.

Ruleset v3 uses v2's combat and action factories. Resisted hits deal 40% damage and tower upgrades grant no extra range. Existing results and saves pin their original versions.

Marshlands has a 50% chance of mixed threats, with wolves and wisps supported by goblins and guards. Otherwise the generator draws The Flood Pack or The Drowned Legion with equal weights (25% each overall within Marshlands). In generator v2, Woodland always uses mixed threats. The local Original Causeway control remains available for historical experiments.

For simulator checks use `require('./tests/engine.cjs').previewEngine().Simulation.createGame(20812, 2, 2, {edge:'east',encounter:'flood'})`. Marshlands threat IDs are `mixed`, `flood`, `legion` and `control`. Omit the options for a seeded entrance and encounter. The default simulator uses the published catalogue.

The challenge for 25 December 2026 UTC (day 20812) uses generator v1 and ruleset v2. Earlier days use generator v1 and ruleset v1. Saves and results keep their original versions, including those created earlier on release day. The simulator can select ruleset v2 explicitly with `Simulation.createGame(day, 1, 2)`.

When an idle hosted tab enters a new UTC day, it checks the application version and schedule in a temporary Web Worker. A change reloads the page before starting the new day. Active waves and between-wave breaks stay on their original day. Local files skip the check. Offline tabs and failed checks use the loaded schedule and can continue with available modules. A tab running an application older than 0.2.0 needs a refresh to acquire this behaviour.

To publish a challenge change, keep the original files and add a self-contained `js/generators/vN.js` or `js/rulesets/vN.js` file. Register version N inside the file and append its version and first UTC day to the matching schedule. Include the new file in `.assetsignore`. For scheduled releases, set the first UTC day to the intended daily reset and test both sides of the change. Each ruleset includes its own balance, starting state, combat mechanics and player actions. Preserve the original generator's random draw order, including the stream passed to scenery.

### Reporting a gameplay defect

Open **Settings** from the header, pause menu or results screen, then under **Diagnostics** choose **Download JSON** to attach a timestamped `.json` file to a bug report or **Copy gameplay log** to paste the same report. It contains the most recent 500 diagnostic events (including across reloads and practice games), the current board, game version, browser and viewport details. Tower actions include before/after gold and tower snapshots, including rejected commands; site indices are zero-based. The log also records input, selection, wave boundaries and browser/canvas errors. It is mirrored to the browser console and stored locally under `ddGameplayLog`, never sent to a server. If storage or clipboard access fails, the log remains available for the current session and the copy control offers selectable text.

## Development

The page loads classic scripts in dependency order so it still works over `file://`. Each script exposes a small API and keeps its helpers private.

| Responsibility | Files |
| --- | --- |
| Application version, schedules and browser loading | `js/releases.js`, `js/loader.js` |
| Shared map helpers and seeded challenges | `js/engine/maps.js`, `js/generators/v1.js` |
| Battlefield generation and terrain | `js/generators/v2.js`, `js/generators/v2/`, `js/terrain/marshlands.js` |
| Game creation and dispatch to the selected ruleset | `game.js` |
| Balance, combat, player actions and wave timing | `js/rulesets/v1.js`, `js/rulesets/v2.js` |
| Daily records, practice, streaks and UTC rollover | `js/daily.js` |
| Local saves and results under `ddGame` and `ddResults` | `js/storage.js` |
| Local gameplay diagnostic journal under `ddGameplayLog` | `js/diagnostics.js` |
| Frame scheduling, pause handling and checkpoints | `js/controller.js` |
| Canvas, sprites, icons and effects | `art.js`, `js/enemy-art.js`, `js/defender-art.js`, `js/castle-art.js`, `js/tower-art.js` |
| Browser events, menus and sharing | `js/input.js`, `ui.js`, `js/sharing.js` |

Use `Actions` for both browser input and simulated players. A command such as `Actions.upgradeTower(game, site)` checks the rules before modifying the game. A rejected command returns `{success:false, reason}` and leaves the game untouched. The caller handles messages, rendering and saving. The simulation runs without a browser, clock or storage.

### Challenge data

`GameMap.daily(day, generatorVersion)` returns a named challenge. Coordinates are `[x,y]` pairs in world units from the top left. The renderer scales them to the canvas and pointer input reverses that transform.

| Fields | Meaning |
| --- | --- |
| `width`, `height`, `routes`, `entrances`, `keep` | Each route starts at its entrance's `position` and ends at the keep. Entrance flags have separate anchors. Current rules support one axis-aligned route. `route` aliases the first road for historical saves and benchmarks. |
| `pads`, `heroStart` | Tower sites and the initial zero-based hero site. The mutable hero position is `spot`. |
| `terrain`, `random` | Woodland has an optional river, bridges and the remaining scenery stream. Marshlands has islands, a channel, crossing endpoints and an independent scenery stream. |
| `waves`, `queues`, `modifiers` | Enemy counts for each preview, the matching ordered enemy IDs and an empty modifier list for both current rulesets. |

Generator v2 selects the biome and entrance before filtering families by supported entrance count. Each entrance has a `routeIndex`. Causeway accepts one entrance and builds the road in coordinates relative to its edge. The family places eight sites on dry ground clear of the road and crossing. The renderer uses the resulting terrain without changing combat. Multiple active entrances need a later generator and compatible ruleset.

Generator v1 and both combat rulesets pin their historical geometry helpers through `GameMap.v1`. Keep their arithmetic and random draw order stable when adding another generator. The compatibility tests exercise both sides of each scheduled cutoff and a trial v2 cutoff.

### Combat timing

Ruleset v1 retains its variable simulator steps and capped browser frames with a partial final step. In v2, `Simulation.step(game, seconds)` accumulates combat time and runs whole 1/60-second ticks. Checkpoints retain the fractional tick. A wave ending discards excess combat time and starts a fresh 15-second wall-clock break.

The browser advances combat to the click timestamp before applying a command or changing speed. To replay timed inputs, advance the simulator to each command's combat time, apply the same action, then continue. Strategies that decide what to do on every update can still make different choices at different polling rates.

V2 stores pending hits in `attacks` and the remaining combat recovery time in `recovery`. These survive JSON checkpoints independently of the animation list. Tests can set `game.fx = null` to run v2 without visual effects. V1 retains its original effect-driven impacts and wave completion.

Run `node tests/timing.cjs` to compare 30, 60 and 120 Hz over 30 days starting 25 December 2026. The towers strategy acts only between waves. V1 won 16, 20 and 19 days respectively. V2 won 20 at every rate and matched v1's 60 Hz remaining lives on all 30 days.

### Regression checks

Run `node --test game.test.cjs` from the repository root with a current Node.js installation. This covers player actions, combat, progression, the game clock, daily records and deployment versioning. It also checks the script allowlist, a year of map generation, 40 recorded run outcomes and a saved wave from commit `ea5c7ff`. If deliberately changing balance or generation, inspect the differences before updating the recorded checksums. Keep the saved wave as a compatibility fixture.

Use `node --test --experimental-test-coverage game.test.cjs` for per-file line and branch coverage. This report covers code executed in Node and excludes browser interactions.

For optional browser checks, install Google Chrome and make the Playwright package available to Node (for example, `npm install --no-save --package-lock=false playwright`). Run `node --test tests/browser.cjs`. Each scenario opens the local HTML file in an isolated browser context with a fixed date. These checks exercise the real controls, reloads, combat, upgrades, sharing and practice mode. They also check 365 generated briefings at six viewport sizes from 320 × 568 to 768 × 768 for overflow and a fully visible squad button.

### Release candidate checks

With Chrome and Playwright available, run these commands separately from the repository root. The second command runs the network test on its own so the other browser tests do not compete for resources.

```sh
node --test --test-concurrency=2 game.test.cjs tests/browser.cjs tests/defender-art.cjs tests/enemy-art.cjs tests/tower-art.cjs tests/game-music.cjs tests/woodland-music.cjs tests/sounds.cjs
node --test tests/music-loading.cjs
```

The [music loading test](tests/music-loading.cjs) serves a temporary production build on localhost. It activates the candidate only in the test response. Chrome simulates 1.6 Mbps download and 150 ms latency at a 375 × 812 viewport. Each biome gets a fresh browser context, then a second visit with the HTTP cache retained. The server uses gzip and a one-hour cache lifetime for music files.

Times start at the first click. The test measures the first non-silent music layer, verifies that combat can start during a cold download and counts compressed score and sample bytes sent by the server. The warm check expects zero additional score or sample bytes. Actual results depend on the device, connection and hosting cache policy.

#### Music loading results

The isolated v0.5.0 candidate run measured these times from the first click. The automated player selected a squad, placed an Archer and started wave one while the music downloaded.

| Biome | Cold music download | Wave started, cold | First music, cold | First music, cached |
| --- | ---: | ---: | ---: | ---: |
| Woodland | 3,755,950 bytes | 435 ms | 19.65 s | 163 ms |
| Marshlands | 4,930,819 bytes | 275 ms | 25.42 s | 194 ms |

Both repeat visits reused the cached score and samples. Marshlands loads the shared Woodland instruments plus a second sample bank. On this connection, players who start quickly may miss the planning music on a first visit. The test checks that play can continue and the correct score starts, without imposing a maximum acceptable wait for music.

### Checking upcoming maps

Run `node tests/balance.cjs 7` for today and the next six UTC days. The optional day count ranges from 1 to 366. Each entry shows lives remaining after one deterministic run. Zero means defeat.

| Strategy | Choices |
| --- | --- |
| basic | Build without upgrades or spells |
| towers | Add tower upgrades |
| spells | Upgrade towers and cast Meteor and Volley against grouped enemies |
| archers | Use Archer towers, Ranger, spells and Power upgrades |
| mixed | Combine all tower types with Mage, Power upgrades and spells aimed at clusters |

The report flags days when every strategy loses or every strategy keeps all ten lives. Use these as prompts for manual playtesting. The scores do not estimate human win rates.

### Local balance lab

Run from the project root with Node. The lab runs isolated copies of ruleset v2 in memory on the Causeway layout. It leaves the release files, picker and saved games alone. The output HTML works offline. Keep results outside the Cloudflare asset list.

```sh
node tests/lab/run.cjs tests/lab/gold.json results.json
node tests/lab/report.cjs results.json report.html
```

See [the lab guide](tests/lab/README.md) for custom settings, metrics and comparison limits. The supplied study includes an unchanged baseline and four starting gold variants. Run `node tests/lab/run.cjs --presets` for more examples.

### Comparing layout families

Use **Link to these settings** to bookmark or copy a local picker configuration. For example, [seed 20817](playtest.html?seed=20817&generator=2&playtest=3&biome=marshlands&family=choke) selects Choke Point under ruleset v3. Omit `edge` and `encounter` for seeded choices or add overrides such as `&edge=north&encounter=legion`. The five preset buttons launch directly.

Open [the local picker](playtest.html), select generator v3 and choose a layout. Leave the biome, layout and entrance seeded for the daily rotation. The `raiders` and `court` overrides select Woodland. An entrance alone or a Marshlands encounter selects Marshlands. Long Road gives every build site one uninterrupted firing opportunity for attack radii from 52 through 94. Choke Point puts four sites around the first straight and uses Long Road’s coverage rule for the remaining four. Classic Woodland reuses the original west entrance, both road shapes, reflections, tower sites, name and scenery stream. Select Mixed threats to keep the original Woodland waves.

Run `node tests/lab/families.cjs 120 families.json 20812` for 120 consecutive seeds. The comparison uses the same v3 rules, Mage and spells in all four layouts. Only the three Marshlands layouts share queues. The laboratory records remaining lives for four plans per map.

| Field | Plan |
| --- | --- |
| ga | Garrison and Archer near the entrance, then Arcane. Cluster spell targeting. |
| reed | Seven-tower Reedwatch build, recorded purchase and spell schedule, live targeting with Ogre priority. |
| common | Reedwatch with the same cluster casting policy as ga. |
| distributed | Same sites and target inventory as common, buying Garrison and Archer first. The first Arcane takes the original Garrison's place in the purchase order. |

The comparisons include differences in road length and site distribution. Some Woodland sites are outside Archer range under v3. The simulator fills the site late if unavoidable, and records the number of such sites in `idle`. The original v1 generator and released rulesets are unchanged.

### Comparing tower placement

Run `node tests/encounter-openings.cjs 48` for a local Marshlands comparison starting at seed 20812. An optional second argument saves the rows as JSON. Every seed runs all three encounters, three positions and five openings. G, A and S stand for Garrison, Archer and Arcane Spire. The opening pairs GA, GS, AA, SS and AS add Arcane, Archer, Arcane, Archer and Garrison respectively after both initial towers reach level two. Then the third catches up and all three upgrade in order. The Mage takes Power twice then Haste twice. Quake and Meteor target groups of three or more.

Within a position every opening shares the same Mage and tower sites, chosen by the Garrison and Archer coverage heuristic. This controls geography but can favour that pair. Double towers also end with a different mix. Compare these complete plans within the experiment. The earlier `node tests/causeway-placement.cjs 365` study uses four towers and stays pinned to the original Causeway encounter.

Run `node tests/placement.cjs 365 mage` for 365 maps beginning 25 December 2026. Use `knight` or `ranger` to change the hero. An optional third argument saves the daily results as JSON. This experiment pins generator v1 and ruleset v2 and runs separately from deployment checks.

For the Garrison and Archer opening, run `node tests/placement.cjs 365 mage results.json fort-first` to put the Garrison nearer the entrance. Replace `fort-first` with `archer` to reverse their positions. Both buy the Garrison first. The original `spire` control starts with the Garrison and Arcane tower and places the Archer at site 4, preserving the final mix of tower types.

Run `node tests/placement.cjs 30 mage squads.json factors` to compare all three heroes, all three spell pairs, hero sites 3 and 6, and three opening pairs on each map. This mode tests all heroes regardless of the hero argument. Towers always occupy the same four left-side sites. Changing the opening also changes which tower occupies the third purchase site, preserving the intended final mix of one Garrison, one Archer and two Arcane towers.

The hero stays at site 3 (one-based) on the left and takes two Power ranks, then two Haste ranks. All builds buy the same tower types at shared sites. They fill their allowed sites in order, then buy level two everywhere before level three. The simulator checks purchases and spells 30 times per combat second, including during waves.

Compare four left-side towers, seven towers across the map, and seven towers capped at level two. Each runs with spells withheld and with the mixed strategy's cluster targeting for Quake and Meteor. The report counts wins, perfect defences and completed build orders (`maxed`), and averages lives, towers and upgrades. These comparisons measure specific purchase orders with fast reactions. Other placements and spell timing can change the outcome.

### What makes the mixed strategy effective?

Run `node tests/mixed.cjs 2026-12-25 30` for the 30 UTC challenges ending 23 January 2027. The optional third argument is a file path for raw JSON results. This longer experiment uses up to six worker threads and runs separately from the deployment checks.

For each map, the simulator plays all 128 combinations of seven choices and eight additional comparisons. Tower purchase order, hero site, spawn order and simulation speed stay fixed.

| Choice | Mixed | Alternative |
| --- | --- | --- |
| Hero | Mage | Knight |
| First tower | Garrison | Archer on the same site |
| Quake | Cast when ready | Withhold |
| Meteor | Cast when ready | Withhold |
| Skills | Two Power ranks for the hero, then two for the first spell | Leave points unspent |
| Tower upgrades | Buy when affordable | Leave at level one |
| Targeting | Aim at the densest group | Aim at the third enemy on the road using the same three-enemy cluster trigger |

The first table changes one choice at a time from the full mixed strategy, then shows the extra variants. Lower `furthestPercent` means more road left to spare. It averages each run's furthest enemy position as a percentage of road length, counting any leak as 100%.

The second table pairs runs on the same day that differ in exactly one choice. Positive values favour the mixed choice. Win and perfect rate differences are in percentage points. Each pair has equal weight, including cases where aiming makes no difference because both spells are withheld.

Withholding a spell keeps its slot and assigned skill points. Replacing it with Volley transfers any assigned ranks to Volley. A cheaper first tower can change later purchases, so the comparison measures the impact on the whole run. These results describe the simulated decisions, including how quickly they react.

## Deployment

Cloudflare Workers Builds runs `node --test game.test.cjs` before deploying from `main`. A nonzero exit stops the build before `npx wrangler deploy`. Both commands are configured in the Worker's production build settings. Running Wrangler directly bypasses this check.

Wrangler's [custom build command](https://developers.cloudflare.com/workers/wrangler/custom-builds/) runs `node scripts/version.cjs`. In [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), `WORKERS_CI=1` stamps the generated `dist/index.html` with the UTC build time and the first seven characters of `WORKERS_CI_COMMIT_SHA`. For example, `v2026.12.24.184512 · abcdef0` was built at 18:45:12 UTC. Compare the suffix with `git rev-parse --short=7 HEAD`. Rebuilding a commit updates the timestamp and keeps the same suffix. No version commit is created. Files opened directly and builds outside Workers Builds display **Local build**.

Wrangler serves only `dist/`. Run `node scripts/version.cjs` locally to inspect the same production assets without deploying. The build copies literal file exceptions from `.assetsignore`, including the browser icon (`crest.png`) and link preview (`share.png`), and replaces the local entry script with a direct call to `startGame()`. Add an explicit file exception for each new public asset. The build copies the allowlist into the output as a second check.

Keep `dev/`, `playtest.html` and `playtest-v2.html` in Git. They are local tools and must stay out of the asset list. The repository's `index.html` runs directly from disk with these tools. The generated site contains no picker, version overrides or playtest storage code. Git ignores `dist/`.

The wildcard build watch path includes `js/`, `tests/` and `scripts/` unless excluded. Build watch paths are configured separately from the published asset list. Keep tests, fixtures and build scripts out of the published assets.
