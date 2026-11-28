// The Worry Shop v2 — set + new story props. Reuses the v1 shop shell
// (same walls, shelves, counter, signs) but the 20 COINS tag yaw is keyed
// to the v2 twist shot, and the v1 failures are fixed with new props:
//   CoinRows  — coins in countable flat rows (never a stack)
//   TestPaper — a paper that reads TEST with blank answer lines (never a blank slab)
//   PocketFlaps — empty pockets turned visibly inside-out
//   ReachHand — a stranger's hand reaching for the hero jar (Beat 8)
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Counter, Jar, NeonSign, Podium, ShelfUnit, Tag, HoloTag } from "../library/props";
import { SHOP, T2, jarBlobScale2, jarGlow2 } from "./worry2Motion";
import { WorryBlob } from "../worry/worrySet";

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

// ------------------------------------------------------------------ countable coin rows (v2 fix: never a stack)
// n flat gold coins in `rows` rows, spaced apart so each one can be counted.
// Ten = two rows of five; twenty = two rows of ten. Lies flat in the XZ plane.
export const CoinRows: React.FC<{ n: number; rows?: number; s?: number }> = ({ n, rows = 2, s = 1 }) => {
  const per = Math.ceil(n / rows);
  const coins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const count = r === rows - 1 ? n - per * (rows - 1) : per;
    for (let i = 0; i < count; i++) {
      coins.push(
        <mesh
          key={`${r}-${i}`}
          geometry={geoOf("coin", () => new THREE.CylinderGeometry(0.085, 0.085, 0.018, 20))}
          material={plastic("#f2b705", { rough: 0.4, emissive: "#ff9a2a", ei: 0.45 })}
          position={[(i - (count - 1) / 2) * 0.2, 0.012, (r - (rows - 1) / 2) * 0.22]}
          rotation={[0, i * 0.7, 0]}
          castShadow
        />,
      );
    }
  }
  return <group scale={s}>{coins}</group>;
};

// ------------------------------------------------------------------ the test paper (v2 fix: readable, never a blank slab)
// "TEST" at the top, blank ruled answer lines below — he knows nothing.
const testTex = () =>
  canvasTexture("testPaper2", 512, 640, (g, W, H) => {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#e0412b";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "800 92px Poppins";
    g.fillText("TEST", W / 2, 92);
    g.strokeStyle = "#8a8a9a";
    g.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const y = 210 + i * 95;
      g.beginPath();
      g.moveTo(64, y);
      g.lineTo(W - 64, y);
      g.stroke();
    }
    g.fillStyle = "#c8c8d8";
    g.font = "800 44px Poppins";
    g.textAlign = "left";
    for (let i = 0; i < 4; i++) g.fillText(`${i + 1}.`, 64, 178 + i * 95);
  });
export const TestPaper: React.FC = () => (
  <group>
    <mesh geometry={rbox(0.34, 0.44, 0.008, 0.004)} material={plastic("#fffaf0", { rough: 0.8 })} castShadow />
    <mesh geometry={geoOf("testPaperFace", () => new THREE.PlaneGeometry(0.33, 0.43))} material={plastic("#ffffff", { decal: true, rough: 0.8, map: testTex() })} position={[0, 0, 0.005]} />
  </group>
);

// ------------------------------------------------------------------ empty pockets, turned inside out (Beat 12b)
// Two cream flaps hanging out of the hero's trouser pockets. Takes the hero
// pose (x, y, z, yaw, scale) and hangs the flaps from his hips.
export const PocketFlaps: React.FC<{ x: number; y: number; z: number; yaw: number; s: number }> = ({ x, y, z, yaw, s }) => (
  <group position={[x, y - 0.1 * s, z]} rotation={[0, yaw, 0]} scale={s}>
    {[-1, 1].map((sd) => (
      <mesh key={sd} geometry={rbox(0.13, 0.17, 0.015, 0.006)} material={plastic("#fff6dc", { rough: 0.85 })} position={[sd * 0.17, -0.02, 0.13]} rotation={[0.35, 0, sd * -0.55]} castShadow />
    ))}
  </group>
);

// ------------------------------------------------------------------ a stranger's reaching hand (Beat 8)
// A forearm + open hand entering from the east, reaching for the hero jar.
// No body, no face — the hand is the whole point: someone is about to buy it.
export const ReachHand: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {/* forearm, along local -x toward the jar */}
    <mesh geometry={geoOf("reachArm", () => new THREE.CylinderGeometry(0.05, 0.055, 0.55, 12))} material={plastic("#f1c393", { rough: 0.6 })} position={[0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow />
    {/* sleeve cuff */}
    <mesh geometry={geoOf("reachCuff", () => new THREE.CylinderGeometry(0.062, 0.062, 0.08, 12))} material={plastic("#2a7de1", { rough: 0.6 })} position={[0.52, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow />
    {/* open hand, palm down, fingers toward the jar */}
    <mesh geometry={rbox(0.16, 0.05, 0.12, 0.02)} material={plastic("#f1c393", { rough: 0.6 })} position={[-0.06, -0.01, 0]} castShadow />
    {[-0.045, 0, 0.045].map((z, i) => (
      <mesh key={i} geometry={rbox(0.09, 0.035, 0.03, 0.012)} material={plastic("#f1c393", { rough: 0.6 })} position={[-0.18, -0.015, z]} castShadow />
    ))}
  </group>
);

// ------------------------------------------------------------------ an open book (Beat 14: studying)
// Two ruled pages, slightly angled, lying on the desk.
export const OpenBook: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-1, 1].map((s) => (
      <group key={s} rotation={[0, 0, s * 0.12]}>
        <mesh geometry={rbox(0.2, 0.012, 0.28, 0.004)} material={plastic("#fffaf0", { rough: 0.8 })} position={[(s * 0.1), 0.01, 0]} castShadow />
        {[0.06, 0.0, -0.06].map((z, i) => (
          <mesh key={i} geometry={geoOf("bookLine", () => new THREE.BoxGeometry(0.15, 0.002, 0.008))} material={plastic("#8a8a9a", { rough: 0.8 })} position={[(s * 0.1), 0.017, z]} />
        ))}
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ the hero jar (tracked through the story)
export const HeroJar2: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    <Jar label={false}>
      <WorryBlob r={0.09 * jarBlobScale2(t)} glow={jarGlow2(t)} />
    </Jar>
  </group>
);

// ------------------------------------------------------------------ shelf jars (the shop's goods)
const JAR_COLOURS = ["#ff8a2a", "#b48cf0", "#2fd0bd", "#ff5aa0", "#7fe3b8", "#ffd23a"];
const ShelfJars2: React.FC<{ t: number; skipHeroSlot?: boolean }> = ({ t, skipHeroSlot = false }) => {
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

// ------------------------------------------------------------------ the shop (v2)
// Same shell as v1. The 20 COINS tag faces south (yaw 0) everywhere — Beats
// 7–8 read it from the south — EXCEPT during the Beat 9 shelf-take shot,
// when it turns to face the east camera (yaw π/2) so it reads from the twist
// shot. Hard cuts on both sides hide the switch.
export const ShopSet2: React.FC<{ t: number; heroJarP: V3 }> = ({ t, heroJarP }) => {
  const wall = plastic("#6b4fd0", { rough: 0.7 });
  return (
    <>
      <mesh geometry={geoOf("worryFloorPlane", () => new THREE.PlaneGeometry(14, 9))} material={plastic("#ffffff", { rough: 0.5, map: floorTex() })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow />
      <mesh geometry={geoOf("worryBackWall", () => new THREE.BoxGeometry(12, 6, 0.2))} material={wall} position={[0, 3.0, -4.5]} castShadow receiveShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geoOf("worrySideWall", () => new THREE.BoxGeometry(0.2, 6, 9))} material={wall} position={[s * 6, 3.0, -0.5]} castShadow receiveShadow />
      ))}
      <mesh geometry={geoOf("worryCeiling", () => new THREE.BoxGeometry(12, 0.2, 9))} material={wall} position={[0, 6.0, -0.5]} receiveShadow />
      <mesh geometry={geoOf("worryTrim", () => new THREE.BoxGeometry(12, 0.08, 0.06))} material={plastic("#2fd0bd", { rough: 0.4, emissive: "#2fd0bd", ei: 1.2 })} position={[0, 4.1, -4.38]} />
      <NeonSign p={[0, 3.5, -4.35]} text="WORRY SHOP" w={3.4} h={0.5} color="#ffd23a" />
      <NeonSign p={[-5.85, 2.7, -1.6]} text="NO REFUNDS" w={2.0} h={0.34} color="#ff5aa0" yaw={Math.PI / 2} />
      <NeonSign p={[5.85, 2.75, -1.4]} text="WE BUY WORRIES" w={2.3} h={0.34} color="#5fd8ff" yaw={-Math.PI / 2} />
      <ShelfUnit p={SHOP.shelfL} yaw={0}>
        <ShelfJars2 t={t} skipHeroSlot />
      </ShelfUnit>
      <ShelfUnit p={SHOP.shelfR} yaw={0} color="#d0509a">
        <ShelfJars2 t={t} />
      </ShelfUnit>
      {/* v2: the tag is BIGGER than v1's (0.34 -> 0.6 m wide) — the storyboard
        requires it large and readable in the same frame as his shocked face */}
      <Tag p={[-1.75, 0.78, -3.34 + 0.32]} text={["20 COINS"]} w={0.6} h={0.26} tilt={-0.15} bg="#ffe14a" yaw={t >= T2.B09a && t < T2.B09b ? Math.PI / 2 : 0} />
      <Podium p={[-1.6, 0, -0.6]} h={0.62} />
      <group position={[-1.6, 0.62, -0.6]}>
        <Jar label={false}>
          <WorryBlob r={0.11} color="#b48cf0" glow={1.4} />
        </Jar>
      </group>
      <HoloTag p={[-1.6, 1.45, -0.6]} text="BIG WORRIES" t={t} seed={9} w={0.5} />
      <Counter p={SHOP.counter} yaw={-Math.PI / 2} />
      <Blob p={SHOP.counter} sx={1.0} sz={2.3} op={0.5} />
      <group position={[-5.9, 0, 2.2]}>
        <B s={[0.1, 2.3, 1.3]} p={[0.06, 1.15, 0]} c="#3a2a7a" />
        <B s={[0.06, 2.1, 1.1]} p={[0.12, 1.05, 0]} c="#9ff0ff" rough={0.15} e={0.5} />
        <NeonSign p={[0.2, 2.55, 0]} text="EXIT" w={0.6} h={0.22} color="#7dffcf" yaw={Math.PI / 2} />
      </group>
      <HeroJar2 p={heroJarP} t={t} />
      <pointLight position={[3.0, 2.6, 0.8]} color="#ffd8a0" intensity={3} distance={7} decay={2} />
      <pointLight position={[0, 2.4, -2.5]} color="#ff9ad0" intensity={2} distance={5} decay={2} />
      <pointLight position={[0, 2.0, 2.2]} color="#7dffcf" intensity={1.2} distance={4} decay={2} />
    </>
  );
};
