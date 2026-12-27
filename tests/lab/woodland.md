# Woodland encounter balance · 0.4.0

## More Wolves in the final waves · current version

Wave 4 replaces two Guards with three Wolves. Wave 5 replaces four Guards with six Wolves. Every map kept its original bounty and threat budget. Total base health fell by 288 per map, averaging 8,552. The first three Raider waves were identical to the previous revision.

Across 3,485 battles on the same 151 maps, every recorded mixed and Lantern Court outcome matched the previous study. Each cell gives win rate, perfect defence rate and mean lives lost.

| Profile | Previous Raiders | More Wolves |
|---|---:|---:|
| Loyalist | 98.0% / 58.3% / 2.05 | 96.0% / 61.6% / 1.95 |
| Explorer | 72.8% / 25.8% / 6.02 | 72.2% / 20.5% / 6.23 |
| Strategist | 91.4% / 9.9% / 6.60 | 88.1% / 9.9% / 6.28 |
| Casual | 33.8% / 10.6% / 8.09 | 34.4% / 13.2% / 7.89 |
| Perfectionist | 83.4% / 13.9% / 5.99 | 84.1% / 14.6% / 5.78 |
| **Combined first attempts** | **75.9% / 23.7% / 5.75** | **75.0% / 24.0% / 5.63** |
| Perfectionist best including retries | 98.0% / 68.9% / 1.45 | 99.3% / 68.2% / 1.50 |
| Reedwatch | 100.0% / 88.1% / 0.45 | 100.0% / 89.4% / 0.37 |

The five profiles won 566 of 755 first attempts, down from 573. Perfect defences rose from 179 to 181. The Loyalist increased from 88 to 93 perfect defences. The faster escort did little to narrow the gap with mixed waves.

## First Raider revision

Waves 3, 4 and 5 now guarantee at least 5, 7 and 9 Guards and 5, 8 and 10 Wolves respectively. Smaller groups of Goblins let escorts join sooner. The first two waves and spawn intervals are unchanged. Mean total base health rose from 7,970 to 8,840 while mean available bounty moved from 691.4 to 691.6 gold.

The repeat study ran 3,478 battles, including 760 practice attempts. Mixed waves and the Lantern Court reproduced every recorded result from the original run. The table shows win rate, perfect defence rate and mean lives lost.

| Profile | Original Raiders | Revised Raiders |
|---|---:|---:|
| Loyalist | 97.4% / 50.3% / 2.38 | 98.0% / 58.3% / 2.05 |
| Explorer | 90.1% / 33.1% / 5.03 | 72.8% / 25.8% / 6.02 |
| Strategist | 98.7% / 26.5% / 4.62 | 91.4% / 9.9% / 6.60 |
| Casual | 52.3% / 11.3% / 7.65 | 33.8% / 10.6% / 8.09 |
| Perfectionist | 92.1% / 18.5% / 5.28 | 83.4% / 13.9% / 5.99 |
| **Combined first attempts** | **86.1% / 27.9% / 4.99** | **75.9% / 23.7% / 5.75** |
| Perfectionist best including retries | 99.3% / 59.6% / 1.77 | 98.0% / 68.9% / 1.45 |
| Reedwatch | 100.0% / 96.7% / 0.11 | 100.0% / 88.1% / 0.45 |

Four of five profiles won less often. The Loyalist earned 88 perfect defences, up from 76. Guards are weak to magic, which may benefit this Mage and double Arcane build. The revised encounter still gives more perfect defences than mixed waves. Across 755 matched first attempts, 289 ended with fewer lives than before, 135 with more and 331 tied.

## Original study

The original Thornwood Raiders were easier for every profile. The Lantern Court punished two specific entrance builds. A distributed defence performed almost identically on the Court and mixed waves.

## First attempts

Each cell shows **win rate / perfect defence rate / mean lives lost**. Perfect defences count as wins. The combined row weights the five profiles equally. Each profile played 151 maps per encounter.

| Profile | Mixed waves | Thornwood Raiders | Lantern Court |
|---|---:|---:|---:|
| Loyalist | 57.6% / 2.0% / 7.66 | 97.4% / 50.3% / 2.38 | 6.6% / 0.0% / 9.89 |
| Explorer | 67.5% / 13.2% / 6.99 | 90.1% / 33.1% / 5.03 | 74.8% / 7.9% / 7.30 |
| Strategist | 76.2% / 2.6% / 7.48 | 98.7% / 26.5% / 4.62 | 70.9% / 3.3% / 7.72 |
| Casual | 31.8% / 5.3% / 8.77 | 52.3% / 11.3% / 7.65 | 27.8% / 2.0% / 9.08 |
| Perfectionist | 29.8% / 0.0% / 9.03 | 92.1% / 18.5% / 5.28 | 6.0% / 0.0% / 9.89 |
| **Combined** | **52.6% / 4.6% / 7.99** | **86.1% / 27.9% / 4.99** | **37.2% / 2.6% / 8.77** |

Across 755 matched first attempts, Raiders left more lives than mixed waves in 487 cases and fewer in 56. The Court left more in 105 and fewer in 247. The other results tied, including losses at zero lives.

## Practice and distributed defence

These rows use the same measures and are excluded from the combined row.

| Approach | Mixed waves | Thornwood Raiders | Lantern Court |
|---|---:|---:|---:|
| Perfectionist best including retries | 86.8% / 20.5% / 5.12 | 99.3% / 59.6% / 1.77 | 73.5% / 8.6% / 7.24 |
| Reedwatch | 100.0% / 70.9% / 1.25 | 100.0% / 96.7% / 0.11 | 100.0% / 70.2% / 1.19 |

Raiders averaged 120 enemies and 7,970 total base health, mixed waves 97 and 9,059, and the Court 85 and 8,813. Raiders have more targets but less health to clear. Test a heavier late escort while holding spawn intervals and income budgets fixed.

Both the Loyalist and Perfectionist start with Mage, Garrisons and Arcane towers at the entrance. Wisps resist magic and are weak to ballistic damage. The Court's results warrant testing an Archer substitution on the same sites before reducing overall pressure. Reedwatch changes placement, spending and casting together, so it cannot isolate the effect of one change.

## Reproduction

Run from the repository root with Node.js to reproduce the current encounter with more Wolves.

```sh
node tests/lab/woodland.cjs woodland-results.json 20814 365
```

The study selected every naturally occurring Woodland day from 20814 through 21178 and forced each encounter on the same routes and pads. The original run under generator v3 and ruleset v3 covered 3,497 battles including 2,265 first attempts, 779 practice battles and 453 Reedwatch benchmarks.

The [five achievement profiles](achievement-study.md) use matched choices across encounters. Casual plays every sampled map to remove attendance effects. Strategist uses its default Woodland plan for all three encounters. Only Perfectionist retries, with at most three attempts total. Reedwatch uses its recorded purchase schedule with live targeting. These scripted results measure particular strategies and do not estimate actual player win rates.
