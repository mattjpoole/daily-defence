# Daily Defence

A five-wave tower defence challenge that changes at midnight UTC. Open [index.html](index.html) in a modern browser, or serve this directory as a static website. No dependencies or build step are required.

![A daily battlefield with a bridge, build sites and a blue keep](desktop.png)

## Play

1. Check **Up next** for enemy weaknesses. A weakness increases damage by 60% and resistance reduces it by 40%.
2. Choose a tower and tap a stone site. Tap a built tower to upgrade it or sell it for 75% of the investment.
3. Choose one hero and two spells on the start screen. Use **Edit squad** to change them before wave one. Tap the hero and an empty site to reposition.
4. Start the wave. Archers fire arrows that deal damage on impact. Arcane towers channel a beam for an instant hit. Garrison soldiers intercept one enemy each for up to three seconds, then disengage. A level three Garrison fields three soldiers instead of two. Select a spell and tap the battlefield to hit a group.
5. Kills pay gold. Each of the first four waves also awards 25 gold and a skill point. Spend points on power or cooldown reductions in **Skills**.

Survive with at least one life to win. A perfect defence keeps all ten. Green squares in a shared result mark flawless waves, yellow marks cleared waves with leaks, red marks defeat and black marks unplayed waves.

## Daily format

Every player gets the same date-seeded road, sites and enemy order. Take as long as you like to plan wave one. Each later wave starts automatically after 15 seconds, including while choosing skills or reading enemy details. The timer stays at normal speed even during 2× play. Send a wave early when ready, or pause to freeze the countdown. All combat upgrades reset each day. Only the first result counts toward the win streak. Practice replays leave that result intact.

The game uses the device clock and browser local storage. Saves and records are local to the browser and origin. Some browsers restrict storage for local files. There is no server-side score verification or account sync.

### Application and challenge versions

The application uses a manually assigned semantic version in `js/releases.js`, starting at `0.1.0`. Bump it for application releases. The footer and gameplay log also show the automatic build identifier. The current application supplies the interface and artwork for all challenges.

A challenge uses the number of whole UTC days since 1 January 1970 as its seed. The generator and ruleset have independent schedules in `js/releases.js`. New runs select the entry with the latest start day on or before the challenge date. Saved games and practice runs use the versions recorded in the checkpoint or result. Missing versions in older records default to v1. New results include starting lives so statistics can count perfect defences without loading historical rulesets.

The browser requests the selected pair in parallel and reuses loaded scripts for the life of the tab. The Node simulator reads each file synchronously on first use. In the simulator, `Simulation.createGame(day)` follows the schedule and `Simulation.createGame(day, 1, 1)` explicitly selects the original pair.

To publish a challenge change, keep the original files and add a self-contained `js/generators/vN.js` or `js/rulesets/vN.js` file. Register version N inside the file and append its version and first UTC day to the matching schedule. Include the new file in `.assetsignore`. Release it before the cutoff and test both sides of the change. Each ruleset includes its own balance, starting state, combat mechanics and player actions. Preserve the original generator's random draw order, including the stream passed to scenery.

### Reporting a gameplay defect

Open **Pause**, **Statistics** or the results screen and choose **Copy gameplay log**. Paste the JSON into a bug report. It contains the most recent 500 diagnostic events (including across reloads and practice games), the current board, game version, browser and viewport details. Tower actions include before/after gold and tower snapshots, including rejected commands; site indices are zero-based. The log also records input, selection, wave boundaries and browser/canvas errors. It is mirrored to the browser console and stored locally under `ddGameplayLog`, never sent to a server. If storage or clipboard access fails, the log remains available for the current session and the copy control offers selectable text.

## Development

The page loads classic scripts in dependency order so it still works over `file://`. Each script exposes a small API and keeps its helpers private.

| Responsibility | Files |
| --- | --- |
| Application version, schedules and browser loading | `js/releases.js`, `js/loader.js` |
| Shared map helpers and seeded challenges | `js/engine/maps.js`, `js/generators/v1.js` |
| Game creation and dispatch to the selected ruleset | `game.js` |
| Balance, combat, player actions and wave timing | `js/rulesets/v1.js` |
| Daily records, practice, streaks and UTC rollover | `js/daily.js` |
| Local saves and results under `ddGame` and `ddResults` | `js/storage.js` |
| Local gameplay diagnostic journal under `ddGameplayLog` | `js/diagnostics.js` |
| Frame scheduling, pause handling and checkpoints | `js/controller.js` |
| Canvas, sprites, icons and effects | `art.js` |
| Browser events, menus and sharing | `js/input.js`, `ui.js`, `js/sharing.js` |

Use `Actions` for both browser input and simulated players. A command such as `Actions.upgradeTower(game, site)` checks the rules before modifying the game. A rejected command returns `{success:false, reason}` and leaves the game untouched. The caller handles messages, rendering and saving. The simulation runs without a browser, clock or storage.

### Regression checks

Run `node --test game.test.cjs` from the repository root with a current Node.js installation. This covers player actions, combat, progression, the game clock, daily records and deployment versioning. It also checks the script allowlist, a year of map generation, 40 recorded run outcomes and a saved wave from commit `ea5c7ff`. If deliberately changing balance or generation, inspect the differences before updating the recorded checksums. Keep the saved wave as a compatibility fixture.

Use `node --test --experimental-test-coverage game.test.cjs` for per-file line and branch coverage. This report covers code executed in Node and excludes browser interactions.

For optional browser checks, install Google Chrome and make the Playwright package available to Node (for example, `npm install --no-save --package-lock=false playwright`). Run `node --test tests/browser.cjs`. Each scenario opens the local HTML file in an isolated browser context with a fixed date. These checks exercise the real controls, reloads, combat, upgrades, sharing and practice mode.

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

Wrangler's [custom build command](https://developers.cloudflare.com/workers/wrangler/custom-builds/) runs `node scripts/version.cjs`. In [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), `WORKERS_CI=1` enables stamping the checkout's HTML with the UTC build time and the first seven characters of `WORKERS_CI_COMMIT_SHA`. For example, `v2026.12.24.184512 · abcdef0` was built at 18:45:12 UTC. Compare the suffix with `git rev-parse --short=7 HEAD`. Rebuilding a commit updates the timestamp and keeps the same suffix. No version commit is created. Files opened directly and builds outside Workers Builds display **Local build**.

The static asset directory in `wrangler.jsonc` is the project root. Only the files listed in `.assetsignore` are published, including the browser icon (`crest.png`) and link preview (`share.png`). When the game needs a new browser asset, add an explicit exception there and check it loads on the deployed site.

The wildcard build watch path includes `js/`, `tests/` and `scripts/` unless excluded. Build watch paths are configured separately from the published asset list. Keep tests, fixtures and build scripts out of the published assets.
