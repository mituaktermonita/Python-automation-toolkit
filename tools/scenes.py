#!/usr/bin/env python3
"""scenes.py — renders one scene spec to an mp4 (+ its own SFX track).

    scenes.py <scene.json> <out_dir>

Scene spec:
    {"id":"v1_s01","type":"title","dur":6.5,
     "params":{"kicker":"WORKSPACE · 24 NOV 2026","text":"Google just killed your Gmail agent",
               "sub":"the REST API door closes on 1 February 2027"},
     "sfx":[{"at":0.05,"name":"whoosh"},{"at":0.45,"name":"thud"}]}

Types: title, statement, numbers, terminal, bars, line, compare, quote.
Everything is PIL frames piped into ffmpeg, so there is no interactive render step.
"""
import json
import pathlib
import subprocess
import sys

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
BG = (10, 13, 18)
INK = (238, 242, 246)
DIM = (139, 152, 165)
ACC = (45, 212, 191)
WARN = (251, 146, 60)
FONTS = "/usr/share/fonts/truetype/dejavu"


def f(size, bold=True, mono=False):
    name = ("DejaVuSansMono-Bold" if bold else "DejaVuSansMono") if mono else ("DejaVuSans-Bold" if bold else "DejaVuSans")
    return ImageFont.truetype(f"{FONTS}/{name}.ttf", size)


def ease(t):
    return 1 - (1 - t) ** 3


def canvas():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):                       # subtle vertical gradient
        d.line([(0, y), (W, y)], fill=(BG[0] + y // 90, BG[1] + y // 85, BG[2] + y // 60))
    return img, d


def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if d.textlength(trial, font=font) <= maxw:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_lines(d, lines, font, xy, fill, lh, reveal=1.0, align="left"):
    x, y = xy
    for i, ln in enumerate(lines):
        if i / max(len(lines), 1) > reveal:
            break
        tw = d.textlength(ln, font=font)
        px = x if align == "left" else (x - tw / 2 if align == "center" else x - tw)
        d.text((px, y + i * lh), ln, font=font, fill=fill)


def scene_title(p, t, dur):
    img, d = canvas()
    k = ease(min(1, t / 0.7))
    if p.get("kicker"):
        d.rectangle([140, 300, 140 + int(420 * k), 306], fill=ACC)
        d.text((140, 250), p["kicker"].upper(), font=f(30, True, True), fill=ACC)
    big = f(96)
    lines = wrap(d, p["text"], big, 1500)
    draw_lines(d, lines, big, (140, 380), INK, 112, reveal=ease(min(1, max(0, (t - 0.25) / 0.8))))
    if p.get("sub"):
        sub = f(38, False)
        draw_lines(d, wrap(d, p["sub"], sub, 1400), sub, (140, 380 + len(lines) * 112 + 40), DIM, 50,
                   reveal=ease(min(1, max(0, (t - 1.0) / 0.8))))
    return img


def scene_statement(p, t, dur):
    img, d = canvas()
    d.text((140, 200), (p.get("kicker") or "").upper(), font=f(28, True, True), fill=ACC)
    body = f(64, False)
    lines = wrap(d, p["text"], body, 1560)
    draw_lines(d, lines, body, (140, 320), INK, 88, reveal=ease(min(1, t / max(dur * 0.55, 0.1))))
    hl = p.get("highlight")
    if hl:
        a = ease(min(1, max(0, (t - dur * 0.45) / 0.6)))
        y = 320 + len(lines) * 88 + 30
        d.rectangle([140, y, 140 + int((d.textlength(hl, font=f(44)) + 40) * a), y + 66], fill=ACC)
        d.text((160, y + 8), hl, font=f(44), fill=(6, 12, 14))
    return img


def scene_numbers(p, t, dur):
    img, d = canvas()
    d.text((140, 220), (p.get("kicker") or "").upper(), font=f(28, True, True), fill=DIM)
    val = p["value"]
    prog = ease(min(1, t / max(dur * 0.5, 0.1)))
    if isinstance(val, (int, float)):
        shown = f"{val * prog:,.0f}"
    else:
        shown = val
    d.text((140, 300), shown, font=f(190), fill=ACC)
    lab = f(56, False)
    draw_lines(d, wrap(d, p["label"], lab, 1400), lab, (146, 560), INK, 74,
               reveal=ease(min(1, max(0, (t - 0.4) / 0.7))))
    if p.get("foot"):
        d.text((146, 560 + 74 * 2 + 30), p["foot"], font=f(34, False), fill=DIM)
    return img


def scene_terminal(p, t, dur):
    img, d = canvas()
    d.rectangle([110, 170, W - 110, H - 170], fill=(16, 21, 27), outline=(38, 48, 58), width=2)
    d.rectangle([110, 170, W - 110, 222], fill=(22, 28, 35))
    for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        d.ellipse([134 + i * 30, 188, 156 + i * 30, 210], fill=c)
    d.text((230, 184), p.get("title", "workspace"), font=f(24, True, True), fill=DIM)
    mono = f(34, True, True)
    lines = p["lines"]
    cps = p.get("chars_per_sec", 42)
    typed = t * cps
    y = 260
    for ln in lines:
        if typed <= 0:
            break
        take = ln[: int(typed)]
        typed -= len(ln) + 6
        d.text((150, y), take, font=mono,
               fill=ACC if ln.strip().startswith(("$", "gws")) else (200, 210, 220))
        y += 52
    if int(t * 2) % 2 == 0 and y < H - 210:
        d.rectangle([150, y + 4, 168, y + 40], fill=ACC)
    return img


def scene_bars(p, t, dur):
    img, d = canvas()
    d.text((140, 160), (p.get("kicker") or "").upper(), font=f(28, True, True), fill=ACC)
    d.text((140, 210), p["label"], font=f(52), fill=INK)
    data = p["data"]
    mx = max(v for _, v in data)
    x0, y0, bw = 260, H - 200, 150
    MAXH = 470                                  # keep the tallest bar clear of the caption
    prog = ease(min(1, t / max(dur * 0.6, 0.1)))
    for i, (lab, v) in enumerate(data):
        h = int((v / mx) * MAXH * prog)
        x = x0 + i * (bw + 60)
        d.rectangle([x, y0 - h, x + bw, y0], fill=ACC if i == len(data) - 1 else (60, 78, 92))
        d.text((x, y0 + 16), lab, font=f(28, False), fill=DIM)
        if prog > 0.9:
            d.text((x, y0 - h - 52), f"{v:,}", font=f(32), fill=INK)
    return img


def scene_line(p, t, dur):
    img, d = canvas()
    d.text((140, 150), (p.get("kicker") or "").upper(), font=f(28, True, True), fill=ACC)
    d.text((140, 200), p["label"], font=f(52), fill=INK)
    pts = p["points"]
    xs = [i / (len(pts) - 1) for i in range(len(pts))]
    mx = max(pts) or 1
    x0, x1, y0, y1 = 200, W - 200, H - 200, 340
    n = int(len(pts) * ease(min(1, t / max(dur * 0.6, 0.1))))
    poly = [(x0 + x * (x1 - x0), y0 - (v / mx) * (y0 - y1)) for x, v in zip(xs[:n], pts[:n])]
    if len(poly) > 1:
        d.line(poly, fill=ACC, width=6, joint="curve")
        for pt in poly[:: max(1, len(poly) // 12)]:
            d.ellipse([pt[0] - 7, pt[1] - 7, pt[0] + 7, pt[1] + 7], fill=INK)
    if p.get("axis"):
        for i, a in enumerate(p["axis"]):
            d.text((x0 + (x1 - x0) * i / max(len(p["axis"]) - 1, 1) - 20, y0 + 24), a, font=f(26, False), fill=DIM)
    return img


def scene_compare(p, t, dur):
    img, d = canvas()
    d.text((140, 150), (p.get("kicker") or "").upper(), font=f(28, True, True), fill=ACC)
    cols = p["columns"]
    cw = (W - 340) // 2
    for i, col in enumerate(cols[:2]):
        x = 140 + i * (cw + 60)
        reveal = ease(min(1, max(0, (t - i * 0.35) / 0.6)))
        d.rectangle([x, 250, x + cw, H - 180], fill=(16, 21, 27), outline=(40, 50, 60), width=2)
        d.rectangle([x, 250, x + cw, 306], fill=WARN if i == 0 else ACC)
        d.text((x + 26, 262), col["title"], font=f(34), fill=(8, 12, 14))
        y = 350
        for j, item in enumerate(col["items"]):
            if j / max(len(col["items"]), 1) > reveal:
                break
            d.text((x + 30, y), ("— " if i == 0 else "+ ") + item, font=f(32, False),
                   fill=DIM if i == 0 else INK)
            y += 60
    return img


def scene_quote(p, t, dur):
    img, d = canvas()
    d.text((140, 300), "\u201c", font=f(220), fill=(30, 48, 56))
    q = f(58, False)
    lines = wrap(d, p["text"], q, 1480)
    draw_lines(d, lines, q, (200, 380), INK, 82, reveal=ease(min(1, max(0, (t - 0.2) / 0.9))))
    d.text((200, 380 + len(lines) * 82 + 40), "— " + p.get("by", ""), font=f(36), fill=ACC)
    return img


RENDER = {"title": scene_title, "statement": scene_statement, "numbers": scene_numbers,
          "terminal": scene_terminal, "bars": scene_bars, "line": scene_line,
          "compare": scene_compare, "quote": scene_quote}


def render(spec_path, out_dir):
    spec = json.loads(pathlib.Path(spec_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    fn = RENDER[spec["type"]]
    dur = float(spec["dur"])
    frames = int(dur * FPS)
    mp4 = out / f"{spec['id']}.mp4"

    proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", str(mp4)],
        stdin=subprocess.PIPE)
    for i in range(frames):
        img = fn(spec["params"], i / FPS, dur)
        proc.stdin.write(img.tobytes())
    proc.stdin.close()
    proc.wait()

    # per-scene SFX track (mixed later against the voice-over)
    sfx = spec.get("sfx", [])
    if sfx:
        track = np.zeros(int(dur * 48000), dtype=np.float32)
        ALIAS = {"whoosh": "whoosh_in", "thud": "impact_low", "click": "click_soft",
                 "keyboard": "type_loop", "chime": "notify", "riser": "riser_short"}
        for cue in sfx:
            name = ALIAS.get(cue["name"], cue["name"])
            wav, sr = sf.read(f"/opt/data/cache/scratch/sfx_core/{name}.wav", dtype="float32")
            if wav.ndim > 1:                       # stock library is stereo; mix track is mono
                wav = wav.mean(axis=1)
            at = int(cue.get("at", 0) * 48000)
            gain = float(cue.get("gain", 0.55))
            end = min(len(track), at + len(wav))
            track[at:end] += (wav[: end - at] * gain)
        peak = float(np.abs(track).max()) or 1.0
        if peak > 0.95:
            track *= 0.95 / peak
        sf.write(out / f"{spec['id']}_sfx.wav", track, 48000, subtype="PCM_16")

    print(f"rendered {mp4} ({mp4.stat().st_size} bytes, {dur:.1f}s)")


if __name__ == "__main__":
    render(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "/opt/data/cache/scratch/scenes_out")
