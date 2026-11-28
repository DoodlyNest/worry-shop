// WorryShopV2: 75.15 s, 28 shots, voiced (75.15 s narration at ~191 wpm).
// WorryShopV2Sub renders SUB sub-frames per output frame for motion blur
// (average with ffmpeg tmix, render.sh / scripts/combine-chunks.mjs). The
// shot is chosen by the OUTPUT frame, time by the sub-frame; captions are
// keyed to the output frame so the text stays sharp.
//
// MOODS: v2 uses NO whisper mood anywhere — warm light only, so the hero's
// yellow shirt stays yellow (v1's whisper light turned it green). The golden
// ending covers the last four room shots. setMoodShots is GLOBAL module
// state shared with v1, so this component sets the UNION of v1's ids and
// v2's ids (v1's S17/S21 whisper and S25–S27 golden are preserved verbatim);
// it is called in the component body so it applies on every v2 render,
// whatever the module import order is.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { subFrame, SUB, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { makeChunks } from "../engine/core/captions";
import { moodFor, setMoodShots } from "../library/mood";
import { Room } from "../library/sets";
import { Card, Jar } from "../library/props";
import { PopCaptions } from "../library/PopCaptions";
import { WORDS2 } from "./words2.gen";
import {
  ballPos2, blinkHero2, blinkSeller2, blinkSister2, boyActor2,
  friendActor2, heroActor2, heroCloud2, jarPos2, motherActor2, paperPos2, poseHero2,
  poseSister2, sellerActor2, sisterActor2, sisterCloud2, T2, TOTAL_FRAMES,
} from "./worry2Motion";
import { camOf2, FPS, SHOTS2, shotIndexAt2 } from "./worry2Plan";
import { CoinRows, OpenBook, PocketFlaps, ReachHand, ShopSet2, TestPaper } from "./worry2Set";
import { Ball, WorryBlob, WorryCloud } from "../worry/worrySet";

export const WORRY2_FRAMES = TOTAL_FRAMES; // 2256 (75.2 s at 30 fps)

// no whisper anywhere in v2 (warm light only); golden ending for the last four room shots
const MOOD_WHISPER = ["S17", "S21"]; // v1's — preserved verbatim, do not drop
const MOOD_ENDING = ["S25", "S26", "S27", "B14b", "B15a", "B15b", "B15c"]; // v1's + v2's
const CHUNKS2 = makeChunks(WORDS2, 75.15);

export const WorryShopV2: React.FC<{ sub?: boolean; at?: number }> = ({ sub = false, at }) => {
  const g = useCurrentFrame();
  const f = at !== undefined ? at : g;
  const fontsReady = useFonts();
  const n0 = sub ? Math.floor(f / SUB) : f;
  // 45 deg shutter in the hook B00 (close faces near the lens showed stacked copies at wider shutters)
  const sid = SHOTS2[shotIndexAt2(n0)].id;
  const shutter = sid === "B00" ? 0.125 : 0.35;
  const { n, fp } = sub ? subFrame(f, SUB, shutter) : { n: f, fp: f };
  const t = fp / FPS;
  const shot = SHOTS2[shotIndexAt2(n)];
  const cam = camOf2(shot, t);
  const inRoom = n >= Math.round(T2.B14a * FPS);
  setMoodShots(MOOD_WHISPER, MOOD_ENDING);
  const mood = moodFor(inRoom ? "home" : "store", shot.id, camOf2(shot, shot.a));

  const hero = heroActor2(t);
  const sister = sisterActor2(t);
  const seller = sellerActor2(t);
  const friend = friendActor2(t);
  const mother = motherActor2(t);
  const boy = boyActor2(t);
  // held props, by story beat (the hero jar itself is tracked by jarPos2, not held)
  const heroHeld =
    t >= T2.B01 && t < T2.B02a ? { side: "R" as const, node: <TestPaper /> } :
    t >= T2.B14b && t < T2.B15a ? { side: "R" as const, node: <Card text="B-" /> } : undefined;
  const sisterHeld =
    t >= T2.B09b && t < 46.22 ? { side: "R" as const, node: <CoinRows n={6} rows={2} s={0.7} /> } :
    t >= T2.B15a ? { side: "R" as const, node: <CoinRows n={6} rows={2} s={0.7} /> } : undefined;
  const sellerHeld = t >= T2.B03a && t < T2.B03b ? { side: "R" as const, node: <CoinRows n={10} rows={2} s={0.8} /> } : undefined;
  const motherHeld = t >= T2.B06a && t < 35.06 ? { side: "R" as const, node: <CoinRows n={6} rows={2} s={0.7} /> } : undefined;
  const boyHeld = t >= T2.B06b && t < 36.72 ? { side: "R" as const, node: <CoinRows n={6} rows={2} s={0.7} /> } : undefined;

  const ball = ballPos2(t);
  const paper = paperPos2(t);
  // the worry clouds: the hero's (B00–B02b, then small and faint in B13) and the sister's (B10–B11)
  const heroCloud = heroCloud2(t);
  const sisterCloud = sisterCloud2(t);
  // the jar the mother / scared boy buy (B06): a DIFFERENT jar on the counter, not the hero jar
  const counterJar = t >= T2.B06a && t < T2.B07;
  // the ten coins he counts (B03b): two rows of five on the counter, his open hand beside them
  const saleCoins = t >= T2.B03b && t < T2.B03c;
  // her payment (B09b, from "She paid"): SIX coins — she pays six, not twenty
  const payCoins = t >= 46.22 && t < T2.B09c;
  // his buy-back (B12a): TWENTY coins, two rows of ten, shrunk and shifted
  // north so the register at the counter's south end never covers them
  const buyBackCoins = t >= T2.B12a && t < T2.B12b;

  if (!fontsReady) return <AbsoluteFill style={{ background: "#160f48" }} />;
  return (
    <AbsoluteFill style={{ background: "#160f48" }}>
      <View mood={mood} cam={cam} t={t} blur={shot.blur} focus={cam.look}>
        {inRoom ? (
          <Room t={t} earth={<WorryBlob r={0.06} color="#ff8a2a" glow={0.5} cy={0} />} jarGlow={0.5} />
        ) : (
          <ShopSet2 t={t} heroJarP={jarPos2(t)} />
        )}
        {heroCloud ? <WorryCloud p={heroCloud.p} s={heroCloud.s} t={t} /> : null}
        {sisterCloud ? <WorryCloud p={sisterCloud.p} s={sisterCloud.s * 0.85} t={t} /> : null}
        {ball ? <Ball p={ball} /> : null}
        {paper ? (
          <group position={paper}>
            <TestPaper />
          </group>
        ) : null}
        {counterJar ? (
          <group position={[3.3, 0.98, 0.8]}>
            <Jar label={false}>
              <WorryBlob r={0.075} color="#b48cf0" glow={1.2} />
            </Jar>
          </group>
        ) : null}
        {saleCoins ? (
          <group position={[3.4, 0.99, 0.6]} rotation={[0, Math.PI / 2, 0]}>
            <CoinRows n={10} rows={2} />
          </group>
        ) : null}
        {payCoins ? (
          <group position={[3.1, 0.99, 1.2]} rotation={[0, Math.PI / 2, 0]}>
            <CoinRows n={6} rows={2} />
          </group>
        ) : null}
        {buyBackCoins ? (
          <group position={[3.4, 0.99, 0.45]} rotation={[0, Math.PI / 2, 0]}>
            <CoinRows n={20} rows={2} s={0.8} />
          </group>
        ) : null}
        {t >= T2.B08 && t < T2.B09a ? <ReachHand p={[-1.1, 0.85, -3.0]} yaw={Math.PI} /> : null}
        {t >= T2.B12b && t < T2.B13 ? <PocketFlaps x={poseHero2(t).x} y={poseHero2(t).y} z={poseHero2(t).z} yaw={poseHero2(t).yaw} s={1} /> : null}
        {t >= T2.B14a && t < T2.B14b ? <OpenBook p={[1.95, 0.78, 0.6]} yaw={0.3} /> : null}
        <Blocky pose={hero.pose} look={hero.look} emotion={hero.emotion} blink={blinkHero2(t)} held={heroHeld} scale={1} />
        <Blocky pose={sister.pose} look={sister.look} emotion={sister.emotion} blink={blinkSister2(t)} held={sisterHeld} scale={0.7} />
        <Blocky pose={seller.pose} look={seller.look} emotion={seller.emotion} blink={blinkSeller2(t)} held={sellerHeld} scale={0.7} />
        <Blocky pose={friend.pose} look={friend.look} emotion={friend.emotion} scale={0.9} />
        <Blocky pose={mother.pose} look={mother.look} emotion={mother.emotion} held={motherHeld} scale={1.05} />
        <Blocky pose={boy.pose} look={boy.look} emotion={boy.emotion} held={boyHeld} scale={0.85} />
        <Blob p={[poseHero2(t).x, 0, poseHero2(t).z]} sx={0.9} sz={0.7} op={0.5} />
        <Blob p={[poseSister2(t).x, 0, poseSister2(t).z]} sx={0.65} sz={0.5} op={0.5} />
        <Blob p={[seller.pose.x, 0, seller.pose.z]} sx={0.65} sz={0.5} op={0.5} />
        <Blob p={[friend.pose.x, 0, friend.pose.z]} sx={0.65} sz={0.5} op={0.5} />
        <Blob p={[mother.pose.x, 0, mother.pose.z]} sx={0.7} sz={0.55} op={0.5} />
        <Blob p={[boy.pose.x, 0, boy.pose.z]} sx={0.6} sz={0.45} op={0.5} />
      </View>
      <PopCaptions chunks={CHUNKS2} t={n / FPS} until={74.47} />
    </AbsoluteFill>
  );
};
