import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);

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

// 5. Zod schema validation across all episode manifests (including piloto cuts)
const ITEM6_EPISODES = [
  "carta-esquecida",
  "relogio-parado",
  "semente-da-saudade",
];
try {
  const esbuild = require(path.join(STUDIO_ROOT, "node_modules", "esbuild"));
  const zodMod = require(path.join(STUDIO_ROOT, "node_modules", "zod"));
  const schemaSrc = fs.readFileSync(
    path.join(STUDIO_ROOT, "src", "schema", "episode.ts"),
    "utf8",
  );
  const transformed = esbuild.transformSync(schemaSrc, {
    loader: "ts",
    format: "cjs",
  }).code;
  const schemaMod = { exports: {} };
  new Function("require", "module", "exports", transformed)(
    (id) => {
      if (id === "zod") return zodMod;
      throw new Error(`Unexpected schema import: ${id}`);
    },
    schemaMod,
    schemaMod.exports,
  );
  const { AudioManifestSchema, EpisodeManifestSchema, PilotoCutsSchema } =
    schemaMod.exports;

  const schemaIssues = [];
  const counts = [];
  const pilotoJson = JSON.parse(
    fs.readFileSync(
      path.join(STUDIO_ROOT, "public", "piloto", "piloto-manifest.json"),
      "utf8",
    ),
  );
  const pilotoAudioRes = AudioManifestSchema.safeParse(pilotoJson.audio);
  if (!pilotoAudioRes.success) {
    schemaIssues.push(`piloto audio: ${pilotoAudioRes.error.issues[0]?.message}`);
  }
  const pilotoCutsRes = PilotoCutsSchema.safeParse(pilotoJson.cuts);
  if (!pilotoCutsRes.success) {
    schemaIssues.push(`piloto cuts: ${pilotoCutsRes.error.issues[0]?.message}`);
  } else {
    counts.push(`piloto (${pilotoCutsRes.data.length} cuts)`);
  }

  for (const epId of ITEM6_EPISODES) {
    const epPath = path.join(STUDIO_ROOT, "public", epId, `${epId}-manifest.json`);
    const epJson = JSON.parse(fs.readFileSync(epPath, "utf8"));
    const epRes = EpisodeManifestSchema.safeParse(epJson);
    if (!epRes.success) {
      schemaIssues.push(`${epId}: ${epRes.error.issues[0]?.message}`);
    } else {
      counts.push(`${epId} (${epRes.data.cuts.length})`);
    }
  }

  record(
    "manifests-schema",
    schemaIssues.length === 0,
    schemaIssues.length === 0
      ? `${1 + ITEM6_EPISODES.length}/${1 + ITEM6_EPISODES.length} manifests valid: ${counts.join(", ")}`
      : schemaIssues.join("; "),
  );
} catch (err) {
  record("manifests-schema", false, String(err));
}

// 6. Parity between cut-plan and committed manifest via build_manifest.py finalize
const tmpParityDir = fs.mkdtempSync(path.join(os.tmpdir(), "studiov3-qa-"));
try {
  const pythonBin = process.platform === "win32" ? "python" : "python3";
  const builderScript = path.join(
    STUDIO_ROOT,
    "packages",
    "episode-builder",
    "build_manifest.py",
  );
  const parityIssues = [];
  for (const epId of ITEM6_EPISODES) {
    const basePath = path.join(STUDIO_ROOT, "public", epId, `${epId}-base-manifest.json`);
    const audioPath = path.join(STUDIO_ROOT, "public", epId, "audio-manifest.json");
    const cutPlanPath = path.join(
      STUDIO_ROOT,
      "packages",
      "episode-builder",
      `${epId}.cut-plan.json`,
    );
    const committedPath = path.join(STUDIO_ROOT, "public", epId, `${epId}-manifest.json`);
    const outPath = path.join(tmpParityDir, `${epId}-manifest.json`);

    const run = spawnSync(
      pythonBin,
      [builderScript, "finalize", basePath, "--audio", audioPath, "--cut-plan", cutPlanPath, "--out", outPath],
      { cwd: STUDIO_ROOT, encoding: "utf8" },
    );
    if (run.status !== 0) {
      parityIssues.push(`${epId}: finalize exited ${run.status} (${(run.stderr || run.stdout || "").trim()})`);
      continue;
    }
    const committed = JSON.parse(fs.readFileSync(committedPath, "utf8"));
    const generated = JSON.parse(fs.readFileSync(outPath, "utf8"));
    try {
      assert.deepStrictEqual(committed, generated);
    } catch (cmpErr) {
      parityIssues.push(`${epId}: manifest diverges from finalize(cut-plan): ${cmpErr.message}`);
    }
  }
  record(
    "manifests-parity",
    parityIssues.length === 0,
    parityIssues.length === 0
      ? `${ITEM6_EPISODES.length}/${ITEM6_EPISODES.length} item-6 manifests match finalize(cut-plan)`
      : parityIssues.join("; "),
  );
} catch (err) {
  record("manifests-parity", false, String(err));
} finally {
  fs.rmSync(tmpParityDir, { recursive: true, force: true });
}

// 7. Enum parity across TS (src/schema/episode.ts), Python (build_manifest.py), and story-form.schema.json
try {
  const esbuild = require(path.join(STUDIO_ROOT, "node_modules", "esbuild"));
  const zodMod = require(path.join(STUDIO_ROOT, "node_modules", "zod"));
  const schemaSrc = fs.readFileSync(
    path.join(STUDIO_ROOT, "src", "schema", "episode.ts"),
    "utf8",
  );
  const transformed = esbuild.transformSync(schemaSrc, {
    loader: "ts",
    format: "cjs",
  }).code;
  const schemaMod = { exports: {} };
  new Function("require", "module", "exports", transformed)(
    (id) => {
      if (id === "zod") return zodMod;
      throw new Error(`Unexpected schema import: ${id}`);
    },
    schemaMod,
    schemaMod.exports,
  );

  const formSchema = JSON.parse(
    fs.readFileSync(
      path.join(STUDIO_ROOT, "packages", "episode-builder", "story-form.schema.json"),
      "utf8",
    ),
  );
  const pythonBin = process.platform === "win32" ? "python" : "python3";
  const pyEnums = JSON.parse(
    execFileSync(
      pythonBin,
      [
        "-c",
        [
          "import importlib.util, json",
          "spec = importlib.util.spec_from_file_location('bm', 'packages/episode-builder/build_manifest.py')",
          "bm = importlib.util.module_from_spec(spec); spec.loader.exec_module(bm)",
          "print(json.dumps({",
          "  'characterId': bm.CHARACTERS,",
          "  'sceneId': bm.SCENES,",
          "  'expression': bm.EXPRESSIONS,",
          "  'mood': bm.MOODS,",
          "  'prop': bm.PROPS,",
          "  'starState': bm.STAR_STATES,",
          "  'sfx.sound': bm.SFX_SOUNDS,",
          "  'emotion': bm.EMOTIONS,",
          "  'view': bm.VIEWS,",
          "}))",
        ].join("\n"),
      ],
      { cwd: STUDIO_ROOT, encoding: "utf8" },
    ),
  );

  const lineProps = formSchema.properties.lines.items.properties;
  const tsEnums = {
    characterId: [...schemaMod.exports.EpisodeCharacterSchema.options],
    sceneId: [...schemaMod.exports.EpisodeSceneSchema.options],
    expression: [...schemaMod.exports.ExpressionSchema.options],
    mood: [...schemaMod.exports.SceneMoodSchema.options],
    prop: [...schemaMod.exports.EpisodePropSchema.options],
    starState: [...schemaMod.exports.StarStateSchema.options],
    "sfx.sound": [...schemaMod.exports.SfxSoundSchema.options],
    emotion: [...schemaMod.exports.StoryEmotionSchema.options],
    view: [...schemaMod.exports.CharacterViewSchema.options],
  };
  const jsonEnums = {
    characterId: formSchema.$defs.characterId.enum,
    sceneId: formSchema.$defs.sceneId.enum,
    expression: lineProps.expression.enum,
    mood: lineProps.mood.enum,
    prop: lineProps.prop.enum,
    starState: lineProps.starState.enum,
    "sfx.sound": formSchema.properties.sfx.properties.events.items.properties.sound.enum,
    emotion: formSchema.properties.story.properties.emotion.enum,
    view: lineProps.view.enum,
  };

  const enumIssues = [];
  const enumNames = Object.keys(tsEnums);
  for (const key of enumNames) {
    const t = [...tsEnums[key]].sort();
    const p = [...pyEnums[key]].sort();
    const j = [...jsonEnums[key]].sort();
    if (JSON.stringify(t) !== JSON.stringify(p)) {
      enumIssues.push(`${key}: TS != Python`);
    }
    if (JSON.stringify(t) !== JSON.stringify(j)) {
      enumIssues.push(`${key}: TS != story-form.schema.json`);
    }
  }
  record(
    "schema-enums-parity",
    enumIssues.length === 0,
    enumIssues.length === 0
      ? `${enumNames.length}/${enumNames.length} enum sets synced across TS, Python, and story-form.schema.json`
      : enumIssues.join("; "),
  );
} catch (err) {
  record("schema-enums-parity", false, String(err));
}

// 8. No CSS @keyframes or transition: inside src/ (breaks deterministic Remotion headless renders)
try {
  const srcRoot = path.join(STUDIO_ROOT, "src");
  const cssHits = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|css)$/i.test(ent.name)) {
        const text = fs.readFileSync(full, "utf8");
        if (/@keyframes|\btransition\s*:/i.test(text)) {
          cssHits.push(path.relative(STUDIO_ROOT, full));
        }
      }
    }
  };
  walk(srcRoot);
  record(
    "no-css-animations",
    cssHits.length === 0,
    cssHits.length === 0
      ? "0 CSS @keyframes / transition: usages in src/"
      : `Disallowed CSS animation/transition in: ${cssHits.join(", ")}`,
  );
} catch (err) {
  record("no-css-animations", false, String(err));
}

const passed = results.filter((r) => r.ok).length;
const total = results.length;
console.log(`\nQA Summary: ${passed}/${total} checks passed.`);
if (passed !== total) {
  process.exit(1);
}
