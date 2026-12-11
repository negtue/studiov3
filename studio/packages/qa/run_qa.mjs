import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "../..");

const REQUIRED_RIGS = [
  "GutoRig.tsx",
  "IrmaRig.tsx",
  "GutoAdolescenteRig.tsx",
  "MaeRig.tsx",
  "PaiRig.tsx",
  "VoDalvaRig.tsx",
  "GutoAdultoRig.tsx",
  "SupportRig.tsx",
];

const REQUIRED_SCENES = [
  "sala",
  "cozinha",
  "quarto",
  "rua",
  "escola",
  "praca",
  "banheiro",
  "quintal",
  "bairro",
  "cidade",
];

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const tag = ok ? "PASS" : "FAIL";
  console.log(`[QA ${tag}] ${name}: ${detail}`);
}

// 1. TypeScript check
const tscRun =
  process.platform === "win32"
    ? spawnSync("cmd.exe", ["/c", "npx", "tsc", "--noEmit"], {
        cwd: STUDIO_ROOT,
        encoding: "utf8",
      })
    : spawnSync("npx", ["tsc", "--noEmit"], {
        cwd: STUDIO_ROOT,
        encoding: "utf8",
      });
record(
  "typecheck",
  tscRun.status === 0,
  tscRun.status === 0
    ? "tsc --noEmit exited 0"
    : (tscRun.stderr || tscRun.stdout || "tsc failed").trim(),
);

// 2. Rig SVG lint (viewBox, scaleRight, ink rule, no gradients)
const rigsDir = path.join(STUDIO_ROOT, "src", "rigs");
const rigFailures = [];
for (const fileName of REQUIRED_RIGS) {
  const fullPath = path.join(rigsDir, fileName);
  if (!fs.existsSync(fullPath)) {
    rigFailures.push(`${fileName}: missing`);
    continue;
  }
  const src = fs.readFileSync(fullPath, "utf8");
  if (!src.includes('viewBox="0 80 600 920"')) {
    rigFailures.push(`${fileName}: missing viewBox="0 80 600 920"`);
  }
  if (!src.includes("scaleRight={1}")) {
    rigFailures.push(`${fileName}: missing scaleRight={1}`);
  }
  if (/#261E18/i.test(src)) {
    rigFailures.push(`${fileName}: contains legacy #261E18 stroke`);
  }
  if (/<(radial|linear)Gradient/i.test(src)) {
    rigFailures.push(`${fileName}: contains SVG gradient`);
  }
}
record(
  "rigs-lint",
  rigFailures.length === 0,
  rigFailures.length === 0
    ? `${REQUIRED_RIGS.length}/${REQUIRED_RIGS.length} rigs valid (viewBox, scaleRight={1}, #140F0C ink, 0 gradients)`
    : rigFailures.join("; "),
);

// 3. Scene PNG existence & 1080x1920 IHDR dimension verification
const scenesDir = path.join(STUDIO_ROOT, "public", "scenes");
const sceneFailures = [];
for (const sceneId of REQUIRED_SCENES) {
  const pngPath = path.join(scenesDir, sceneId, "far.png");
  if (!fs.existsSync(pngPath)) {
    sceneFailures.push(`${sceneId}/far.png: missing`);
    continue;
  }
  const buf = fs.readFileSync(pngPath);
  const pngSig = "89504e470d0a1a0a";
  if (buf.length < 24 || buf.subarray(0, 8).toString("hex") !== pngSig) {
    sceneFailures.push(`${sceneId}/far.png: invalid PNG header`);
    continue;
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1080 || height !== 1920) {
    sceneFailures.push(`${sceneId}/far.png: got ${width}x${height}, expected 1080x1920`);
  }
}
record(
  "scenes-png",
  sceneFailures.length === 0,
  sceneFailures.length === 0
    ? `${REQUIRED_SCENES.length}/${REQUIRED_SCENES.length} far.png files verified at 1080x1920`
    : sceneFailures.join("; "),
);

// 4. Media & Loudness verification on studio/out/prova-fase2.mp4
const provaPath = path.join(STUDIO_ROOT, "out", "prova-fase2.mp4");
if (!fs.existsSync(provaPath)) {
  record("media-prova-fase2", false, "studio/out/prova-fase2.mp4 not found");
} else {
  try {
    const probeRaw = execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_streams",
        "-show_format",
        "-of",
        "json",
        provaPath,
      ],
      { encoding: "utf8" },
    );
    const probe = JSON.parse(probeRaw);
    const vStream = probe.streams?.find((s) => s.codec_type === "video");
    const aStream = probe.streams?.find((s) => s.codec_type === "audio");
    const mediaIssues = [];
    if (!vStream || vStream.width !== 1080 || vStream.height !== 1920) {
      mediaIssues.push(`unexpected video size ${vStream?.width}x${vStream?.height}`);
    }
    if (vStream?.r_frame_rate !== "30/1") {
      mediaIssues.push(`unexpected fps ${vStream?.r_frame_rate}`);
    }
    if (!aStream || Number(aStream.sample_rate) !== 48000) {
      mediaIssues.push(`unexpected audio sample_rate ${aStream?.sample_rate}`);
    }
    record(
      "ffprobe-prova-fase2",
      mediaIssues.length === 0,
      mediaIssues.length === 0
        ? `1080x1920 @ ${vStream.r_frame_rate}, ${aStream.sample_rate}Hz`
        : mediaIssues.join("; "),
    );
  } catch (err) {
    record("ffprobe-prova-fase2", false, String(err));
  }

  const ebuRun = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", provaPath, "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  const logText = `${ebuRun.stdout ?? ""}\n${ebuRun.stderr ?? ""}`;
  const summaryMatch = logText.match(
    /Integrated loudness:\s+I:\s+(-?\d+(?:\.\d+)?)\s+LUFS[\s\S]*?True peak:\s+Peak:\s+(-?\d+(?:\.\d+)?)\s+dBFS/,
  );
  if (ebuRun.status !== 0 || !summaryMatch) {
    record(
      "ebur128-prova-fase2",
      false,
      "Could not parse Integrated loudness / True peak from ffmpeg ebur128 output",
    );
  } else {
    const lufs = Number(summaryMatch[1]);
    const peak = Number(summaryMatch[2]);
    const okLufs = lufs >= -18 && lufs <= -14;
    const okPeak = peak <= -1.0;
    record(
      "ebur128-prova-fase2",
      okLufs && okPeak,
      `I = ${lufs.toFixed(1)} LUFS (target -18..-14), True Peak = ${peak.toFixed(1)} dBTP (<= -1.0)`,
    );
  }
}

const passed = results.filter((r) => r.ok).length;
const total = results.length;
console.log(`\nQA Summary: ${passed}/${total} checks passed.`);
if (passed !== total) {
  process.exit(1);
}
