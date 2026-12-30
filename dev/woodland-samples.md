# Daily Defence · Instrument credits

[Under the Rowan](../js/music/woodland-score.js) and [The Sunken Road](../js/music/marshlands-score.js) are original compositions for Daily Defence. All sampled instruments come from [Versilian Studios Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2), released under [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/52ceb8232052f43e60090dbdccc6eff7d0252ac2/LICENSE).

The local bank contains trimmed, level-adjusted mono excerpts of individual instrument notes and percussion hits. They are low-pass filtered, resampled to 22,050 Hz and stored as base64 signed 16-bit PCM for offline playback. The player selects the closest recorded note by MIDI pitch and adjusts playback rate. It supplies articulation, timing, panning and room ambience.

## Highlands playground

[The Last Beacon](../js/music/highlands-score.js) is an original score in D Mixolydian. It uses the shared violin, cello, harp, horn, short bows, drum and snare samples. The Highlands game preview and [playground](highlands.html) default to Hybrid. The chanter is recorded, while the low whistle and drones are synthesised from harmonics. Only the playground loads the recorded drones, on first selecting Sampled.

The source is [Great Highland bagpipe samples by IowaSpaceWizard](https://freesound.org/people/IowaSpaceWizard/packs/29644/), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The bank uses the high-quality MP3 previews of isolated notes. Each excerpt was shifted from its measured pitch to the score’s register, downmixed to mono, level matched and stored as 2.35 seconds of 22,050 Hz 16-bit PCM. The [drone recording](https://freesound.org/people/IowaSpaceWizard/sounds/527270/) includes bass and tenor together, so it plays once per bar. The separate drone file adds 103,268 bytes with gzip to the 924,829-byte compressed chanter bank.

| Recording | Start (s) | Estimated Hz | Target |
| --- | ---: | ---: | --- |
| [Low G](https://freesound.org/people/IowaSpaceWizard/sounds/527278/) | 1.4 | 427.6 | A3 |
| [Low A](https://freesound.org/people/IowaSpaceWizard/sounds/527276/) | 1.1 | 487.8 | D4 |
| [B](https://freesound.org/people/IowaSpaceWizard/sounds/527269/) | 1.1 | 548.25 | E4 |
| [C](https://freesound.org/people/IowaSpaceWizard/sounds/527268/) | 1.2 | 611.15 | F♯4 |
| [D](https://freesound.org/people/IowaSpaceWizard/sounds/527275/) | 1.15 | 656.5 | G4 |
| [E](https://freesound.org/people/IowaSpaceWizard/sounds/527274/) | 1.15 | 737 | A4 |
| [F](https://freesound.org/people/IowaSpaceWizard/sounds/527273/) | 1.4 | 812.8 | B4 |
| [High G](https://freesound.org/people/IowaSpaceWizard/sounds/527277/) | 1.9 | 875 | C5 |
| [High A](https://freesound.org/people/IowaSpaceWizard/sounds/527272/) | 1.2 | 982.8 | D5 |
| Drones | 11.4 | 122.32 | D2 and D3 |

## Additional Marshlands samples

- Percussion/gongHit_p.wav
- Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_A1_v1_rr1.wav
- Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_C1_v1_rr1.wav
- Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_E1_v1_rr1.wav
- Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_G0_v1_rr1.wav
- Woodwinds/Bassoon/sus/PSBassoon_A1_v1_1.wav
- Woodwinds/Bassoon/sus/PSBassoon_A3_v1_1.wav
- Woodwinds/Bassoon/sus/PSBassoon_C2_v1_1.wav
- Woodwinds/Bassoon/sus/PSBassoon_C3_v1_1.wav
- Woodwinds/Bassoon/sus/PSBassoon_G2_v1_1.wav

## Shared sample bank

- Brass/F Horn/sus/MOHorn_sus_A2_v2_1.wav
- Brass/F Horn/sus/MOHorn_sus_C3_v2_1.wav
- Brass/F Horn/sus/MOHorn_sus_D2_v2_1.wav
- Percussion/BDrumNewhit_v1_rr1_Sum.wav
- Percussion/Snare2-HitNS_v1_rr1_Sum.wav
- Percussion/Tamb1-Hit_v1_rr1_Sum.wav
- Strings/Cello Section/spic/spic_A2_v2_RR1.wav
- Strings/Cello Section/spic/spic_D2_v2_RR1.wav
- Strings/Cello Section/spic/spic_G1_v2_RR1.wav
- Strings/Cello Section/susvib/susvib_A2_v1_1.wav
- Strings/Cello Section/susvib/susvib_B1_v1_1.wav
- Strings/Cello Section/susvib/susvib_D2_v1_1.wav
- Strings/Cello Section/susvib/susvib_E1_v1_1.wav
- Strings/Cello Section/susvib/susvib_F2_v1_1.wav
- Strings/Cello Section/susvib/susvib_G1_v1_1.wav
- Strings/Harp/KSHarp_A2_mf.wav
- Strings/Harp/KSHarp_A4_mf.wav
- Strings/Harp/KSHarp_B3_mf.wav
- Strings/Harp/KSHarp_C3_mf.wav
- Strings/Harp/KSHarp_D4_mf.wav
- Strings/Harp/KSHarp_E3_mf.wav
- Strings/Harp/KSHarp_F4_mf.wav
- Strings/Harp/KSHarp_G3_mf.wav
- Strings/Violin Section/susVib/VlnEns_susVib_A3_v1.wav
- Strings/Violin Section/susVib/VlnEns_susVib_B2_v1.wav
- Strings/Violin Section/susVib/VlnEns_susVib_C4_v1.wav
- Strings/Violin Section/susVib/VlnEns_susVib_D3_v1.wav
- Woodwinds/Flute/susNV/LDFlute_susNV_A3_v1_1.wav
- Woodwinds/Flute/susNV/LDFlute_susNV_A4_v1_1.wav
- Woodwinds/Flute/susNV/LDFlute_susNV_C4_v1_1.wav
- Woodwinds/Flute/susNV/LDFlute_susNV_E4_v1_1.wav
