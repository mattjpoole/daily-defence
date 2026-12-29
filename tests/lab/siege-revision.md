# Siege Breakers · revised simulator

On Siege Breakers the Adaptive and Expert profiles bring the Mage for sustained magic damage. They choose spells using biome affinities, retaining the ordinary Ogre weight. They start with Volley and Quake in Woodland or Meteor and Volley in Marshlands. Prior observations can change the spells on retries. The actual wave preview continues to guide purchases and skills. The separate briefing-only control falls back to biome weights for spending.

## Matched practice results

All 120 days were rerun. The 2,736 histories outside Adaptive and Expert Siege Breakers match every recorded field from the [previous run](practice.md). Both profiles won all 72 Siege first attempts. Each day has six starting preferences, each with an independent practice budget. The columns show perfect defences before → after.

| Set | Adaptive first | Adaptive best | Expert first | Expert best |
| --- | ---: | ---: | ---: | ---: |
| All days / 720 | 592 → 586 | 680 → 682 | 599 → 595 | 703 → 699 |
| Siege / 72 | 54 → 48 | 64 → 66 | 54 → 50 | 65 → 61 |
| 20821 / 6 | 0 → 0 | 5 → 5 | 0 → 0 | 5 → 1 |
| 20844 / 6 | 0 → 0 | 0 → 1 | 0 → 0 | 0 → 1 |
| 20850 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |
| 20856 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |
| 20864 / 6 | 6 → 1 | 6 → 6 | 6 → 3 | 6 → 6 |
| 20867 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |
| 20889 / 6 | 0 → 5 | 5 → 6 | 0 → 5 | 6 → 5 |
| 20901 / 6 | 6 → 0 | 6 → 6 | 6 → 0 | 6 → 6 |
| 20904 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |
| 20907 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |
| 20915 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |
| 20932 / 6 | 6 → 6 | 6 → 6 | 6 → 6 | 6 → 6 |

At least one preference reached perfection after practice on all 12 days for each profile, up from 11. The new solution on 20844 is on its original Long Road layout. It is distinct from the earlier forced Choke solution. The profiles found fewer perfect first attempts overall.

On the balanced Adaptive first attempt, the new squad prevented a Bat and Elder Wisp leak on 20889. On 20864 and 20901 an Ogre escaped in wave five where the older policy had been perfect. Spell selection can also change later training and investment decisions.

## Separate first-attempt controls

Each row includes four execution seeds per Siege day, using the same controls as the [original audit](siege-audit.md). These use no combat feedback in purchasing or training and have no practice memory. The preview row changes the squad rule alone. The briefing-only row changes both the squad and spending forecast.

| Control | Old wins / perfect | Revised wins / perfect |
| --- | ---: | ---: |
| encounter | 41 / 4 | 48 / 32 |
| preview | 48 / 36 | 48 / 27 |

The revision removes the misleading population assumption. It improves briefing-only survival but is not a consistent improvement to the existing preview-led player. The next question is whether the player retains enough damage for the Ogre while dealing with escorts.

[Current full report](practice-current.md) · [Matched controls](siege-revision.csv) · [Run instructions](practice-notes.md)
