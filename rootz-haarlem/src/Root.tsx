import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import timing from "./timing.json";
import { BreezeAd } from "./Video";

export const HOLD = 0.7; // s stilte/eindbeeld na de CTA
export const Root: React.FC = () => (
  <>
    {[1, 2, 3].map((h) => (
      <Composition key={h} id={`Hook${h}`} component={BreezeAd} fps={FPS} width={WIDTH} height={HEIGHT}
        durationInFrames={Math.ceil(((timing as any)[`hook${h}`].total + HOLD) * FPS)} defaultProps={{ hook: h }} />
    ))}
  </>
);
