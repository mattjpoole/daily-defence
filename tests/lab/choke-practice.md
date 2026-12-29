# Choke · practice on the 19 difficult days

These are the 19 of 120 [geometry audit](geometry.md) days where none of the six Competent preferences achieved perfection on Choke. All 114 original Competent results reproduced on lives, gold, casts and moves. Each day retains the original enemy script on the same Choke map. Results describe this selected subset only.

## First and best attempts

Each profile has 114 independent histories, six per day. A day counts as covered if any starting preference kept all ten lives. No player borrows another preference’s results. Each retry starts fresh, retaining only observations from earlier attempts on that day. Stop at perfection or five attempts for Adaptive and ten for Expert.

| Profile | First wins | Best wins | First perfect | Best perfect | Days first / best | Battles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| adaptive | 114 (100.0%) | 114 (100.0%) | 43 (37.7%) | 87 (76.3%) | 9 / 15 | 301 |
| expert | 114 (100.0%) | 114 (100.0%) | 34 (29.8%) | 91 (79.8%) | 6 / 16 | 456 |

## Practice versus repeated execution

The control uses the same attempt seeds, reaction and targeting rules, and attempt limits, with no memory. The first attempt is shared. Decisions can change how later random draws are consumed. Comparing the two conditions estimates the benefit of the current learning rules. It cannot establish the value of human practice.

| Profile | Perfect with memory | Perfect without memory | Only with | Only without | Neither | Perfect by attempt 5 with memory |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| adaptive | 87 (76.3%) | 72 (63.2%) | 18 | 3 | 24 | 87 (76.3%) |
| expert | 91 (79.8%) | 72 (63.2%) | 20 | 1 | 22 | 87 (76.3%) |

## Days and remaining challenges

First and best show how many of six starting preferences achieved a perfect defence. Lives shows the most lives kept by any one attempt. The last column counts perfect histories across both profiles in the memory-free control.

| Day | Encounter | Adaptive first | Best | Lives | Expert first | Best | Lives | Control / 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 20821 | Siege Breakers | 0 | 0 | 8 | 0 | 2 | 10 | 0 |
| 20825 | Mixed | 0 | 4 | 10 | 4 | 5 | 10 | 12 |
| 20827 | Mixed | 6 | 6 | 10 | 0 | 6 | 10 | 12 |
| 20832 | Mixed | 4 | 6 | 10 | 0 | 6 | 10 | 12 |
| 20842 | Drowned Legion | 6 | 6 | 10 | 6 | 6 | 10 | 12 |
| 20843 | Mixed | 0 | 6 | 10 | 6 | 6 | 10 | 12 |
| 20844 | Siege Breakers | 0 | 0 | 6 | 0 | 0 | 6 | 0 |
| 20864 | Siege Breakers | 0 | 6 | 10 | 0 | 6 | 10 | 0 |
| 20866 | Flood Pack | 4 | 6 | 10 | 0 | 6 | 10 | 12 |
| 20875 | Flood Pack | 0 | 0 | 9 | 0 | 0 | 9 | 0 |
| 20878 | Flood Pack | 6 | 6 | 10 | 0 | 6 | 10 | 12 |
| 20883 | Drowned Legion | 2 | 6 | 10 | 6 | 6 | 10 | 12 |
| 20889 | Siege Breakers | 0 | 5 | 10 | 0 | 6 | 10 | 2 |
| 20893 | Flood Pack | 0 | 0 | 9 | 0 | 0 | 9 | 0 |
| 20901 | Siege Breakers | 6 | 6 | 10 | 6 | 6 | 10 | 12 |
| 20909 | Flood Pack | 3 | 6 | 10 | 6 | 6 | 10 | 12 |
| 20913 | Flood Pack | 6 | 6 | 10 | 0 | 6 | 10 | 12 |
| 20922 | Mixed | 0 | 6 | 10 | 0 | 6 | 10 | 0 |
| 20929 | Mixed | 0 | 6 | 10 | 0 | 6 | 10 | 10 |

## First perfect defence by attempt

| Profile | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Never |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| adaptive | 43 | 27 | 6 | 4 | 7 | – | – | – | – | – | 27 |
| expert | 34 | 19 | 18 | 12 | 4 | 1 | 0 | 2 | 0 | 1 | 23 |

## Perfect defences by encounter

| Encounter | Days | Adaptive first | Adaptive best | Expert first | Expert best |
| --- | ---: | ---: | ---: | ---: | ---: |
| Siege Breakers | 5 | 6 (20.0%) | 17 (56.7%) | 6 (20.0%) | 20 (66.7%) |
| Mixed | 6 | 10 (27.8%) | 34 (94.4%) | 10 (27.8%) | 35 (97.2%) |
| Drowned Legion | 2 | 8 (66.7%) | 12 (100.0%) | 12 (100.0%) | 12 (100.0%) |
| Flood Pack | 6 | 19 (52.8%) | 24 (66.7%) | 6 (16.7%) | 24 (66.7%) |

Run `node tests/lab/choke-practice.cjs` and `node tests/lab/choke-report.cjs`. [Per-attempt lives and heroes](choke-practice.csv). Zero in perfectAt or controlAt means the attempt budget ran out without perfection.
