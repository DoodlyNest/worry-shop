// The Worry Shop — story motion: shot times (anchored to the Whisper word timings
// in vo/timings.json), cast looks, poses, the hero jar's path, emotions.
// Every value is a pure function of t (seconds). Shots are hard cuts, so a
// character may change place across a cut; inside a shot every move is smooth.
import { KID_A, KID_B } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import { lerp, ss, SPEC, U } from "../blocky/motion";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { alive, base, facePoint, heldWorld, SELLER as LIB_SELLER, walk } from "../library/characters";
import type { Actor } from "../library/characters";

export { heldWorld };

export const FPS = 30;
export const TOTAL_S = 36;
export const TOTAL_FRAMES = 1080;
export const SUB_FRAMES = 4320;

// ------------------------------------------------------------------ shot times (s), cut on the word onset
export const T = {
  S01: 0, S02: 1.42, S03: 2.88, S04: 4.12, S05: 5.64, S06: 6.92, S07: 8.58, S08: 9.64,
  S09: 10.86, S10: 12.12, S11: 13.86, S12: 15.02, S13: 16.56, S14: 18.0, S15: 19.2,
  S16: 20.34, S17: 21.44, S18: 22.7, S19: 24.22, S20: 25.58, S21: 26.84, S22: 28.1,
  S23: 29.28, S24: 30.42, S25: 31.88, S26: 33.36, S27: 34.7, END: 36,
  worryIn: 7.56, // "worry" (L3): the blob drops into the jar
  pickUp: 17.28, // "picked" (L7): sister takes the jar off the shelf
  picked: 17.66, // "up": jar is in her hand
  paid: 18.36, // "for it": sister's coins are gone (paid)
  worried: 20.68, // "worried": the worry lands on the sister
  buyBack: 24.94, // "carry it": hero reaches for the jar
  bought: 25.4, // jar is in the hero's hand
  lighter: 29.28, // room: the jar feels lighter
};

// ------------------------------------------------------------------ cast (one saturated colour + one accessory set each)
export const HERO: Look = {
  ...KID_A,
  eyeScale: 1.38,
  belt: "#2a3a8a",
  cuffs: "#ffd23a",
  acc: { backpack: ["#ff4fa3", "#ffd23a"] }, // rocket backpack
};
export const SISTER: Look = { ...KID_B, eyeScale: 1.2 }; // pink, hair puffs
export const SELLER: Look = LIB_SELLER; // hunched, apron, tiny round glasses, one antenna
export const S_HERO = 1;
export const S_SISTER = 0.7;
export const S_SELLER = 0.7;

// ------------------------------------------------------------------ shop layout (m)
export const SHOP = {
  counter: [3.4, 0, 0.8] as V3,
  seller: [4.2, 0, 0.8] as V3,
  heroCounter: [2.35, 0, 0.8] as V3, // hero at the counter, facing the seller (+x)
  jarCounter: [2.85, 0.98, 0.8] as V3, // the glowing jar on the counter
  shelfL: [-2.0, 0, -3.4] as V3,
  shelfR: [2.0, 0, -3.4] as V3,
  jarShelf: [-1.75, 0.74, -3.34] as V3, // hero's jar on the left shelf, middle board
  jarShelfLocal: [0.25, 0.74, 0.06] as V3,
  door: [0.6, 0, 2.6] as V3,
};
export const ROOM_SPOTS = {
  rug: [0.2, 0, -0.5] as V3,
  desk: [1.95, 0, 0.6] as V3,
  door: [0.9, 0, 1.4] as V3,
};

// ------------------------------------------------------------------ small helpers
const hop = (t: number, t0: number, dur: number, h: number) => {
  const u = (t - t0) / dur;
  return u <= 0 || u >= 1 ? 0 : h * Math.sin(Math.PI * u);
};

// ------------------------------------------------------------------ hero
export const poseHero = (t: number): Pose => {
  if (t < T.S02) {
    // S01 hook: facing the camera, happy, a small bounce
    return { ...base(0, 1.4, 0.12, S_HERO), armL: 0.35, armR: 0.35, headPitch: -0.05, bob: -0.012 * (0.5 + 0.5 * Math.cos(2 * Math.PI * t * 1.1)) };
  }
  if (t < T.S03) return walk(0.6, 2.6, Math.PI, t, T.S02, 1.1, S_HERO, { headPitch: 0.05 }); // walks in
  if (t < T.S05) {
    // S03–S04 at the counter: curious, then worried (head down at "big worry")
    const worry = ss(T.S04, T.S04 + 0.5, t);
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO), armL: 0.5, armR: 1.05, pitch: 0.05 + 0.1 * worry, headPitch: 0.05 + 0.28 * worry, headYaw: -0.1 };
  }
  if (t < T.S06) return walk(0, 1.2, Math.PI, t, T.S05, 1.4, S_HERO, { headPitch: 0.02 }); // down the aisle
  if (t < T.S07) {
    // S06: puts the worry in the glowing jar (right arm lowers toward the jar)
    const put = ss(7.18, T.worryIn, t);
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO), armL: 0.4, armR: lerp(1.25, 0.55, put), outR: 0.25, headPitch: 0.22, pitch: 0.08 };
  }
  if (t < T.S08) return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO), armL: 0.4, armR: 0.5, headPitch: 0.1 }; // watches the seller
  if (t < T.S09) {
    // S08: coins in his palm, looking down at them
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO), armL: 0.4, armR: 1.15, outR: 0.3, headPitch: 0.3 };
  }
  if (t < T.S10) {
    // S09: joy — one big hop, arms up
    return { ...base(0.5, 1.2, 0.2, S_HERO, { y: (0.54 - 0.003) + hop(t, T.S09, 1.26, 0.16) }), armL: 2.6, armR: 2.6, outL: 0.35, outR: 0.35, headPitch: -0.18 };
  }
  if (t < T.S11) {
    // S10: playing — skips in place, kicks the ball, tosses the test paper at "laughed"
    const ph = 2 * Math.PI * 1.1 * (t - T.S10);
    return {
      ...base(-0.6, 1.0, 0.4, S_HERO),
      y: 0.537 + 0.02 * Math.abs(Math.sin(ph)),
      legL: 0.4 * Math.sin(ph), legR: -0.4 * Math.sin(ph), armL: -0.3 * Math.sin(ph), armR: 0.3 * Math.sin(ph),
      headPitch: -0.08, bob: -0.01,
    };
  }
  if (t < T.S12) {
    // S11: freezes, shock — he sees the shelf
    return { ...base(0.3, 0.2, Math.PI, S_HERO), armL: 0.9, armR: 0.9, outL: 0.4, outR: 0.4, headPitch: -0.05 };
  }
  if (t < T.S13) return { ...base(0.3, 0.2, Math.PI, S_HERO), armL: 0.9, armR: 0.9, outL: 0.4, outR: 0.4, headPitch: -0.05 }; // S12: jar close-up, he watches off-screen
  if (t < T.S15) {
    // S13–S14: watches his sister at the shelf, then at the counter
    const yaw = lerp(-2.58, 0.9, ss(T.S14, T.S14 + 0.4, t));
    return { ...base(0.3, 0.2, yaw, S_HERO), armL: 0.3, armR: 0.3, headPitch: 0.08 };
  }
  if (t < T.S16) return { ...base(0.8, 1.0, 0.9, S_HERO), armL: 0.3, armR: 0.3, headPitch: 0.05 }; // S15 two-shot
  if (t < T.S18) {
    // S16–S17: concern grows as the worry lands on her
    const sad = ss(T.S17, T.S17 + 0.5, t);
    return { ...base(0.3, 0.2, 0.73, S_HERO), armL: 0.2, armR: 0.2, pitch: 0.04 + 0.08 * sad, headPitch: 0.06 + 0.2 * sad };
  }
  if (t < T.S19) {
    // S18: determined — chin up, fists half-raised
    return { ...base(0.3, 0.2, 0.73, S_HERO), armL: 0.75, armR: 0.75, outL: 0.25, outR: 0.25, headPitch: -0.08, pitch: -0.04 };
  }
  if (t < T.S20) {
    // S19: at the counter, reaches for the jar
    const reach = ss(T.buyBack, T.bought, t);
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO), armL: 0.4, armR: lerp(0.5, 1.2, reach), outR: 0.2, headPitch: 0.15, pitch: 0.05 };
  }
  if (t < T.S21) return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO), armL: 0.4, armR: 0.6, headPitch: 0.28 }; // S20: the coin stack
  if (t < T.S22) {
    // S21: pockets turned out — arms wide, head shaking
    return { ...base(0, 1.2, 0.2, S_HERO), armL: 0.5, armR: 0.5, outL: 1.15, outR: 1.15, headPitch: 0.15, headYaw: 0.25 * Math.sin((t - T.S21) * 5) };
  }
  if (t < T.S23) {
    // S22: holds the jar to his chest, small relieved smile
    return { ...base(0, 1.2, 0.2, S_HERO), armL: 0.95, armR: 0.95, outL: 0.15, outR: 0.15, headPitch: 0.12, pitch: 0.04 };
  }
  if (t < T.S24) {
    // S23 (room): sits on the rug, studying — head down over the book
    return { ...base(ROOM_SPOTS.rug[0], ROOM_SPOTS.rug[2], 1.0, S_HERO), y: (SPEC.shoe.d * U) / 2 + 0.004, legL: Math.PI / 2 + 0.08, legR: Math.PI / 2 + 0.08, armL: 0.95, armR: 0.95, outL: 0.12, outR: 0.12, headPitch: 0.34, pitch: 0.12 };
  }
  if (t < T.S25) {
    // S24: holds up the test paper — "passed, barely"
    return { ...base(0.2, -0.2, 0.1, S_HERO), armL: 0.4, armR: 1.7, outR: 0.2, headPitch: -0.1 };
  }
  if (t < T.S26) return { ...base(ROOM_SPOTS.rug[0], ROOM_SPOTS.rug[2], 0.4, S_HERO), y: (SPEC.shoe.d * U) / 2 + 0.004, legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.5, armR: 0.5, headPitch: 0.1 }; // S25: sits, turns to the door
  // S26–S27: sits beside his sister, looks up at her, warm smile
  const lookUp = ss(T.S27, T.S27 + 0.4, t);
  return {
    ...base(ROOM_SPOTS.rug[0], ROOM_SPOTS.rug[2], 0.9, S_HERO),
    y: (SPEC.shoe.d * U) / 2 + 0.004, legL: Math.PI / 2, legR: Math.PI / 2,
    armL: 0.4, armR: 0.4, headPitch: lerp(0.12, -0.1, lookUp), headYaw: lerp(0.1, 0.3, lookUp),
  };
};
export const emotionHero = (t: number): Emotion => {
  if (t < T.S04) return "happy";
  if (t < T.S05) return "curious"; // big worry
  if (t < T.S08) return "happy";
  if (t < T.S10) return "joy";
  if (t < T.S11) return "joy";
  if (t < T.S14) return "shock";
  if (t < T.S17) return "curious";
  if (t < T.S18) return "sad";
  if (t < T.S19) return "curious"; // determined
  if (t < T.S21) return "curious";
  if (t < T.S22) return "sad";
  if (t < T.S24) return "happy";
  if (t < T.S25) return "joy"; // passed!
  return "happy";
};

// ------------------------------------------------------------------ sister
export const poseSister = (t: number): Pose => {
  if (t < T.S13) return base(3.0, 2.5, 0, S_SISTER); // off-screen until she appears
  if (t < T.S14) {
    // S13: reaches for the jar on the shelf — and GLANCES at the camera as she
    // takes it (v4 fix): head turns -45° toward the east camera (headYaw -0.78
    // = three-quarter view, face dir (sin,cos) of total yaw 3π/4), ramping in
    // over the first 0.3 s of the shot so it is full by 17.0 s (the proof frame)
    // and held through the take at 17.28. Body stays facing the shelf (yaw π);
    // only the head turns — a kid glancing while grabbing is natural.
    const reach = ss(16.9, T.pickUp, t);
    const glance = lerp(0, -0.78, ss(16.7, 17.0, t));
    return { ...base(-1.75, -2.55, Math.PI, S_SISTER), armL: 0.2, armR: lerp(0.3, 1.35, reach), outR: lerp(0.1, 0.35, reach), headPitch: -0.05, headYaw: glance };
  }
  if (t < T.S15) {
    // S14: at the counter, pays (coins in her right hand until "for it")
    const paid = ss(18.0, T.paid, t);
    return { ...base(2.6, 1.5, Math.PI / 2, S_SISTER), armL: 0.3, armR: lerp(1.15, 0.4, paid), outR: 0.25, headPitch: 0.1 };
  }
  if (t < T.S16) {
    // S15: turns to her brother, jar in hand
    return { ...base(1.2, 1.2, -2.41, S_SISTER), armL: 0.3, armR: 0.35, headPitch: 0.02 };
  }
  if (t < T.S17) {
    // S16: "now I'm worried for you" — worry lands on her
    const land = ss(T.worried, T.worried + 0.4, t);
    return { ...base(1.2, 1.2, -2.41, S_SISTER), armL: 0.3, armR: 0.35, pitch: 0.1 * land, headPitch: 0.02 + 0.2 * land };
  }
  if (t < T.S19) {
    // S17–S18: shoulders drop, smile fades, jar held low
    const drop = ss(T.S17, T.S17 + 0.6, t);
    return { ...base(1.2, 1.2, -2.41, S_SISTER), armL: 0.06, armR: 0.1, pitch: 0.2 * drop, headPitch: 0.32 * drop };
  }
  if (t < T.S20) {
    // S19: hands the jar back at the counter
    const give = ss(T.buyBack, T.bought, t);
    return { ...base(2.6, 1.6, -2.84, S_SISTER), armL: 0.2, armR: lerp(0.35, 1.15, give), outR: 0.25, headPitch: 0.1 };
  }
  if (t < T.S25) return base(2.6, 1.6, -2.84, S_SISTER); // off-screen in the shop again
  if (t < T.S26) return walk(ROOM_SPOTS.door[0], ROOM_SPOTS.door[2], 3.11, t, T.S25, 1.1, S_SISTER); // walks into the room
  if (t < T.S27) {
    // S26: sits beside him on the rug, coins in hand
    return { ...base(0.95, -0.2, -1.95, S_SISTER), y: ((SPEC.shoe.d * U) / 2 + 0.004) * S_SISTER, legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.4, armR: 0.9, outR: 0.2, headPitch: -0.05 };
  }
  return { ...base(0.95, -0.2, -1.95, S_SISTER), y: ((SPEC.shoe.d * U) / 2 + 0.004) * S_SISTER, legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.4, armR: 0.7, outR: 0.2, headPitch: -0.08, headYaw: -0.15 };
};
export const emotionSister = (t: number): Emotion => {
  if (t < T.worried) return "joy";
  if (t < T.S17) return "curious";
  if (t < T.S25) return "sad";
  return "happy";
};

// ------------------------------------------------------------------ seller
export const poseSeller = (t: number): Pose => {
  // always behind the counter, hunched; arm moves only for the coin handover
  const give = t >= T.S07 && t < T.S08 ? ss(T.S07, T.S07 + 0.4, t) : t >= T.S08 && t < T.S09 ? 1 - ss(T.S08, T.S08 + 0.4, t) : 0;
  const take = t >= T.S19 && t < T.S20 ? ss(24.6, T.bought, t) : t >= T.S20 && t < T.S21 ? 1 - ss(T.S20, T.S20 + 0.4, t) : 0;
  const armR = Math.max(0.85 + 0.5 * give, 0.85 + 0.5 * take);
  return { ...base(SHOP.seller[0], SHOP.seller[2], -Math.PI / 2, S_SELLER), pitch: 0.22, armL: 0.85, armR, outL: 0.15, outR: 0.15, headPitch: 0.12 };
};
export const emotionSeller = (t: number): Emotion => {
  if (t >= T.S03 && t < T.S05) return "sly";
  if (t >= T.S07 && t < T.S09) return "happy";
  return "curious";
};

// ------------------------------------------------------------------ the hero jar (one prop, tracked through the story)
export const jarGlow = (t: number): number => {
  if (t < 7.34) return 0.7; // empty jar, faintly glowing on the counter
  if (t < T.worryIn) return lerp(0.7, 2.2, ss(7.34, T.worryIn, t)); // worry drops in: flares
  if (t < T.S12) return 2.2; // bright on the counter
  if (t < T.pickUp) return 1.6; // on the shelf, priced
  if (t < T.S17) return 1.8; // in her hand
  if (t < T.S19) return 1.2; // hers now — duller, heavier
  if (t < T.S22) return 1.8;
  return 1.0; // lighter than before
};
/** the worry blob inside the jar shrinks a little once it feels lighter */
export const jarBlobScale = (t: number): number => (t < T.S22 ? 1 : lerp(1, 0.8, ss(T.S22, T.S22 + 0.6, t)));

/** world position of the hero jar's base. In room shots the Room set's own
 * window jar shows it instead, so this is only used for t < T.S23. */
export const jarPos = (t: number): V3 => {
  if (t < T.S12) return SHOP.jarCounter;
  if (t < T.pickUp) return SHOP.jarShelf;
  if (t < T.picked) {
    const u = ss(T.pickUp, T.picked, t);
    const h = heldWorld(poseSister(t), "R", S_SISTER);
    return [lerp(SHOP.jarShelf[0], h[0], u), lerp(SHOP.jarShelf[1], h[1], u), lerp(SHOP.jarShelf[2], h[2], u)];
  }
  if (t < T.buyBack) return heldWorld(poseSister(t), "R", S_SISTER);
  if (t < T.bought) {
    const u = ss(T.buyBack, T.bought, t);
    const a = heldWorld(poseSister(t), "R", S_SISTER);
    const b = heldWorld(poseHero(t), "R", S_HERO);
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  }
  return heldWorld(poseHero(t), "R", S_HERO);
};

// ------------------------------------------------------------------ small story props
/** the ball he plays with (S10): bounces beside him */
export const ballPos = (t: number): V3 | null => {
  if (t < T.S10 || t >= T.S11) return null;
  const u = (t - T.S10) / (T.S11 - T.S10);
  return [-0.6 + 0.35 * Math.sin(u * Math.PI * 3), 0.16 + 0.3 * Math.abs(Math.sin(u * Math.PI * 4)), 1.35];
};
/** the test paper he laughs at and tosses (S10): rises, then flutters down */
export const paperPos = (t: number): V3 | null => {
  if (t < 12.86 || t >= T.S11) return null;
  const u = (t - 12.86) / (T.S11 - 12.86);
  return [-0.6 + 0.2 * u, 1.0 + 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.4)), 1.3 - 0.2 * u];
};

// ------------------------------------------------------------------ actors (idle layer on everyone)
export const heroActor = (t: number): Actor => alive({ key: "hero", look: HERO, pose: poseHero(t), emotion: emotionHero(t), s: S_HERO, blinkSeed: 1 }, t);
export const sisterActor = (t: number): Actor => alive({ key: "sister", look: SISTER, pose: poseSister(t), emotion: emotionSister(t), s: S_SISTER, blinkSeed: 2 }, t);
export const sellerActor = (t: number): Actor => alive({ key: "seller", look: SELLER, pose: poseSeller(t), emotion: emotionSeller(t), s: S_SELLER, blinkSeed: 3 }, t);
export const blinkHero = (t: number) => (t > 2.2 && t < 2.3) || (t > 30.9 && t < 31.0);
export const blinkSister = (t: number) => (t > 17.0 && t < 17.1) || (t > 33.0 && t < 33.1);
export const blinkSeller = (t: number) => t > 8.9 && t < 9.0;

/** face (head centre) of an actor at time t — aim lenses at these */
export const faceHero = (t: number): V3 => facePoint(poseHero(t), S_HERO);
export const faceSister = (t: number): V3 => facePoint(poseSister(t), S_SISTER);
export const faceSeller = (t: number): V3 => facePoint(poseSeller(t), S_SELLER);
