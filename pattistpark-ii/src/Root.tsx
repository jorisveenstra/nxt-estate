import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import { BODIES } from "./config";
import { bodySegment, hookSegment } from "./timeline";
import { BodyVideo, HookVideo } from "./Video";

// Segmenten: "Hook<b>-<h>" (alleen de hook) en "Body<b>" (body + CTA, één keer per body).
// scripts/render.py rendert ze en plakt per variant "Body X Hook Y" = Hook<b>-<h> + Body<b>.
export const Root: React.FC = () => (
  <>
    {Object.keys(BODIES).map(Number).map((b) => (
      <React.Fragment key={b}>
        <Composition id={`Body${b}`} component={BodyVideo} durationInFrames={bodySegment(b, FPS).frames}
          fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ body: b }} />
        {BODIES[b].hooks.map((_, i) => (
          <Composition key={i} id={`Hook${b}-${i + 1}`} component={HookVideo}
            durationInFrames={hookSegment(b, i + 1, FPS).frames} fps={FPS} width={WIDTH} height={HEIGHT}
            defaultProps={{ body: b, hook: i + 1 }} />
        ))}
      </React.Fragment>
    ))}
  </>
);
