// Setup test: a spinning 3D box with bloom. --props='{"red":true}' adds a custom effect that must turn the frame red,
// which proves the composer is not silently dropping custom effects (references/lessons-summary.md).
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Effect } from "postprocessing";

class RedEffect extends Effect {
  constructor() {
    super("RedEffect", "void mainImage(const in vec4 c, const in vec2 uv, out vec4 o) { o = vec4(1.0, 0.0, 0.0, 1.0); }");
  }
}

export const Smoke: React.FC<{ red: boolean }> = ({ red }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const redEffect = useMemo(() => new RedEffect(), []);
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6], fov: 45 }}>
      <color attach="background" args={["#8fc7e8"]} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <mesh rotation={[frame / 40, frame / 25, 0]}>
        <boxGeometry args={[1.6, 1.6, 1.6]} />
        <meshStandardMaterial color="#e8a03c" />
      </mesh>
      <EffectComposer>
        <Bloom intensity={0.3} />
        {red ? <primitive object={redEffect} /> : <></>}
      </EffectComposer>
    </ThreeCanvas>
  );
};
