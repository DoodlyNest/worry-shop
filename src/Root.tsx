import React from "react";
import { Composition } from "remotion";
import { BLOCKY_FRAMES, BlockyTest } from "./blocky/BlockyTest";
import { SUB } from "./engine/core/frame";
import { WORRY_FRAMES, WorryShop } from "./worry/WorryShop";
import { WORRY2_FRAMES, WorryShopV2 } from "./worry2/WorryShopV2";

// BlockyTest: the 10 s example Short at 30 fps (sharp, for stills and look-dev).
// BlockyTestSub: the same at SUB x fps for motion blur; render.sh averages every SUB sub-frames with ffmpeg tmix.
// WorryShop / WorryShopSub: The Worry Shop (36 s, 27 shots, voiced) — the same pair at 30 / 120 fps.
// The GitHub Actions workflow (.github/workflows/render.yml) renders WorryShopSub: 4320 sub-frames in 20 chunks.
// WorryShopV2 / WorryShopV2Sub: The Worry Shop v2 (75.15 s, 28 shots, voiced, 239 words at ~191 wpm) — v1 untouched.
export const Root: React.FC = () => (
  <>
    <Composition id="BlockyTest" component={BlockyTest} durationInFrames={BLOCKY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="BlockyTestSub" component={BlockyTest} durationInFrames={BLOCKY_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="WorryShop" component={WorryShop} durationInFrames={WORRY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="WorryShopSub" component={WorryShop} durationInFrames={WORRY_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="WorryShopV2" component={WorryShopV2} durationInFrames={WORRY2_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="WorryShopV2Sub" component={WorryShopV2} durationInFrames={WORRY2_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
  </>
);
