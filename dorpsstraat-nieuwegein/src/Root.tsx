import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import timing from "./timing.json";
import { BodyVideo, HookVideo } from "./Video";

// Body (incl. CTA) wordt één keer per body gerenderd; per variant alleen de hook.
// scripts/render.sh plakt hook + body met ffmpeg -c copy en mixt voice-over + muziek.
export const Root: React.FC = () => (
  <>
    {Object.entries(timing.hooks).map(([k, h]) => {
      const [, b, hk] = k.match(/b(\d)h(\d)/)!;
      return (
        <Composition key={k} id={`Hook-${k}`} component={HookVideo} durationInFrames={Math.round(h.duur * FPS)}
          fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ body: Number(b), hook: Number(hk) }} />
      );
    })}
    {Object.entries(timing.bodies).map(([b, v]) => (
      <Composition key={b} id={`Body-b${b}`} component={BodyVideo} durationInFrames={Math.ceil(v.duur * FPS)}
        fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ body: Number(b) }} />
    ))}
  </>
);
