# Daily Defence balance lab

The [0.6.0 simulator specification](simulator.md) drives the [fresh 120-day study](practice-garrison.md). See the [Garrison comparison](garrison.md), [Mixed frequency trial](mixed-rate.md), [Goblin baseline](practice-goblin.md), [Goblin trials](goblin-grid.md), [pre-change Woodland study](practice-woodland.md), [pre-layout baseline](practice-current.md), [Siege Breakers comparison](siege-revision.md) and [run instructions](practice-notes.md).

The [profile sensitivity study](sensitivity.md) tests how much first attempts depend on spending rules, positioning, skills and spells. It retains the published baseline and game balance.

The [Highlands wave comparison](highlands-pressure.md) measures when lives and perfect defences are lost across a full year of all three biomes.

The [wave pressure audit](pressure.md) tracks road progress, breakthrough health and the impact of casting and hero movement across the same 120 days.

The [intelligence value audit](intelligence.md) compares fixed plans with biome, encounter, preview and combat information, including locked squad controls and repeated execution seeds.

The [Siege Breakers investigation](siege-audit.md) separates the briefing's effect on squad choice from its influence on tower spending and skill allocation.

The [signature enemy audit](signature.md) checks headcount and health dominance by wave and compares planning rules across all six named encounters.

The [Flood Pack timing audit](flood-audit.md) compares acting on Bat previews with waiting for visual contact, keeping a Wolf-focused squad.

The [matched biome study](biome-study.md) separates the effects of terrain, enemy affinities and encounter pools on Competent first attempts.

The [map geometry audit](geometry.md) plays each of the 120 original enemy scripts on all four layouts and compares road length, coverage, overlap, repeated firing opportunities and outcomes by preference.

The [Choke practice study](choke-practice.md) follows up on the 19 days without a perfect Competent defence, comparing Adaptive and Expert retries with and without memory.

The [three remaining Choke solutions](choke-solutions.md) include numbered maps, verified action sequences and timing checks.

Victory should be accessible with sensible decisions. Perfect defence should reward understanding today's battlefield and threats. Mastery should mean adapting across days.

Run commands from the repository root. No web server, packages or deployment needed.

See [simulator strategies and Night Swarm recovery](recovery.md) for the purchase orders, squad choices and response timing behind each profile.

The [named encounter trial](encounters.md) covers the current v4 preview, with 120 matched days and 120 fresh days. Earlier v4 reports below describe the preview at the time of each study.

The [combat effectiveness audit](effectiveness.md) compares damage, costs, range, engagement and overkill on Silverleaf Bend, v3 Thornwood Raiders days and the matched v4 preview.

For the four player profiles, see [the matched 120-day report](profiles.md). Run `node tests/lab/profiles.cjs 120 20815` to repeat it. An optional third argument names a JSON file containing the targets, per-group summaries, individual attempts, purchase histories, moves and wave results.

For the shared Woodland and Marshlands generator, see the [v4 population comparison](populations.md). This runner uses the scheduled v3 and preview v4 engines on matched layouts. Historical studies below keep their original versions.

```sh
node tests/lab/run.cjs tests/lab/combat.json combat-results.json
node tests/lab/report.cjs combat-results.json combat-report.html
```

Open the HTML locally. Filter the results, then choose a battle and switch variants to inspect the same map and plan. The HTML embeds its data. Save the JSON alongside the study specification and record the source revision when comparing across builds. These files can be large, so start with a few seeds. Reuse an output filename only to replace that result.

## Hero selection and adaptation

Run `node tests/lab/heroes.cjs 120 hero-results.json 20812` for 120 matched seeds. Use a count of 1 for a smoke test. Each day has four layout families and four builds, each played with Knight, Ranger and Mage under local v3. The three policies choose before combat and reuse the matching hero result. These model different decisions a player might make. Their relative strength is a question for the experiment.

| Policy | Information used |
| --- | --- |
| Fixed | Take the familiar Mage every time. Knight and Ranger runs also provide fixed controls. |
| Encounter-aware | Recognise the featured enemy. Pick Knight for wolves and Mage for guards. |
| Strategy-aware | Use the encounter theme, intended towers and battlefield geometry, as a player familiar with the map through practice might. |

The last policy estimates each unit's level-one damage per second against each enemy using the ruleset, weighted by the fraction of road in reach. It sums the planned tower contributions and scores the hero's relative improvement using `log(1 + hero / (1 + towers))`. This favours covering weak spots. On mixed days the encounter policy defaults to Mage and the strategy policy weights all enemy types equally. On named days the featured enemy gets half the weight and the four other enemy types share the rest. These weights are assumptions. The estimate ignores holding time, purchase timing and upgrades. It never reads wave queues, exact composition or results. All three policies use hero-specific placement.

Original builds Garrison and Archer, upgrades both, then adds Arcane. Double Garrison and the Arcane plan buy all three towers before upgrading, with either two Garrisons and one Arcane or one Garrison and two Arcane. These approximate the core of the human playtests, omitting late additions. Reedwatch retains its recorded seven-tower purchase schedule. All use cluster casting with Quake and Meteor, then two Power and two Haste points as they become available.

Each JSON row records a day, family, encounter, build, preselected hero IDs, strategy scores, candidate sites and final lives by hero. Compare the policies on matching rows. The best hero in hindsight is useful for estimating room for improvement, but is unavailable to the player at selection time.

## Reedwatch playstyle

Run `node tests/lab/reedwatch.cjs` to compare Reedwatch and the three earlier Legion trials, or pass individual seeds after the filename. This standalone experiment uses local ruleset v3. The usual three-tower lab benchmark remains unchanged.

The model uses the successful actions from the Reedwatch run. It assigns the Mage and seven tower roles to different sites before combat. It compares 400 samples along the route, with penalties for losing separate opportunities to fire or coverage of the keep approach. It gives the opening tower pair double weight. No combat outcomes enter that choice. The Mage can move from the initial site.

Recorded timing preserves the wave and combat tick of purchases where possible. Pending purchases carry forward in order. Affordable timing buys as soon as funds allow within the scheduled wave. Both keep the original spell schedule. Road targeting transfers clicks to corresponding legs of similar switchbacks. Live targeting aims at groups with priority for Ogres. Lead targeting additionally projects enemy movement during Meteor flight. These are separate approximations of player decisions. The `run` function also supports `placement:'stay'` to keep the hero at the initial site and `placement:'indices'` to copy the original site numbers.

## Designing a study

To measure day-to-day changes use `"encounters":["seeded"]` on its own. Each map then uses the encounter drawn by the generator. [strategy.json](strategy.json) screens eight settings on seeds 20820–20843. [strategy-validation.json](strategy-validation.json) checks combinations on fresh seeds 20844–20867. [strategy-confirm.json](strategy-confirm.json) compares half and zero range growth with stronger resistance on seeds 20868–20891. Compare each against its own baseline. All use the same five openings, three positions, Mage, Quake and Meteor.

Use [resistance.json](resistance.json) for a paired comparison across both new encounters, all positions and five openings. It changes only the damage multiplier on resisted hits from 0.60 to 0.45. [combat.json](combat.json) is a one-seed smoke test for several different settings, including runs without spells.

Copy [combat.json](combat.json) for a small one-factor comparison or [gold.json](gold.json) for a sweep. Run `node tests/lab/run.cjs --presets` to see example entries for the `variants` object. Every variant starts from the released settings. Combine overrides inside one variant to study interactions. An unchanged `baseline` always runs. Use `"variants":{}` to run only the baseline. With no variants field, the default compares against 100 starting gold.

| Study field | Choices and defaults |
| --- | --- |
| first, count | Consecutive UTC day seeds, default 20812 and 1 |
| encounters | All of `control`, `flood`, `legion` by default. Use `["seeded"]` for one encounter per day. |
| positions | All of `entrance`, `crossing`, `keep` by default |
| openings | All five by default. GA, GS, AA, SS, AS use Garrison, Archer and Arcane Spire |
| heroes | Default `["mage"]`. Also supports `knight`, `ranger` |
| spells | Two distinct IDs from `slam` (Quake), `meteor`, `volley`. Defaults to the first two |
| casting | Default `[true]`. Choose `[true,false]` to compare with no casting |

The runner takes the full product of these lists, seeds and settings. Every comparison shares the seed, queue, eight sites, opening order and selected position. The three-tower plan uses the existing Garrison and Archer coverage heuristic, including for other openings and heroes. GA adds Arcane, GS adds Archer, AA adds Arcane, SS adds Archer, AS adds Garrison. It upgrades both initial towers to level two before building the third, then brings the third to level two and upgrades each to level three. Power twice, then Haste twice. Purchases and cluster aiming run at 30 Hz, combat at 60 Hz. Lower gold can delay a purchase. If the first tower is unaffordable, the plan is marked unavailable. The simulator stops with an error for runs over 1,200 combat seconds.

## Variant fields

Each named variant can contain any combination of the following objects. Unknown fields fail validation. Times are seconds, distances are world units and arrays replace their entire setting.

- `rules` supports startingGold, waveGold, upgradeCosts (two integers), weakness, resistance, powerBonus, hasteReduction, levelPower, levelReach, holdSeconds, soldierSpeed, soldierRest, soldiers (three non-decreasing counts), ogreDamage, healthGrowth, healthBonus (wave indices 0–4 replace the bonus table), speedGrowth, spawnSeconds, spawnReduction, meteorFlight, volleyFlight and arrowSpeed.
- `units` maps fort, archer, spire, knight, ranger, mage, slam, meteor or volley to power, reach and delay. Towers also support cost. For spells, delay is cooldown and reach is radius.
- `enemies` maps goblin, wolf, guard, wisp or ogre to health, speed, bounty, weakness and resistance. For enemy attributes use 0 for melee, 1 for ballistic and 2 for magic. Global rules set the damage multipliers.

Changing bounties does not regenerate queues. This isolates income from composition. The profile settings are simulator inputs only. To ship a change, use a future versioned ruleset and its own release checks.

## Interpreting the measurements

- Compare wins and perfect defences separately. Filter by encounter, hero and position before attributing a result to an opening. The fixed sites can favour the original pair. Double builds change the final inventory too.
- The adaptation gap counts additional perfect maps achievable by switching among tested plans in hindsight. Each seed/encounter pair counts once, even with ties. This is an upper bound, not a player skill score. Compare similar plan sets and check unavailable starts.
- To isolate each decision, count how many maps are perfectible with one opening and any position, then with one position and any opening. `openingGain` counts how many more maps become perfectible when even the best fixed opening can change. `positionGain` does the same for position. Both allow other choices to vary. A gain of zero means one fixed choice covers every perfectible map when the other choices can adapt. These two gains need not sum to the total gap.
- Second-tower time excludes runs without a second tower. Early reach is the maximum road progress during waves 1–3, averaged across games. A leak reaches 100%. Combat time excludes the planning countdown.
- Wave records separate kill rewards, spending and the next-wave bonus. JSON site numbers start at zero. The report displays one-based sites.
- Per-source damage excludes overkill. Damage and kills belong to the firing level. Garrison holds are summed enemy-seconds. Active time counts occupied cooldown seconds per attacker, split at upgrades. Use divides that time by deployed attacker-seconds. A busy tower can still be ineffective. Comparing level totals alone cannot establish the marginal benefit of an upgrade.
- The observer attaches to exact locations in the v2 source inside a private Node VM. No file is rewritten. Changes to those locations fail the lab checks until the adapter is reviewed. Run `node --test tests/lab/checks.cjs` for parity, accounting, isolation and configuration tests.
