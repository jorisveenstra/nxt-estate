import React from "react";
import { Composition } from "remotion";
import timingData from "./timing.json";
import { B, FPS, H } from "./brand";
import { BODIES } from "./config";
import { Deel, Timing, Video } from "./Video";

const timing = timingData as unknown as Record<string, Timing>;

// Body<b>-Hook<h>: complete video met muziek. Hook-b<b>h<h> en Body<b>: losse delen (zonder muziek),
// zodat scripts/render.py elke body maar één keer hoeft te renderen.
export const Root: React.FC = () => (
  <>
    {Object.keys(BODIES).map((b) => {
      const body = timing[`${b}-body`];
      const n = b.slice(1);
      return (
        <React.Fragment key={b}>
          <Composition id={`Body${n}`} component={Deel} width={B} height={H} fps={FPS} durationInFrames={body.frames}
            defaultProps={{ body: b, hook: 0, metAudio: true }} />
          {BODIES[b].hooks.map((_, i) => {
            const hook = timing[`${b}h${i + 1}-hook`];
            return (
              <React.Fragment key={i}>
                <Composition id={`Hook-${b}h${i + 1}`} component={Deel} width={B} height={H} fps={FPS} durationInFrames={hook.frames}
                  defaultProps={{ body: b, hook: i + 1, metAudio: true }} />
                <Composition id={`Body${n}-Hook${i + 1}`} component={Video} width={B} height={H} fps={FPS}
                  durationInFrames={hook.frames + body.frames} defaultProps={{ body: b, hook: i + 1 }} />
              </React.Fragment>
            );
          })}
        </React.Fragment>
      );
    })}
  </>
);
