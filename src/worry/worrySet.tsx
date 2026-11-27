// The Worry Shop set: a shop interior built from the library pieces (shelves,
// counter, neon signs, jars) — no planets here, the goods are glowing worry
// jars. Plus the small story props: the worry blob, gold coins, ball, paper.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Counter, Jar, NeonSign, Podium, ShelfUnit, Tag, HoloTag } from "../library/props";
import { jarBlobScale, jarGlow, SHOP, T } from "./worryMotion";

const B: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number }> = ({ s, p, c, r, rough = 0.6, e }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], Math.min(0.02, s[0] / 3, s[1] / 3, s[2] / 3))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={r} castShadow receiveShadow />
);

const floorTex = () => {
  const t = canvasTexture("worryFloor", 256, 256, (g, W) => {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        g.fillStyle = (i + j) % 2 ? "#e8d8ff" : "#b9a0e8";
        g.fillRect((i * W) / 2, (j * W) / 2, W / 2, W / 2);
      }
    g.strokeStyle = "rgba(60,40,120,0.3)";
    g.lineWidth = 3;
    g.strokeRect(0, 0, W, W);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(12, 10);
  return t;
};

// ------------------------------------------------------------------ the worry blob (the thing inside a jar)
export const WorryBlob: React.FC<{ r?: number; color?: string; glow?: number; cy?: number }> = ({ r = 0.09, color = "#ff8a2a", glow = 1.6, cy = 0.17 }) => (
  <group>
    <mesh geometry={geoOf("worryBlob", () => new THREE.IcosahedronGeometry(r, 3))} material={plastic(color, { rough: 0.3, emissive: color, ei: glow })} position={[0, cy, 0]} castShadow />
    <mesh geometry={geoOf("worryCore", () => new THREE.IcosahedronGeometry(r * 0.55, 2))} material={plastic("#fff2c8", { rough: 0.2, emissive: "#fff2c8", ei: glow * 1.4 })} position={[0, cy, 0]} />
  </group>
);
/** a worry cloud hovering over a head (dark, heavy): the visible worry */
export const WorryCloud: React.FC<{ p: V3; s?: number; t?: number }> = ({ p, s = 1, t = 0 }) => (
  <group position={p} scale={s}>
    <mesh geometry={geoOf("cloud1", () => new THREE.IcosahedronGeometry(0.16, 2))} material={plastic("#4a2a6a", { rough: 0.7, emissive: "#7a4ae0", ei: 0.7 })} position={[0, 0, 0]} />
    <mesh geometry={geoOf("cloud2", () => new THREE.IcosahedronGeometry(0.11, 2))} material={plastic("#3a2060", { rough: 0.7, emissive: "#6a3ad0", ei: 0.6 })} position={[0.14, -0.04, 0.03]} />
    <mesh geometry={geoOf("cloud3", () => new THREE.IcosahedronGeometry(0.09, 2))} material={plastic("#5a3490", { rough: 0.7, emissive: "#8a5ae0", ei: 0.6 })} position={[-0.13, -0.05, -0.02]} />
    <mesh geometry={geoOf("cloudBolt", () => new THREE.ConeGeometry(0.03, 0.12 + 0.02 * Math.sin(t * 6), 6))} material={plastic("#ffd23a", { emissive: "#ffd23a", ei: 2 })} position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0.2]} />
  </group>
);

// ------------------------------------------------------------------ gold coins
export const Coins: React.FC<{ n?: number; s?: number }> = ({ n = 6, s = 1 }) => (
  <group scale={s}>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} geometry={geoOf("coin", () => new THREE.CylinderGeometry(0.085, 0.085, 0.018, 20))} material={plastic("#ffd23a", { rough: 0.25, emissive: "#ff9a2a", ei: 0.35 })} position={[(i % 2 ? 0.02 : -0.015) * (i % 3), i * 0.02, (i % 2 ? -0.01 : 0.02) * (i % 3)]} rotation={[0, i * 0.7, 0]} castShadow />
    ))}
  </group>
);
/** a stack of twenty coins on the counter (the buy-back price) */
export const CoinStack: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    {[0, 1, 2].map((col) => (
      <group key={col} position={[(col - 1) * 0.22, 0, (col % 2 ? 0.08 : -0.06)]}>
        {Array.from({ length: col === 1 ? 8 : 6 }, (_, i) => (
          <mesh key={i} geometry={geoOf("coin", () => new THREE.CylinderGeometry(0.085, 0.085, 0.018, 20))} material={plastic("#ffd23a", { rough: 0.25, emissive: "#ff9a2a", ei: 0.35 })} position={[0, 0.01 + i * 0.02, 0]} castShadow />
        ))}
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ play props (S10)
/** the ball he kicks while playing */
export const Ball: React.FC<{ p: V3 }> = ({ p }) => (
  <mesh geometry={geoOf("playBall", () => new THREE.IcosahedronGeometry(0.16, 3))} material={plastic("#ff5aa0", { rough: 0.35 })} position={p} castShadow />
);
/** the test paper he tosses up laughing */
export const PaperPlane: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <mesh geometry={geoOf("testPaper", () => new THREE.PlaneGeometry(0.3, 0.4))} material={plastic("#ffffff", { rough: 0.8, side: THREE.DoubleSide })} position={p} rotation={[0.3 * Math.sin(t * 3), 0.5, 0.4 * Math.sin(t * 2.2)]} castShadow />
);

// ------------------------------------------------------------------ the hero jar (tracked through the story)
export const HeroJar: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    <Jar label={false}>
      <WorryBlob r={0.09 * jarBlobScale(t)} glow={jarGlow(t)} />
    </Jar>
  </group>
);

// ------------------------------------------------------------------ shelf jars (the shop's goods)
const JAR_COLOURS = ["#ff8a2a", "#b48cf0", "#2fd0bd", "#ff5aa0", "#7fe3b8", "#ffd23a"];
const ShelfJars: React.FC<{ t: number; skipHeroSlot?: boolean }> = ({ t, skipHeroSlot = false }) => {
  const out: React.ReactNode[] = [];
  const boards = [0.16, 0.74, 1.32];
  boards.forEach((y, b) => {
    [-0.95, -0.35, 0.25, 0.9].forEach((x, i) => {
      if (skipHeroSlot && b === 1 && x === 0.25) return; // the hero jar lives here
      const k = (b * 4 + i) % JAR_COLOURS.length;
      const glow = 0.8 + 0.5 * ((b + i) % 3);
      out.push(
        <group key={`${b}-${i}`} position={[x, y, 0.06]}>
          <Jar label={false}>
            <WorryBlob r={0.075} color={JAR_COLOURS[k]} glow={glow} />
          </Jar>
          {b === 0 && i === 1 ? <HoloTag p={[0, 0.52, 0.12]} text={`${3 + k} COINS`} t={t} seed={k} w={0.2} /> : null}
        </group>,
      );
    });
  });
  return <>{out}</>;
};

// ------------------------------------------------------------------ the shop
export const ShopSet: React.FC<{ t: number; heroJarP: V3 }> = ({ t, heroJarP }) => {
  const wall = plastic("#6b4fd0", { rough: 0.7 });
  return (
    <>
      <mesh geometry={geoOf("worryFloorPlane", () => new THREE.PlaneGeometry(14, 9))} material={plastic("#ffffff", { rough: 0.5, map: floorTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow />
      <mesh geometry={geoOf("worryBackWall", () => new THREE.BoxGeometry(12, 6, 0.2))} material={wall} position={[0, 3.0, -4.5]} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geoOf("worrySideWall", () => new THREE.BoxGeometry(0.2, 6, 9))} material={wall} position={[s * 6, 3.0, -0.5]} castShadow receiveShadow />
      ))}
      {/* ceiling: the shop had no roof, so the hook shot saw the starry sky over the back wall — no castShadow, it must not block any top light */}
      <mesh geometry={geoOf("worryCeiling", () => new THREE.BoxGeometry(12, 0.2, 9))} material={wall} position={[0, 6.0, -0.5]} receiveShadow />
      <mesh geometry={geoOf("worryTrim", () => new THREE.BoxGeometry(12, 0.08, 0.06))} material={plastic("#2fd0bd", { rough: 0.4, emissive: "#2fd0bd", ei: 1.2 })} position={[0, 4.1, -4.38]} />
      <NeonSign p={[0, 3.5, -4.35]} text="WORRY SHOP" w={3.4} h={0.5} color="#ffd23a" />
      <NeonSign p={[-5.85, 2.7, -1.6]} text="NO REFUNDS" w={2.0} h={0.34} color="#ff5aa0" yaw={Math.PI / 2} />
      <NeonSign p={[5.85, 2.75, -1.4]} text="WE BUY WORRIES" w={2.3} h={0.34} color="#5fd8ff" yaw={-Math.PI / 2} />
      <ShelfUnit p={SHOP.shelfL} yaw={0}>
        <ShelfJars t={t} skipHeroSlot />
      </ShelfUnit>
      <ShelfUnit p={SHOP.shelfR} yaw={0} color="#d0509a">
        <ShelfJars t={t} />
      </ShelfUnit>
      {/* the hero jar's price tag, on the shelf front. v4 fix: it faces south
        (yaw 0) everywhere — S12's close-up reads it from the south — EXCEPT
        during S13, when it turns to face the east camera (yaw π/2) so it reads
        from the twist shot. Hard cuts on both sides of S13 hide the switch. */}
      <Tag p={[-1.75, 0.78, -3.34 + 0.32]} text={["20 COINS"]} w={0.34} h={0.16} tilt={-0.15} bg="#ffe14a" yaw={t >= T.S13 && t < T.S14 ? Math.PI / 2 : 0} />
      <Podium p={[-1.6, 0, -0.6]} h={0.62} />
      <group position={[-1.6, 0.62, -0.6]}>
        <Jar label={false}>
          <WorryBlob r={0.11} color="#b48cf0" glow={1.4} />
        </Jar>
      </group>
      <HoloTag p={[-1.6, 1.45, -0.6]} text="BIG WORRIES" t={t} seed={9} w={0.5} />
      <Counter p={SHOP.counter} yaw={-Math.PI / 2} />
      <Blob p={SHOP.counter} sx={1.0} sz={2.3} op={0.5} />
      {/* the door, front-left, with its EXIT sign */}
      <group position={[-5.9, 0, 2.2]}>
        <B s={[0.1, 2.3, 1.3]} p={[0.06, 1.15, 0]} c="#3a2a7a" />
        <B s={[0.06, 2.1, 1.1]} p={[0.12, 1.05, 0]} c="#9ff0ff" rough={0.15} e={0.5} />
        <NeonSign p={[0.2, 2.55, 0]} text="EXIT" w={0.6} h={0.22} color="#7dffcf" yaw={Math.PI / 2} />
      </group>
      {/* the hero jar itself, wherever the story has put it */}
      <HeroJar p={heroJarP} t={t} />
      {/* practicals: warm over the counter, magenta over the shelves, cool fill up front */}
      <pointLight position={[3.0, 2.6, 0.8]} color="#ffd8a0" intensity={3} distance={7} decay={2} />
      <pointLight position={[0, 2.4, -2.5]} color="#ff9ad0" intensity={2} distance={5} decay={2} />
      <pointLight position={[0, 2.0, 2.2]} color="#7dffcf" intensity={1.2} distance={4} decay={2} />
    </>
  );
};
