# 复刻逻辑：把一条 9.87 秒的 editorial 动效拆成可执行的 Remotion 代码

这份方法来自 2026-12-17 对 Motion Face 一条录屏链接的复刻：

- 参考页：<https://motionface.cc/?recording=ac82ea9f-f45b-48bc-91ba-0be113ac9040>
  → 打开后是《Mindset · FrameCo 动态思维模式 · Remotion 复刻》的「动效详情」弹窗
- 页面给出的公开复刻源码：<https://github.com/sxhzju/motion-remotion-04-mindset-20260924>
  （720×1280 / 60 fps / 592 帧 / 9.866667 s）
- 本仓库的换内容版：`out/k3-attnres.mp4`（K3 §2.2 Attention Residuals）

一句话：**不是把参考视频当底片，而是把它的「层、时间、缓动、版式约束」重建出来，再换内容。**

---

## 1. 先锁死规格（spec）

在写任何动画之前先把这些数字钉死：

| 项 | 值 |
|---|---|
| 画幅 | 720 × 1280（9:16 竖屏） |
| 帧率 | 60 fps |
| 总帧数 | 592 |
| 时长 | 9.866667 s |
| 输出 | H.264 + AAC 48 kHz stereo，MP4 |
| 参考片 UI 显示 | 0:09 · 0.5 MB · 720 × 1280 |

复现时用 `ffprobe` 核对 `width / height / r_frame_rate / nb_frames / duration`。
Remotion 的 `Audio` 会让成片容器多出 AAC padding（约 53 ms）；渲染后要裁回
592 帧对应的 9.866667 s（本仓库的 `scripts/trim-audio-tail.mjs` 做这件事，且不重编码视频）。

---

## 2. 拆层，不逐帧描图

参考的每一帧都是下面 6 层的纯叠加。屏幕坐标以 720×1280 为基准：

1. **纸底**：径向渐变
   `radial-gradient(ellipse at 50% 47%, #fcfcfc 6%, #f4f4f4 39%, #e5e5e5 100%)`，
   文字色 `#050505`，默认字体 Roboto。
2. **光带**：一条 `strokeWidth=101`、`#d8d8d8`、`opacity=.66` 的贝塞尔弧；
   另有 `650×790` 的点阵（列距 26、行距 19、点半径 1.4、`#9a9a9a`，带上下渐隐 mask）。
3. **两枚 zigzag**：92×52 的折线块，初始分别扫过顶部和底部。
4. **词标**：174px/500 的大字，中间留一个洞，把 **anchor（主体图形）** 缩小后嵌进去；
   `our` 这种小词放左上，下面小字逐词淡入，关键词用 `#ff666d` 换色。
5. **主体 anchor**：同一个图形从词中“飞出来”，进入后旋转/压扁回正，再放大；
   之后左滑，给第二组文字让位。
6. **两组三行衬线体**：`Bodoni Moda` 500 italic 84px，行距约 98–100px；
   每行前 12×12 圆点，文字左 padding 27；收尾时统一淡出。

背景曲线、点阵和两枚 zigzag 在第二幕（`scene` 开始后）才出现；标题淡出时主体才开始进场。
整个画面只有 **一个连续时间轴**，没有场景切换，只有图层位移和透明度。

---

## 3. 把运动写成帧的纯函数

不要用 `setTimeout`、CSS transition 或 rAF。`useCurrentFrame()` 是唯一的时间来源。

```ts
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], clamp);
const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.75, 0.25, 1),
  });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
```

全片两套曲线：**`ramp`** 用于透明度/点色词的出现；**`ease`** 用于位移、滑屏、放大。
`ease` 的 bezier 参数是这条片子“贵气 editorial 感”的关键，不要随意换成线性。

### 逐行 reveal 的配方（`RevealLine`）

```ts
const show = ease(f, start, start + 18);   // 18 帧入场
const hide = ramp(f, 576, 591);            // 最后 15 帧退场
const y = baseY + 22 * (1 - show);         // 上行 22px
const blur = (1 - show) * 4;               // blur 4px → 0
const opacity = show * (1 - hide);
```

每行起点是 `start`，但前一行没有等后一行完全结束就开始下一行（204 → 223 →
间隔 19 帧），形成“连珠”节奏。第三行故意隔久一点（289），给前两行留消化时间。

---

## 4. 时间表（frame 为单位，60 fps）

| 帧 | 秒 | 发生什么 |
|---|---|---|
| 0–25 | 0.00–0.42 | 标题整体从 35% 淡到 100% |
| 42–54 / 58–71 / 69–82 / 82–94 | 0.70–1.57 | `act` `in` `two` `distinct` 逐词淡入 |
| 97–112 | 1.62–1.87 | 关键词（`ways` / `modes`）出现，粉色 `#ff666d` |
| 128–169 | 2.13–2.82 | anchor 入场：`x 215→150`、`y 1230→475`、`rotate −84→0`、`width 420` 起 |
| 140–158 | 2.33–2.63 | 标题层 `1 - ramp` 淡出；词中的小 anchor 150–161 淡出 |
| 148–171 | 2.47–2.85 | `scene` 淡入：光带 + 点阵 + zigzag |
| 160–191 | 2.67–3.18 | 入场后的小回弹：`-20 * sin((f−160)/31 * π)` |
| 188–214 | 3.13–3.57 | 放大：`width 420→690`，`y +43`，`scaleY 0.04` 增量 |
| 204 / 223 / 289 | 3.40 / 3.72 / 4.82 | 第一组三行入场（A 组） |
| 337–352 | 5.62–5.87 | A 组容器整体淡出；`translate(−520·slide, −30·slide)` |
| 339–374 | 5.65–6.23 | `slide`：主体 `x −325·slide`、`y −288·slide`；点阵 `374→−172` / `247→157` |
| 388 / 428 / 480 | 6.47 / 7.13 / 8.00 | 第二组三行入场（B 组），位于 `x=310` 起 |
| 576–591 | 9.60–9.85 | 全部 reveal 行淡出，收尾 |

> 表里的帧号与缓动来自上游 `src/Root.tsx`；本仓库的 `src/Root.tsx` 保持同一套骨架，
> 只改文案、坐标微调、anchor 素材与旁白。

### 位移/缩放公式

```ts
const entrance = ease(f, 128, 169);
const zoom     = ease(f, 188, 214);
const slide    = ease(f, 339, 374);
const scene    = ease(f, 148, 171);

const x  = lerp(215, 150, entrance) - 325 * slide;
const y  = lerp(1230, 475, entrance) + 43 * zoom - 288 * slide;
const w  = lerp(420, 690, zoom);
const turn = lerp(-84, 0, entrance);
const scaleY = lerp(1.12, 1, entrance) + 0.04 * slide;
```

注意：`slide` 同时作用在 **主体、A 组文字、背景曲线与点阵** 上，而且位移量不同。
这种“各层差速”才是滑屏的空间感，不是简单整体平移。

---

## 5. 换内容时保留什么、换什么

| 保留（骨架） | 换（内容） |
|---|---|
| 720×1280 / 60fps / 592 帧；同一套帧号与缓动 | 词标：`br[brain]ins` → `la[stack]yers` + `our` |
| 浅色 radial 纸底、光带、点阵、zigzag | 衬线两组：Fast/Automatic/Unconscious → Additive/Single/Bottleneck；Slow/Conscious/Effortful → Query/Weighted/Read |
| 词中内嵌 anchor → 主体飞入 → 放大 → 左滑 | anchor：`brain.png` → 自绘 `stack.svg`（等距 4 层加红色 query cube） |
| 两组各三行、圆点、84px italic、入场配方 | 旁白：原声 → 百炼 TTS 两句（3.10s / 5.00s） |
| 右上角品牌字、底部来源字的大小层级 | 品牌：`@frameco` → `AI RESEARCH`；底部：Kimi K3 arXiv §2.2 |

### 换内容的 6 步清单

1. **写一句能被“看图”的话**：一个词中嵌图的双关标题 + 一行短句（`our layers act in two
   distinct ways`），再用两组三行各 3 个词完成对照/反转。这是这条骨架真正的信息容量——
   不要硬塞长句。
2. **自己画 anchor**：用 SVG 画一个轮廓清晰、缩到 157px 还能认出来的主体；放进词标中间，
   再复制到全屏动画层。不能沿用 FrameCo 的 brain 素材。
3. **替换 `Root.tsx` 里的文字/位置**：所有文字都有固定槽位；改长文字要同步调 `left` 或
   字号，否则 `whiteSpace: nowrap` 会溢出。
4. **重录旁白**：两句话分别对齐两个三行组开始的时间。本版 3.10s 起读 A 组、5.00s 起读 B 组；
   其余时间是给画面呼吸的。
5. **换品牌与来源**：右上角换成自己的 30px 品牌字；底部 15px 灰字放论文/来源，
   **不要保留 `@frameco`**。
6. **过 QA**：见下一节。

---

## 6. 质量门 / reproducibility

按顺序跑，全过才算复刻成功：

1. `npm run check` → TypeScript 通过。
2. `npm run render` → Remotion 报 **592/592** 帧；`postrender` 把 AAC padding 裁掉；
   `ffprobe` 确认 9.866667 s / 720×1280 / 60 fps / 592 帧 / H.264 + AAC。
3. 采样抽帧：0.6 / 2.4 / 3.7 / 5.0 / 6.3 / 7.6 / 8.6 / 9.7 s，拼一张 contact sheet，
   对照时间表确认“标题 / 进场 / 放大 / A 组 / 滑屏 / B 组 / 收尾”都在。
4. 音频：两句旁白的窗口要卡在两组文字开始附近；本版 −18.1 LUFS，无 BGM。
5. **不要**用视频底片或逐帧截图序列充当画面；所有元素都必须是代码里的可定位 DOM/SVG，
   这样换文案才是真的换，而不是在旧画面上盖字。
6. 记下成片的 `sha256` / 字节数（供回归对比）。不同 Remotion/字体版本可能改变哈希。

本仓库的实测值：592 帧、9.866667 s、1,453,320 bytes、
sha256 `f9bc7df454618457e8d858e5e4f248135a84e10cde3e9ac3dbd89bd5ad683c80`、
旁白窗口 3.100–4.918 s 与 5.000–9.727 s。

---

## 7. 边界与版权

- **1:1 版**（上游 `sxhzju/...` 的 `out/mindset.mp4`）含 FrameCo 的 `brain.png`、原声
  `narration.m4a` 和 `@frameco` 标记，只适合内部研究；本仓库**不包含**这些素材。
- 本仓库的 K3 文字、`stack.svg`、旁白、底部来源均为新制；但 `Root.tsx` 的骨架/时间函数
  基于上游 study（该仓库未声明 license），因此本仓库也不声明开源 license，仅供学习研究。
- 若要在公开账号发布：保留出处、使用自己画的 anchor / 自己的旁白，不复制原品牌标识。
- 这不是“一键视频转代码”的自动 pipeline：拆解是读帧 + 读上游源码手工抽象出来的；
  可复用的是这套时间表、配方和检查流程。

---

## 8. 这张时间表能直接带走的地方

- 9.87 s 竖屏、60 fps 的 **双段对比** 叙事：第一段旧做法（A 组三行） → 左滑 → 第二段新做法（B 组三行）。
- 词中嵌图的双关标题，适合把抽象概念变成一个可放大、可旋转的视觉主体。
- `ramp`（透明度）+ `ease(bezier .2,.75,.25,1)`（位移）两层缓动组合，
  18 帧单行入场、22px 上升 + 4px blur，是这条片子的“呼吸”。
- 背景 650×790 点阵 + 101px 浅灰曲线 + 两枚 zigzag，是几乎零成本的 editorial 底纹系统。
