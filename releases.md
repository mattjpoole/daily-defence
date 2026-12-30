# Daily Defence release notes

[How to play](README.md) · [Achievements](ACHIEVEMENTS.md)

## v0.7.0 · Highlands

**Scheduled for 31 December 2026 at 00:00 UTC · Day 20818**

The last croft is a mile behind you. Ahead, a line of standing stones cuts across the skyline. One of them has just taken a step.

This release includes [The Art of Defence](#v060--the-art-of-defence). The Lost Chapel opens the release with The Night Swarm on the Long Road in Marshlands. The first Highlands battle comes on 2 January 2027, when The Reivers ride across Cairnmore Moor.

### Three roads through the Highlands

Highlands joins Woodland and Marshlands with an equal chance of appearing each day.

- **The Moor** leaves a long stretch of open ground between defensive positions. Keep a spell in reserve for anything that slips through.
- **The Glen** offers two passes where you can concentrate your towers. Decide how much to spend on the first and what to save for the second.
- **The Switchback** folds the road back on itself. A tower on the central ridge can catch enemies on successive passes. The ridge position varies by day.

### Two encounters unique to the frontier

- **The Awakening** brings Stone Golems and Ancient Golems. They shrug off arrows, resist melee and are weak to magic. Watch for Wisps among the stones.
- **The Reivers** ride with Highland Berserkers who break into a sprint at half health. Bring down a Mounted Reiver’s pony and the rider carries on fighting on foot. Excess damage carries through to the rider.

Highlands also has mixed threats and The Siege Breakers. Bats and The Night Swarm stay in Woodland and Marshlands. Each named encounter now has ten possible clues.

### From the watchtower

- Tap an enemy in the wave preview for a new pixel-art portrait, a short tale and its combat traits. All 16 enemies have their own portraits, including the elites.
- **Upgrade** and **Sell** stay in place when a tower reaches maximum level. Upgrade lights up as soon as you can afford it. Look for the stack of coins to check the refund.
- Discover Highlands and both new encounters, and earn five ranks each for defeating Bats, Stone Golems and Highland Berserkers. Elites count towards their species. A Mounted Reiver counts once, when the rider falls.
- **The Last Beacon** builds from the first quiet moments of planning to the arrival of the Highland pipes in wave three.

Existing tower, hero and spell balance is unchanged. Earlier saves and practice games keep their original rules and battlefields.

## v0.6.0 · The Art of Defence

**Included in v0.7.0 · Highlands on 31 December 2026**

The same opening can carry you through a quiet day in Woodland and struggle against a swarm over the marsh. Read the briefing, check the next wave and choose where to make your stand.

### Two new encounters

- **The Night Swarm** brings Bats and Dire Bats to either biome. They fly past Garrison soldiers and ignore melee attacks, including Quake. Ballistic attacks deal 60% extra damage. Magic deals normal damage.
- **The Siege Breakers** bring Ogres to either biome. An Ogre can appear before the final wave. Watch for the Ogre War Chief in wave five.

### A different defence each day

- **The Clearing** and **The Forest Edge** join Classic Woodland. Each biome now has three road layouts.
- Both biomes use the same wave generator. The biome influences which enemies appear, and some enemy types can be absent all day. Mixed encounters keep a place for balanced squads, with a 25% chance in Woodland and 40% in Marshlands.
- Six elite enemies have distinct artwork and stronger abilities or stats. Look for the Goblin Chieftain, Alpha Wolf, Veteran Guard, Elder Wisp, Dire Bat and Ogre War Chief. Tap an enemy in the wave preview to see its sprite and combat traits.
- Goblins have 58 health and move at speed 24. Chieftains have 116 health at the same speed. Each wave can contain at most one Ogre, including a War Chief.

### Garrison handovers

Each soldier can engage an enemy once. If a survivor is alone in range, another soldier can take a turn. Each duel lasts up to three seconds, giving a Garrison up to six seconds of combined hold time at levels 1–2 and nine seconds at level 3.

### Six new achievements

- Discover The Night Swarm for **Bats in the Belfry** and The Siege Breakers for **Knock, Knock!** Each medal unlocks when you start the first wave of that daily encounter.
- Finish a practice battle with the Knight for **Squire for Hire**, the Ranger for **Fletchling** or the Mage for **Sorcerer's Apprentice**. A loss counts too.
- Earn **Speed Run** by sending waves 2–5 early in one battle.

The release pairs generator v4 with ruleset v4. Existing saves and practice challenges keep their original versions. The [playtest picker](playtest.html) offers five unranked examples in the local checkout.

## Sound & Spectacle · v0.5.0

Sound & Spectacle activated on 29 December 2026 at 00:00 UTC (day 20816) with Silverleaf Bend. This update keeps generator v3, ruleset v3 and the existing daily and practice saves.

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

## v0.4.1 · Gameplay log download

28 December 2026

Settings → Diagnostics gained **Download JSON**. Save a timestamped gameplay report without changing the clipboard. **Copy gameplay log** remains available.

## v0.4.0 · Achievements & Discovery

28 December 2026 · Day 20815

The trophy collection launched with 44 achievements. Browsing the collection or Settings pauses combat and wave countdowns. The sharing menu gained separate controls for copying a result or a link, and Settings brought gameplay diagnostics together.

**Woodland encounters** use generator v3 with ruleset v3 from 28 December 2026 UTC (day 20815). The same seeds still pick Woodland 40% of the time and Marshlands 60%. Woodland now uses the Marshlands encounter draw. Half of Woodland days keep the original mixed waves. A quarter feature goblin groups in [The Thornwood Raiders](playtest.html?seed=20816&generator=3&playtest=3) and a quarter feature wisps in [The Lantern Court](playtest.html?seed=20823&generator=3&playtest=3). Each has a one-time daily discovery medal when wave one starts. Spawn intervals and Marshlands waves are unchanged.

**Battlefield stories** replace the static biome description. The finished layout supplies the setting and entrance, and the encounter supplies signs of the threat. Each named encounter has ten possible atmospheric lines. Mixed waves get a story without an encounter panel. The UTC day selects the wording independently of gameplay and player history, including in practice. Edit [the story catalogue](js/stories.js) to add variations.

**Battlefield names** use independent seeded choices in generator v3. On named days the weights are 60% geographical, 25% atmospheric and 15% encounter-inspired. Mixed days keep the first two weights in the ratio 60 to 25. Geographical titles match the biome and road. Atmospheric and encounter titles share a theme with the story opening. Repeats are allowed. See the [title catalogue](js/generators/names.js) and [story openings](js/stories.js).

## v0.3.0 · Battlefields

26 December 2026 · Day 20813 · Generator v2 and ruleset v3

The seed picks Marshlands (60%) or Woodland (40%) before drawing a layout. Marshlands draws equally from Causeway, Long Road and Choke Point. Woodland keeps the original waves and spawn order. If a site is more than 82 units from the road, the daily generator draws another Woodland layout while retaining the day’s waves. Selecting Classic explicitly keeps the original layout. The briefing shows the biome illustration, date, battlefield, description and current streaks. Named encounters add a separate panel with an enemy icon.

Ruleset v3 uses v2's combat and action factories. Resisted hits deal 40% damage and tower upgrades grant no extra range. Existing results and saves pin their original versions.

Marshlands has a 50% chance of mixed threats, with wolves and wisps supported by goblins and guards. Otherwise the generator draws The Flood Pack or The Drowned Legion with equal weights (25% each overall within Marshlands). In generator v2, Woodland always uses mixed threats. The local Original Causeway control remains available for historical experiments.

## Earlier challenges

The challenge for 25 December 2026 UTC (day 20812) uses generator v1 and ruleset v2. Earlier days use generator v1 and ruleset v1. Saves and results keep their original versions, including those created earlier on release day. The simulator can select ruleset v2 explicitly with `Simulation.createGame(day, 1, 2)`.
