import React from "react";
import { Composition } from "remotion";
import { FPS } from "./config";
import { BodyDeel, bodyFrames, HookDeel, hookFrames, Volledig } from "./Video";

const maat = { fps: FPS, width: 1080, height: 1920 };

export const Root: React.FC = () => (
  <>
    {[1, 2, 3].map((b) => (
      <React.Fragment key={b}>
        {/* Los gerenderd: body één keer, hooks apart; daarna aan elkaar gezet door scripts/render.py */}
        <Composition id={`Deel-Body${b}`} component={BodyDeel} defaultProps={{ body: b }} durationInFrames={bodyFrames(b)} {...maat} />
        {[1, 2, 3, 4, 5].map((h) => (
          <React.Fragment key={h}>
            <Composition id={`Deel-Body${b}-Hook${h}`} component={HookDeel} defaultProps={{ body: b, hook: h }} durationInFrames={hookFrames(b, h)} {...maat} />
            <Composition id={`Body${b}-Hook${h}`} component={Volledig} defaultProps={{ body: b, hook: h }} durationInFrames={hookFrames(b, h) + bodyFrames(b)} {...maat} />
          </React.Fragment>
        ))}
      </React.Fragment>
    ))}
  </>
);
