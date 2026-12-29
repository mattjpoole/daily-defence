# Daily Defence 0.6.0 · Player simulator specification

**The Art of Defence · [Implementation](player.cjs) · [Practice study](practice-current.md) · [Modelling choices](practice-notes.md)**

The simulator should help us answer four questions before changing game balance.

1. Can players win with sensible decisions?
2. Does a perfect defence reward understanding today's battlefield and threats?
3. Does mastery require adapting the strategy across days?
4. Can players discover successful strategies using only what the game reveals?

## How to read the profiles

**Profile** describes how a player makes decisions. **Preferred strategy** describes what they like to play. Run Casual, Competent, Adaptive and Expert against the same days. Allow each to favour Balanced, Melee-heavy, Ballistic-heavy, Magic-heavy, Reedwatch or Stillwater. A melee preference can still include ranged towers. Keep fixed strategies available as separate controls.

Keep squad, purchases, placement, site reservation, movement, casting and skills independently configurable for comparisons. Record any overrides. Expert starts with Adaptive decision rules unless specified below. Expert reaction settings apply from the first attempt.

| Decision point | Available information |
|---|---|
| Squad selection | Visible battlefield, biome, encounter name and story clues. Lock the squad before seeing wave one. |
| Opening and intermissions | Current preview, map, squad, resources and observations so far. |
| Combat | Revealed threats, visible health and positions, existing defences, cooldowns, resources and events already observed. |
| Repeat attempt | The above plus observations from earlier attempts on this day, subject to section 9. |

Use the game's legal actions, timings, prices, ranges, damage rules and refunds for the selected version. Never inspect hidden spawn queues, unrevealed previews or future outcomes to choose an action. Keep diagnostics and comparison runs separate from player knowledge.

## 1. Squad selection

Choose one hero and two distinct spells. The squad stays fixed throughout the attempt.

| Damage | Hero | Spell | Tower |
|---|---|---|---|
| Melee | Knight | Quake | Garrison |
| Ballistic | Ranger | Volley | Archer |
| Magic | Mage | Meteor | Arcane |

- **Casual** takes a favourite hero and two favourite spells regardless of matchup.
- **Competent** keeps the preferred hero unless the named encounter's signature enemy is immune to that hero's damage. In that case, switch to the hero exploiting its weakness. Resistance alone never forces a switch. Ignore subtle clues and biome weights. Normally cover all three damage types. Against immunity, exclude the ineffective spell even if that duplicates the hero's damage type.
- **Adaptive** scores legal combinations against estimated threats, accounting for weaknesses, resistances and immunity. On Siege Breakers choose the Mage for sustained damage against Ogres and score spells by biome affinity. On other named days assign 60% to the signature threat and distribute the remaining 40% by biome affinity. On mixed days use biome affinity throughout. These are expectations, never guaranteed populations. Break ties by preference.
- **Expert** starts as Adaptive. On retries, revise the estimate using observed enemies, health, leaks and how the terrain affected the defence.

| Competent hero | Usual spells | The Night Swarm |
|---|---|---|
| Knight | Volley and Meteor | Switch to Ranger with Volley and Meteor |
| Ranger | Quake and Meteor | Keep Ranger with Volley and Meteor |
| Mage | Quake and Volley | Keep Mage with Volley and Meteor |

## 2. Tower placement

Open near the entrance to leave time to react. Measure early engagement by distance **along the road**. Evaluate the road inside the actual tower's range. A bend or choke point earns its value from the map geometry.

| Profile | Site choice |
|---|---|
| Casual | Choose the closest site that can engage enemies near the entrance, then the next closest available site with road coverage. |
| Competent | Open with the best coverage of the first third of the road. Then favour the greatest total coverage. |
| Adaptive | Score sites using the weights below. Reward overlapping fire, multiple passes and useful combinations such as a Garrison holding enemies in ranged fire. |
| Expert | Start as Adaptive. On retries use observed damage, time spent attacking, escapes and breakthrough locations to revise positions. |

| Adaptive placement factor | Initial weight |
|---|---:|
| Total road coverage | 30% |
| Early engagement | 25% |
| Multiple firing opportunities on separate stretches of road | 20% |
| Synergy with existing defences | 15% |
| Coverage of previously undefended road | 10% |

Respect occupied sites and the hero reserve in section 5.

## 3. Purchasing and upgrades

Plan primarily between waves. Review purchases when something relevant changes. A review may result in saving gold.

| Who | Events that trigger a review |
|---|---|
| Everyone | Opening build, each new wave preview and loss of a life |
| Competent and above | The intended purchase becomes affordable |
| Adaptive and Expert | An enemy passes the main defence or an unexpected threat appears |
| Expert on retries | A previously observed difficult moment is approaching |

| Profile | Purchase priorities |
|---|---|
| Casual | Open with two preferred towers. Reach four towers before upgrading. Then alternate upgrades in construction order with new builds. Between waves keep buying while the intended purchase is affordable and time remains. During combat review once per life-loss event, with at most one purchase. |
| Competent | Open with two complementary towers. Reach three before upgrading. Take the two best-positioned towers to level 2, then expand to six before considering level 3. Save for the intended purchase. Reconsider after losing a life or seeing a new preview. Avoid buying ineffective damage against immune threats. |
| Adaptive | Use the encounter and first preview to choose the opening. Compare the extra benefit per gold of building and upgrading, including matchups, coverage, Garrison control and existing defences. Reassess on breakthroughs. Save for a better investment when the defence is coping. |
| Expert | Start as Adaptive. On retries plan purchase order, reserve gold for known pressure and reconsider investments that contributed little. |

During preparation, continue spending while the profile, budget and available time permit. During combat apply section 8. An affordability event occurs when the cost threshold is crossed, once per intended purchase. Avoid repeated reviews on every simulation tick.

## 4. Selling and replacement

Selling is optional and expected to be rare. A perfect Expert run may involve no sales.

| Profile | When to consider a sale |
|---|---|
| Casual | Never. |
| Competent | Correct an obvious mistake, such as a tower unable to damage the dominant threat, when no suitable vacant site remains. |
| Adaptive | Also replace a demonstrably underperforming tower when the improvement justifies the loss. |
| Expert | Also plan a tactical replacement when an observable swing in enemy composition makes an effective early investment poor for later waves. |

Prefer a viable build or upgrade. Identify the replacement before selling and require enough gold to buy it immediately after the refund. The current refund is 75% of the build and upgrade expenditure combined, rounded down. Use the game's refund calculation. Record the reason and gold lost on each sale.

## 5. Hero movement

Open near the entrance. Only move to vacant sites. Check actual attack range and remaining work at the current position before leaving significant threats behind.

| Profile | Movement | Reserve near the castle |
|---|---|---|
| Casual | Stay at the opening site. | None |
| Competent | Move towards the castle after a breakthrough. Return to the starting site between waves if available. | Use vacancies opportunistically |
| Adaptive | Move ahead of survivors once the current site has little work left. Consider weaknesses, health and remaining tower coverage. | Deliberately keep a destination available |
| Expert | Also anticipate known breakthroughs on retries and intercept specific threats. | Same as Adaptive |

Apply combat reaction delays and a minimum interval between moves. With eight sites, one hero and a reserve leave room for six towers. Once the hero moves, the vacated site becomes available.

## 6. Spell selection and casting

Use the spells selected in section 1. Reconsider casting when a suitable group forms, a spell becomes ready, enemies break through or a dangerous enemy approaches the castle.

| Profile | Casting rule |
|---|---|
| Casual | Cast the favourite spell when ready against a visible group of at least three. Occasionally use the second spell. Ignore resistances. |
| Competent | Cast whenever a worthwhile target exists. Aim for the largest group of at least three, avoid immunity and favour weaknesses. A lone threat approaching the castle also qualifies. |
| Adaptive | Estimate effective damage given health, weaknesses, resistances, immunity and remaining tower coverage. Hold spells when the defence is coping. |
| Expert | Also use observed timings from earlier attempts to preserve cooldowns for difficult moments. |

Target visible enemies only. Respect each spell's actual radius, damage, timing and cooldown. Reassess after each cast before committing another spell.

## 7. Skill allocation

Allocate one point between waves after each of waves 1–4. Each hero or equipped spell can receive up to two ranks each in Power and Haste. Allocations are permanent for that attempt.

| Profile | Allocation rule |
|---|---|
| Casual | Invest all points in a favourite hero or spell. Maximise Power before Haste. |
| Competent | Default to hero Power → Haste → Power → Haste. Redirect investment to an effective spell if the hero is ineffective against the dominant threat. |
| Adaptive | Use observed performance and visible upcoming threats. Favour Power where extra damage secures kills and Haste where another attack or cast would help. |
| Expert | Also use previous attempts to identify damage or cooldown improvements that could prevent specific breakthroughs. |

Compare three fixed controls on matched days. Invest four points in the hero, four in the most effective spell based on available evidence, or two each in the hero and a spell. Investigate consistent dominance separately before changing skill balance.

## 8. Reaction times and human error

**Preparation** allows deliberate squad selection, placement, purchases, upgrades, skill allocation and hero positioning within the game's available time. Apply no artificial reaction delay, missed opportunities or targeting error here.

**Combat** applies the following initial estimates to casting, movement, purchasing, upgrades and emergency replacement. Aim error applies only to spells.

| Profile | Reaction delay per decision | Maximum aim deviation as a share of spell radius | Missed opportunity per relevant trigger |
|---|---:|---:|---:|
| Casual | 2–5 s | 25% | 20% |
| Competent | 1–2.5 s | 15% | 10% |
| Adaptive | 0.5–1.5 s | 10% | 5% |
| Expert | 0.3–1 s | 5% | 2% |

1. On a relevant event, a missed opportunity defers consideration until another relevant event. Do not retry the same event every tick.
2. Sample a delay within the profile's range. Sequence actions so the player cannot execute simultaneous inputs.
3. After the delay check that the action is still legal and worthwhile. Drop obsolete actions. Apply any spell aim deviation to the intended location.
4. Record decisions and use seeded randomness so the same configuration, day and attempt can be replayed. Keep player randomness independent of map generation.

Strategic mistakes arise from the profile's decision rules. Do not inject arbitrary bad choices to reach a target win rate.

## 9. Learning through practice

Practice means replaying **the same day's encounter**. Within an attempt use sections 1–8. Start each new day with the profile's established competence and preferences, clearing all encounter-specific memory.

| Profile | Maximum attempts including the first | Learning on retries |
|---|---:|---|
| Casual | 1 | Plays once with the preferred approach. |
| Competent | 3 | Correct obvious mistakes, reinforce weak positions and adjust purchases where enemies broke through. |
| Adaptive | 5 | Reconsider squad, tower mix, placement and skills based on observed threats and failures. |
| Expert | 10 | Systematically refine purchase order, spell timing, hero movement and resource management as well as Adaptive choices. |

Reset the game for each retry. Retain only what that player discovered, including observed compositions, timings and breakthrough locations. A defeat before a preview reveals nothing about that wave. Stop at the first perfect defence or the attempt limit. Never choose a plan by running future battles in advance or borrowing another profile's results.

## Reporting and validation

Repeat the [original 120 days](profiles.md), seeds 20815–20934, holding generator and ruleset constant across comparisons. Record versions, strategy, profile, overrides, attempt and randomness seed. Retain the historical results separately because the earlier Expert benchmark selected the best of six independent plans.

| Measure | Question |
|---|---|
| First attempt | How accessible is victory and how often is the initial defence perfect? |
| Best attempt | How often can the player win or achieve perfection within the practice budget? Use the most lives remaining. |
| Attempts to perfection | Which attempt first preserved all ten lives? Report days that never reached perfection separately. |

Report victories and perfect defences separately, with counts and denominators by profile, preference, biome and encounter. A victory finishes all five waves with lives remaining. A perfect defence finishes with all ten. Count each day once per configuration for each measure. Show gains and losses on matched days, including previously perfect days lost.

| Profile | Victory target | Perfect defence target |
|---|---:|---:|
| Casual | 60–75% | 5–10% |
| Competent | 85–95% | 20–35% |
| Adaptive | 95–100% | 40–60% |
| Expert | 100% | 80–95% |

These bands guide evaluation only. Show first and best attempts side by side. The choice of which measure to judge against each band remains open.

### Comparison runs

- Preserve the historical fixed plans, including Reedwatch, and the [Night Swarm recovery study](recovery.md). Compare a rigid melee plan with a melee preference that reacts to immunity.
- Validate Stillwater Causeway against the recorded play when the action log is available. Seed 20814, generator v2 and ruleset v3 should yield 91 kills, 10 lives and 47 gold. The Mage moved from site 5 to 1 at 197.58 s with six enemies left. None reached the new position. Count zero interceptions.
- Generalise Stillwater using two Arcane towers and a Mage near entry, Meteor and Quake, alternating hero Power and Haste, then two Garrisons and two Archers along the road. Upgrade broadly and reserve a site near the keep. Choose sites by coverage.
- Compare seven towers with a static hero against six with a static hero to measure the reserve's cost. Compare six static against six with reactive, anticipatory or continuously reassessed movement. Hold squad, spell policy and shared purchasing priorities constant. Repeat across heroes and maps.
- Record lives, damage after moves, interceptions, sales, unspent resources, spell use and skill choices. Replay with individual moves omitted to classify helpful, neutral and harmful moves. Keep these retrospective findings out of live decisions.
- Compare the three skill controls in section 7. Validate behaviour against recorded human play before drawing conclusions about game difficulty.

### Details still to calibrate

The behavioural rules above are agreed. Document numerical choices separately when implementing them, including how to score squad and purchase value, identify a breakthrough, judge sufficient coverage or underperformance, choose occasional secondary casts, space moves and sample delays and aim errors. Check that identical seeds reproduce decisions, hidden future changes cannot affect earlier choices, preparation incurs no combat penalties and practice memory resets each day.
