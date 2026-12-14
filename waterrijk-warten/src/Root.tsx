import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import { getDuration, WartenVideo } from "./Video";

// Drie voorbeeld-ads: Hook 1/2/3 + gedeelde body + CTA, staand 1080x1920.
export const Root: React.FC = () => (
  <>
    {[1, 2, 3].map((h) => (
      <Composition key={h} id={`Hook${h}`} component={WartenVideo} durationInFrames={getDuration(h)}
        fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hook: h }} />
    ))}
  </>
);
