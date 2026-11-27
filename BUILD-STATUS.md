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
