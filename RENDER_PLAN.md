# Render plan — three flagship videos

_Last updated: 2 Dec 2026. Every number below is labelled VERIFIED / MEASURED / ESTIMATED._

## 1. Where each stage runs

| Stage | Machine | Why there | Cost |
|---|---|---|---|
| Voice-over (OmniVoice, per-chunk) | Kaggle **GPU T4** | model is 3.3 GB, diffusion-style, needs CUDA | 30 GPU-h/week free |
| Scene visuals (Pillow → ffmpeg) | **this host**, 6 vCPU | pure CPU drawing, no model, no GPU needed | free, ~1-3× realtime |
| SFX bed + mixing + mux | this host, ffmpeg | tiny wav math | free, seconds |
| Upload to Drive / Telegram | this host | already authorised | free |

Nothing visual needs Kaggle. That matters because it means a Kaggle queue never blocks the picture — only the voice.

## 2. The two T4s — what they actually are

Kaggle's "GPU T4 x2" is **two T4 cards inside one session** (`nvidia-smi -L` showed GPU 0 and GPU 1, MEASURED
on the first run). The notebook as written loads the model on `cuda:0` only, so GPU 1 sits idle.

Two ways to use the second card:

- **A · two sessions, one GPU each** (chosen for the pilot). The account allows max **2 concurrent GPU
  sessions** (MEASURED: "Maximum batch GPU session count of 2 reached"). Split the chunk list in half,
  push kernel A and kernel B, each renders its own audio. Simplest, no code risk, ~2× wall-clock.
- **B · one session, both GPUs** via `omnivoice-infer-batch` (the upstream CLI distributes across GPUs) or
  two model copies on `cuda:0`/`cuda:1`. Faster per-session, but untested here — try it only after the
  smoke test passes on the safe path.

Fallback if a second session is refused: A then B sequentially, same total GPU seconds, twice the wait.

## 3. Chunk split for video 1 (91 chunks)

`scripts/voice_v1.json` → split into:

- `voice_v1a.json` — chunks 1-46 (~6.3 min of speech)
- `voice_v1b.json` — chunks 47-91 (~6.0 min of speech)

Each kernel writes `vo_v1a.wav` / `vo_v1b.wav`; this host concatenates them at the 46/47 seam with a 0.6 s
pause so the join is invisible.

## 4. Visual pipeline (no queue, starts the moment the voice lands)

1. `specs/v1_sNN.json` — 28 scenes, 780 s total, all STYLED and timed already.
2. `scenes.py` renders each independently → `scene_NN.mp4` + `scene_NN_sfx.wav` + `scene_NN.json` (spec copy).
3. `assemble.py` concatenates the scenes, lays the SFX tracks against absolute timecodes, ducks SFX 6 dB
   under the voice, and muxes with the voice-over.
4. QA pass: ffprobe duration vs. the spec, loudness to -14 LUFS, frame grabs at 12 points checked for
   overlap/cut text.

## 5. Measured performance (this host)

- scene render: 6-8 s scenes complete in a few seconds each (MEASURED, 8 scenes).
- 780 s of picture: **ESTIMATED 15-30 min** single-threaded; can split across 6 cores by rendering scenes
  in parallel processes.
- SFX: 24-role core kit, -18 LUFS normalised, licence-clean (Mixkit Free).

## 6. Known limits / risks

- Kaggle queue: no position exposed, per-job; a new version re-queues (MEASURED, twice today).
- Two concurrent GPU sessions max; deleting the kernel frees the slot.
- Voice quality depends on the 8 s reference; clone is only as good as that clip.
- No emotion parameter in OmniVoice — prosody comes from punctuation, chunk-level `speed`, and pauses
  (VERIFIED against upstream README). Do not promise per-line emotion.
- `NvidiaTeslaP100` is retired; only T4 is real.

## 7. What the user must supply

- nothing for the pilot to finish; video references only if she wants a specific look
  (two or three YouTube links or stills are enough to re-skin the templates).
