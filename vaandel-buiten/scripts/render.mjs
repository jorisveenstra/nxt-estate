// Rendert alle video's: body één keer per body, elke hook apart (beide zonder geluid), geluid per video uit de
// volledige compositie, en plakt alles met ffmpeg (harde cut, video ongewijzigd gekopieerd).
//   node scripts/render.mjs            alles
//   node scripts/render.mjs 1          alleen body 1
//   node scripts/render.mjs stills     alleen controlebeelden (out/stills)
// REMOTION_BROWSER = pad naar chrome-headless-shell (anders zoekt Remotion zelf).
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const browserExecutable = process.env.REMOTION_BROWSER || undefined;
const chromeMode = "headless-shell";
const timing = JSON.parse(fs.readFileSync(path.join(ROOT, "src/timing.json"), "utf8"));
const arg = process.argv[2];
const bodies = Object.keys(timing).filter((b) => !arg || arg === "stills" || arg === b);

// Bronbeelden: elke clip één keer uitpakken naar public/frames/<clip>/0001.jpg ... (niet in git of het bronarchief).
// Renderen vanaf losse beelden houdt het geheugen laag en geeft exact het juiste bronbeeld per frame.
for (const f of fs.readdirSync(path.join(ROOT, "public/clips")).filter((f) => f.endsWith(".mp4"))) {
  const map = path.join(ROOT, "public/frames", path.basename(f, ".mp4"));
  if (fs.existsSync(path.join(map, "0192.jpg"))) continue;
  fs.mkdirSync(map, { recursive: true });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(ROOT, "public/clips", f), "-q:v", "2", "-start_number", "1", path.join(map, "%04d.jpg")]);
}

const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts"), publicDir: path.join(ROOT, "public") });
const comp = (id) => selectComposition({ serveUrl, id, browserExecutable, chromeMode });

async function pool(taken, n) {
  const rij = [...taken];
  await Promise.all(Array.from({ length: n }, async () => {
    while (rij.length) await rij.shift()();
  }));
}

if (arg === "stills") {
  fs.mkdirSync(path.join(OUT, "stills"), { recursive: true });
  const frames = JSON.parse(process.argv[3] || "{}"); // {"BodyDeel1":[10,200], ...}
  const taken = [];
  for (const [id, lijst] of Object.entries(frames)) {
    const composition = await comp(id);
    for (const frame of lijst) {
      taken.push(() => renderStill({ composition, serveUrl, frame, browserExecutable, chromeMode, imageFormat: "jpeg", jpegQuality: 80,
        output: path.join(OUT, "stills", `${id}-${String(frame).padStart(4, "0")}.jpg`) }));
    }
  }
  await pool(taken, 3);
  process.exit(0);
}

const video = { codec: "h264", crf: 23, pixelFormat: "yuv420p", colorSpace: "bt709", imageFormat: "jpeg", jpegQuality: 92, muted: true, x264Preset: "medium" };
const taken = [];
const segment = (id) => async () => {
  const uit = path.join(OUT, "seg", `${id}.mp4`);
  if (fs.existsSync(uit)) return;
  const t0 = Date.now();
  await renderMedia({ ...video, composition: await comp(id), serveUrl, outputLocation: uit + ".tmp.mp4", browserExecutable, chromeMode, concurrency: 2 });
  fs.renameSync(uit + ".tmp.mp4", uit);
  console.log(`${id} gerenderd in ${Math.round((Date.now() - t0) / 1000)} s`);
};
const geluid = (id) => async () => {
  const uit = path.join(OUT, "audio", `${id}.wav`);
  if (fs.existsSync(uit)) return;
  await renderMedia({ codec: "wav", composition: await comp(id), serveUrl, outputLocation: uit + ".tmp.wav", browserExecutable, chromeMode, concurrency: 1 });
  fs.renameSync(uit + ".tmp.wav", uit);
  console.log(`${id} geluid klaar`);
};
fs.mkdirSync(path.join(OUT, "seg"), { recursive: true });
fs.mkdirSync(path.join(OUT, "audio"), { recursive: true });
for (const b of bodies) {
  taken.push(segment(`BodyDeel${b}`));
  timing[b].hooks.forEach((_, i) => taken.push(segment(`Hook${b}-${i + 1}`), geluid(`Body${b}-Hook${i + 1}`)));
}
await pool(taken, 2); // vier kernen: twee renders tegelijk, elk met twee tabbladen

for (const b of bodies) {
  for (let h = 1; h <= timing[b].hooks.length; h++) {
    const lijst = path.join(OUT, "seg", `lijst-${b}-${h}.txt`);
    fs.writeFileSync(lijst, [`Hook${b}-${h}`, `BodyDeel${b}`].map((s) => `file '${path.join(OUT, "seg", s + ".mp4")}'`).join("\n"));
    const uit = path.join(OUT, `Vaandel Buiten - Body ${b} Hook ${h}.mp4`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lijst, "-i", path.join(OUT, "audio", `Body${b}-Hook${h}.wav`),
      "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", uit]);
    console.log("klaar:", path.basename(uit));
  }
}
