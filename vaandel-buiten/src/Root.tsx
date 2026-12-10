import React from "react";
import { Composition } from "remotion";
import { Advertentie, BodyDeel, HookDeel } from "./Video";
import { bodyFrames, BODIES, controleer, FPS, hookFrames, HOOKS, totaalFrames } from "./plan";

controleer();

// Body<b>-Hook<h>: volledige video met geluid. Hook<b>-<h> en BodyDeel<b>: stille segmenten voor snel renderen
// (scripts/render.mjs rendert de body één keer en plakt hem met een harde cut achter elke hook).
export const Root: React.FC = () => (
  <>
    {BODIES.flatMap((b) => [
      ...HOOKS(b).map((h) => (
        <Composition key={`v${b}-${h}`} id={`Body${b}-Hook${h}`} component={Advertentie} defaultProps={{ b, h }}
          durationInFrames={totaalFrames(b, h)} fps={FPS} width={1080} height={1920} />
      )),
      ...HOOKS(b).map((h) => (
        <Composition key={`h${b}-${h}`} id={`Hook${b}-${h}`} component={HookDeel} defaultProps={{ b, h }}
          durationInFrames={hookFrames(b, h)} fps={FPS} width={1080} height={1920} />
      )),
      <Composition key={`b${b}`} id={`BodyDeel${b}`} component={BodyDeel} defaultProps={{ b }}
        durationInFrames={bodyFrames(b)} fps={FPS} width={1080} height={1920} />,
    ])}
  </>
);
