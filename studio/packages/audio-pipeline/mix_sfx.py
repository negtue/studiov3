# -*- coding: utf-8 -*-
"""
Mixer genérico de SFX por história (M4): lê `manifest["sfx"]` (events +
rainLines + atSec) de qualquer manifesto final e remixa os SFX sobre um
master.wav existente, normalizando em EBU R128 (-15 LUFS / TP -1.5 dBTP).

Uso:
    python mix_sfx.py --manifest public/<ep>/<ep>-manifest.json \
        --master-in public/<ep>/master-voz.wav \
        --master-out public/<ep>/master.wav [--dry-run]
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

DEFAULT_SFX_DIR = Path(__file__).resolve().parent / "sfx"

DEFAULT_LEVELS = {
    "chuva": "-24dB",
    "trovao": "-16dB",
    "porta": "-15dB",
    "estrela": "-18dB",
    "whoosh": "-20dB",
    "pa": "-18dB",
    "agua": "-20dB",
    "passaros": "-22dB",
    "pop": "-17dB",
}

DEFAULT_CLIP = {
    "trovao": 4.5,
    "porta": 2.7,
    "estrela": 2.8,
    "whoosh": 2.1,
    "pa": 1.6,
    "agua": 2.5,
    "passaros": 3.0,
    "pop": 0.9,
}


def compute_line_windows(manifest):
    lines = {}
    for cut in manifest.get("cuts", []):
        lid = cut["lineId"]
        if lid not in lines:
            lines[lid] = {"start": float(cut["start"]), "end": float(cut["end"])}
        else:
            lines[lid]["start"] = min(lines[lid]["start"], float(cut["start"]))
            lines[lid]["end"] = max(lines[lid]["end"], float(cut["end"]))
    return lines


def group_rain_segments(rain_lines, line_windows):
    ordered = sorted(set(int(x) for x in rain_lines))
    if not ordered:
        return []
    groups = []
    cur = [ordered[0]]
    for lid in ordered[1:]:
        if lid == cur[-1] + 1:
            cur.append(lid)
        else:
            groups.append(cur)
            cur = [lid]
    groups.append(cur)
    segments = []
    for grp in groups:
        if grp[0] not in line_windows or grp[-1] not in line_windows:
            raise ValueError(f"rainLines referencia linha ausente dos cortes: {grp}")
        segments.append((line_windows[grp[0]]["start"], line_windows[grp[-1]]["end"]))
    return segments


def resolve_sfx_file(sfx_dir, sound, dry_run=False):
    for ext in (".mp3", ".wav"):
        cand = Path(sfx_dir) / f"{sound}{ext}"
        if cand.exists():
            return cand
    if dry_run:
        print(
            f"AVISO dry-run: SFX '{sound}' não encontrado em {sfx_dir} "
            f"(usando caminho simbólico {sound}.mp3)",
            file=sys.stderr,
        )
        return Path(sfx_dir) / f"{sound}.mp3"
    raise FileNotFoundError(f"SFX '{sound}' não encontrado (.mp3/.wav) em {sfx_dir}")


def build_sfx_plan(manifest, sfx_dir=DEFAULT_SFX_DIR, levels=None, clips=None, dry_run=False):
    lvl_map = {**DEFAULT_LEVELS, **(levels or {})}
    clip_map = {**DEFAULT_CLIP, **(clips or {})}
    sfx_cfg = manifest.get("sfx") or {"events": [], "rainLines": []}
    line_windows = compute_line_windows(manifest)
    sfx_files = []  # (path, trim_sec, level, delay_ms, fade_in, fade_out)

    for start, end in group_rain_segments(sfx_cfg.get("rainLines", []), line_windows):
        dur = max(0.2, end - start)
        sfx_files.append((
            resolve_sfx_file(sfx_dir, "chuva", dry_run=dry_run),
            dur,
            lvl_map["chuva"],
            int(round(start * 1000)),
            0.5,
            0.5,
        ))

    for ev in sfx_cfg.get("events", []):
        lid = int(ev["lineId"])
        if lid not in line_windows:
            raise ValueError(f"evento SFX referencia linha ausente dos cortes: {lid}")
        sound = ev["sound"]
        at_sec = float(ev.get("atSec", 0.0))
        start_sec = line_windows[lid]["start"] + max(0.0, at_sec)
        trim_sec = float(ev.get("durationSec", clip_map.get(sound, 2.5)))
        level = lvl_map.get(sound, "-18dB")
        sfx_files.append((
            resolve_sfx_file(sfx_dir, sound, dry_run=dry_run),
            trim_sec,
            level,
            int(round(start_sec * 1000)),
            0.0,
            0.0,
        ))
    return sfx_files


def build_filter_complex(sfx_files):
    if not sfx_files:
        return "[0:a]loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    chains = []
    labels = ["[0:a]"]
    for idx, (_path, trim, vol, delay_ms, fade_in, fade_out) in enumerate(sfx_files, start=1):
        lbl = f"s{idx}"
        chain = (
            f"[{idx}:a]aresample=48000,pan=mono|c0=0.5*c0+0.5*c1,"
            f"atrim=0:{trim:.3f}"
        )
        if fade_in:
            chain += f",afade=t=in:st=0:d={fade_in}"
        if fade_out:
            chain += f",afade=t=out:st={max(0.1, trim - fade_out):.3f}:d={fade_out}"
        chain += f",volume={vol},adelay={delay_ms}|{delay_ms}[{lbl}]"
        chains.append(chain)
        labels.append(f"[{lbl}]")
    mix = "".join(labels)
    chains.append(
        f"{mix}amix=inputs={len(labels)}:duration=first:normalize=0,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    )
    return ";".join(chains)


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Mixer genérico de SFX por história a partir de manifest['sfx']."
    )
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--master-in", required=True)
    parser.add_argument("--master-out", required=True)
    parser.add_argument("--sfx-dir", default=str(DEFAULT_SFX_DIR))
    parser.add_argument("--levels-json", default=None)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args(argv)

    manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    custom_levels = (
        json.loads(Path(args.levels_json).read_text(encoding="utf-8"))
        if args.levels_json
        else None
    )
    sfx_files = build_sfx_plan(
        manifest,
        sfx_dir=Path(args.sfx_dir),
        levels=custom_levels,
        dry_run=args.dry_run,
    )
    filt = build_filter_complex(sfx_files)

    cmd = ["ffmpeg", "-y", "-i", str(args.master_in)]
    for path, *_ in sfx_files:
        cmd += ["-i", str(path)]
    cmd += [
        "-filter_complex", filt,
        "-map", "[out]",
        "-ar", "48000", "-ac", "1",
        str(args.master_out),
    ]

    if args.dry_run:
        print(
            f"DRY-RUN: {manifest.get('episodeId', '?')} | "
            f"{len(sfx_files)} SFX agendados | filter_complex={filt}"
        )
        return 0

    print(f"Mixando {len(sfx_files)} SFX sobre {args.master_in}...")
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    out = Path(args.master_out)
    print(f"OK: {out} ({out.stat().st_size / 1e6:.2f} MB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
