import React from "react";
import { Composition } from "remotion";
import { Ad, TAIL } from "./Video";
import timing from "./timing.json";

const FPS = 30;
export const Root: React.FC = () => (
  <>
    {[1, 2, 3].map((h) => (
      <Composition
        key={h}
        id={`Hook${h}`}
        component={Ad}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil(((timing as any)[`h${h}`].duur + TAIL) * FPS)}
        defaultProps={{ hook: h }}
      />
    ))}
  </>
);
