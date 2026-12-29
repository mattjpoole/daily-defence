# Why Woodland allows so many perfect defences

Roads and sites explain about 60% of the paired difference in all-three perfection. Woodland sites cover more road at every tower range, despite shorter roads. The remaining difference comes mainly from the encounter pool. Switching layouts alone also reduces the chance of any perfect defence, so a blanket increase in difficulty risks missing the accessibility target.

Generator and ruleset v4, days 20815–20934. Each Competent preference has four independent first attempts per day, matched by execution seed across the three preferences. The same days recur across comparisons. A preference can change hero, spells, placements and purchases. Any is the best achievable with hindsight among these three attempts for each day and execution seed. Best single uses one preference for the whole group. Win includes all three preferences.

## Actual rotation and agreed targets

| Group | Days | Magic | Ballistic | Melee | Best single | Any | All three | Only one | Win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Target | — | — | — | — | 65–80% | 95–100% | 25–40% | — | — |
| marshlands | 71 | 65.1% | 59.2% | 72.9% | 72.9% | 85.6% | 47.9% | 21.8% | 99.6% |
| woodland | 49 | 99.0% | 92.3% | 90.3% | 99.0% | 100.0% | 85.7% | 4.1% | 100.0% |
| Both biomes | 120 | 79.0% | 72.7% | 80.0% | 80.0% | 91.5% | 63.3% | 14.6% | 99.8% |

## Woodland in the actual rotation

| Group | Days | Magic | Ballistic | Melee | Best single | Any | All three | Only one | Win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mixed | 24 | 100.0% | 93.8% | 95.8% | 100.0% | 100.0% | 90.6% | 1.0% | 100.0% |
| court | 6 | 100.0% | 62.5% | 54.2% | 100.0% | 100.0% | 41.7% | 25.0% | 100.0% |
| swarm | 12 | 97.9% | 100.0% | 100.0% | 100.0% | 100.0% | 97.9% | 0.0% | 100.0% |
| raiders | 4 | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 100.0% |
| siege | 3 | 91.7% | 100.0% | 66.7% | 100.0% | 100.0% | 66.7% | 8.3% | 100.0% |
| clearing | 20 | 98.8% | 92.5% | 97.5% | 98.8% | 100.0% | 90.0% | 1.3% | 100.0% |
| edge | 20 | 98.8% | 88.8% | 78.8% | 98.8% | 100.0% | 75.0% | 8.8% | 100.0% |
| classic | 9 | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 100.0% |

## Isolating the three factors

Each row uses all 120 seeds. The columns in the group label give road and sites, enemy affinity weights, then encounter pool. W means Woodland and M means Marshlands. The same wave builder applies throughout. When only terrain changes, the full spawn script stays fixed. Affinities affect species selection. The pool affects the encounters available for the daily draw, including their signature parties and timing.

| Group | Days | Magic | Ballistic | Melee | Best single | Any | All three | Only one | Win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| W / W / W | 120 | 96.0% | 90.0% | 86.0% | 96.0% | 97.5% | 81.0% | 4.0% | 100.0% |
| W / W / M | 120 | 92.3% | 86.9% | 87.7% | 92.3% | 96.7% | 77.3% | 3.8% | 100.0% |
| W / M / W | 120 | 90.6% | 88.5% | 90.2% | 90.6% | 96.9% | 79.8% | 4.2% | 100.0% |
| W / M / M | 120 | 83.8% | 84.2% | 90.6% | 90.6% | 96.0% | 73.3% | 6.9% | 100.0% |
| M / W / W | 120 | 88.8% | 79.8% | 76.3% | 88.8% | 92.1% | 67.5% | 6.9% | 99.9% |
| M / W / M | 120 | 78.8% | 70.2% | 77.7% | 78.8% | 91.0% | 57.1% | 12.5% | 100.0% |
| M / M / W | 120 | 84.2% | 74.6% | 72.3% | 84.2% | 91.3% | 62.3% | 13.8% | 99.7% |
| M / M / M | 120 | 67.9% | 64.6% | 74.0% | 74.0% | 87.9% | 50.6% | 20.0% | 99.8% |

### Contributions to the difference from Woodland to Marshlands

Percentage points averaged across all six orders of switching factors. This shares interactions across the three factors. These estimates describe this simulator sample.

| Perfect defence metric | Road and sites | Enemy weights | Encounter pool | Total change |
| --- | ---: | ---: | ---: | ---: |
| Best single | -11.3 | -4.4 | -6.3 | -22.1 |
| Any | -6.4 | -1.5 | -1.7 | -9.6 |
| All three | -18.4 | -4.1 | -8.0 | -30.4 |

### Final-wave pressure

Reach is the mean road length within range of one site, averaged over all eight sites. Enemy health is the mean combined wave-five health on reaching the wave. Ballistic weakness is the mean share of starting wave-five health weak to ballistic damage. Final fifth measures whether an enemy reached 80% of the road. Spell share uses damage dealt to enemies, capped at remaining health.

| Group | Road | Archer reach | Arcane reach | Garrison reach | Enemy health | Ballistic weakness | Final fifth | Spell share |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| W / W / W | 743.6 | 169.8 | 134.8 | 82.9 | 8450 | 64.3% | 22.8% | 32.1% |
| W / W / M | 743.6 | 169.8 | 134.8 | 82.9 | 8917 | 42.3% | 32.8% | 30.3% |
| W / M / W | 743.6 | 169.8 | 134.8 | 82.9 | 8808 | 65.0% | 31.6% | 32.0% |
| W / M / M | 743.6 | 169.8 | 134.8 | 82.9 | 9296 | 42.4% | 42.5% | 30.1% |
| M / W / W | 796.2 | 150.3 | 112.0 | 67.1 | 8450 | 64.3% | 42.8% | 31.3% |
| M / W / M | 796.2 | 150.3 | 112.0 | 67.1 | 8917 | 42.3% | 52.0% | 29.7% |
| M / M / W | 796.2 | 150.3 | 112.0 | 67.1 | 8808 | 65.0% | 47.6% | 31.2% |
| M / M / M | 796.2 | 150.3 | 112.0 | 67.1 | 9296 | 42.4% | 58.3% | 29.5% |

### Encounter and layout overlap

All three preferences perfect with each encounter on Woodland roads and Woodland weights across 120 seeds. Families use different seeds, so compare their rates descriptively.

| Group | Days | Magic | Ballistic | Melee | Best single | Any | All three | Only one | Win |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| raiders | 18 | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 100.0% |
| mixed | 52 | 98.1% | 89.9% | 86.5% | 98.1% | 98.6% | 80.3% | 2.9% | 100.0% |
| swarm | 23 | 96.7% | 98.9% | 98.9% | 98.9% | 98.9% | 96.7% | 0.0% | 100.0% |
| siege | 12 | 77.1% | 81.3% | 75.0% | 81.3% | 83.3% | 68.8% | 2.1% | 100.0% |
| court | 15 | 98.3% | 71.7% | 56.7% | 98.3% | 100.0% | 46.7% | 20.0% | 100.0% |
| classic | 33 | 100.0% | 98.5% | 90.2% | 100.0% | 100.0% | 90.2% | 1.5% | 100.0% |
| clearing | 41 | 92.7% | 85.4% | 86.6% | 92.7% | 95.7% | 76.8% | 3.7% | 100.0% |
| edge | 46 | 96.2% | 88.0% | 82.6% | 96.2% | 97.3% | 78.3% | 6.0% | 100.0% |

### Same Woodland waves on both sets of roads

Each case pairs three preferences on one day and execution seed. Archer opening means all three placed an Archer among their first two towers. Swarm triggers an immunity response, so all three take Volley and Meteor and the Melee preference changes hero. On Raiders all three open with Archer support even though their starting heroes differ.

| Encounter | Cases | All perfect on Woodland | All perfect on Marshlands | All open with Archer on Woodland | All take Volley |
| --- | ---: | ---: | ---: | ---: | ---: |
| raiders | 72 | 72 | 68 | 72 | 0 |
| mixed | 208 | 167 | 125 | 168 | 0 |
| swarm | 92 | 89 | 82 | 92 | 92 |
| siege | 48 | 33 | 25 | 32 | 0 |
| court | 60 | 28 | 24 | 52 | 0 |

### One spell withheld at a time

Each spell is omitted only when equipped. The player retains the same squad and rules for spending and training. Later actions, including other casts, can change. The table includes only matching attempts, so the three rows have different samples. These are diagnostic trials, not recommended balance settings.

| Spell omitted | Attempts | Normal perfect | Without spell | Perfect lost | Perfect gained |
| --- | ---: | ---: | ---: | ---: | ---: |
| volley | 440 | 419 | 318 | 103 | 2 |
| slam | 296 | 280 | 239 | 41 | 0 |
| meteor | 440 | 405 | 332 | 77 | 4 |

| Encounter with Volley equipped | Attempts | Normal perfect | Without Volley |
| --- | ---: | ---: | ---: |
| mixed | 192 | 188 | 152 |
| court | 48 | 37 | 0 |
| swarm | 144 | 143 | 126 |
| raiders | 32 | 32 | 28 |
| siege | 24 | 19 | 12 |

The next comparison should test Archer-first and Archer-delayed openings on identical Raider waves, holding heroes and spells constant. Check whether the same counter is rewarded in every squad before changing enemies or tower ranges.

## Reproduction

Run these scripts from the repository root. The experiment generated 7200 distinct battles for 11,520 factorial rows by reusing identical scripts on identical maps. All 1,440 natural results match the previous audit. The separate spell controls add 1,176 battles. No changes to game or player rules.

```sh
node tests/lab/woodland-audit.cjs
node tests/lab/woodland-spells.cjs
node tests/lab/woodland-audit-report.cjs
```

[Factorial data](woodland-audit-days.csv) · [Spell trials](woodland-spells-days.csv) · [Previous comparison](legion.md)
