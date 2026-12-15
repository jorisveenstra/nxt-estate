import React from "react";
import { Composition } from "remotion";
import "./brand";
import data from "./data.json";
import { BodyVisual, FullVideo, HookVisual } from "./Video";

// Altijd staand 9:16, 1080 x 1920.
const W = 1080;
const H = 1920;
const FPS = data.fps;
const bodies = Object.keys(data.bodies).map(Number);
const hooks = [1, 2, 3, 4, 5];
const hookFrames = (b: number, h: number) => (data.hooks as Record<string, { frames: number }>)[`${b}-${h}`].frames;
const bodyFrames = (b: number) => (data.bodies as Record<string, { frames: number }>)[String(b)].frames;

export const Root: React.FC = () => (
  <>
    {/* Volledige video's (preview, audio-mix en eventueel direct renderen) */}
    {bodies.flatMap((b) =>
      hooks.map((h) => (
        <Composition key={`f${b}${h}`} id={`Body${b}-Hook${h}`} component={FullVideo} durationInFrames={hookFrames(b, h) + bodyFrames(b)} fps={FPS} width={W} height={H} defaultProps={{ body: b, hook: h, visuals: true }} />
      )),
    )}
    {/* Snelle route: body één keer per body renderen, alleen de hook per variant */}
    {bodies.map((b) => (
      <Composition key={`b${b}`} id={`Seg-Body${b}`} component={BodyVisual} durationInFrames={bodyFrames(b)} fps={FPS} width={W} height={H} defaultProps={{ body: b }} />
    ))}
    {bodies.flatMap((b) =>
      hooks.map((h) => (
        <Composition key={`h${b}${h}`} id={`Seg-Body${b}-Hook${h}`} component={HookVisual} durationInFrames={hookFrames(b, h)} fps={FPS} width={W} height={H} defaultProps={{ body: b, hook: h }} />
      )),
    )}
  </>
);
