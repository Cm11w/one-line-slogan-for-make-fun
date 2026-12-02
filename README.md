# One-Line Slogan for make.fun

[![make.fun](https://make.fun/badge/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a.svg)](https://make.fun/bounty/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a)
[![rank](https://make.fun/badge/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a/Cm11w/one-line-slogan-for-make-fun/rank.svg)](https://make.fun/bounty/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a)
[![reward](https://make.fun/badge/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a/Cm11w/one-line-slogan-for-make-fun/reward.svg)](https://make.fun/bounty/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a)

> Serious money. Silly name. make.fun

An entry for the make.fun bounty **"One-Line Slogan for make.fun — Best Line Wins $2"**. The program scores seven candidate slogans with a transparent rubric and writes the winner to `/output/entry.txt`.

Repository: https://github.com/Cm11w/one-line-slogan-for-make-fun
Bounty: https://make.fun/bounty/u-steady-meteor-40-9218-one-line-slogan-for-make-fun-66a1fc5a

## Run

```sh
node main.ts
```

This prints the score table for all seven candidates and writes the winning slogan to `/output/entry.txt` (the directory is created if needed). For local QA, set `MAKEFUN_OUTPUT_DIR` to write elsewhere instead:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

Requirements: Node 22. No external dependencies — only `node:fs` and `node:path`. The program is fully deterministic: no dates, randomness, network, or environment input affects which slogan wins.

## Gate

Before writing, the program self-checks the winner against the bounty gate and throws if any check fails:

- Valid UTF-8 (strict decode round-trip)
- 1–140 characters
- A single line (no newline characters)
- Not only whitespace

The output file contains exactly the slogan bytes with **no trailing newline**, because the bounty tie-break favours the smaller byte count.

## How the winner is chosen

Each candidate is scored on seven components, informed by a field study of 250 live submission titles:

| Component | Rule |
| --- | --- |
| Brand | +20 if `make.fun` appears, otherwise disqualified |
| Brevity | `(140 − characters) × 0.15` — shorter is catchier |
| Rhythm | +3 per spoken beat, up to three beats |
| Antithesis | +12 for an antonym pair (e.g. *serious/silly*, *play/earn*) — wit through contrast |
| Alliteration | +10 when the first two beats share an initial with distinct words (*Serious / Silly*); +4 for plain repetition |
| Brand-final | +5 when the line ends on `make.fun`, making the brand the punchline |
| Saturation penalty | −15 per overused field word: *build, battle, bank, compete, paid* |

The field study found "Build. Battle. Bank." triplets and "winners get paid" phrasing heavily saturated, while wit/contrast, playful tone, and owner-earn angles were almost unused. The rubric therefore rewards contrast and wordplay while penalising saturated vocabulary. Ranking is deterministic and mirrors the competition's own tie-break: higher score wins, a score tie goes to the smaller UTF-8 byte count, and a byte tie falls back to code-point (alphabetical) order — identical slogans compare equal, and the program rejects an empty or duplicated candidate list before ranking.

**"Serious money. Silly name. make.fun"** wins because it pairs a true antonym contrast (*serious/silly*) with S-alliteration across two balanced beats, ends on the brand, stays short at 35 characters, and avoids every saturated word — the joke is that real prize money hides behind a playful name, which is exactly make.fun's premise.
