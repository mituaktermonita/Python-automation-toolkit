#!/usr/bin/env python3
"""assemble.py — stitch scenes + SFX + voice-over into one master.

    assemble.py <scenes_dir> <spec_glob> <voice.wav|-> <out.mp4>

- scenes are concatenated in the order their spec files sort (v1_s01, v1_s02, ...)
- each scene's own SFX track is placed at that scene's absolute start time
- SFX sits 7 dB under the voice, the mix is normalised to -14 LUFS for YouTube
"""
import glob
import json
import pathlib
import subprocess
import sys

import numpy as np
import soundfile as sf

SR = 48000
SFX_GAIN = 0.45          # -7 dB relative to voice
VOICE_GAIN = 1.0


def build_sfx_timeline(specs, out_wav):
    total = 0
    for s in specs:
        total += int(round(float(s["dur"]) * SR))
    track = np.zeros(total + SR, dtype=np.float32)
    pos = 0
    for s in specs:
        wav_path = pathlib.Path("sfx") / f"{s['id']}_sfx.wav"
        n = int(round(float(s["dur"]) * SR))
        if wav_path.exists():
            a, sr = sf.read(wav_path, dtype="float32")
            if a.ndim > 1:
                a = a.mean(axis=1)
            if sr != SR:
                idx = (np.arange(int(len(a) * SR / sr)) * sr / SR).astype(int)
                a = a[np.clip(idx, 0, len(a) - 1)]
            end = min(len(track), pos + len(a))
            track[pos:end] += a[: end - pos]
        pos += n
    track *= SFX_GAIN
    peak = float(np.abs(track).max()) or 1.0
    if peak > 0.98:
        track *= 0.98 / peak
    sf.write(out_wav, track, SR, subtype="PCM_16")
    return len(track) / SR


def main():
    scenes_dir = sys.argv[1] if len(sys.argv) > 1 else "scdemo"
    spec_glob = sys.argv[2] if len(sys.argv) > 2 else "specs/v1_s*.json"
    voice = sys.argv[3] if len(sys.argv) > 3 else "-"
    out = sys.argv[4] if len(sys.argv) > 4 else "master.mp4"

    specs = [json.loads(pathlib.Path(p).read_text(encoding="utf-8")) for p in sorted(glob.glob(spec_glob))]
    clips = [pathlib.Path(scenes_dir) / f"{s['id']}.mp4" for s in specs]
    missing = [str(c) for c in clips if not c.exists()]
    if missing:
        raise SystemExit(f"missing scenes: {missing[:3]} … ({len(missing)} total)")

    lst = pathlib.Path(scenes_dir) / "concat.txt"
    lst.write_text("".join(f"file '{c.resolve()}'\n" for c in clips), encoding="utf-8")
    silent = pathlib.Path(scenes_dir) / "_video_only.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-c", "copy", str(silent)], check=True)

    sfx_wav = pathlib.Path(scenes_dir) / "_sfx_timeline.wav"
    dur = build_sfx_timeline(specs, sfx_wav)
    print(f"picture {len(specs)} scenes / sfx timeline {dur:.1f}s")

    if voice == "-":
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-i", str(sfx_wav),
                        "-filter_complex", "[1:a]loudnorm=I=-16:TP=-2[a]",
                        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-ac", "2", "-shortest", out], check=True)
    else:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-i", str(voice), "-i", str(sfx_wav),
             "-filter_complex",
             "[1:a]volume=1.0[vo];[2:a]volume=0.45[fx];"
             "[vo][fx]amix=inputs=2:duration=longest:dropout_transition=0,"
             "loudnorm=I=-14:TP=-1.5:LRA=9[a]",
             "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-ac", "2", "-shortest", out], check=True)

    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size",
                            "-of", "default=nw=1", out], capture_output=True, text=True).stdout
    print(probe.strip())
    print("wrote", out)


if __name__ == "__main__":
    main()
