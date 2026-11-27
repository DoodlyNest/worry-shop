# The Worry Shop — Shot List (27 shots, 36.0 s)

Cuts are anchored to the Whisper word timings in `vo/timings.json` (faster-whisper
`small`, 177 words heard, first word 0.00 s, last word ends 35.26 s). Every shot
has a constant push-in (~11%/s) and a small roll drift; the camera never rests.
Moods: shop = bright store; whisper = darker/warm for S17 + S21; golden ending
for S25–S27 (room). Captions: 2-word PopCaptions chunks from `src/worry/words.gen.ts`.

| shot | time | cut word | picture |
|---|---|---|---|
| S01 | 0.00–1.42 | "In" | HOOK: hero close-up smiling, neon WORRY SHOP sign behind, glowing jar foreground |
| S02 | 1.42–2.88 | "at" | Wide shop: shelves of glowing jars, hero walks in small |
| S03 | 2.88–4.12 | "someone" | Medium counter: seller's sly smile, hero holds his dark worry |
| S04 | 4.12–5.64 | "big" | Close hero worried, worry cloud over his head |
| S05 | 5.64–6.92 | "nothing" | Side medium: hero walks down the aisle past the jars |
| S06 | 6.92–8.58 | "Shop" | Close counter jar: he puts the worry in, the jar flares bright |
| S07 | 8.58–9.64 | "seller" | Medium seller: smiles, holds out ten coins |
| S08 | 9.64–10.86 | "ten" | Macro on his palm: ten gold coins |
| S09 | 10.86–12.12 | "felt" | Medium hero: one big joyful hop, arms up |
| S10 | 12.12–13.86 | "played" | Wide-medium: skips, kicks the ball, tosses the test paper laughing |
| S11 | 13.86–15.02 | "Then" | Close hero: freezes mid-laugh — shock, he sees the shelf |
| S12 | 15.02–16.56 | "shelf" | Close on the shelf: HIS jar, glowing, 20 COINS price tag |
| S13 | 16.56–18.00 | "And" | Medium sister at the shelf: reaches up, takes the jar (TWIST) |
| S14 | 18.00–19.20 | "paid" | Medium sister at the counter: pays the coins, smiles |
| S15 | 19.20–20.34 | "She said" | Two-shot: sister turns to her brother, jar in hand |
| S16 | 20.34–21.44 | "now" | Close sister: "now I'm worried for you", worry lands on her |
| S17 | 21.44–22.70 | "shoulders" | Medium sister: shoulders drop, smile fades (whisper) |
| S18 | 22.70–24.22 | "couldn't" | Close hero: determined, will not let her carry it |
| S19 | 24.22–25.58 | "So" | Medium counter: hands over coins, takes the jar back |
| S20 | 25.58–26.84 | "back" | Macro: twenty gold coins stacked on the counter — double |
| S21 | 26.84–28.10 | "Double" | Medium hero: pockets turned out (whisper) |
| S22 | 28.10–29.28 | "But" | Close hero: holds the jar to his chest, it feels lighter |
| S23 | 29.28–30.42 | "lighter" | ROOM night: hero sits on the rug studying, jar on the sill |
| S24 | 30.42–31.88 | "studied" | ROOM: hero holds up the test paper — passed, barely |
| S25 | 31.88–33.36 | "sister" | ROOM: sister walks in holding the coins (golden) |
| S26 | 33.36–34.70 | "said" | ROOM: sister sits beside him — "next time, just tell me you're scared" |
| S27 | 34.70–36.00 | "time" | ROOM wide ending: both on the rug, jar glowing behind them |

## The hero jar's path (one prop, tracked)

Counter (0–13.86 s) → left shelf, middle board, 20 COINS tag (13.86–17.28 s) →
sister's hand (17.28–24.94 s) → hero's hand (25.40–29.28 s) → the Room's window
jar (29.28–36 s). Glow: 0.7 empty → 2.2 when the worry drops in → 1.6 on the
shelf → 1.2 while it is hers → 1.0 once it feels lighter (blob shrinks to 0.8×).

## Cast

- Hero: yellow shirt, rocket backpack, big eyes (1.38×), freckles.
- Sister: pink, 0.7×, hair puffs, blush.
- Seller: 0.7×, hunched, apron, tiny round glasses, one antenna.

## Files

- `src/worry/worryMotion.ts` — times, looks, poses, jar path, emotions
- `src/worry/worrySet.tsx` — shop set + story props (jar, coins, ball, paper)
- `src/worry/worryPlan.ts` — the 27 cameras
- `src/worry/WorryShop.tsx` — WorryShop (30 fps) + WorryShopSub (120 fps)
- `src/worry/words.gen.ts` — 177 Whisper word timings (captions)
- `src/Root.tsx` — WorryShop 1080 frames, WorryShopSub 4320 frames
