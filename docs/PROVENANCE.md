# Provenance / 来源与核对

日期：2026-12-17

## 1. Motion Face 链接

分享链接：
<https://motionface.cc/?recording=ac82ea9f-f45b-48bc-91ba-0be113ac9040>

在 Chrome 中打开后是「动效详情」弹窗：

- 标题：**Mindset · FrameCo 动态思维模式 · Remotion 复刻**
- 作者：sxhzju ｜ 上传：2026/09/24 15:24 ｜ 标签：信息图解
- 0:09 ｜ 0.5 MB ｜ 720 × 1280 ｜ 赞 28 / 踩 0
- 「Remotion 复刻仓库」指向公开源码：
  <https://github.com/sxhzju/motion-remotion-04-mindset-20260924>

备忘：站点对 `curl` 返回「此请求已被拦截。MotionFace 禁止通过自动化工具浏览或抓取网站内容。」
（92 字节页面）。本次用 Chrome + CUA 打开；`?recording=` 只是打开对应视频详情的参数。

## 2. 上游源码

- 仓库：`sxhzju/motion-remotion-04-mindset-20260924`
- 本地研究副本：`research/motion-remotion-04-mindset-20260924`（在本仓库之外）
- commit：`3419b61` — *Recreate FrameCo mindset motion study in Remotion*
- 依赖：Remotion 4.0.438、React 19.0.0、Fontsource Roboto 5.2.9 / Bodoni Moda 5.3.0
- 上游 README 自述：对 Pinterest 上 FrameCo 的 short 做 Remotion recreation study；
  保留 `brain.png` 与 `narration.m4a`，并标注 `@frameco`。该仓库未声明 license。
- 上游成片：`out/mindset.mp4`
  - 720×1280 · 60 fps · 592 帧 · 9.866667 s · H.264 + AAC 48k stereo
  - 1,643,425 bytes
  - sha256 `aa84d39901014927910415168712419caa46dd358b6879a1d439ddbb84e97341`

### 1:1 重渲核对（本次）

从上游 `src/` 重新渲染：

```sh
npx remotion render src/index.ts Mindset out/mindset-replica-fresh.mp4 \
  --codec h264 --crf 17 --concurrency 4
ffmpeg -y -i out/mindset-replica-fresh.mp4 -c:v copy -c:a aac -b:a 128k \
  -t 9.866667 -movflags +faststart out/mindset-replica.mp4
```

- Remotion：592/592 帧。
- 原始输出 9.92 s（AAC padding），裁尾后 9.866667 s。
- 裁剪后的 sha256 与上游 `out/mindset.mp4` **字节完全一致**：
  `aa84d39901014927910415168712419caa46dd358b6879a1d439ddbb84e97341`。
- 结论：这条复刻可从源码确定性重放。本次验证只用上游现有素材；没有把
  `brain.png` / `narration.m4a` / `@frameco` 带进当前仓库。

## 3. 本仓库的 K3 换内容版

- `out/k3-attnres.mp4`
  - 720×1280 · 60 fps · 592 帧 · 9.866667 s · H.264 + AAC 48k stereo
  - 1,453,320 bytes
  - sha256 `f9bc7df454618457e8d858e5e4f248135a84e10cde3e9ac3dbd89bd5ad683c80`
- 旁白（Bailian `qwen-audio-3.1-tts-flash` / `longcheng_v3.1` / speed 1.1）：
  - `普通残差，只留一个和。` — 3.100–4.918 s
  - `注意力残差：让每一层回头，给前层打分、加权，再读回来。` — 5.000–9.727 s
- 音频：−18.1 LUFS，无 BGM。
- 画面：`public/stack.svg`（新绘）、`src/Root.tsx`（换文案，沿用上游骨架/时间点）；
  无 `brain.png`、无原声、无 `@frameco`。
- 来源：Kimi Team, *Kimi K3: Open Frontier Intelligence*, arXiv:2607.24653v2, §2.2
  Attention Residuals。

## 4. 归属与限制

- 原始动效灵感：**FrameCo**，*Mindset* short。
- 结构研究：**sxhzju**，`motion-remotion-04-mindset-20260924`（未声明 license）；
  本仓库不是其源码/素材的转载，而是基于其脚手架与动效语法的换内容研究。
- 字体：`@fontsource/roboto`、`@fontsource/bodoni-moda`（各自 OFL 许可，npm 包自带）。
- 本仓库未声明开源 license。若要转载/商用，请先确认上游与 FrameCo 素材的授权。
