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

## Development

- `game.js` contains map generation, combat and balance values.
- `art.js` draws the terrain, sprites and icons.
- `ui.js` connects the simulation, controls, saves and results.
- `index.html` and `style.css` define the responsive page.

Run `node --test game.test.cjs` with a current Node.js installation to check map geometry, damage, rewards, skills and sample runs with and without spell use.

## Deployment

Cloudflare Workers Builds runs `node --test game.test.cjs` before deploying from `main`. A nonzero exit stops the build before `npx wrangler deploy`. Both commands are configured in the Worker's production build settings. Running Wrangler directly bypasses this check.

The static asset directory in `wrangler.jsonc` is the project root. Only the files listed in `.assetsignore` are published, including the browser icon (`crest.png`) and link preview (`share.png`). When the game needs a new browser asset, add an explicit exception there and check it loads on the deployed site.
