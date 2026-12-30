# Achievements

The collection has 58 achievements across nine categories and 224 possible unlocks. Reporting for Duty and Practitioner each have 12 tiers. Entries without counts are one-time achievements. Emoji suggest dedicated pixel-art icons.

Use 14 played days between unlocks as a rough guide when reviewing [progression](tests/lab/achievement-study.md). Longer gaps are acceptable. Keep the milestones below for the initial release.

Give each new biome and named encounter its own discovery achievement. Future heroes, spells and skills can introduce their own achievements too. Keep existing requirements fixed and preserve earned tiers as the catalogue grows.

**Earned achievements are permanent.** If combat balancing leads to revised thresholds, never revoke a one-time achievement or downgrade an earned tier. Save unlocks independently of progress counters. Preserve them across updates, reloads and save migrations, even when the player falls short of a revised threshold. Show the earned tier and progress towards the next unearned tier.

Participation counts completed wins and losses only. Each daily challenge counts once. Every completed practice run counts, including repeated attempts on the same day. Abandoned runs do not count.

Only daily runs count except for Practice & Improvement (practice only) and Tactical Challenges (either mode). Only completed runs count towards hero participation. Each practice improvement counts once per daily battlefield per achievement. Mixed threats have no separate achievements. Revisit encounter mastery when archive playback is available.

## What players can see

Show hero, spell, fortification, dedication and practice objectives from the start. Reveal each enemy achievement on first sight, even if the enemy escapes. Keep biome and named encounter identities hidden until discovery. For tactical challenges show the requirement upfront, then reveal the name and artwork when earned.

The [interactive preview](dev/achievements.html) uses sample progress and existing sprites. It does not read or change game saves.

## Current run

Opening achievements from either trophy pauses combat or the countdown between waves. Keep the game paused throughout the collection and medal details. Restore the previous state on exit, including a manual pause.

Keep the header trophy for the full collection. A second trophy beside the wave controls shows how many unlocks the player has earned in this run. Tap it to see the newest first, with the wave and any rank earned. Reading the list clears the highlight and leaves the count intact. Start each daily or practice run with an empty list. Include completion awards only once the result is known.

## Heroes

- ⚔️ **Knight School** — Complete daily challenges with the Knight · 3 / 12 / 35 / 75 / 120
- 🏹 **Into the Wild** — Complete daily challenges with the Ranger · 3 / 12 / 35 / 75 / 120
- 🧙 **You're a Wizard** — Complete daily challenges with the Mage · 3 / 12 / 35 / 75 / 120
- 🛡️ **Knight in Shining Armour** — Win daily challenges with the Knight · 1 / 8 / 20 / 45 / 80
- 🎯 **Deadeye** — Win daily challenges with the Ranger · 1 / 8 / 20 / 45 / 80
- 🔮 **Arcane Authority** — Win daily challenges with the Mage · 1 / 8 / 20 / 45 / 80
- 👑 **The Unbreakable** — Perfect daily defences with the Knight · 1 / 4 / 12 / 24 / 40
- 🦅 **Eagle Eye** — Perfect daily defences with the Ranger · 1 / 4 / 12 / 24 / 40
- ✨ **Archmage** — Perfect daily defences with the Mage · 1 / 4 / 12 / 24 / 40

## Spells

- ☄️ **Forecast: Fireballs** — Cast Meteor · 25 / 100 / 350 / 1,250 / 2,500
- 🌧️ **It's Raining Arrows** — Cast Volley · 25 / 100 / 350 / 1,250 / 2,500
- 🌋 **Shake It Up** — Cast Quake · 25 / 100 / 350 / 1,250 / 2,500

## Fortifications

- 🏹 **Bow Business** — Build Archer towers · 8 / 30 / 95 / 275 / 400
- 🏰 **Hold the Line** — Build Garrisons · 8 / 30 / 95 / 275 / 400
- 🔷 **Tower of Power** — Build Arcane towers · 8 / 30 / 95 / 275 / 400
- 🪶 **Fully Fletched** — Upgrade Archers to level 3 · 5 / 20 / 85 / 185 / 325
- 🧱 **Fortress of Solitude** — Upgrade Garrisons to level 3 · 5 / 20 / 85 / 185 / 325
- 💎 **Unlimited Power** — Upgrade Arcane towers to level 3 · 5 / 20 / 85 / 185 / 325

## Enemy slaying

Elites count towards their species. A Mounted Reiver counts as one Highland Berserker when the rider falls. Dismounting alone earns no kill.

- 👺 **Goblin Gobbler** — Defeat Goblins · 75 / 300 / 2,100 / 3,500 / 5,000
- 🐺 **Bad Dog** — Defeat Wolves · 90 / 450 / 2,500 / 7,500 / 10,000
- 🪖 **Off Guard** — Defeat Guards · 65 / 250 / 1,500 / 4,500 / 7,750
- 🌀 **Wisp Whisperer** — Defeat Wisps · 55 / 200 / 1,000 / 3,200 / 5,000
- 👹 **It's All Ogre** — Defeat Ogres · 5 / 20 / 85 / 220 / 450
- 🦇 **Going Batty** — Defeat Bats · 50 / 200 / 1,000 / 2,750 / 4,500
- 🪨 **Rock Bottom** — Defeat Stone Golems · 5 / 20 / 75 / 175 / 300
- 🪓 **Anger Management** — Defeat Highland Berserkers · 25 / 100 / 750 / 1,750 / 3,000

The [v5 medal study](tests/lab/highlands-medals.cjs) covers five consecutive 365-day blocks beginning at seed 20818. Run `node tests/lab/highlands-medals.cjs` to repeat it. Each relevant day uses one Competent first attempt with the balanced preference. This models daily attendance and excludes practice. Counts include elite variants.

| Species | Days present per year | Available per year | Simulated kills per year | Legendary |
| --- | ---: | ---: | ---: | ---: |
| Bat | 133–162 | 5,039–6,700 | 5,035–6,689 | 4,500 |
| Stone Golem | 19–22 | 358–417 | 358–417 | 300 |
| Highland Berserker | 77–90 | 3,371–4,060 | 3,369–4,060 | 3,000 |

All five years supported the top ranks with some room for missed days and escapes. The original 2,000 Berserker target took only about half a typical year’s kills. The revised upper tiers bring it closer to the other two medals. Actual progress depends on attendance and defence, especially on rare Awakening days.

## Biomes

- 🌲 **Into the Woods** — Discover Woodland
- 🪷 **Down in the Bog** — Discover Marshlands
- ⛰️ **The High Road** — Discover Highlands

## Special encounters

- 🐾 **Who's Afraid of the Big Bad Wolf?** — Discover The Flood Pack
- 🧟 **Something in the Water** — Discover The Drowned Legion
- 🌿 **A Thorn in Your Side** — Discover The Thornwood Raiders
- 🏮 **Lights in the Trees** — Discover The Lantern Court
- 🦇 **Bats in the Belfry** — Discover The Night Swarm
- 🏰 **Knock, Knock!** — Discover The Siege Breakers
- 🪨 **Leave No Stone Unturned** — Discover The Awakening
- 🪓 **Hide the Cattle!** — Discover The Reivers

## Dedication

- 📅 **Reporting for Duty** — Complete daily challenges · 1 / 7 / 14 / 30 / 50 / 75 / 100 / 150 / 200 / 250 / 300 / 365
- 🏆 **To the Victor** — Win daily challenges · 1 / 10 / 55 / 125 / 225
- 💖 **Not a Scratch** — Perfect daily defences · 1 / 6 / 18 / 50 / 100
- 🔥 **On a Roll** — Consecutive daily victories · 3 / 7 / 14 / 30 / 100
- 💫 **Untouchable** — Consecutive perfect daily defences · 3 / 7 / 14 / 30 / 100
- 💀 **The Long Count** — Defeat enemies of any type · 1,000 / 5,000 / 10,000 / 20,000 / 30,000
- 💰 **Keep the Change** — Earn gold from kills and wave rewards, excluding starting gold and refunds · 10,000 / 30,000 / 100,000 / 150,000 / 232,500
- 🌊 **Wave Goodbye** — Clear waves, including those before a defeat · 100 / 500 / 700 / 1,100 / 1,300
- 🏗️ **Raising the Stakes** — Build towers of any type, excluding upgrades · 50 / 250 / 525 / 780 / 1,050

## Practice & improvement

- 📖 **Practitioner** — Complete practice runs · 1 / 10 / 20 / 45 / 75 / 110 / 150 / 225 / 300 / 375 / 450 / 550
- 🛡️ **Squire for Hire** — Complete a practice run with the Knight
- 🏹 **Fletchling** — Complete a practice run with the Ranger
- 🧙 **Sorcerer's Apprentice** — Complete a practice run with the Mage
- 🔄 **Second Wind** — Turn a daily defeat into a practice victory · 1 / 4 / 12 / 25 / 50
- 💎 **Practice Makes Perfect** — Improve a non-perfect daily result to a perfect practice defence · 1 / 5 / 15 / 35 / 65

## Tactical challenges

- 🎪 **One Trick Pony** — Win using only one tower type
- 🤝 **Combined Arms** — Win using three different tower types
- 🚫 **No Magic Required** — Win without casting a spell
- 💥 **Crowd Control** — Kill five enemies with one spell cast (validate in playtesting)
- 🧠 **Knowledge Is Power** — Max both skill paths of one hero or spell
- ⏩ **Speed Run** — Send waves 2–5 early in a single run
