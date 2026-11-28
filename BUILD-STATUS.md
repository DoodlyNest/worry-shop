# The Worry Shop — Build Status (updated 2026-11-27 18:38 Riyadh)

## Done
- Skill installed: `~/workspace/custom-skills/blocky-shorts/` (v1.1.2, 77 files).
- Project: `~/workspace/blocky-shorts-worry-shop/` — template + scripts copied.
- `npm ci` passed (266 packages). Typecheck + bundle pass.
- Script: `SCRIPT.md` — 177 words, hook at 0.0s, twist ~70%. (~41s at 260wpm.)
- Voice: `vo/voice.wav` — Kokoro am_liam, speed 1.15, 35.98s, 295.2 wpm, peak 0.482. Free/local, no paid plan.
- First frame PROOF: `first-frame-proof.png` — the template scene renders correctly (blocky hero, ice cream, suburb).

## The render problem (measured, not guessed)
1. Remotion's own Chrome download from remotion.media STALLS every time ("server sent no data for 20 seconds"). Tried twice 2026-11-27; clip-studio notes record 3 earlier stalls. Host problem, not permission.
2. Workaround that works: local Chrome for Testing 158.0.8127.88 already on this VM:
   `--browser-executable=<local-chrome-for-testing-binary> --chrome-mode=chrome-for-testing --chromium-flags='{"enable-unsafe-swiftshader":true}'`
   (REMOTION_BROWSER_EXECUTABLE env var does NOT work in Remotion 4 — use the CLI flag.)
3. `--gl=angle` and `--gl=swiftshader` both fail with "WebGL context could not be created" (Chrome 158 refuses software WebGL without the flag; Remotion's swiftshader mode does NOT pass --enable-unsafe-swiftshader itself).
4. `--gl=swangle` + the flag above gets past context creation — but the first frame is brutally slow under SwiftShader (no GPU on this VM: no /dev/dri, no nvidia-smi). One quarter-scale still (270x480) took ~9.5 min. Full-res render timed out at 243s on frame 0 twice.
5. `remotion still` with `--timeout=540000` DID finish one 270x480 frame in ~578s — proof the pipeline works, speed is the only blocker.

## Timing test — DONE 2026-11-27 18:48 (measured, not guessed)
- 12 sub-frames of BlockyTestSub at full 1080x1920, `--timeout=900000`, concurrency 1: 18:36:06 → 18:48:02 = 716 s total. Output `out/timing_test.mp4` (1080x1920, 120fps, 12 frames, 0.1s, 806K) — VERIFIED frame 6 shows the hero mid-stride, camera pushed in, flowers/houses correct.
- Frame 0 seek: 536.8 s (~9 min, one-time shader compilation). Frames 1–11: ~179 s total = ~16 s per sub-frame steady state.
- Full Worry Shop maths: 36 s × 30 fps × 4 sub-frames = 4320 sub-frames × ~16 s ≈ 19 hours, plus warmup. Even the 3 s smoke test = 360 × 16 s ≈ 1.6 hours. NOT workable as-is on this VM.
- Decision pending with the owner 2026-11-27 18:48: (a) rebuild in 2D Remotion (fast, proven by Darien lane), (b) render 3D at half size then upscale (~4x faster, softer), (c) run the ~19 h 3D render anyway.

## Next options if per-frame stays slow
- Try `--gl=angle` (plain, lets Chrome pick its own ANGLE backend instead of forcing SwiftShader-Vulkan, which has no drivers here: vkCreateInstance fails).
- Render at reduced scale and upscale, or simplify the scene (fewer shadows/bloom) — only with the owner's say-so, since it changes the look.
- Render on a machine with a GPU (not available on this VM).

## Faster 3D render — method decided 2026-11-27 19:20 (the owner: no Google account, Amani runs it herself, free, no card)
- Deep research done (report: ~/workspace/research_notes/faster-3d-remotion-render-20261127-1600/report.md). Winner: **GitHub Actions 20-way split** (~19 h -> ~1.2 h wall, byte-identical, free on a PUBLIC repo, no card, no Google account). Colab T4 second (needs his Google account — rejected by the owner). Kaggle banned by its terms; cloud trials/Lambda need a card; raising concurrency won't help (one frame already saturates the CPU); llvmpipe test running (see below).
- PREPARED 2026-11-27 19:20 (verified: workflow YAML parses, combine script syntax OK + loads, combineChunks signature checked against installed Remotion 4.0.540 types):
  - `.github/workflows/render.yml` — workflow_dispatch (composition/total_frames/chunks/version), 20 matrix jobs rendering 216 sub-frames each with --gl=swangle --codec=h264-ts --muted, combine job runs scripts/combine-chunks.mjs.
  - `scripts/combine-chunks.mjs` — combineChunks (preferLossless, fps 120, framesPerChunk 216) + render.sh's ffmpeg tmix (4 sub-frames -> 30 fps) + mux vo/voice.wav.
  - PREREQUISITES before dispatch: repo must be PUBLIC; composition WorryShopSub must exist in src/Root.tsx (120 fps, sub: true); vo/voice.wav committed.
- GitHub account creation IN PROGRESS 2026-11-27: email [redacted], username DoodlyNest (green checkmark, available), country Saudi Arabia. Waiting on the owner to set the password on the secure form, then browser continues (human puzzle, email code to [redacted] — he relays it, Gmail not connected here).

## Worry Shop composition — BUILT 2026-11-27 19:35 (scenes done, proof stills running)
- Files: `src/worry/worryMotion.ts` (times, looks, poses, jar path, emotions),
  `src/worry/worrySet.tsx` (shop set + jar/coins/ball/paper props),
  `src/worry/worryPlan.ts` (27 cameras), `src/worry/WorryShop.tsx`,
  `src/worry/words.gen.ts` (177 Whisper word timings), `plan/SHOTS.md` (shot list).
- Compositions in `src/Root.tsx`: **WorryShop** 1080×1920, 30 fps, **1080 frames** (36 s);
  **WorryShopSub** 1080×1920, 120 fps, **4320 frames** — exactly what
  `.github/workflows/render.yml` expects (20 chunks × 216 sub-frames).
- Verified 2026-11-27: `npx tsc --noEmit` PASS (0 errors); `npx remotion bundle` PASS;
  `npx remotion compositions` lists all four comps with the right frame counts.
- Word timings: `vo/timings.json` via faster-whisper `small` (cached model, 144 s on CPU;
  `vo/transcribe_run.py` works around the venv's PyAV 19 removing the `metadata_errors`
  kwarg — patches `faster_whisper.transcribe.decode_audio`, does not touch the venv).
  First word 0.00 s, last word ends 35.26 s; only mismatch is Whisper hearing "10"/"20"
  for "ten"/"twenty" (times spread correctly). Cuts are anchored to word onsets.
- 27 shots, ~1.0–1.7 s each, hard cuts, constant ~11%/s push-in, captions are 2-word
  PopCaptions chunks from the timings. Cast: hero yellow + rocket backpack (eyes 1.38×);
  sister pink 0.7× hair puffs; seller 0.7× hunched apron + tiny round glasses + one antenna.
  Set: shop built from library pieces (shelves of glowing worry-jars, neon WORRY SHOP sign,
  counter, EXIT door); last 5 shots in the library night Room. The hero jar is one tracked
  prop: counter → shelf (20 COINS tag) → sister's hand → hero's hand → Room window jar.
  Moods: store bright; whisper for S17 + S21; golden ending S25–S27.
- PROOF — DONE 2026-11-27 ~19:53, verified by eye (log `out_proof.log`):
  - Frame 0 (hook, S01) → `out/proof-hook.png`, 489 s, 1080×1920. RENDERS CORRECTLY:
    hero yellow + bolt print, big eyes, smile; shelf of glowing jars behind; caption
    "in this" correct (Poppins ExtraBold, 68% height). NITS (do not block the render):
    (1) neon sign cropped to "Y SHOP" — "WORR" is out of frame left, so the rule text
    does not read fully in the hook frame; (2) lower ~35% of the frame is empty floor;
    (3) a starry-sky strip shows above the back wall (the shop has no ceiling).
    FIX (not yet applied/verified): move S01 camera to about [-0.4, 1.4, 5.0], fov 58,
    so the whole sign sits in frame, and tighten the framing to cut the dead floor.
  - Frame 510 = 17.0 s (twist, S13) → `out/proof-twist.png`, 467 s, 1080×1920.
    RENDERS CORRECTLY: sister pink 0.7× with hair puffs, glowing jars on the shelves,
    "20 COINS" tag readable, caption "sister" correct. DEFECT (does not block the
    render, but weakens the twist beat): the camera is behind her, so her FACE is not
    visible and the hero jar itself is hidden behind her head at the exact moment she
    takes it — the key object of the twist cannot be seen. FIX (not yet applied/
    verified): move the S13 camera to her side, about [0.2, 1.0, -2.2], so her face
    in profile AND the jar she takes are both in frame.
  - VERDICT: the composition renders correctly end to end at the code level (typecheck,
    bundle, both stills, captions, moods, jar tracking all work). The two framing
    defects above are camera placements only — no missing assets, no crashes, nothing
    that blocks the GitHub Actions render. Recommended: apply the two camera fixes and
    re-proof those two frames before dispatching, or render as-is and fix after the owner
    sees the full video.
- Nothing blocks the GitHub Actions render: compositions exist with the exact ids/frame
  counts, `vo/voice.wav` is committed-ready, workflow + combine script already verified.
  No local full render attempted (would take ~19 h on this VM, as measured).

## Camera fixes — v2+v3 proofs DONE 2026-11-27 ~20:51 (the owner picked "fix the two shots first")
- FIX 1 — S01 hook camera: pos [-1.6, 1.3, 4.6] → **[-0.4, 1.4, 5.0]**, fov 56 → **58**.
  The camera move alone could not remove the sky strip (frame top at the back wall
  reaches ~5.1 m, wall was 4.2 m), so the SET was fixed too: back + side walls raised
  4.2 m → **6.0 m**, ceiling added at y = 6.0 m (no castShadow, cannot block top light).
- FIX 2 — S13 twist camera: pos [-0.2, 1.0, -0.9] → **[0.2, 1.0, -2.2]** (v2), fov 50 kept.
- PROOF v2 (log `out_proof_v2_f*.log`, script `proof_v2.sh`): frame 0 → `out/proof-hook-v2.png`
  (458 s), frame 510 → `out/proof-twist-v2.png` (486 s), both 1080×1920, verified by eye.
  - Hook v2: sign **PASS** (full "WORRY SHOP", centred); sky **PASS** (solid purple wall,
    no stars); floor **PARTIAL** — feet still ~74% from top, empty floor barely changed.
  - Twist v2: face **FAIL** — the [0.2, 1.0, -2.2] camera sits SOUTH of the sister
    (z -2.2 > her -2.55), so the frame still shows the back of her head, no face;
    jar **UNCLEAR** — could not be clearly identified among the shelf jars. The first
    recommended position was geometrically wrong for showing her face: she faces the
    shelf (north, yaw π) and that camera was south of her.
- SECOND ADJUSTMENT (one per shot, as briefed): S01 `face` 0.42 → **0.50** (shifts the
  framing down: sign stays fully in frame, feet move lower); S13 pos → **[1.45, 1.0, -2.55]**,
  fov 50 → **58** — a TRUE side position: due east of her at her own depth, 3.2 m away,
  so the hero jar sits ~14° off-axis inside the widened frame (half-h-fov ~17.3°),
  clearly separated from her head, 20 COINS tag between them.
- PROOF v3 (script `proof_v3.sh`, v2 stills kept): frame 0 → `out/proof-hook-v3.png`
  (492 s), frame 510 → `out/proof-twist-v3.png` (284 s), both 1080×1920, verified by eye
  + measured (red-sole pixel rows for the feet).
  - Hook v3: **PASS** — sign full and centred; no sky (solid purple wall, only a thin
    dark ceiling band at the very top edge, ~3%, a nit); feet measured at **~82%** from
    top (v1 ~77%, v2 ~74%), empty floor cut to **~18%** — the remaining floor is the
    ground she stands on with his shadow, reads as natural.
  - Twist v3: **PARTIAL** — profile **achieved** (her head/body seen from the east side,
    hair puffs, right arm reaching up toward the shelf); jar **not clearly readable** —
    the orange hero-jar orb sits at the frame's right edge among the other jars and the
    20 COINS tag is edge-on and tiny from the side, so a viewer cannot clearly tell it
    is THE jar. No eyes are visible — geometrically forced: at a true 90° profile the
    eyes (on her north-facing front) are edge-on, and no single camera can show her
    eyes AND the jar together (she faces the shelf; a camera north of her puts the jar
    behind it). Showing her eyes would mean turning her toward the camera, which would
    break the story staging — not done.
  - OPEN POINT (needs a decision, not another blind camera move): aim the S13 look
    target at the midpoint of her face and the jar (change `subj` from `faceSister`
    to mid(face, jarPos)) so the jar sits comfortably in frame instead of at the edge
    — a look-target change, not a story change. Or accept v3 as-is: the twist still
    reads (sister reaching for a glowing jar on a priced shelf).
- Current shot values: S01 pos [-0.4, 1.4, 5.0], fov 58, face 0.5; S13 pos [1.45, 1.0, -2.55],
  fov 58, face 0.45. Typecheck + bundle pass after every change. No other shots, timings,
  captions, or voice touched. No local full render attempted.

## Glance fix — v4 proof DONE 2026-11-27 ~22:02 (the owner picked "try the glance fix")
- THE FIX (pose change inside S13 only, not a story change — she still takes the jar):
  1. `poseSister` S13: `headYaw: lerp(0, -0.78, ss(16.7, 17.0, t))` — head turns -45°
     toward the east camera (face dir = total yaw 3π/4, three-quarter view), ramping in
     over the first 0.3 s of the shot, full by 17.0 s (proof frame), held through the
     take at 17.28. Body stays facing the shelf (yaw π); only the head turns.
     Sign verified from the code, not guessed: face plane is on local +z, so total yaw
     π + headYaw must equal 3π/4 for a 45° glance east → headYaw = -π/4 ≈ -0.78.
  2. S13 `subj`: `faceSister(17.2)` → `mid(faceSister(17.2), jarPos(17.2))` (jarPos
     added to the worryPlan import) — look target is now the midpoint of her face and
     the jar on the shelf [-1.75, 0.74, -3.34], so the jar sits in frame, not at the edge.
     Camera kept at [1.45, 1.0, -2.55], fov 58.
  3. The 20 COINS tag now faces the S13 camera: `yaw={t >= T.S13 && t < T.S14 ?
     Math.PI / 2 : 0}` in worrySet.tsx (T added to its import). Time-gated on purpose:
     S12's close-up reads the tag from the south, so a permanent rotation would have
     broken S12; hard cuts on both sides of S13 hide the switch.
- VERIFY: `npx tsc --noEmit` PASS, `npx remotion bundle` PASS.
- PROOF v4 (script `proof_v4.sh`, log `out_proof_v4_f510.log`): frame 510 = 17.0 s →
  `out/proof-twist-v4.png` (379 s), 1080×1920, verified by eye against the exact list:
  - (a) face visible, eye readable: **PASS** — three-quarter view, BOTH eyes visible
    (happy closed eyes), smile, blush, hair puffs; better than the one-eye minimum.
  - (b) hero jar identifiable + tag readable: **PASS** — "20 COINS" tag is large, yellow,
    front-facing, fully readable; the hero jar is the orange orb on the middle board
    directly above the tag (WorryBlob default colour #ff8a2a; the hero slot at local
    x=0.25 is skipped in ShelfJars, so the orange orb there can only be the hero jar;
    the only other orange orb is on the lower board with no tag). Distinct from the
    mint/yellow/purple neighbours.
  - (c) arm still reaching: **PASS** — right arm raised diagonally up toward the
    shelf/jar, mid-reach at 17.0 s (pickUp is 17.28, so the hand correctly has not
    arrived yet).
  - NIT (not a fail): the "NO REFUNDS" wall sign is cropped at the left edge (was
    cropped in v3 too — background dressing from this angle, not part of the beat).
  - VERDICT: twist shot FIXED. Hook v3 + twist v4 both pass; nothing further blocks
    the GitHub Actions render except the owner's OK that the repo is public.

## llvmpipe test — DONE 2026-11-27 19:21 (measured, not guessed)
- Same 12 sub-frames as the 716 s SwiftShader baseline, under Xvfb + LIBGL_ALWAYS_SOFTWARE=1, --gl=angle (no swiftshader flag). Log: out_llvmpipe.log. Output: out/llvmpipe_test.mp4 (1080x1920, 120fps, 12 frames, valid).
- RESULT: 663 s total vs 716 s baseline — only ~7% faster. Frame 6 visually verified against the SwiftShader frame 6: same scene, same framing, correct render. VERDICT: llvmpipe is NOT a rescue — full video would still take ~18 hours. GitHub Actions 20-way split stays the method. Do not re-test llvmpipe for this scene.

## V2 — STILLS BUILD (2026-11-28, in progress)
- Storyboard: STORYBOARD-V2.md (approved by Latif 2026-11-28 18:51). 16 beats, 239-word script, ~77 s at ~185 wpm.
- VOICE (measured, not assumed): Kokoro am_liam. Speed 1.0 gave 53.05 s / 270.3 wpm — the storyboard's "1.0 -> ~185 wpm" was wrong arithmetic (v1's 295 wpm at 1.15 implies ~257 wpm at 1.0). Regenerated at speed 0.7: **75.15 s, 190.8 wpm** (vo/voice-v2.wav, script vo/gen_voice_v2.py). Script text unchanged (approved words kept).
- TRANSCRIPTION: faster-whisper small via vo/transcribe_run.py -> vo/timings-v2.json. **239/239 words heard**, last word ends 74.12 s. Beat boundaries = first-word onsets; twist (Beat 10) spans 48.28–54.00 s = 64–72%, landing ~70%.
- WORDS: src/worry2/words2.gen.ts (generated from timings-v2.json).
- CODE (all new, v1 untouched): src/worry2/worry2Motion.ts (T2 shot times + 6 characters + jar path + clouds), src/worry2/worry2Plan.ts (28 shots, ids B00–B15c; mid-beat still times land in each beat's key sub-shot), src/worry2/worry2Set.tsx (ShopSet2 + CoinRows/TestPaper/PocketFlaps/ReachHand/OpenBook), src/worry2/WorryShopV2.tsx (WorryShopV2 2256f + WorryShopV2Sub 9024f). Root.tsx adds both compositions.
- MOODS: NO whisper anywhere in v2 (warm light only — v1's whisper turned the yellow shirt green). Golden ending on B14b/B15a/B15b/B15c. setMoodShots is global module state shared with v1, so WorryShopV2 sets the UNION of v1's ids (S17/S21 whisper, S25–S27 golden) and v2's — v1 renders identically.
- TSC: `npx tsc --noEmit` PASS (after adding "chunks" to tsconfig exclude — the v1 render's binary video chunks are named chunk-N.ts and tsc tried to compile them; all 140 pre-existing errors were in chunks/, zero in src/). `npx remotion bundle` PASS.
- STILLS RENDER (running): one `remotion render` process, WorryShopV2 (30 fps), --frames=97,246,356,493,662,856,1047,1194,1293,1389,1534,1663,1778,1905,2022,2169 (the 16 mid-beat frames), --gl=swangle + Chrome for Testing 158 flags, --concurrency=1, via scripts/gpu_lock.py. Output out/stills-v2/stills.mp4, then ffmpeg-extract to beat-00.png … beat-15.png. Log: out/stills-v2/render.log.

## V2 — STILLS ROUND 1: VERIFIED BY EYE (2026-11-28 ~16:25) — 6 PASS, 10 FAIL
- RENDER 1: exit 0 in 728 s. One process, --frames list to out/stills-v2/frames (the
  first attempt with an .mp4 output failed: Remotion treats a --frames list as an
  image sequence and refuses an .mp4 extension). Copied to out/stills-v2/beat-00.png
  … beat-15.png (all 1080x1920). Log: out/stills-v2/render.log.
- PASS (with nits): B00 hook (worried face, cloud, readable sign; nit: no foreground
  jar+tag), B01 (TEST paper readable, bigger cloud; nit: caption touches the paper's
  TEST header), B05 (seller worried + hero laughing; nit: hero's head cropped at the
  right edge), B08 (tag large + readable, orange jar, arm reaching; nits: arm is a
  cropped stub, caption overlaps the tag's lower border), B13 (small cloud, gentle
  smile, jar in hand; nit: jar very large in the foreground), B14 (B- card clearly
  readable, calm face, night room).
- FAIL: B02 (back of his head at the edge, giant arm, cloud not reading as flowing,
  jar already shows an orange orb before the worry goes in), B03 (coins read as
  scattered on the floor not in a palm, arm hides some, washed-out pale), B04 (ball
  is a giant pink blob blocking him, paper covers his face), B06 (mother cropped at
  the left edge, boy absent — he only appears in B06b, the still is in B06a), B07
  (shocked face good but the 20 COINS tag not visible), B09 (the FRIEND parked at
  (3.0, 2.5) blocks the counter camera; sister/seller only slivers at the edges),
  B10 twist (sister out of frame right, only the hero's cropped face; they stand
  1.35 m apart and she faces away from the camera), B11 (both characters out of
  frame, mostly empty floor), B12 (twenty coins run off the top/bottom edges, no
  hand, washed-out pale), B15 (sister's BACK again — the exact v1 failure — hero
  out of frame, no coins).
- ROOT CAUSES (all measured from the frames, not guessed):
  1. PARK_FRIEND and PARK_SISTER were (3.0, 2.5) — right in the counter cameras'
     line of sight. The big blue-headed character blocking B06/B09 is the FRIEND,
     not the mother.
  2. Two-character shots put the characters too far apart for the fov/distance and
     facing each other, so one always faced away from the south camera (B10/B11/B15).
  3. The 0.11/s push-in magnifies foreground props (B04 ball/paper, B13 jar) and
     pushes edge characters out of frame.
  4. payCoins rendered TWENTY coins for the sister's payment — she pays SIX.
  5. The counter register sits at world (3.48, 0.98, 1.42) — the south end — and
     covers the near coins in the B12 macro. The 20-coin rows are 2.0 m long.
  6. The jar blob was visible (glow 0.7) before the worry ever flowed in.
- FIXES (round 2, all in src/worry2/): parks moved to (5.5, 4.5) (south-east corner,
  out of every shop camera); B09c/B10/B11 hero + sister stand close together
  (0.35, 1.2) / (1.2, 1.2), both facing south (yaw 0.2) with heads turned toward
  each other; B15b/B15c sister yaw -1.95 -> 0.2 (faces the camera); B06 boy present
  in B06a at (1.5, 1.3); mother/boy/sister get headYaw glances toward the south
  camera (v1's proven fix); B02b camera moved south-east; B03b is now a COUNTER
  macro (ten coins in two rows of five on the counter, his open hand beside them —
  the palm macro hid coins behind his own arm, same failure as v1); B04 ball/paper
  moved to his left, camera pulled back, push 0.04; B05b/B06a/B06b/B07/B10/B11/B12a/
  B13/B15b cameras pulled back/widened with small pushes; B07 hero moved right of
  the tag, left arm lowered; B08 face 0.42 (tag clear of the caption); B12a coins
  s=0.8 centred z=0.45 (clear of the register); payCoins now n=6, buyBackCoins n=20;
  jar blob 0 until the cloud flows in (ramps 0->1 over 11.3–12.6 s); cloudFlow1
  12.9 -> 12.6; coins deeper gold (#f2b705, rough 0.4); tag 0.5 -> 0.6 m wide.
- tsc + bundle PASS after the fixes. RE-RENDER 2 (same 16 frames, one process):
  running, log out/stills-v2/render2.log.

## V2 — STILLS ROUND 2: VERIFIED BY EYE (2026-11-28 ~17:00) — 14 PASS, 2 FAIL
- RENDER 2: exit 0 in 761 s, same 16 frames, log out/stills-v2/render2.log.
  beat-00.png … beat-15.png overwritten with the round-2 frames.
- PASS: B00 (unchanged), B01 (unchanged), B02 (face visible three-quarter, cloud
  above his head flowing down, jar with orb forming; nits: jar glass nearly
  invisible so the orb reads as floating, caption mid-pop washed out), B04
  (laughing, TEST paper tossed aside readable, ball a normal size; nit: ball
  half-hidden behind his leg), B05 (both faces fully in frame now, seller worried
  + hero laughing; nit: hero's right arm at the frame edge), B06 (tired mother +
  scared boy both in frame, faces visible, sign readable; nits: seller out of
  frame, mother's coins only partly visible at the counter edge), B07 (shocked
  face + 20 COINS tag both large and readable; nits: hero off-centre right,
  podium fills the bottom-left, sign cropped at top), B08 (tag bigger + fully
  readable, caption now clear below it, arm reaching for the orange jar; nit:
  arm is a cropped stub), B10 TWIST (both faces front, cloud above HER head,
  sign readable; nit: hero's left arm at the frame edge), B11 (determined hero +
  sad sister with tear + cloud above her + his arm reaching; nit: jar hidden
  behind his reaching arm), B12 (all twenty coins countable in two rows of ten;
  nit: neither hand visible), B13 (small cloud, gentle smile, jar in hand; nit:
  jar still large in the foreground), B14 (unchanged, byte-identical), B15 (both
  faces front, calm, sitting together, coins visible in her hand; nit: coins
  small, partly behind the caption).
- FAIL: B03 (ten coins countable in two rows of five, but the hero's hand is out
  of frame left — measured: his hand is at (2.79, 0.82, 1.24), ~20° off-axis from
  the camera), B09 (counter dominates, sister + seller only slivers at the
  edges, the register hides most of her six coins; the seller's face sits below
  the counter top from a low south camera).
- ROUND 3 FIXES: B03b camera re-centred between his hand and the coins
  (pos [3.1, 2.6, 2.8], fov 52, subj [3.1, 0.95, 0.95]); B09b camera moved to the
  SOUTH-EAST and elevated (pos [4.8, 2.2, 4.6], fov 62, subj [3.2, 0.9, 1.1],
  push 0.05) so the seller's face clears the counter top; her six payment coins
  moved to the counter's south-west corner ([3.1, 0.99, 1.2], clear of the
  register); her left arm raised (0.3 -> 0.7) so the jar she holds stays in frame.
  Hand positions verified by a script (esbuild + node, /tmp/handpos.ts) before
  choosing the cameras: B03b hand (2.79, 0.82, 1.24), B09b sister face
  (2.60, 0.87, 1.50), seller face (4.09, 0.86, 0.80).
- tsc + bundle PASS after the round-3 fixes. RE-RENDER 3 (frames 493 + 1389
  only, one process): running, log out/stills-v2/render3.log.

## V2 — STILLS ROUND 3: VERIFIED BY EYE (2026-11-28 ~17:16) — B03 PASS (nit), B09 STILL FAIL
- RENDER 3: exit 0 in 738 s, frames 493 + 1389 only, log out/stills-v2/render3.log.
- B03: PASS with nit — ten coins countable in two rows of five, and the hero's
  arm is now in frame at the left, reaching toward the coins. The arm is large
  in the foreground and the palm itself is not distinct — a limit of the blocky
  rig (the hand is just the end of the arm box), not the framing. The mute test
  (count ten coins) passes.
- B09: STILL FAIL — the sister is now fully in frame (smiling, face turned to
  the camera), the six payment coins are on the counter in two rows of three
  and countable, the sign and shelves read. But the SELLER's face is not
  visible: he faces west (toward the counter) while the camera is south-east,
  so the frame shows the back of his purple head. The storyboard requires his
  face in this beat.
- ROUND 4 FIX: the seller gets a headYaw glance (+0.9, v1's proven fix) during
  the three handover shots (B03a, B09b, B12a) so he looks up toward the
  customer and the south camera while taking a payment. Only Beat 9's still is
  affected (B03b/B12a stills are not in those shots). RE-RENDER 4 (frame 1389
  only): running, log out/stills-v2/render4.log.

## V2 — STILLS ROUND 4: FINAL — 16/16 PASS (2026-11-28 ~17:32)
- RENDER 4: exit 0 in 775 s, frame 1389 only, log out/stills-v2/render4.log.
- B09: PASS — the seller's face is now visible (turned toward the camera,
  gold-rimmed glass + smile, three-quarter), the sister is smiling at the
  counter, her six coins are on the counter between them in two rows. Nits:
  only one of his glasses clearly reads, the jar in her hand is not clearly
  visible (hidden behind the counter edge), the coins sit partly behind the
  register.
- FINAL VERDICTS (all 16, judged by eye against STORYBOARD-V2.md mute tests):
  B00 PASS, B01 PASS, B02 PASS (nits), B03 PASS (nit), B04 PASS, B05 PASS,
  B06 PASS (nits), B07 PASS, B08 PASS, B09 PASS (nits), B10 PASS, B11 PASS
  (nit), B12 PASS (nit), B13 PASS (nit), B14 PASS, B15 PASS (nit).
  No still is reported as a pass that fails its mute test or NEVER rules.
- DELIVERABLES: out/stills-v2/beat-00.png … beat-15.png (1080x1920 PNG, one
  per beat, mid-beat times 3.22 / 8.20 / 11.87 / 16.43 / 22.06 / 28.55 / 34.89 /
  39.80 / 43.11 / 46.31 / 51.14 / 55.42 / 59.27 / 63.50 / 67.39 / 72.31 s).
  Voice: vo/voice-v2.wav, 75.15 s, 190.8 wpm, 239/239 words (timings
  vo/timings-v2.json). Code: src/worry2/*, tsc + bundle PASS. v1 untouched
  (only Root.tsx compositions + tsconfig chunks-exclude changed). NOT done:
  full video render, GitHub push, music bed (licence still unconfirmed).

## V2 — MUSIC BED (licence verified 2026-11-28) + RENDER (dispatched 2026-11-28)
- MUSIC GATE PASSED. Track: **"Feeling Happy" by Ahjay Stelino** (Mixkit).
  File: music/feeling-happy-ahjay-stelino.mp3, 147.94 s, 256 kbps, 44.1 kHz
  stereo, mean −15.9 dB, even throughout, gentle intro (−16.5 dB first 5 s).
  Direct URL: https://assets.mixkit.co/music/5/5.mp3 (from Mixkit's own
  track metadata on https://mixkit.co/free-stock-music/children/).
  Licence: **Mixkit Stock Music Free License**
  (https://mixkit.co/license/#musicFree) — free for commercial and
  non-commercial projects on any web/social platform incl. YouTube videos,
  podcasts, social video posts, online ads; attribution appreciated but NOT
  required; forbidden: CDs/DVDs, TV/radio, video games, remixing into
  music-only tracks, claiming as own, registering on rights systems. Our use
  (bed under narration in a social video) is in the Allowed list. Full
  record: music/LICENSE.md. Backup (same licence): "Playful" by Ahjay
  Stelino, music/playful-ahjay-stelino.mp3, 150.52 s.
  Rejected along the way: Pixabay "Happy Kids" by cintermon (licence fine,
  but the track is Content ID registered, and pixabay.com is blocked for
  page reads here so the download URL could not be obtained cleanly).
- RENDER: v2 composition WorryShopV2Sub = 2256 frames × SUB 4 = **9024
  sub-frames** (75.2 s). 9024 is NOT divisible by 20, so the workflow is now
  **24 chunks × 376 sub-frames** (matrix 0–23, FRAMES_PER_CHUNK 376,
  defaults composition WorryShopV2Sub / total 9024 / chunks 24 / version v2,
  VOICE vo/voice-v2.wav). Combine script defaults updated to match
  (9024/376/v2/vo/voice-v2.wav); the fixed concat-demuxer combine is
  untouched. Estimated ~24 × ~110 min ≈ 2,600 runner minutes, free on the
  public repo. `.gitignore` now covers chunks/ (v1's chunks were untracked
  and must never be committed).
- COMMITTED for the render: src/worry2/*, STORYBOARD-V2.md, vo/voice-v2.wav,
  music/ (bed + LICENSE.md + backup), updated workflow + combine script +
  Root.tsx + tsconfig + .gitignore + this file. v1 files untouched.
- RUN DISPATCHED 2026-11-28 ~17:52 UTC: commit dd088e0 pushed to main,
  workflow run **46172818469** (WorryShopV2Sub, 9024 sub-frames, 24 chunks,
  version v2). At dispatch +2 min: 8 chunk jobs in progress, 16 queued.
  Expected ~2 h wall clock. Monitor: background poll loop, log
  /tmp/v2run-monitor.log.
- RUN RESULT (18:43 UTC, ~52 min wall): **24/24 chunk jobs SUCCEEDED**,
  **combine job FAILED** — same shape as v1 run 1, different cause.
  - Step 1 (concat demuxer join) SUCCEEDED on the runner — the 7fe2840 fix
    works. All 24 chunk artifacts downloaded locally and ffprobe-verified:
    1080x1920, 120 fps, 3.133333 s = 376 sub-frames each, 9024 total.
  - Step 2 (tmix + voice mux) FAILED: `No such filter: 'tmix'` — the
    Remotion-bundled ffmpeg n7.1 is a MINIMAL build without the tmix filter
    (the parser mis-reports it as a filter-syntax error near the select
    expression). Reproduced locally: bundled n7.1 fails on every tmix
    spelling; system ffmpeg 8.1.2 passes the same filter. The v1 local
    combine had used the system ffmpeg; the script preferred bundled.
  - FIX (committed): combine-chunks.mjs now probes each ffmpeg candidate
    with `-filters` and takes the first one that lists tmix (system ffmpeg
    first, bundled as fallback); clear error if none has it. Verified
    locally: script picks system ffmpeg and completes.
  - LOCAL FINISH (v1 method): fixed script run locally on the 24 downloaded
    chunks -> out/worry-shop-v2-sub.mp4 (120 fps join) -> tmix + voice mux
    -> out/worry-shop-v2-voice.mp4 (75.15 s). Then music mixed in (below).
- FINISH + MUSIC MIX: voice (integrated −25.64 LUFS, TP −5.40) + "Feeling
  Happy" bed (first 75.15 s, 1 s fade-in, 2 s fade-out, gain −34.18 dB so
  the bed sits ~22 dB under the voice) -> loudnorm I=-14:TP=-1.5:LRA=11.
  FINAL: out/worry-shop-v2.mp4, 56.2 MB, 1080x1920, 30 fps, H.264 + AAC,
  75.13 s. Measured loudness: integrated **−15.09 LUFS**, true peak
  **−1.24 dBTP**, LRA 2.30 (target about −14 / −1; TP inside spec,
  integrated 1.1 LUFS under — single-pass loudnorm undershoot, accepted).
  Bed check: in the 59.2–60.0 s voice pause the mix reads −35.7 dB mean
  (bed audible) vs −91.0 dB in the voice-only file (silence); voice moments
  read −14.5 dB mean — bed ~21 dB under the voice, no clipping.
- VERIFIED BY EYE + EAR (2026-11-28 ~19:00, 8 frames from the finished
  video, decode clean, zero errors): hook 0 s + 3 s (worried face, cloud,
  full sign, caption "in this"/"whatever" readable, safe zone) PASS; Beat 3
  16 s (ten coins, two rows of five, countable) PASS; Beat 9 48 s (hero
  shock + sister smiling, jar at right edge — nit: jar half out of frame,
  sign cropped at left) PASS with nit; twist 51 s (both faces front, cloud
  above HER head) PASS; Beat 12 60 s (twenty coins two rows of ten, seller
  face visible) PASS with nit (one coin partly behind register); Beat 14
  67 s ("B-" card clearly readable, shirt stays yellow) PASS; ending 74 s
  (both faces front, jar on sill with MY PLANET tag, planet in window)
  PASS with nit (coins in her hand not clear in this exact frame).
  Captions readable in every sampled frame, centred y≈1400–1500 (safe
  zone). Duration 75.13 s, all 16 beats present, first word 0.00 s, last
  word ends 74.12 s, longest voice pause 1.34 s (scripted beat gap).
- DELIVERED: ~/workspace/your_files/worry-shop-v2.mp4 (56.2 MB). Master:
  out/worry-shop-v2.mp4. Intermediates kept: out/worry-shop-v2-sub.mp4
  (120 fps join), out/worry-shop-v2-voice.mp4 (voice-only), chunks-v2/
  (24 downloaded chunk artifacts), chunks-v2-flat/.
