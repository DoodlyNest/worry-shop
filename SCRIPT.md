# The Worry Shop — Script (draft, prepared while smoke test awaits retry)

Title: The Worry Shop 🛒
Length target: 35–45 s, short form. Pace ~260 words/min.
Narration: 177 words = ~41 s at 260 wpm.
Voice: free local Kokoro (checked: imports OK, model present). No ElevenLabs, no paid plan.

## Narration (first word at 0.0 s)

In this world, you can sell your worries at a shop — but the shop sells them to someone else.
I had one big worry. A test tomorrow, and I knew nothing.
So I walked into the Worry Shop and put my worry in a glowing jar.
The seller smiled and gave me ten coins. I felt light. I felt free.
I skipped studying. I played all day. I even laughed at the test.
Then I saw it. My worry. On the shelf. In a little jar. With a price tag.
And my little sister picked it up. She paid for it. She smiled.
She said, now I'm worried for you.
Her shoulders dropped. Her smile faded. My worry was hers now.
I couldn't let her carry it. So I bought it back.
It cost me twenty coins. Double. All my pocket money.
But when I took the jar, it felt lighter than before.
I studied all night. I passed the test. Barely.
And my sister kept the coins. She said, next time, just tell me you're scared.

## Beats

- 0–10% — Rule + hero: sell worries, shop sells them on. Hero face in frame 0.
- 15–40% — Escalation: sells test worry, 10 coins, skips studying, plays all day.
- ~70% — Twist: his own jar on the shelf; little sister buys it, "Now I'm worried for you."
- After twist — Choice/consequence: he buys it back for 20 coins, double.
- Last 5–10% — Ending back on the rule, warm: jar feels lighter, he studies, passes barely, sister keeps the coins.

## Cast (one saturated colour + one accessory set each)

- Hero kid: yellow, rocket backpack.
- Little sister: pink, smaller (0.7×), hair puffs.
- Seller: hunched, apron, tiny round glasses, one antenna.

## Set

Worry Shop built from library sets (planet store / shop): shelves with two rows of glowing worry-jars, neon "WORRY SHOP" sign, counter, foreground layer in every shot, fake AO in corners.

## Status

- Smoke test BLOCKED 2026-11-27: Remotion Chrome Headless Shell download stalled (no data for 20 s). `npm ci` passed, Kokoro voice path checked OK.
- Retry path verified by Amani: curl to remotion.media now returns HTTP 200; local Chrome Headless Shell 158.0.8127.88 already on disk at ~/workspace/clip-studio-20/remotion-test/chrome/ and in ~/.cache/puppeteer/chrome-headless-shell/.
- VOICE DONE 2026-11-27 18:14: vo/voice.wav, Kokoro am_liam speed 1.15, 35.98 s, 295.2 wpm, peak 0.482. Generator: vo/gen_voice.py. Shots not yet built, no render yet.
- This script was written while awaiting the owner's retry decision, so the build can resume immediately once the smoke test passes.
