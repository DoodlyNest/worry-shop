// The Worry Shop v2 — shot plan. 28 shots, hard cuts on the narration's word
// onsets (vo/timings-v2.json), a constant push-in inside every shot (PUSH of
// the lens distance per second), a small roll drift. A shot = a subject point
// (may move), an offset or a fixed lens position, fov, and where the subject
// sits (fraction from the top of the frame). The shot is picked by the OUTPUT
// frame, so motion-blur sub-frames never mix two shots.
//
// One still per BEAT (16 beats) is rendered at mid-beat time; the sub-shot
// cuts are placed so the mid-beat time always lands in the beat's key shot:
// the coin macro (B03b), the payment (B09b), the twenty-coin macro (B12a),
// the B- paper (B14b), the sit-together (B15b).
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { faceBoy2, faceFriend2, faceHero2, faceMother2, faceSeller2, faceSister2, jarPos2, poseHero2, SHOP, T2 } from "./worry2Motion";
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

/** the 16 beats (for the stills): [beat, start s, end s] */
export const BEATS2: [string, number, number][] = [
  ["B00", 0, T2.B01], ["B01", T2.B01, T2.B02a], ["B02", T2.B02a, T2.B03a], ["B03", T2.B03a, T2.B04a],
  ["B04", T2.B04a, T2.B05a], ["B05", T2.B05a, T2.B06a], ["B06", T2.B06a, T2.B07], ["B07", T2.B07, T2.B08],
  ["B08", T2.B08, T2.B09a], ["B09", T2.B09a, T2.B10], ["B10", T2.B10, T2.B11], ["B11", T2.B11, T2.B12a],
  ["B12", T2.B12a, T2.B13], ["B13", T2.B13, T2.B14a], ["B14", T2.B14a, T2.B15a], ["B15", T2.B15a, T2.END],
];
/** mid-beat still times (s) */
export const STILL_TIMES = BEATS2.map(([, a, b]) => (a + b) / 2);

export const SHOTS2: Shot[] = [
  { id: "B00", a: T2.B00, b: T2.B01, note: "HOOK: hero close-up, WORRIED face front, purple cloud above his head, neon WORRY SHOP sign readable behind him, glowing jar on the counter",
    subj: () => faceHero2(0.7), off: [0, 0, 0], pos: [-0.4, 1.4, 5.0], fov: 58, face: 0.5, roll: [0, 1.5], blur: 2.4 },
  { id: "B01", a: T2.B01, b: T2.B02a, note: "hero close-up, face front, holding the TEST paper (blank answer lines), confused; the cloud above him is bigger and darker",
    subj: () => faceHero2(8.2), off: [0, 0, 0], pos: [-0.3, 1.3, 4.2], fov: 50, face: 0.45, roll: [0, 1.5], blur: 2.4 },
  { id: "B02a", a: T2.B02a, b: T2.B02b, note: "wide shop: hero walks in, face visible in PROFILE (never his back)",
    subj: (t) => [poseHero2(t).x, 0.9, poseHero2(t).z], off: [0, 0, 0], pos: [0.5, 1.8, 5.5], fov: 60, face: 0.5, roll: [0, -1.0], blur: 0.6 },
  { id: "B02b", a: T2.B02b, b: T2.B03a, note: "close on his hands: the purple cloud flows from above his head down into the open jar, the jar flares bright as the cloud shrinks. Camera from the SOUTH-EAST so his face reads three-quarter and his reaching arm never blocks the lens",
    subj: () => [2.7, 1.15, 0.8], off: [0, 0, 0], pos: [3.8, 1.6, 2.8], fov: 52, face: 0.5, roll: [0, 1.0], blur: 2.0 },
  { id: "B03a", a: T2.B03a, b: T2.B03b, note: "medium seller: his face visible, sly smile, his hand extends holding the coins toward the hero",
    subj: () => faceSeller2(14.6), off: [0, 0, 0], pos: [3.0, 1.2, 2.6], fov: 50, face: 0.42, roll: [0, -1.0], blur: 1.6 },
  { id: "B03b", a: T2.B03b, b: T2.B03c, note: "MACRO on the counter: TEN coins in two clear rows of five, spaced apart so they can be counted — never a stack. His open hand lies beside them (his hand is at (2.79, 0.82, 1.24), west of the coins — the lens is centred between hand and coins). Steep top-down lens so the flat rows read (the palm macro hid coins behind his own arm, so the coins are on the counter)",
    subj: () => [3.1, 0.95, 0.95], off: [0, 0, 0], pos: [3.1, 2.6, 2.8], fov: 52, face: 0.5, roll: [0, 1.0], blur: 2.6, push: 0.03 },
  { id: "B03c", a: T2.B03c, b: T2.B04a, note: "medium hero: one big joyful hop, arms up, laughing — the sky above his head is EMPTY, no cloud",
    subj: () => faceHero2(18.3), off: [0, 0, 0], pos: [-0.9, 1.0, 3.4], fov: 52, face: 0.4, roll: [0, 2.0], blur: 1.6 },
  { id: "B04a", a: T2.B04a, b: T2.B04b, note: "wide-medium: hero skips and kicks the ball, the TEST paper flutters in the air beside him, laughing, face front. Camera pulled back with a gentle push so the ball and paper stay small and never cover him",
    subj: () => [-0.6, 0.9, 1.0], off: [0, 0, 0], pos: [1.2, 1.0, 3.8], fov: 56, face: 0.45, roll: [0, -1.5], blur: 1.4, push: 0.04 },
  { id: "B04b", a: T2.B04b, b: T2.B05a, note: "two-shot: the friend shrugs at the side while the hero laughs — pure joy",
    subj: () => mid(faceHero2(23.7), faceFriend2(23.7)), off: [0, 0, 0], pos: [0.2, 1.1, 3.6], fov: 56, face: 0.45, roll: [0, 1.2], blur: 1.4 },
  { id: "B05a", a: T2.B05a, b: T2.B05b, note: "close seller at the shop door: his face is SERIOUS now, not smiling, watching the hero play",
    subj: () => faceSeller2(26.2), off: [0, 0, 0], pos: [-3.0, 1.2, 2.2], fov: 48, face: 0.45, roll: [0, 1.5], blur: 2.4 },
  { id: "B05b", a: T2.B05b, b: T2.B06a, note: "two-shot: the seller's serious face beside the hero playing — the contrast between them is the picture. Camera pulled back so neither head is cropped at the frame edge",
    subj: () => mid(faceSeller2(29.7), faceHero2(29.7)), off: [0, 0, 0], pos: [-0.4, 1.3, 5.4], fov: 62, face: 0.45, roll: [0, -1.2], blur: 1.4 },
  { id: "B06a", a: T2.B06a, b: T2.B06b, note: "at the counter: a tired mother (droopy shoulders) hands coins to the seller and takes a jar, her scared boy standing back beside her — mother + boy + counter in frame. Gentle push so nobody drifts out",
    subj: () => mid(faceMother2(34.0), faceBoy2(34.0)), off: [0, 0, 0], pos: [3.2, 1.5, 4.8], fov: 60, face: 0.45, roll: [0, -1.0], blur: 1.4, push: 0.03 },
  { id: "B06b", a: T2.B06b, b: T2.B07, note: "at the counter: a scared boy does the same — hands coins to the seller, takes a jar. Camera pulled back so the seller's face fits beside the boy",
    subj: () => mid(faceBoy2(36.5), faceSeller2(36.5)), off: [0, 0, 0], pos: [3.0, 1.6, 5.0], fov: 62, face: 0.45, roll: [0, -1.0], blur: 1.4 },
  { id: "B07", a: T2.B07, b: T2.B08, note: "hero's face front, eyes wide, mouth open in shock — over his shoulder the shelf, HIS jar centre with orange glow, the 20 COINS tag large and readable. Camera pulled back and aimed BETWEEN his face and the tag so both fit",
    subj: () => [-1.2, 0.95, -2.4], off: [0, 0, 0], pos: [-0.4, 1.35, 2.6], fov: 64, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "B08", a: T2.B08, b: T2.B09a, note: "close on the tag 20 COINS and the orange orb in the jar; a stranger's hand reaches in from off-screen toward HIS jar. Subject rides high so the tag never meets the caption line",
    subj: () => [SHOP.jarShelf[0], 0.95, SHOP.jarShelf[2]], off: [0, 0, 0], pos: [-1.75, 1.0, -1.2], fov: 46, face: 0.42, roll: [0, -1.0], blur: 2.2 },
  { id: "B09a", a: T2.B09a, b: T2.B09b, note: "medium sister at the shelf: three-quarter face, both eyes visible, her small hand takes the jar — hand + jar + face in frame",
    subj: () => mid(faceSister2(45.1), jarPos2(45.1)), off: [0, 0, 0], pos: [1.45, 1.0, -2.55], fov: 58, face: 0.45, roll: [0, 1.2], blur: 1.6 },
  { id: "B09b", a: T2.B09b, b: T2.B09c, note: "at the counter: her hand puts the coins on the counter, the seller's hand takes them — both hands + coins visible, the seller's face visible. Camera from the SOUTH-EAST and elevated, so the seller's face clears the counter top and the register never hides the coins",
    subj: () => [3.2, 0.9, 1.1], off: [0, 0, 0], pos: [4.8, 2.2, 4.6], fov: 62, face: 0.45, roll: [0, -1.0], blur: 1.6, push: 0.05 },
  { id: "B09c", a: T2.B09c, b: T2.B10, note: "two-shot: she turns to her brother, jar in both hands, smiling — face front",
    subj: () => mid(faceHero2(47.8), faceSister2(47.8)), off: [0, 0, 0], pos: [0.75, 1.1, 3.4], fov: 56, face: 0.45, roll: [0, -1.2], blur: 1.4 },
  { id: "B10", a: T2.B10, b: T2.B11, note: "THE TWIST: sister close-up, face front — her smile fades, her shoulders drop, the purple cloud appears above HER head and grows. The hero's worried face is beside hers. Two faces + the cloud in one frame — camera pulled back and widened, they stand close together",
    subj: () => mid(faceSister2(51.1), faceHero2(51.1)), off: [0, 0, 0], pos: [0.75, 1.05, 4.2], fov: 62, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "B11", a: T2.B11, b: T2.B12a, note: "two-shot: his determined face + her sad face + the jar between them; his hand reaches toward the jar in her hands — no arm blocking the jar",
    subj: () => mid(faceHero2(55.4), faceSister2(55.4)), off: [0, 0, 0], pos: [0.75, 1.2, 3.8], fov: 56, face: 0.45, roll: [0, 2.0], blur: 2.4 },
  { id: "B12a", a: T2.B12a, b: T2.B12b, note: "MACRO on the counter: TWENTY coins in two clear rows of ten, his hand sliding them to the seller, the seller's hand taking them. Camera pulled high and back so the whole 2 m of coins fits with margin, clear of the register at the counter's south end",
    subj: () => [SHOP.counter[0], 1.0, SHOP.counter[2]], off: [0, 0, 0], pos: [3.4, 3.2, 3.2], fov: 48, face: 0.5, roll: [0, 1.0], blur: 2.6, push: 0.02 },
  { id: "B12b", a: T2.B12b, b: T2.B13, note: "hero turns his pockets inside out — empty pockets clearly visible, face sad but resolved. WARM light only, his yellow shirt stays yellow",
    subj: () => faceHero2(61.0), off: [0, 0, 0], pos: [-0.6, 1.2, 3.6], fov: 52, face: 0.42, roll: [0, -1.5], blur: 1.6 },
  { id: "B13", a: T2.B13, b: T2.B14a, note: "hero holds the jar to his chest with both hands, face front, soft smile. The orange orb inside is SMALLER and dimmer than in Beat 9; the cloud above him is small and faint. Camera pulled back with a gentle push so the jar never balloons in the foreground",
    subj: () => faceHero2(63.5), off: [0, 0, 0], pos: [-1.0, 1.15, 3.4], fov: 50, face: 0.42, roll: [0, 1.5], blur: 2.2, push: 0.05 },
  { id: "B14a", a: T2.B14a, b: T2.B14b, note: "ROOM (night): hero sits at the desk studying, the open book in front of him, the jar glowing on the window sill behind him",
    subj: () => [1.5, 0.6, 0.3], off: [0, 0, 0], pos: [0.6, 1.0, 2.2], fov: 52, face: 0.45, roll: [0, -1.0], blur: 1.6 },
  { id: "B14b", a: T2.B14b, b: T2.B15a, note: "ROOM: hero holds up the test paper — it reads B-, barely, never a clean A+. His face is tired but relieved",
    subj: () => faceHero2(68.0), off: [0, 0, 0], pos: [-1.0, 1.2, 1.8], fov: 48, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "B15a", a: T2.B15a, b: T2.B15b, note: "ROOM: sister walks in holding the coins in her open hand — face front, smiling softly",
    subj: () => faceSister2(70.6), off: [0, 0, 0], pos: [-0.6, 1.0, 3.0], fov: 54, face: 0.45, roll: [0, -1.2], blur: 1.4 },
  { id: "B15b", a: T2.B15b, b: T2.B15c, note: "ROOM: sister sits beside him on the rug — both faces visible, close together, the coins in her open hand",
    subj: () => mid(faceSister2(72.5), faceHero2(72.5)), off: [0, 0, 0], pos: [0.6, 1.0, 2.6], fov: 54, face: 0.42, roll: [0, 1.5], blur: 2.4 },
  { id: "B15c", a: T2.B15c, b: T2.END, note: "ROOM wide ending: both on the rug, the jar glowing softly on the sill behind them, a planet through the round window — warm and golden",
    subj: () => mid(faceHero2(74.2), faceSister2(74.2), 0.4), off: [0, 0, 0], pos: [0.6, 1.8, 3.6], fov: 58, face: 0.5, roll: [0, -1.0], blur: 0.8 },
];

/** shot of OUTPUT frame n (all motion-blur sub-frames of n stay in one shot) */
export const shotIndexAt2 = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS2.length; k++) if (n >= Math.round(SHOTS2[k].a * FPS)) i = k;
  return i;
};
export const camOf2 = (s: Shot, t: number): Cam => {
  const tau = t - s.a;
  const subj = s.subj(t);
  const k = 1 - (s.push ?? PUSH) * tau;
  const pos: V3 = s.pos
    ? [subj[0] + (s.pos[0] - subj[0]) * k, subj[1] + (s.pos[1] - subj[1]) * k, subj[2] + (s.pos[2] - subj[2]) * k]
    : [subj[0] + s.off[0] * k, subj[1] + s.off[1] * k, subj[2] + s.off[2] * k];
  const c = aim(pos, subj, s.fov, s.face);
  return { ...c, roll: lerp(s.roll[0], s.roll[1], (t - s.a) / (s.b - s.a)) };
};
