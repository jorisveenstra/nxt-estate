import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import { HOOKS } from "./config";
import { getDuration, UrbanParksVideo } from "./Video";

// 1 gedeelde body + 3 hooks -> 3 staande 9:16 ads (1080x1920)
export const Root: React.FC = () => (
  <>
    {Array.from({ length: HOOKS }, (_, i) => i + 1).map((h) => (
      <Composition key={h} id={`Body1-Hook${h}`} component={UrbanParksVideo} durationInFrames={getDuration(h, FPS)} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hook: h }} />
    ))}
  </>
);
