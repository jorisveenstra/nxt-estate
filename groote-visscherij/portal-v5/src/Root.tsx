import React from "react";
import { Composition, Series } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import timing from "./timing.json";
import { BodyVideo, HookVideo } from "./Video";

// v5: één universele body ("Body") + 15 hooks ("Hook-b<doelgroep>h<n>"). Full-* = stille preview hook + body.
const T = timing as any;
const BF = T.bodies.u.frames;
export const Root: React.FC = () => (
  <>
    <Composition id="Body" component={BodyVideo} durationInFrames={BF} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ body: "u" }} />
    {Object.entries(T.hooks).map(([k, v]: any) => (
      <Composition key={k} id={`Hook-${k}`} component={HookVideo} durationInFrames={v.frames} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ key2: k }} />
    ))}
    {Object.keys(T.hooks).map((k) => (
      <Composition key={`f${k}`} id={`Full-${k}`} durationInFrames={T.hooks[k].frames + BF} fps={FPS} width={WIDTH} height={HEIGHT}
        component={() => (
          <Series>
            <Series.Sequence durationInFrames={T.hooks[k].frames}><HookVideo key2={k} /></Series.Sequence>
            <Series.Sequence durationInFrames={BF}><BodyVideo body="u" /></Series.Sequence>
          </Series>
        )} />
    ))}
  </>
);
