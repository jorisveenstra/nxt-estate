import React from "react";
import { Composition } from "remotion";
import { FPS, W, H } from "./brand";
import { BODIES, BodySegment, FullVideo, HookSegment } from "./Video";

// Segmenten voor de render (body één keer per body, hooks apart) + volledige varianten voor de studio.
export const Root: React.FC = () => (
  <>
    {Object.entries(BODIES).map(([b, body]) => (
      <React.Fragment key={b}>
        <Composition id={`Seg-B${b}-Body`} component={BodySegment} durationInFrames={body.frames} fps={FPS} width={W} height={H} defaultProps={{ b }} />
        {body.hooks.map((hook, i) => (
          <React.Fragment key={i}>
            <Composition id={`Seg-B${b}-H${i + 1}`} component={HookSegment} durationInFrames={hook.frames} fps={FPS} width={W} height={H} defaultProps={{ b, h: i + 1 }} />
            <Composition id={`Body${b}-Hook${i + 1}`} component={FullVideo} durationInFrames={hook.frames + body.frames} fps={FPS} width={W} height={H} defaultProps={{ b, h: i + 1 }} />
          </React.Fragment>
        ))}
      </React.Fragment>
    ))}
  </>
);
