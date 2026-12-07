import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./brand";
import { BodySection, bodyFrames, FullAd, HookSection, hookFrames } from "./Video";

// Composities (alle 1080x1920, 9:16):
//  Hook-b<b>-h<h>  alleen de hook (beeld)          -> per variant gerenderd
//  Body-b<b>       body + CTA (beeld), één keer per body
//  Ad-b<b>-h<h>    volledige advertentie met audio  -> preview / bewerken
const B = [1, 2, 3];
const H = [1, 2, 3, 4, 5];
const common = { fps: FPS, width: WIDTH, height: HEIGHT };

export const Root: React.FC = () => (
  <>
    {B.flatMap((b) => H.map((h) => (
      <Composition key={`h${b}${h}`} id={`Hook-b${b}-h${h}`} component={HookSection}
        durationInFrames={hookFrames(b, h, FPS)} defaultProps={{ body: b, hook: h }} {...common} />
    )))}
    {B.map((b) => (
      <Composition key={`b${b}`} id={`Body-b${b}`} component={BodySection}
        durationInFrames={bodyFrames(b, FPS)} defaultProps={{ body: b }} {...common} />
    ))}
    {B.flatMap((b) => H.map((h) => (
      <Composition key={`a${b}${h}`} id={`Ad-b${b}-h${h}`} component={FullAd}
        durationInFrames={hookFrames(b, h, FPS) + bodyFrames(b, FPS)} defaultProps={{ body: b, hook: h }} {...common} />
    )))}
  </>
);
