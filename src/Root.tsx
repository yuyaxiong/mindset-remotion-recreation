import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@fontsource/bodoni-moda/500-italic.css';

/*
 * K3 / Attention Residuals — a Mindset-study-style motion piece.
 *
 * Based on research/motion-remotion-04-mindset-20260924 (the FrameCo Mindset
 * recreation study): same 720×1280 / 60fps / 592-frame structure, same
 * deterministic frame-driven camera, grid/curve/zigzag backdrop, editorial
 * italic serif reveal, and two six-line groups. The subject and the anchor
 * object are new: the anchor is an original layered-stack SVG with a red
 * query token (no FrameCo brain/narration assets are reused).
 */

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.bezier(.2, .75, .25, 1)});
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Grid: React.FC<{x: number; y: number; opacity: number}> = ({x, y, opacity}) => (
  <svg width="650" height="790" style={{position: 'absolute', left: x, top: y, opacity}}>
    <defs>
      <linearGradient id="gridFade">
        <stop stopColor="white" stopOpacity=".2"/>
        <stop offset=".55" stopColor="white"/>
        <stop offset="1" stopColor="white" stopOpacity=".1"/>
      </linearGradient>
      <mask id="gridMask"><rect width="650" height="790" fill="url(#gridFade)"/></mask>
    </defs>
    <g mask="url(#gridMask)" stroke="#aaa" strokeWidth=".7" strokeDasharray="1 3">
      {Array.from({length: 27}, (_, i) => <path key={'v' + i} d={`M ${i * 26} 0 V 790`}/>)}
      {Array.from({length: 43}, (_, i) => <path key={'h' + i} d={`M 0 ${i * 19} H 650`}/>)}
      {Array.from({length: 27}, (_, i) => Array.from({length: 43}, (_, j) => (
        <circle key={`${i}-${j}`} cx={i * 26} cy={j * 19} r="1.4" stroke="none" fill="#9a9a9a"/>
      )))}
    </g>
  </svg>
);

const Zig: React.FC<{x: number; y: number; opacity: number; flip?: boolean}> = ({x, y, opacity, flip = false}) => (
  <svg width="92" height="52" viewBox="0 0 92 52" style={{position: 'absolute', left: x, top: y, opacity, transform: flip ? 'rotate(180deg)' : 'none'}}>
    <path d="M 2 12 L 23 37 L 45 9 L 69 32 L 91 5 L 70 39 L 45 20 L 25 48 Z" fill="#303332"/>
  </svg>
);

const RevealLine: React.FC<{text: string; start: number; x: number; y: number; f: number; end?: number}> = ({text, start, x, y, f, end = 576}) => {
  const show = ease(f, start, start + 18);
  const hide = ramp(f, end, end + 15);
  return (
    <div style={{position: 'absolute', left: x, top: y + 22 * (1 - show), fontFamily: '"Bodoni Moda",serif', fontWeight: 500, fontStyle: 'italic', fontSize: 84, lineHeight: 1.12, letterSpacing: -4, whiteSpace: 'nowrap', opacity: show * (1 - hide), filter: `blur(${(1 - show) * 4}px)`, textShadow: '0 3px 5px #00000014'}}>
      <span style={{position: 'absolute', left: 2, top: 38, width: 12, height: 12, background: '#252525', borderRadius: '50%'}}/>
      <span style={{paddingLeft: 27}}>{text}</span>
    </div>
  );
};

const K3AttnRes: React.FC = () => {
  const f = useCurrentFrame();

  const scene = ease(f, 148, 171);
  const slide = ease(f, 339, 374);
  const introOut = 1 - ramp(f, 140, 158);
  const titleOpacity = lerp(.35, 1, ramp(f, 0, 25)) * introOut;
  const zoom = ease(f, 188, 214);
  const stackWidth = lerp(420, 690, zoom);
  const entrance = ease(f, 128, 169);
  const stackX = lerp(215, 150, entrance) - 325 * slide;
  const stackY = lerp(1230, 475, entrance) + 43 * zoom - 288 * slide;
  const stackTurn = lerp(-84, 0, entrance);
  const bounce = f > 160 && f < 191 ? Math.sin((f - 160) / 31 * Math.PI) * -20 : 0;
  const stackScaleY = lerp(1.12, 1, entrance) + .04 * slide;

  const topZigX = interpolate(f, [0, 15, 48, 103, 139], [715, 715, 550, -8, -40], clamp);
  const lowZigX = interpolate(f, [0, 30, 61, 114, 141], [780, 710, 648, 615, 650], clamp);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 47%, #fcfcfc 6%, #f4f4f4 39%, #e5e5e5 100%)', fontFamily: 'Roboto,Arial,sans-serif', color: '#050505', overflow: 'hidden'}}>
      <Audio src={staticFile('narration.m4a')}/>

      {/* light curved band + dotted grid (same backdrop grammar as the Mindset study) */}
      <svg width="720" height="1280" viewBox="0 0 720 1280" style={{position: 'absolute', opacity: scene, transform: `translateX(${-25 * slide}px)`}}>
        <path d="M -77 16 C 111 140 322 338 373 579 C 433 854 463 1080 764 1311" fill="none" stroke="#d8d8d8" strokeWidth="101" opacity=".66"/>
      </svg>
      <Grid x={lerp(374, -172, slide)} y={lerp(247, 157, slide)} opacity={scene * .88}/>

      <div style={{position: 'absolute', left: 470, top: 254, fontWeight: 700, fontSize: 30, letterSpacing: -.7, zIndex: 5}}>AI RESEARCH</div>
      <Zig x={topZigX} y={306} opacity={introOut * .8}/>
      <Zig x={lowZigX} y={1055} opacity={introOut * .85} flip/>

      {/* --- title: la[stack]yers = layers --- */}
      <div style={{opacity: titleOpacity}}>
        <div style={{position: 'absolute', left: 81, top: 554, fontSize: 174, fontWeight: 500, lineHeight: 1, letterSpacing: 0, transform: 'scaleX(1.07)', transformOrigin: 'left center'}}>la</div>
        <div style={{position: 'absolute', left: 406, top: 554, fontSize: 174, fontWeight: 500, lineHeight: 1, letterSpacing: -3, transform: 'scaleX(1.025)', transformOrigin: 'left center'}}>yers</div>
        <div style={{position: 'absolute', left: 128, top: 574, fontSize: 28, fontWeight: 500}}>our</div>
        <div style={{position: 'absolute', left: 99, top: 718, fontWeight: 500, fontSize: 30, letterSpacing: 0, whiteSpace: 'nowrap'}}>
          <span style={{opacity: ramp(f, 42, 54)}}>act </span>
          <span style={{opacity: ramp(f, 58, 71)}}>in </span>
          <span style={{opacity: ramp(f, 69, 82)}}>two </span>
          <span style={{opacity: ramp(f, 82, 94)}}>distinct</span>
        </div>
        <div style={{position: 'absolute', left: 418, top: 691, fontWeight: 700, fontSize: 64, color: '#ff666d', opacity: ramp(f, 97, 112)}}>ways</div>
        <svg width="70" height="560" style={{position: 'absolute', left: 325, top: 719, opacity: .4}}>
          <path d="M 10 0 H 61 L 39 35 V 560 H 31 V 35 Z" fill="#303330"/>
        </svg>
      </div>

      {/* small inline stack = the "y" in layers; big stack rises after the title */}
      <Img src={staticFile('stack.svg')} style={{position: 'absolute', left: 252, top: 588, width: 157, filter: 'grayscale(1) brightness(.75)', opacity: 1 - ramp(f, 150, 161)}}/>
      {f >= 127 && (
        <Img src={staticFile('stack.svg')} style={{
          position: 'absolute', left: stackX, top: stackY + bounce, width: stackWidth,
          opacity: ramp(f, 127, 137), transform: `rotate(${stackTurn}deg) scaleY(${stackScaleY})`, transformOrigin: '50% 50%',
        }}/>
      )}

      {/* group A: the old way — additive, single, bottleneck */}
      <div style={{transform: `translate(${-520 * slide}px,${-30 * slide}px)`, opacity: 1 - ramp(f, 337, 352)}}>
        <RevealLine text="Additive" start={204} x={68} y={224} f={f}/>
        <RevealLine text="Single" start={223} x={68} y={322} f={f}/>
        <RevealLine text="Bottleneck" start={289} x={68} y={420} f={f}/>
      </div>

      {/* group B: AttnRes — query, weighted, read */}
      <RevealLine text="Query" start={388} x={310} y={792} f={f}/>
      <RevealLine text="Weighted" start={428} x={310} y={892} f={f}/>
      <RevealLine text="Read" start={480} x={310} y={992} f={f}/>

      {/* source attribution (small, not a title card) */}
      <div style={{position: 'absolute', left: 28, bottom: 22, fontSize: 15, letterSpacing: .2, color: '#8d8a86', fontWeight: 500}}>
        Kimi K3 · arXiv:2607.24653v2 · §2.2 Attention Residuals
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition id="K3AttnRes" component={K3AttnRes} durationInFrames={592} fps={60} width={720} height={1280}/>
);
