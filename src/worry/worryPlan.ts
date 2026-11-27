// The Worry Shop — shot plan. 27 shots, hard cuts on the narration's word
// onsets (vo/timings.json), a constant push-in inside every shot (PUSH of the
// lens distance per second), a small roll drift. A shot = a subject point (may
// move), an offset or a fixed lens position, fov, and where the subject sits
// (fraction from the top of the frame). The shot is picked by the OUTPUT frame,
// so motion-blur sub-frames never mix two shots.
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { faceHero, faceSeller, faceSister, heldWorld, jarPos, poseHero, SHOP, T } from "./worryMotion";
import type { V3 } from "../blocky/motion";
import { lerp } from "../blocky/motion";

export const FPS = 30;
export const PUSH = 0.11;
export type Shot = {
  id: string; a: number; b: number;
  subj: (t: number) => V3; off: V3; fov: number; face: number; roll: [number, number];
  blur: number; note: string; pos?: V3; push?: number;
};

const mid = (p: V3, q: V3, u = 0.5): V3 => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)];

export const SHOTS: Shot[] = [
  { id: "S01", a: T.S01, b: T.S02, note: "HOOK: hero close-up smiling, neon WORRY SHOP sign behind him, glowing jar on the counter in the foreground",
    subj: () => faceHero(0.7), off: [0, 0, 0], pos: [-0.4, 1.4, 5.0], fov: 58, face: 0.5, roll: [0, 1.5], blur: 2.4 },
  { id: "S02", a: T.S02, b: T.S03, note: "wide shop: shelves of glowing jars, hero walks in small",
    subj: () => [0, 0.8, -1.0], off: [0, 0, 0], pos: [0.4, 2.6, 5.6], fov: 60, face: 0.5, roll: [0, -1.0], blur: 0.6 },
  { id: "S03", a: T.S03, b: T.S04, note: "medium at the counter: seller's sly smile, hero holds his dark worry",
    subj: () => faceSeller(3.4), off: [0, 0, 0], pos: [2.9, 1.15, 2.9], fov: 52, face: 0.42, roll: [0, -1.2], blur: 1.6 },
  { id: "S04", a: T.S04, b: T.S05, note: "close hero: worried — the big worry cloud hangs over his head",
    subj: () => faceHero(4.8), off: [0, 0, 0], pos: [3.6, 1.3, 2.0], fov: 48, face: 0.45, roll: [0, 1.5], blur: 2.4 },
  { id: "S05", a: T.S05, b: T.S06, note: "side medium: hero walks down the aisle past the glowing jars",
    subj: (t) => [poseHero(t).x, 0.9, poseHero(t).z], off: [0, 0, 0], pos: [1.8, 1.0, 2.6], fov: 52, face: 0.45, roll: [0, -1.5], blur: 1.4 },
  { id: "S06", a: T.S06, b: T.S07, note: "close on the counter jar: he puts his worry in, the jar flares bright",
    subj: () => [SHOP.jarCounter[0], 1.15, SHOP.jarCounter[2]], off: [0, 0, 0], pos: [1.6, 1.4, 2.4], fov: 50, face: 0.5, roll: [0, 1.0], blur: 2.0 },
  { id: "S07", a: T.S07, b: T.S08, note: "medium seller: smiles, holds out the ten coins",
    subj: () => faceSeller(9.0), off: [0, 0, 0], pos: [3.0, 1.2, 2.6], fov: 50, face: 0.42, roll: [0, -1.0], blur: 1.6 },
  { id: "S08", a: T.S08, b: T.S09, note: "macro on his palm: ten gold coins, hero looks down at them",
    subj: (t) => heldWorld(poseHero(t), "R", 1), off: [0, 0, 0], pos: [2.9, 1.5, 1.9], fov: 44, face: 0.5, roll: [0, 1.0], blur: 2.6 },
  { id: "S09", a: T.S09, b: T.S10, note: "medium hero: one big joyful hop, arms up, laughing",
    subj: () => faceHero(11.4), off: [0, 0, 0], pos: [-0.9, 1.0, 3.4], fov: 52, face: 0.4, roll: [0, 2.0], blur: 1.6 },
  { id: "S10", a: T.S10, b: T.S11, note: "wide-medium: hero skips and kicks the ball, tosses the test paper up laughing",
    subj: () => [-0.6, 0.9, 1.0], off: [0, 0, 0], pos: [0.9, 0.8, 3.0], fov: 54, face: 0.45, roll: [0, -1.5], blur: 1.4 },
  { id: "S11", a: T.S11, b: T.S12, note: "close hero: he freezes mid-laugh — shock, he has seen the shelf",
    subj: () => faceHero(14.4), off: [0, 0, 0], pos: [1.6, 1.3, 2.0], fov: 50, face: 0.45, roll: [0, 1.5], blur: 2.4 },
  { id: "S12", a: T.S12, b: T.S13, note: "close on the shelf: HIS jar, glowing, with the 20 COINS price tag",
    subj: () => [SHOP.jarShelf[0], 0.95, SHOP.jarShelf[2]], off: [0, 0, 0], pos: [-0.5, 1.1, -1.6], fov: 46, face: 0.5, roll: [0, -1.0], blur: 2.2 },
  { id: "S13", a: T.S13, b: T.S14, note: "medium sister at the shelf: she glances at the camera and takes the jar (v4: look target is the midpoint of her face and the jar)",
    subj: () => mid(faceSister(17.2), jarPos(17.2)), off: [0, 0, 0], pos: [1.45, 1.0, -2.55], fov: 58, face: 0.45, roll: [0, 1.2], blur: 1.6 },
  { id: "S14", a: T.S14, b: T.S15, note: "medium sister at the counter: she pays the coins and smiles",
    subj: () => faceSister(18.6), off: [0, 0, 0], pos: [1.4, 1.0, 3.0], fov: 50, face: 0.42, roll: [0, -1.0], blur: 1.6 },
  { id: "S15", a: T.S15, b: T.S16, note: "two-shot: sister turns to her brother, jar in hand; he watches",
    subj: () => mid(faceHero(19.8), faceSister(19.8)), off: [0, 0, 0], pos: [0.75, 1.1, 3.4], fov: 56, face: 0.45, roll: [0, -1.2], blur: 1.4 },
  { id: "S16", a: T.S16, b: T.S17, note: "close sister: 'now I'm worried for you' — the worry lands on her",
    subj: () => faceSister(20.9), off: [0, 0, 0], pos: [0.1, 0.9, 2.9], fov: 46, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "S17", a: T.S17, b: T.S18, note: "medium sister: shoulders drop, smile fades, jar held low (whisper mood)",
    subj: () => faceSister(22.1), off: [0, 0, 0], pos: [0.0, 0.7, 2.8], fov: 50, face: 0.5, roll: [0, -1.5], blur: 1.6 },
  { id: "S18", a: T.S18, b: T.S19, note: "close hero: determined — he will not let her carry it",
    subj: () => faceHero(23.4), off: [0, 0, 0], pos: [-0.8, 1.2, 1.9], fov: 48, face: 0.42, roll: [0, 2.0], blur: 2.4 },
  { id: "S19", a: T.S19, b: T.S20, note: "medium counter: he hands over coins and takes the jar back",
    subj: () => [2.5, 1.1, 1.1], off: [0, 0, 0], pos: [1.2, 1.3, 2.8], fov: 52, face: 0.45, roll: [0, -1.0], blur: 1.6 },
  { id: "S20", a: T.S20, b: T.S21, note: "macro: twenty gold coins stacked on the counter — double",
    subj: () => [SHOP.jarCounter[0], 1.05, SHOP.jarCounter[2]], off: [0, 0, 0], pos: [1.9, 1.3, 2.2], fov: 44, face: 0.5, roll: [0, 1.0], blur: 2.6 },
  { id: "S21", a: T.S21, b: T.S22, note: "medium hero: pockets turned out, all his pocket money gone (whisper mood)",
    subj: () => faceHero(27.4), off: [0, 0, 0], pos: [-1.2, 1.2, 3.2], fov: 52, face: 0.42, roll: [0, -1.5], blur: 1.6 },
  { id: "S22", a: T.S22, b: T.S23, note: "close hero: holds the jar to his chest — it feels lighter, small smile",
    subj: () => faceHero(28.6), off: [0, 0, 0], pos: [-1.0, 1.1, 3.0], fov: 50, face: 0.42, roll: [0, 1.5], blur: 2.2 },
  { id: "S23", a: T.S23, b: T.S24, note: "ROOM (night): hero sits on the rug studying, jar glowing on the window sill",
    subj: () => [0.2, 0.7, -0.5], off: [0, 0, 0], pos: [1.6, 1.0, 1.6], fov: 52, face: 0.45, roll: [0, -1.0], blur: 1.6 },
  { id: "S24", a: T.S24, b: T.S25, note: "ROOM: hero holds up the test paper — passed, barely",
    subj: () => faceHero(31.1), off: [0, 0, 0], pos: [-1.0, 1.2, 1.8], fov: 48, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "S25", a: T.S25, b: T.S26, note: "ROOM: sister walks in holding the coins (golden ending mood)",
    subj: () => faceSister(32.6), off: [0, 0, 0], pos: [-0.6, 1.0, 3.0], fov: 54, face: 0.45, roll: [0, -1.2], blur: 1.4 },
  { id: "S26", a: T.S26, b: T.S27, note: "ROOM: sister sits beside him — 'next time, just tell me you're scared'",
    subj: () => faceSister(34.0), off: [0, 0, 0], pos: [-0.3, 0.9, 1.8], fov: 46, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "S27", a: T.S27, b: T.END, note: "ROOM wide ending: both on the rug, jar glowing behind them, warm and golden",
    subj: () => mid(faceHero(35.4), faceSister(35.4), 0.4), off: [0, 0, 0], pos: [0.6, 1.8, 3.6], fov: 58, face: 0.5, roll: [0, -1.0], blur: 0.8 },
];

/** shot of OUTPUT frame n (all motion-blur sub-frames of n stay in one shot) */
export const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].a * FPS)) i = k;
  return i;
};
export const camOf = (s: Shot, t: number): Cam => {
  const tau = t - s.a;
  const subj = s.subj(t);
  const k = 1 - (s.push ?? PUSH) * tau;
  const pos: V3 = s.pos
    ? [subj[0] + (s.pos[0] - subj[0]) * k, subj[1] + (s.pos[1] - subj[1]) * k, subj[2] + (s.pos[2] - subj[2]) * k]
    : [subj[0] + s.off[0] * k, subj[1] + s.off[1] * k, subj[2] + s.off[2] * k];
  const c = aim(pos, subj, s.fov, s.face);
  return { ...c, roll: lerp(s.roll[0], s.roll[1], (t - s.a) / (s.b - s.a)) };
};
