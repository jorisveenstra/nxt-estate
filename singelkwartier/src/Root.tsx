import React from "react";
import { Composition } from "remotion";
import timing from "./timing.json";
import { BodySegment, FullVideo, HookSegment } from "./Video";

// Staand 9:16, 1080x1920, 30 fps.
// Render-opzet: elke body één keer ("Body-b1"), elke hook apart ("Hook-b1h1"); daarna in ffmpeg
// stream-copy aan elkaar plus audio (voice-over eleven_v4 + muziekbed). "Body1-Hook1" = volledige preview.
const W = 1080, H = 1920, FPS = timing.fps;

export const Root: React.FC = () => (
  <>
    {Object.entries(timing.hooks).map(([id, h]) => (
      <Composition key={id} id={`Hook-${id}`} component={HookSegment} durationInFrames={h.frames} fps={FPS} width={W} height={H} defaultProps={{ id }} />
    ))}
    {Object.entries(timing.bodies).map(([id, b]) => (
      <Composition key={id} id={`Body-${id}`} component={BodySegment} durationInFrames={b.frames} fps={FPS} width={W} height={H} defaultProps={{ id }} />
    ))}
    {Object.keys(timing.hooks).map((hk) => {
      const body = hk.slice(0, 2);
      const n = hk.slice(3);
      return (
        <Composition key={`f${hk}`} id={`Body${body.slice(1)}-Hook${n}`} component={FullVideo} fps={FPS} width={W} height={H}
          durationInFrames={timing.hooks[hk as keyof typeof timing.hooks].frames + timing.bodies[body as keyof typeof timing.bodies].frames}
          defaultProps={{ body, hook: hk }} />
      );
    })}
  </>
);
