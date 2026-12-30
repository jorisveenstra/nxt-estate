import React from "react";
import { Composition } from "remotion";
import "./brand";
import { FPS, TOTAAL } from "./content";
import { Video } from "./Video";

export const Root: React.FC = () => (
  <>
    {[1, 2, 3].flatMap((body) =>
      [1, 2, 3, 4, 5].map((hook) => (
        <Composition key={`${body}-${hook}`} id={`Body${body}-Hook${hook}`} component={Video} width={1080} height={1920} fps={FPS} durationInFrames={TOTAAL} defaultProps={{ body, hook }} />
      )),
    )}
  </>
);
