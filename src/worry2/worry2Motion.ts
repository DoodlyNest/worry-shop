// The Worry Shop v2 — story motion: shot times (anchored to the REAL Whisper
// word timings in vo/timings-v2.json), cast looks, poses, the hero jar's path,
// emotions. Every value is a pure function of t (seconds). Shots are hard
// cuts, so a character may change place across a cut; inside a shot every
// move is smooth.
//
// Voice (measured): 239 words, 75.15 s, 190.8 wpm (Kokoro am_liam, speed
// 0.7 — speed 1.0 gave 270 wpm, too fast; the storyboard's "1.0 -> ~185 wpm"
// was wrong arithmetic). Twist (Beat 10) spans 48.28–54.00 s = 64–72% of
// the video, landing ~70%.
import { KID_A, KID_B } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import { lerp, ss, SPEC, U } from "../blocky/motion";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { alive, base, CROWD, facePoint, heldWorld, SELLER as LIB_SELLER, walk } from "../library/characters";
import type { Actor } from "../library/characters";
import { ROOM_SPOTS, SHOP } from "../worry/worryMotion";

export { heldWorld, SHOP, ROOM_SPOTS };

export const FPS = 30;
export const TOTAL_S = 75.15;
export const TOTAL_FRAMES = 2256; // 75.2 s at 30 fps (covers the 75.15 s voice)
export const SUB_FRAMES = TOTAL_FRAMES * 4;

// ------------------------------------------------------------------ shot times (s), cut on the word onset
export const T2 = {
  B00: 0, B01: 6.44, B02a: 9.96, B02b: 11.02, B03a: 13.78, B03b: 15.48, B03c: 17.54,
  B04a: 19.08, B04b: 22.4, B05a: 25.04, B05b: 27.34, B06a: 32.06, B06b: 35.94,
  B07: 37.72, B08: 41.88, B09a: 44.34, B09b: 45.88, B09c: 47.34, B10: 48.28,
  B11: 54.0, B12a: 56.84, B12b: 60.24, B13: 61.7, B14a: 65.3, B14b: 66.94,
  B15a: 69.48, B15b: 71.8, B15c: 73.22, END: 75.15,
  cloudFlow0: 11.3, cloudFlow1: 12.6, // the cloud flows from his head into the jar
  jarFlare0: 12.24, jarFlare1: 13.12, // the jar flares as the cloud lands
  pickUp: 45.34, // "picked": sister takes the jar off the shelf
  picked: 45.88, // "up.": jar is in her hand
  paid: 46.32, // "paid": her coins are on the counter
  worried: 49.14, // "worried": the worry lands on the sister
  cloudFull: 51.62, // "smile faded": her cloud is full-grown
  buyBack: 55.64, // "bought": hero reaches for the jar
  bought: 56.0, // jar is in the hero's hand
  shelfMove: 32.06, // hero jar: counter -> shelf (hidden by the B05b->B06a cut)
  lighter: 63.62, // "lighter": the orb shrinks
};

// ------------------------------------------------------------------ cast (one saturated colour + one accessory set each)
export const HERO2: Look = {
  ...KID_A,
  eyeScale: 1.38,
  belt: "#2a3a8a",
  cuffs: "#ffd23a",
  acc: { backpack: ["#ff4fa3", "#ffd23a"] }, // rocket backpack
};
export const SISTER2: Look = { ...KID_B, eyeScale: 1.2 }; // pink, hair puffs
export const SELLER2: Look = LIB_SELLER; // hunched, apron, tiny round glasses, one antenna
export const FRIEND2: Look = { ...CROWD[1], shirt: "#7fe3b8" }; // blue skin, mint shirt
export const MOTHER2: Look = CROWD[3]; // yellow-green skin, purple shirt
export const BOY2: Look = CROWD[4]; // orange skin, blue shirt
export const S_HERO2 = 1;
export const S_SISTER2 = 0.7;
export const S_SELLER2 = 0.7;
export const S_FRIEND2 = 0.9;
export const S_MOTHER2 = 1.05;
export const S_BOY2 = 0.85;

// ------------------------------------------------------------------ small helpers
const hop = (t: number, t0: number, dur: number, h: number) => {
  const u = (t - t0) / dur;
  return u <= 0 || u >= 1 ? 0 : h * Math.sin(Math.PI * u);
};
// off-screen parking spots (out of every shot's frame)
const PARK_HERO: [number, number] = [-4.5, 2.5];
const PARK_SISTER: [number, number] = [5.5, 4.5];
const PARK_FRIEND: [number, number] = [5.5, 4.5];
const PARK_MOTHER: [number, number] = [5.5, 4.5];
const PARK_BOY: [number, number] = [5.5, 4.5];

// ------------------------------------------------------------------ hero
export const poseHero2 = (t: number): Pose => {
  if (t < T2.B01) {
    // B00 hook: facing the camera, WORRIED (not smiling — the danger must be visible), a small bounce
    return { ...base(0, 1.4, 0.12, S_HERO2), armL: 0.35, armR: 0.35, headPitch: -0.05, bob: -0.012 * (0.5 + 0.5 * Math.cos(2 * Math.PI * t * 1.1)) };
  }
  if (t < T2.B02a) {
    // B01: holds the TEST paper, confused — paper up where it can be read
    return { ...base(0, 1.2, 0.1, S_HERO2), armL: 0.4, armR: 1.0, outR: 0.2, headPitch: 0.1 };
  }
  if (t < T2.B02b) return walk(2.2, 2.2, -1.99, t, T2.B02a, 1.1, S_HERO2, { headPitch: 0.02 }); // walks in, face in profile (never his back)
  if (t < T2.B03a) {
    // B02b: puts the worry in the glowing jar (right arm lowers toward the jar)
    const put = ss(11.5, T2.cloudFlow1, t);
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO2), armL: 0.4, armR: lerp(1.25, 0.55, put), outR: 0.25, headPitch: 0.22, pitch: 0.08 };
  }
  if (t < T2.B03b) return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO2), armL: 0.4, armR: 0.5, headPitch: 0.1 }; // watches the seller
  if (t < T2.B03c) {
    // B03b: ten coins on the counter in front of him, his open hand beside
    // them — he is counting what the seller gave him (the palm macro hid
    // coins behind his own arm, so the coins are on the counter now)
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO2), armL: 0.4, armR: 1.3, outR: 0.15, headPitch: 0.3 };
  }
  if (t < T2.B04a) {
    // B03c: joy — one big hop, arms up, laughing; the sky above him is EMPTY
    return { ...base(0.5, 1.2, 0.2, S_HERO2, { y: (0.54 - 0.003) + hop(t, T2.B03c, 1.54, 0.16) }), armL: 2.6, armR: 2.6, outL: 0.35, outR: 0.35, headPitch: -0.18 };
  }
  if (t < T2.B04b) {
    // B04a: playing — skips in place, kicks the ball, the TEST paper flutters above
    const ph = 2 * Math.PI * 1.1 * (t - T2.B04a);
    return {
      ...base(-0.6, 1.0, 0.4, S_HERO2),
      y: 0.537 + 0.02 * Math.abs(Math.sin(ph)),
      legL: 0.4 * Math.sin(ph), legR: -0.4 * Math.sin(ph), armL: -0.3 * Math.sin(ph), armR: 0.3 * Math.sin(ph),
      headPitch: -0.08, bob: -0.01,
    };
  }
  if (t < T2.B05a) {
    // B04b: laughing with his friend, arms up
    return { ...base(-0.2, 1.6, 0.3, S_HERO2), armL: 1.2, armR: 1.2, outL: 0.3, outR: 0.3, headPitch: -0.15 };
  }
  if (t < T2.B05b) {
    // B05a: playing in the background while the seller watches (same skip as B04a)
    const ph = 2 * Math.PI * 1.1 * (t - T2.B05a);
    return {
      ...base(-0.6, 1.0, 0.4, S_HERO2),
      y: 0.537 + 0.02 * Math.abs(Math.sin(ph)),
      legL: 0.4 * Math.sin(ph), legR: -0.4 * Math.sin(ph), armL: -0.3 * Math.sin(ph), armR: 0.3 * Math.sin(ph),
      headPitch: -0.08, bob: -0.01,
    };
  }
  if (t < T2.B06a) {
    // B05b: beside the seller, laughing — the contrast shot
    return { ...base(0.2, 1.8, 0.2, S_HERO2), armL: 1.2, armR: 1.2, outL: 0.3, outR: 0.3, headPitch: -0.15 };
  }
  if (t < T2.B07) return base(PARK_HERO[0], PARK_HERO[1], 0, S_HERO2); // off-screen: the shop sells on without him
  if (t < T2.B08) {
    // B07: freezes, shock — he has seen the shelf (face FRONT, never his
    // back). He stands right of the 20 COINS tag so it stays visible beside
    // him, and his left arm stays low so it never covers the tag.
    return { ...base(-0.6, -1.8, 0.1, S_HERO2), armL: 0.6, armR: 0.9, outL: 0.25, outR: 0.4, headPitch: -0.05 };
  }
  if (t < T2.B09a) return base(PARK_HERO[0], PARK_HERO[1], 0, S_HERO2); // B08: the tag close-up, he is off-screen
  if (t < T2.B09c) {
    // B09a–B09b: watches his sister at the shelf, then at the counter
    const yaw = lerp(-2.0, 0.9, ss(T2.B09b, T2.B09b + 0.4, t));
    return { ...base(0.3, 0.2, yaw, S_HERO2), armL: 0.3, armR: 0.3, headPitch: 0.08 };
  }
  if (t < T2.B10) return { ...base(0.8, 1.0, 0.2, S_HERO2), armL: 0.3, armR: 0.3, headPitch: 0.05, headYaw: 0.3 }; // B09c two-shot: faces the camera, head turned toward her
  if (t < T2.B11) {
    // B10: concern grows as the worry lands on her. He stands BESIDE her
    // now (not 1.3 m away) so both faces fit one frame, both facing the
    // camera, his head turned toward her.
    const sad = ss(T2.cloudFull, T2.cloudFull + 0.5, t);
    return { ...base(0.35, 1.2, 0.2, S_HERO2), armL: 0.2, armR: 0.2, pitch: 0.04 + 0.08 * sad, headPitch: 0.06 + 0.2 * sad, headYaw: 0.3 };
  }
  if (t < T2.B12a) {
    // B11: determined — chin up, then reaches for the jar in her hands
    const reach = ss(T2.buyBack, T2.bought, t);
    return { ...base(0.35, 1.2, 0.2, S_HERO2), armL: 0.75, armR: lerp(0.75, 1.2, reach), outL: 0.25, outR: 0.25, headPitch: -0.08, pitch: -0.04, headYaw: 0.3 };
  }
  if (t < T2.B12b) {
    // B12a: at the counter, slides the twenty coins to the seller
    return { ...base(SHOP.heroCounter[0], SHOP.heroCounter[2], Math.PI / 2, S_HERO2), armL: 0.4, armR: 1.2, outR: 0.2, headPitch: 0.15, pitch: 0.05 };
  }
  if (t < T2.B13) {
    // B12b: pockets turned out — arms wide, head shaking, warm light only (shirt stays yellow)
    return { ...base(0, 1.2, 0.2, S_HERO2), armL: 0.5, armR: 0.5, outL: 1.15, outR: 1.15, headPitch: 0.15, headYaw: 0.25 * Math.sin((t - T2.B12b) * 5) };
  }
  if (t < T2.B14a) {
    // B13: holds the jar to his chest — it feels lighter, small relieved smile
    return { ...base(0, 1.2, 0.2, S_HERO2), armL: 0.95, armR: 0.95, outL: 0.15, outR: 0.15, headPitch: 0.12, pitch: 0.04 };
  }
  if (t < T2.B14b) {
    // B14a (room): sits at the desk, studying — head down over the open book
    return { ...base(1.5, 0.2, 1.57, S_HERO2), y: (SPEC.shoe.d * U) / 2 + 0.004, legL: Math.PI / 2 + 0.08, legR: Math.PI / 2 + 0.08, armL: 0.95, armR: 0.95, outL: 0.12, outR: 0.12, headPitch: 0.34, pitch: 0.12 };
  }
  if (t < T2.B15a) {
    // B14b: holds up the test paper — passed, BARELY (B-, never A+)
    return { ...base(0.2, -0.2, 0.1, S_HERO2), armL: 0.4, armR: 1.7, outR: 0.2, headPitch: -0.1 };
  }
  if (t < T2.B15b) return { ...base(ROOM_SPOTS.rug[0], ROOM_SPOTS.rug[2], 0.4, S_HERO2), y: (SPEC.shoe.d * U) / 2 + 0.004, legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.5, armR: 0.5, headPitch: 0.1 }; // B15a: sits, turns to the door
  // B15b–B15c: sits beside his sister, looks up at her, warm smile
  const lookUp = ss(T2.B15c, T2.B15c + 0.4, t);
  return {
    ...base(ROOM_SPOTS.rug[0], ROOM_SPOTS.rug[2], 0.9, S_HERO2),
    y: (SPEC.shoe.d * U) / 2 + 0.004, legL: Math.PI / 2, legR: Math.PI / 2,
    armL: 0.4, armR: 0.4, headPitch: lerp(0.12, -0.1, lookUp), headYaw: lerp(0.1, 0.3, lookUp),
  };
};
export const emotionHero2 = (t: number): Emotion => {
  if (t < T2.B01) return "sad"; // worried, not happy
  if (t < T2.B02a) return "curious"; // confused by the test
  if (t < T2.B03a) return "sad"; // putting the worry in
  if (t < T2.B03b) return "happy";
  if (t < T2.B03c) return "happy"; // coins!
  if (t < T2.B06a) return "joy"; // free day
  if (t < T2.B07) return "happy";
  if (t < T2.B08) return "shock"; // he has seen the shelf
  if (t < T2.B09a) return "shock";
  if (t < T2.B10) return "shock"; // watching her buy it
  if (t < T2.cloudFull) return "curious"; // concern growing
  if (t < T2.B11) return "sad";
  if (t < T2.B12a) return "curious"; // determined
  if (t < T2.B12b) return "curious";
  if (t < T2.B13) return "sad"; // pockets empty — the tear belongs HERE
  if (t < T2.B14a) return "happy"; // lighter, relieved
  if (t < T2.B14b) return "curious"; // studying
  return "happy"; // passed, barely — and the warm ending
};

// ------------------------------------------------------------------ sister
export const poseSister2 = (t: number): Pose => {
  if (t < T2.B09a) return base(PARK_SISTER[0], PARK_SISTER[1], 0, S_SISTER2); // off-screen until she appears
  if (t < T2.B09b) {
    // B09a: reaches for the jar on the shelf — and GLANCES at the camera as
    // she takes it (v1's proven fix): head turns -45° toward the east camera,
    // ramping in over the first 0.3 s so it is full by the proof frame. Body
    // stays facing the shelf (yaw π); only the head turns.
    const reach = ss(45.0, T2.pickUp, t);
    const glance = lerp(0, -0.78, ss(44.6, 44.9, t));
    return { ...base(-1.75, -2.55, Math.PI, S_SISTER2), armL: 0.2, armR: lerp(0.3, 1.35, reach), outR: lerp(0.1, 0.35, reach), headPitch: -0.05, headYaw: glance };
  }
  if (t < T2.B09c) {
    // B09b: at the counter, pays (coins in her right hand until "paid").
    // Her head turns toward the south camera (v1's glance fix) so her face
    // reads while she pays the seller. Her left arm holds the jar up at
    // waist height so it stays in frame.
    const paid = ss(46.0, T2.paid, t);
    return { ...base(2.6, 1.5, Math.PI / 2, S_SISTER2), armL: 0.7, armR: lerp(1.15, 0.4, paid), outR: 0.25, headPitch: 0.1, headYaw: -0.85 };
  }
  if (t < T2.B10) {
    // B09c: turns to her brother, jar in both hands, smiling — face front.
    // She faces the camera (south), head turned toward him.
    return { ...base(1.2, 1.2, 0.2, S_SISTER2), armL: 0.3, armR: 0.35, headPitch: 0.02, headYaw: -0.3 };
  }
  if (t < T2.B11) {
    // B10: "now I'm worried for you" — smile fades, shoulders drop, the worry lands on her
    const land = ss(T2.worried, T2.worried + 0.4, t);
    const drop = ss(50.24, 50.84, t);
    return { ...base(1.2, 1.2, 0.2, S_SISTER2), armL: lerp(0.3, 0.06, drop), armR: lerp(0.35, 0.1, drop), pitch: 0.1 * land + 0.1 * drop, headPitch: 0.02 + 0.2 * land + 0.12 * drop, headYaw: -0.3 };
  }
  if (t < T2.B12a) {
    // B11: shoulders dropped, smile gone, jar held low — then hands it back
    const give = ss(T2.buyBack, T2.bought, t);
    return { ...base(1.2, 1.2, 0.2, S_SISTER2), armL: 0.06, armR: lerp(0.1, 1.15, give), outR: 0.25, pitch: 0.2, headPitch: 0.32, headYaw: -0.3 };
  }
  if (t < T2.B15a) return base(PARK_SISTER[0], PARK_SISTER[1], 0, S_SISTER2); // off-screen in the shop again
  if (t < T2.B15b) return walk(ROOM_SPOTS.door[0], ROOM_SPOTS.door[2], 3.11, t, T2.B15a, 1.1, S_SISTER2); // walks into the room, coins in hand
  if (t < T2.B15c) {
    // B15b: sits beside him on the rug, coins in her open hand — face front, never her back
    return { ...base(0.95, -0.2, 0.2, S_SISTER2), y: ((SPEC.shoe.d * U) / 2 + 0.004) * S_SISTER2, legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.4, armR: 0.9, outR: 0.2, headPitch: -0.05, headYaw: -0.25 };
  }
  return { ...base(0.95, -0.2, 0.2, S_SISTER2), y: ((SPEC.shoe.d * U) / 2 + 0.004) * S_SISTER2, legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.4, armR: 0.7, outR: 0.2, headPitch: -0.08, headYaw: -0.25 };
};
export const emotionSister2 = (t: number): Emotion => {
  if (t < T2.worried) return "joy";
  if (t < T2.cloudFull) return "curious";
  if (t < T2.B15a) return "sad";
  return "happy";
};

// ------------------------------------------------------------------ seller
export const poseSeller2 = (t: number): Pose => {
  if (t >= T2.B05a && t < T2.B05b) {
    // B05a: at the shop door, watching the hero play — serious, facing into the shop
    return { ...base(-5.0, 2.2, Math.PI / 2, S_SELLER2), pitch: 0.22, armL: 0.85, armR: 0.85, outL: 0.15, outR: 0.15, headPitch: 0.12 };
  }
  if (t >= T2.B05b && t < T2.B06a) {
    // B05b: beside the hero, serious, head turned toward the boy
    return { ...base(-1.0, 1.8, 0.2, S_SELLER2), pitch: 0.22, armL: 0.85, armR: 0.85, outL: 0.15, outR: 0.15, headPitch: 0.12, headYaw: -0.4 };
  }
  // everywhere else: behind the counter, hunched; arm moves only for a handover
  const give = t >= T2.B03a && t < T2.B03b ? ss(T2.B03a, T2.B03a + 0.4, t) : t >= T2.B03b && t < T2.B03c ? 1 - ss(T2.B03b, T2.B03b + 0.4, t) : 0;
  const takeMother = t >= T2.B06a && t < T2.B06b ? ss(35.06, 35.44, t) : 0;
  const takeBoy = t >= T2.B06b && t < T2.B07 ? ss(36.72, 37.04, t) : 0;
  const takeSister = t >= T2.B09b && t < T2.B09c ? ss(T2.paid, T2.paid + 0.34, t) : 0;
  const takeHero = t >= T2.B12a && t < T2.B12b ? ss(57.48, 57.8, t) : 0;
  const armR = 0.85 + 0.5 * Math.max(give, takeMother, takeBoy, takeSister, takeHero);
  // when he hands coins over or takes a payment he looks up toward the
  // customer (and the south camera) — v1's glance fix — so his face reads
  // instead of the back of his head
  const glance = t >= T2.B03a && t < T2.B03b ? 0.9 : t >= T2.B09b && t < T2.B09c ? 0.9 : t >= T2.B12a && t < T2.B12b ? 0.9 : 0;
  return { ...base(SHOP.seller[0], SHOP.seller[2], -Math.PI / 2, S_SELLER2), pitch: 0.22, armL: 0.85, armR, outL: 0.15, outR: 0.15, headPitch: 0.12, headYaw: glance };
};
export const emotionSeller2 = (t: number): Emotion => {
  if (t >= T2.B03a && t < T2.B03b) return "happy"; // smiles, gives the coins
  if (t >= T2.B05a && t < T2.B06a) return "sad"; // serious — the warning
  if (t >= T2.B06a && t < T2.B07) return "happy"; // selling to others
  if (t >= T2.B09b && t < T2.B09c) return "happy"; // takes her payment
  if (t >= T2.B12a && t < T2.B12b) return "happy"; // takes the double price
  return "curious";
};

// ------------------------------------------------------------------ friend (Beat 4)
export const poseFriend2 = (t: number): Pose => {
  if (t < T2.B04b) return base(PARK_FRIEND[0], PARK_FRIEND[1], 0, S_FRIEND2);
  if (t < T2.B05a) {
    // shrugs at the hero: arms out, quizzical head tilt
    return { ...base(1.2, 1.6, -Math.PI / 2, S_FRIEND2), armL: 0.4, armR: 0.4, outL: 0.6, outR: 0.6, headPitch: 0.05, headYaw: 0.2 };
  }
  return base(PARK_FRIEND[0], PARK_FRIEND[1], 0, S_FRIEND2);
};
export const emotionFriend2 = (): Emotion => "curious";

// ------------------------------------------------------------------ tired mother (Beat 6)
export const poseMother2 = (t: number): Pose => {
  if (t < T2.B06a) return base(PARK_MOTHER[0], PARK_MOTHER[1], 0, S_MOTHER2);
  if (t < T2.B06b) {
    // droopy shoulders, head down; hands the coins over at "bought" (35.06).
    // Her head turns toward the south camera (v1's glance fix) so her tired
    // face reads while she pays.
    const paid = ss(35.06, 35.44, t);
    return { ...base(2.35, 0.8, Math.PI / 2, S_MOTHER2), pitch: 0.15, armL: 0.06, armR: lerp(1.15, 0.4, paid), outR: 0.25, headPitch: 0.25, headYaw: -0.7 };
  }
  return base(PARK_MOTHER[0], PARK_MOTHER[1], 0, S_MOTHER2);
};
export const emotionMother2 = (): Emotion => "sad";

// ------------------------------------------------------------------ scared boy (Beat 6)
export const poseBoy2 = (t: number): Pose => {
  if (t < T2.B06a) return base(PARK_BOY[0], PARK_BOY[1], 0, S_BOY2);
  if (t < T2.B06b) {
    // B06a: stands back beside his mother, scared, watching her pay — he
    // must be in the B06 still too (the beat is mother AND boy, not mother alone)
    return { ...base(1.5, 1.3, 0.6, S_BOY2), armL: 0.6, armR: 0.6, outL: 0.2, outR: 0.2, headPitch: 0.1 };
  }
  if (t < T2.B07) {
    // scared, arms half-up; hands the coins over at "bought" (36.72)
    const paid = ss(36.72, 37.04, t);
    return { ...base(2.35, 0.8, Math.PI / 2, S_BOY2), armL: 0.6, armR: lerp(1.15, 0.4, paid), outL: 0.2, outR: 0.25, headPitch: 0.1, headYaw: -0.7 };
  }
  return base(PARK_BOY[0], PARK_BOY[1], 0, S_BOY2);
};
export const emotionBoy2 = (): Emotion => "shock";

// ------------------------------------------------------------------ the hero jar (one prop, tracked through the story)
export const jarGlow2 = (t: number): number => {
  if (t < T2.jarFlare0) return 0.7; // empty jar, faintly glowing on the counter
  if (t < T2.jarFlare1) return lerp(0.7, 2.2, ss(T2.jarFlare0, T2.jarFlare1, t)); // worry drops in: flares
  if (t < T2.shelfMove) return 2.2; // bright on the counter
  if (t < T2.pickUp) return 1.6; // on the shelf, priced
  if (t < T2.B10) return 1.8; // in her hand
  if (t < T2.B11) return 1.2; // hers now — duller, heavier
  if (t < T2.B13) return 1.8; // bought back
  return 1.0; // lighter than before
};
/** the worry blob inside the jar: EMPTY until the cloud flows in, then
 * full; shrinks once it feels lighter */
export const jarBlobScale2 = (t: number): number => {
  if (t < T2.cloudFlow0) return 0; // the jar is empty until the worry flows in
  if (t < T2.cloudFlow1) return lerp(0, 1, ss(T2.cloudFlow0, T2.cloudFlow1, t));
  if (t < T2.lighter) return 1;
  return lerp(1, 0.65, ss(T2.lighter, T2.lighter + 0.72, t));
};

/** world position of the hero jar's base. In room shots the Room set's own
 * window jar shows it instead, so this is only used for t < T2.B14a. */
export const jarPos2 = (t: number): V3 => {
  if (t < T2.shelfMove) return SHOP.jarCounter;
  if (t < T2.pickUp) return SHOP.jarShelf;
  if (t < T2.picked) {
    const u = ss(T2.pickUp, T2.picked, t);
    const h = heldWorld(poseSister2(t), "R", S_SISTER2);
    return [lerp(SHOP.jarShelf[0], h[0], u), lerp(SHOP.jarShelf[1], h[1], u), lerp(SHOP.jarShelf[2], h[2], u)];
  }
  if (t < T2.buyBack) return heldWorld(poseSister2(t), "L", S_SISTER2);
  if (t < T2.bought) {
    const u = ss(T2.buyBack, T2.bought, t);
    const a = heldWorld(poseSister2(t), "L", S_SISTER2);
    const b = heldWorld(poseHero2(t), "R", S_HERO2);
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  }
  return heldWorld(poseHero2(t), "R", S_HERO2);
};

// ------------------------------------------------------------------ the worry clouds
/** the hero's cloud: above his head (B00–B02a), flowing into the jar (B02b),
 * gone while he is free (B03c–B12b), small and faint again in B13. */
export const heroCloud2 = (t: number): { p: V3; s: number } | null => {
  if (t < T2.cloudFlow0) {
    const s = t < T2.B01 ? 0.8 : t < T2.B02a ? 1.1 : 1.0;
    const f = faceHero2(t);
    return { p: [f[0], f[1] + 0.48, f[2]], s };
  }
  if (t < T2.cloudFlow1) {
    const u = ss(T2.cloudFlow0, T2.cloudFlow1, t);
    const f = faceHero2(t);
    const head: V3 = [f[0], f[1] + 0.48, f[2]];
    const jar: V3 = [SHOP.jarCounter[0], SHOP.jarCounter[1] + 0.4, SHOP.jarCounter[2]];
    return { p: [lerp(head[0], jar[0], u), lerp(head[1], jar[1], u), lerp(head[2], jar[2], u)], s: lerp(1.0, 0.1, u) };
  }
  if (t >= T2.B13 && t < T2.B14a) {
    const f = faceHero2(t);
    return { p: [f[0], f[1] + 0.48, f[2]], s: 0.35 };
  }
  return null;
};
/** the sister's cloud: appears above HER head at "worried", grows to full
 * by "smile faded", fades as he buys the jar back. */
export const sisterCloud2 = (t: number): { p: V3; s: number } | null => {
  if (t < T2.worried) return null;
  if (t < T2.cloudFull) {
    const f = faceSister2(t);
    return { p: [f[0], f[1] + 0.38, f[2]], s: lerp(0, 0.85, ss(T2.worried, T2.cloudFull, t)) };
  }
  if (t < T2.buyBack) {
    const f = faceSister2(t);
    return { p: [f[0], f[1] + 0.38, f[2]], s: 0.85 };
  }
  if (t < T2.B12a) {
    const f = faceSister2(t);
    return { p: [f[0], f[1] + 0.38, f[2]], s: lerp(0.85, 0, ss(T2.buyBack, T2.B12a, t)) };
  }
  return null;
};

// ------------------------------------------------------------------ small story props
/** the ball he plays with (B04a): bounces beside him, to his LEFT — never
 * between him and the camera (the push-in made it a giant blob) */
export const ballPos2 = (t: number): V3 | null => {
  if (t < T2.B04a || t >= T2.B04b) return null;
  const u = (t - T2.B04a) / (T2.B04b - T2.B04a);
  return [-1.2 + 0.3 * Math.sin(u * Math.PI * 3), 0.16 + 0.25 * Math.abs(Math.sin(u * Math.PI * 4)), 1.0];
};
/** the test paper he laughs at and tosses (B04a): flutters up and to his
 * left — never in front of his face */
export const paperPos2 = (t: number): V3 | null => {
  if (t < 20.44 || t >= T2.B04b) return null;
  const u = (t - 20.44) / (T2.B04b - 20.44);
  return [-1.3 + 0.15 * u, 1.3 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.4)), 0.9];
};

// ------------------------------------------------------------------ actors (idle layer on everyone)
export const heroActor2 = (t: number): Actor => alive({ key: "hero2", look: HERO2, pose: poseHero2(t), emotion: emotionHero2(t), s: S_HERO2, blinkSeed: 1 }, t);
export const sisterActor2 = (t: number): Actor => alive({ key: "sister2", look: SISTER2, pose: poseSister2(t), emotion: emotionSister2(t), s: S_SISTER2, blinkSeed: 2 }, t);
export const sellerActor2 = (t: number): Actor => alive({ key: "seller2", look: SELLER2, pose: poseSeller2(t), emotion: emotionSeller2(t), s: S_SELLER2, blinkSeed: 3 }, t);
export const friendActor2 = (t: number): Actor => alive({ key: "friend2", look: FRIEND2, pose: poseFriend2(t), emotion: emotionFriend2(), s: S_FRIEND2, blinkSeed: 4 }, t);
export const motherActor2 = (t: number): Actor => alive({ key: "mother2", look: MOTHER2, pose: poseMother2(t), emotion: emotionMother2(), s: S_MOTHER2, blinkSeed: 5 }, t);
export const boyActor2 = (t: number): Actor => alive({ key: "boy2", look: BOY2, pose: poseBoy2(t), emotion: emotionBoy2(), s: S_BOY2, blinkSeed: 6 }, t);
export const blinkHero2 = (t: number) => (t > 2.2 && t < 2.3) || (t > 68.0 && t < 68.1);
export const blinkSister2 = (t: number) => (t > 45.0 && t < 45.1) || (t > 72.0 && t < 72.1);
export const blinkSeller2 = (t: number) => t > 14.0 && t < 14.1;

/** face (head centre) of an actor at time t — aim lenses at these */
export const faceHero2 = (t: number): V3 => facePoint(poseHero2(t), S_HERO2);
export const faceSister2 = (t: number): V3 => facePoint(poseSister2(t), S_SISTER2);
export const faceSeller2 = (t: number): V3 => facePoint(poseSeller2(t), S_SELLER2);
export const faceFriend2 = (t: number): V3 => facePoint(poseFriend2(t), S_FRIEND2);
export const faceMother2 = (t: number): V3 => facePoint(poseMother2(t), S_MOTHER2);
export const faceBoy2 = (t: number): V3 => facePoint(poseBoy2(t), S_BOY2);
