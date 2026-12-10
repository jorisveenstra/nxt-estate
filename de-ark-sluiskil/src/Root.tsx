import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import { BODIES, HOOKS } from "./config";
import { bodyFrames, BodyPart, FullVideo, HookPart, hookFrames } from "./Video";

// Productie: "Hook-b<b>-h<h>" en "Body-b<b>" (zonder geluid, aan elkaar geplakt met ffmpeg, zie scripts/render.sh).
// Studio/revisie: "Body<b>-Hook<h>" is de volledige video met voice-over en muziek.
export const Root: React.FC = () => (
  <>
    {BODIES.map((b) => (
      <Composition key={`body-${b}`} id={`Body-b${b}`} component={BodyPart} durationInFrames={bodyFrames(b, FPS)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ body: b }} />
    ))}
    {BODIES.flatMap((b) =>
      HOOKS.map((h) => (
        <Composition key={`hook-${b}-${h}`} id={`Hook-b${b}-h${h}`} component={HookPart} durationInFrames={hookFrames(b, h, FPS)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ body: b, hook: h }} />
      )),
    )}
    {BODIES.flatMap((b) =>
      HOOKS.map((h) => (
        <Composition
          key={`full-${b}-${h}`}
          id={`Body${b}-Hook${h}`}
          component={FullVideo}
          durationInFrames={hookFrames(b, h, FPS) + bodyFrames(b, FPS)}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{ body: b, hook: h }}
        />
      )),
    )}
  </>
);
