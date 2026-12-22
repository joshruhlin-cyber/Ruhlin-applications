import React from "react";
import { Composition, Folder } from "remotion";
import { Estonia } from "./videos/estonia/Estonia";
import { FPS, FRAMES } from "./videos/estonia/timing";
import { Smoke } from "./videos/smoke/Smoke";

export const Root: React.FC = () => (
  <Folder name="videos">
  <Composition id="Estonia" component={Estonia} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />
  <Composition id="Smoke" component={Smoke} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{ red: false }} />
  </Folder>
);
