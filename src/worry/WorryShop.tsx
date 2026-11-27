// WorryShop: 36 s, 27 shots, voiced (35.98 s narration). WorryShopSub renders
// SUB sub-frames per output frame for motion blur (average with ffmpeg tmix,
// render.sh / scripts/combine-chunks.mjs). The shot is chosen by the OUTPUT
// frame, time by the sub-frame; captions are keyed to the output frame so the
// text stays sharp.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { subFrame, SUB, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { makeChunks } from "../engine/core/captions";
import { moodFor, setMoodShots } from "../library/mood";
import { Room } from "../library/sets";
import { Card } from "../library/props";
import { PopCaptions } from "../library/PopCaptions";
import { WORDS } from "./words.gen";
import {
  ballPos, blinkHero, blinkSeller, blinkSister, faceHero, faceSister,
  heroActor, jarPos, paperPos, poseHero, poseSister,
  sellerActor, sisterActor, T,
} from "./worryMotion";
import { camOf, FPS, SHOTS, shotIndexAt } from "./worryPlan";
import { Ball, Coins, CoinStack, PaperPlane, ShopSet, WorryBlob, WorryCloud } from "./worrySet";

export const WORRY_FRAMES = 1080; // 36 s at 30 fps

// whisper (darker, warm) for the two sad beats; golden ending for the last three room shots
setMoodShots(["S17", "S21"], ["S25", "S26", "S27"]);
const CHUNKS = makeChunks(WORDS, 36);

export const WorryShop: React.FC<{ sub?: boolean; at?: number }> = ({ sub = false, at }) => {
  const g = useCurrentFrame();
  const f = at !== undefined ? at : g;
  const fontsReady = useFonts();
  const n0 = sub ? Math.floor(f / SUB) : f;
  // 45 deg shutter in the hook S01 (close faces near the lens showed stacked copies at wider shutters)
  const sid = SHOTS[shotIndexAt(n0)].id;
  const shutter = sid === "S01" ? 0.125 : 0.35;
  const { n, fp } = sub ? subFrame(f, SUB, shutter) : { n: f, fp: f };
  const t = fp / FPS;
  const shot = SHOTS[shotIndexAt(n)];
  const cam = camOf(shot, t);
  const inRoom = n >= Math.round(T.S23 * FPS);
  const mood = moodFor(inRoom ? "home" : "store", shot.id, camOf(shot, shot.a));

  const hero = heroActor(t);
  const sister = sisterActor(t);
  const seller = sellerActor(t);
  // held props, by story beat (the hero jar itself is tracked by jarPos, not held)
  const heroHeld =
    t >= T.S03 && t < T.worryIn ? { side: "R" as const, node: <WorryBlob r={0.07} color="#4a2a6a" glow={0.9} cy={0.08} /> } :
    t >= T.S08 && t < T.S09 ? { side: "R" as const, node: <Coins n={6} /> } :
    t >= T.S24 && t < T.S25 ? { side: "R" as const, node: <Card text="A+" /> } : undefined;
  const sisterHeld =
    t >= T.S14 && t < T.paid ? { side: "R" as const, node: <Coins n={4} s={0.8} /> } :
    t >= T.S25 ? { side: "R" as const, node: <Coins n={6} s={0.8} /> } : undefined;
  const sellerHeld = t >= T.S07 && t < T.S08 ? { side: "R" as const, node: <Coins n={6} s={0.8} /> } : undefined;

  const ball = ballPos(t);
  const paper = paperPos(t);
  // the worry cloud over a head: hero's big worry (S04), then the sister's (S16–S17)
  const heroCloud = t >= T.S04 && t < T.S05 ? Math.min(1, (t - T.S04) / 0.3) * (1 - Math.max(0, (t - 5.3) / (T.S05 - 5.3))) : 0;
  const sisterCloud = t >= 20.68 && t < T.S18 ? Math.min(1, (t - 20.68) / 0.4) * (1 - Math.max(0, (t - 22.3) / (T.S18 - 22.3))) : 0;

  if (!fontsReady) return <AbsoluteFill style={{ background: "#160f48" }} />;
  return (
    <AbsoluteFill style={{ background: "#160f48" }}>
      <View mood={mood} cam={cam} t={t} blur={shot.blur} focus={cam.look}>
        {inRoom ? (
          <Room t={t} earth={<WorryBlob r={0.09} color="#ff8a2a" glow={0.5} cy={0} />} jarGlow={0.5} />
        ) : (
          <ShopSet t={t} heroJarP={jarPos(t)} />
        )}
        {heroCloud > 0.01 ? <WorryCloud p={[faceHero(t)[0], faceHero(t)[1] + 0.48, faceHero(t)[2]]} s={heroCloud} t={t} /> : null}
        {sisterCloud > 0.01 ? <WorryCloud p={[faceSister(t)[0], faceSister(t)[1] + 0.38, faceSister(t)[2]]} s={sisterCloud * 0.85} t={t} /> : null}
        {ball ? <Ball p={ball} /> : null}
        {paper ? <PaperPlane p={paper} t={t} /> : null}
        {t >= T.S20 && t < T.S21 ? <CoinStack p={[2.85, 0.98, 0.8]} /> : null}
        <Blocky pose={hero.pose} look={hero.look} emotion={hero.emotion} blink={blinkHero(t)} held={heroHeld} scale={1} />
        <Blocky pose={sister.pose} look={sister.look} emotion={sister.emotion} blink={blinkSister(t)} held={sisterHeld} scale={0.7} />
        <Blocky pose={seller.pose} look={seller.look} emotion={seller.emotion} blink={blinkSeller(t)} held={sellerHeld} scale={0.7} />
        <Blob p={[poseHero(t).x, 0, poseHero(t).z]} sx={0.9} sz={0.7} op={0.5} />
        <Blob p={[poseSister(t).x, 0, poseSister(t).z]} sx={0.65} sz={0.5} op={0.5} />
        <Blob p={[seller.pose.x, 0, seller.pose.z]} sx={0.65} sz={0.5} op={0.5} />
      </View>
      <PopCaptions chunks={CHUNKS} t={n / FPS} until={35.6} />
    </AbsoluteFill>
  );
};
