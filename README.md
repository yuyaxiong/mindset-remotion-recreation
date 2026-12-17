# Mindset-style Remotion recreation · K3 Attention Residuals

A **720×1280 / 60 fps / 592-frame / 9.866667 s** Remotion motion piece. It rebuilds the
motion grammar of the Motion Face clip **《Mindset · FrameCo 动态思维模式 · Remotion 复刻》**
and uses that skeleton to explain **Kimi K3 §2.2 — Attention Residuals**.

The point of this repo is the *replication logic*: how a 9.87 s editorial motion clip can be
decomposed into frame-driven components, and how its structure is swapped for a new subject
without copying the original's assets, voice or watermark.

![8-frame contact sheet](out/contact.png)

## Links

- Motion Face reference (opens the detail modal):
  <https://motionface.cc/?recording=ac82ea9f-f45b-48bc-91ba-0be113ac9040>
- Public Remotion source study it unlocks:
  <https://github.com/sxhzju/motion-remotion-04-mindset-20260924>
  (FrameCo *Mindset* recreation study; 720×1280, 60 fps, 592 frames)
- Paper: **Kimi K3: Open Frontier Intelligence**, Kimi Team, arXiv:2607.24653v2,
  §2.2 Attention Residuals

## The replication logic (short version)

1. **Lock the spec.** 720×1280, 60 fps, exactly 592 frames = 9.866667 s, H.264 + AAC.
2. **Decompose layers, not pixels.** radial paper background → curve band + dotted grid +
   two zigzags → wordmark with an inline object → anchor object entrance / zoom → group A
   (3 serif italic lines) → one horizontal slide → group B (3 serif italic lines) → fade.
3. **Make everything a pure function of the frame.** `interpolate` + one shared
   `cubic-bezier(.2,.75,.25,1)` easing. No timers, no CSS transitions/animations.
4. **Borrow the timing skeleton exactly.** object 128–169, zoom 188–214, A lines
   204/223/289, slide 339–374, B lines 388/428/480, fade 576–591.
5. **Swap the content, keep the grammar.** New wordplay (`la[stack]yers`, *our layers*),
   new two six-line groups (*Additive / Single / Bottleneck* → *Query / Weighted / Read*),
   an original `stack.svg`, new narration and a plain source credit.
6. **Verify deterministically.** `tsc` → render 592/592 → trim AAC tail → ffprobe → sha256 →
   contact sheet. No source video frames are played back.

Full walkthrough, timings, easing formulas and swap checklist:
**[REPLICATION-LOGIC.md](REPLICATION-LOGIC.md)**.
Provenance, the 1:1 upstream-render check and what is *not* in this repo:
[docs/PROVENANCE.md](docs/PROVENANCE.md).

## What is recreated, and what is new

Kept from the reference study's grammar:

- 720×1280, 60 fps, 592 frames; radial light-grey paper; `Roboto` + `Bodoni Moda` italic.
- Curved light band, `650×790` dotted grid with gradient mask, two zigzag marks, top-right
  brand, thin vertical accent line.
- Inline object inside the wordmark → big object enters with rotate/scaleY → zoom →
  left slide → two groups of three bullet-serif lines.
- Same frame timing and reveal recipe (18-frame ease, 22 px rise, blur 4→0).

New because the subject is K3, not brains:

- Wordplay `la[stack]yers` + `our` — “our layers act in two distinct ways”.
- Group A (the old residual way): **Additive / Single / Bottleneck**.
- Group B (Attention Residuals): **Query / Weighted / Read**.
- `public/stack.svg` — an original isometric 4-slab stack with a red query cube and dashed
  read-rays. It replaces the FrameCo `brain.png`; no FrameCo asset is used at runtime.
- Narration (Bailian `qwen-audio-3.1-tts-flash` / `longcheng_v3.1` / speed 1.1):
  - 3.10 s: 普通残差，只留一个和。
  - 5.00 s: 注意力残差：让每一层回头，给前层打分、加权，再读回来。
- Footer credit: `Kimi K3 · arXiv:2607.24653v2 · §2.2 Attention Residuals`.
- No `@frameco` mark, no `brain.png`, no reference `narration.m4a`, no reference audio/voice.

## Run

Requires Node.js 22+ and FFmpeg on PATH.

```sh
npm ci
npm run check
npm run start                  # Remotion Studio
npm run render                 # out/k3-attnres.mp4  (592 frames)
npm run still                  # out/preview.png     (frame 270)
```

`npm run render` runs `scripts/trim-audio-tail.mjs` after Remotion to trim AAC padding to
9.866667 s without re-encoding the video. The rendered file may differ in hash if Remotion /
font versions change; the committed `out/k3-attnres.mp4` is the verified reference build.

## Files

| Path | What |
|---|---|
| `src/Root.tsx` | Composition `K3AttnRes`; frame-driven only. |
| `public/stack.svg` | Original anchor asset. |
| `public/narration.m4a` | Timed, loudness-normalised narration. |
| `audio/` | Raw TTS sentences (`a.wav`, `b.wav`), assembled/normalised intermediates. |
| `scripts/trim-audio-tail.mjs` | Trims AAC packet padding after render. |
| `out/k3-attnres.mp4` | Final 9.866667 s / 720×1280 / 60 fps H.264 + AAC. |
| `out/preview.png`, `out/contact.png` | Frame-270 still and 8-frame contact sheet. |
| `out/f-*.png`, `out/final-frames/` | Review stills at the 8 sampled seconds. |
| `subtitles.srt`, `narration.txt` | Narration text (not burned in). |
| `REPLICATION-LOGIC.md` | The reusable method / timing map / swap checklist. |
| `docs/PROVENANCE.md` | Source trail, 1:1 render check, attribution & boundaries. |

## Verification

- `npm run check` — TypeScript passes.
- Render: **592/592 frames**, 720×1280, 60 fps, 9.866667 s, H.264 + AAC 48 kHz stereo,
  **1,453,320 bytes**.
- sha256 `f9bc7df454618457e8d858e5e4f248135a84e10cde3e9ac3dbd89bd5ad683c80`.
- Audio: narration 9.727 s (A ends 4.918 s; B starts 5.000 s); final mp4 **−18.1 LUFS**.
- Reference `out/mindset.mp4` was left untouched (see `docs/PROVENANCE.md`).

## Attribution

- Original motion inspiration: **FrameCo**, *Mindset* short. This repository does not contain
  FrameCo footage, `brain.png`, reference narration or the `@frameco` mark.
- Structure study: **sxhzju**, `motion-remotion-04-mindset-20260924` (no license declared).
  This project is a new, content-swapped study built on that scaffold; it is not a copy of
  the upstream study's assets.
- Paper: Kimi Team, *Kimi K3: Open Frontier Intelligence* (arXiv:2607.24653v2).
- Fonts: `@fontsource/roboto`, `@fontsource/bodoni-moda` (OFL, bundled by npm).
- Voice: Alibaba Cloud Bailian `qwen-audio-3.1-tts-flash` (`longcheng_v3.1`, speed 1.1).

No open-source license is declared for this repository; add one only if you own or have
the rights to the derived scaffold. For a public release, replace the anchor, voice and
branding, and keep the source credits.
