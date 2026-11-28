#!/usr/bin/env node
// Combine the 24 h264-ts chunks rendered by .github/workflows/render.yml
// into the finished Worry Shop v2 video. Run by the combine job; not for local use
// (locally, render.sh does the same steps in one machine).
//
// Steps (mirrors the Remotion distributed-rendering blueprint + render.sh):
//   1. ffmpeg concat demuxer: join the lossless .ts chunks into one 120 fps
//      video (stream copy, no re-encode).
//   2. ffmpeg tmix: average every 4 sub-frames -> 30 fps motion blur.
//   3. Mux vo/voice.wav as the audio track.
//
// WHY NOT combineChunks(): Remotion 4.0.540's combineChunks runs ffmpeg with
// CWD set to the ffmpeg binary's own directory (cwd = path.dirname(bin) in
// @remotion/renderer), so the RELATIVE input/output paths this script used to
// pass resolved against the wrong directory. The GitHub combine job failed
// identically twice with ffmpeg concat-protocol ENOENT even though all 20
// chunk files were present. The concat demuxer below uses ABSOLUTE paths for
// the file list, the input list and the output, so no step depends on ffmpeg's
// working directory at all. Proven locally: relative paths fail, absolute
// paths open, demuxer join works end to end.
//
// Env (set by the workflow): CHUNKS_DIR, TOTAL_FRAMES, FRAMES_PER_CHUNK,
// SUB_FPS, VERSION, VOICE. Defaults match the 75.2 s Worry Shop v2 (9024 sub-frames).
// JOIN_ONLY=1 (local testing only): stop after step 1.
import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const CHUNKS_DIR = process.env.CHUNKS_DIR ?? "chunks";
const TOTAL_FRAMES = Number(process.env.TOTAL_FRAMES ?? 9024);
const FRAMES_PER_CHUNK = Number(process.env.FRAMES_PER_CHUNK ?? 376);
const SUB_FPS = Number(process.env.SUB_FPS ?? 120);
const VERSION = process.env.VERSION ?? "v2";
const VOICE = process.env.VOICE ?? "vo/voice-v2.wav";
const SUB = 4; // motion-blur sub-frames per output frame (must match the composition)

// ffmpeg: prefer a binary that actually ships the tmix filter. The Remotion
// bundled ffmpeg (n7.1) is a MINIMAL build WITHOUT tmix — the v2 combine job
// on GitHub failed on it ("No such filter: 'tmix'", which the filter parser
// mis-reports as a syntax error near the select expression). The system
// ffmpeg (8.1.2 locally, and the one on ubuntu-latest runners) has tmix.
// Resolved to an absolute path when it is the bundled one, so the join works
// no matter what CWD ffmpeg runs in.
import { execFileSync } from "node:child_process";

const bundledFfmpeg = path.resolve(
  "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg",
);
const hasTmix = (bin) => {
  try {
    const out = execFileSync(bin, ["-hide_banner", "-filters"], {
      encoding: "utf8",
      timeout: 15000,
    });
    return /(^|\s)tmix(\s|$)/m.test(out);
  } catch {
    return false;
  }
};
let ffmpegBin = null;
for (const candidate of ["ffmpeg", bundledFfmpeg]) {
  if (hasTmix(candidate)) {
    ffmpegBin = candidate;
    break;
  }
}
if (!ffmpegBin) {
  throw new Error(
    "no ffmpeg with the tmix filter found (tried system ffmpeg and the Remotion bundled ffmpeg)",
  );
}
console.log(`using ffmpeg: ${ffmpegBin}`);

const chunkNumber = (file) => Number(file.match(/chunk-(\d+)\.ts$/)[1]);

const chunksDirAbs = path.resolve(CHUNKS_DIR);
const files = (await fs.readdir(chunksDirAbs))
  .filter((f) => /^chunk-\d+\.ts$/.test(f))
  .sort((a, b) => chunkNumber(a) - chunkNumber(b))
  .map((f) => path.join(chunksDirAbs, f));

const expected = TOTAL_FRAMES / FRAMES_PER_CHUNK;
if (files.length !== expected) {
  throw new Error(
    `expected ${expected} chunks in ${chunksDirAbs}, found ${files.length}: ${files.join(", ")}`,
  );
}
for (const f of files) {
  const st = await fs.stat(f);
  if (st.size === 0) throw new Error(`chunk is empty: ${f}`);
}
console.log(`combining ${files.length} chunks (${TOTAL_FRAMES} sub-frames at ${SUB_FPS} fps)`);

await fs.mkdir("out", { recursive: true });
const subOut = path.resolve("out", `worry-shop-${VERSION}-sub.mp4`);

// Step 1: concat demuxer join. Absolute paths in the file list, absolute
// output — nothing here depends on ffmpeg's working directory.
const listPath = path.resolve("out", `concat-list-${VERSION}.txt`);
const escapeForList = (p) => p.replace(/'/g, `'\\''`);
await fs.writeFile(
  listPath,
  files.map((f) => `file '${escapeForList(f)}'\n`).join(""),
);
await execFileAsync(ffmpegBin, [
  "-v", "error",
  "-y",
  "-f", "concat",
  "-safe", "0",
  "-i", listPath,
  "-c:v", "copy",
  "-r", String(SUB_FPS),
  subOut,
]);
console.log(`combined sub-frame video: ${subOut}`);

if (process.env.JOIN_ONLY === "1") {
  console.log("JOIN_ONLY=1: stopping after the join step");
  process.exit(0);
}

const finalOut = path.resolve("out", `worry-shop-${VERSION}.mp4`);
// Same tmix filter as render.sh: average every SUB sub-frames, keep one in SUB.
const filter = `tmix=frames=${SUB}:weights='1 1 1 1',select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/30/TB`;
await execFileAsync(ffmpegBin, [
  "-v", "error",
  "-y",
  "-i", subOut,
  "-i", path.resolve(VOICE),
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
