#!/usr/bin/env node
// Combine the 20 h264-ts chunks rendered by .github/workflows/render.yml
// into the finished Worry Shop video. Run by the combine job; not for local use
// (locally, render.sh does the same steps in one machine).
//
// Steps (mirrors the Remotion distributed-rendering blueprint + render.sh):
//   1. combineChunks(): join the lossless .ts chunks into one 120 fps video.
//   2. ffmpeg tmix: average every 4 sub-frames -> 30 fps motion blur.
//   3. Mux vo/voice.wav as the audio track.
//
// Env (set by the workflow): CHUNKS_DIR, TOTAL_FRAMES, FRAMES_PER_CHUNK,
// SUB_FPS, VERSION, VOICE. Defaults match the 36 s Worry Shop (4320 sub-frames).
import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { combineChunks } from "@remotion/renderer";

const execFileAsync = promisify(execFile);

const CHUNKS_DIR = process.env.CHUNKS_DIR ?? "chunks";
const TOTAL_FRAMES = Number(process.env.TOTAL_FRAMES ?? 4320);
const FRAMES_PER_CHUNK = Number(process.env.FRAMES_PER_CHUNK ?? 216);
const SUB_FPS = Number(process.env.SUB_FPS ?? 120);
const VERSION = process.env.VERSION ?? "v1";
const VOICE = process.env.VOICE ?? "vo/voice.wav";
const SUB = 4; // motion-blur sub-frames per output frame (must match the composition)

const chunkNumber = (file) => Number(file.match(/chunk-(\d+)\.ts$/)[1]);

const files = (await fs.readdir(CHUNKS_DIR))
  .filter((f) => /^chunk-\d+\.ts$/.test(f))
  .sort((a, b) => chunkNumber(a) - chunkNumber(b))
  .map((f) => path.join(CHUNKS_DIR, f));

const expected = TOTAL_FRAMES / FRAMES_PER_CHUNK;
if (files.length !== expected) {
  throw new Error(
    `expected ${expected} chunks in ${CHUNKS_DIR}, found ${files.length}: ${files.join(", ")}`,
  );
}
for (const f of files) {
  const st = await fs.stat(f);
  if (st.size === 0) throw new Error(`chunk is empty: ${f}`);
}
console.log(`combining ${files.length} chunks (${TOTAL_FRAMES} sub-frames at ${SUB_FPS} fps)`);

await fs.mkdir("out", { recursive: true });
const subOut = path.join("out", `worry-shop-${VERSION}-sub.mp4`);
await combineChunks({
  outputLocation: subOut,
  videoFiles: files,
  audioFiles: [],
  codec: "h264",
  fps: SUB_FPS,
  framesPerChunk: FRAMES_PER_CHUNK,
  preferLossless: true,
  compositionDurationInFrames: TOTAL_FRAMES,
  logLevel: "info",
});
console.log(`combined sub-frame video: ${subOut}`);

const finalOut = path.join("out", `worry-shop-${VERSION}.mp4`);
// Same tmix filter as render.sh: average every SUB sub-frames, keep one in SUB.
const filter = `tmix=frames=${SUB}:weights='1 1 1 1',select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/30/TB`;
await execFileAsync("ffmpeg", [
  "-v", "error",
  "-y",
  "-i", subOut,
  "-i", VOICE,
  "-vf", filter,
  "-r", "30",
  "-map", "0:v",
  "-map", "1:a",
  "-c:v", "libx264",
  "-crf", "16",
  "-preset", "slow",
  "-pix_fmt", "yuv420p",
  "-c:a", "aac",
  "-b:a", "192k",
  "-shortest",
  "-map_metadata", "-1",
  "-movflags", "+faststart",
  finalOut,
]);
console.log(`finished: ${finalOut}`);
