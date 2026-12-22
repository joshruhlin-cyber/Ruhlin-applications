// Rough animation for movement and timing. Not the final look.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import voice from "../../../stories/estonia/voice/voice.mp3";
import { Ship, ShipState } from "./Ship";
import { END, S } from "./timing";
import { Cutout, SAILOR } from "./Cutout";
import { Bridge, BRIDGE_AT, Moon, PaperSea } from "./Paper";

const ramp = (t: number, times: number[], values: number[]) =>
  interpolate(t, times, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

type V = [number, number, number];
// One camera move per sentence: from → to, looking at a point.
const SHOTS: { from: V; to: V; look: V; lookTo?: V }[] = [
  { from: [34, 12, 34], to: [29, 9, 29], look: [0, 1, 0] },
  { from: [3, 203.6, 12], to: [1.5, 203.2, 10.5], look: [0, 201.6, -1] },
  { from: [24, 4, 13], to: [22, 4, 11], look: [9, 1.2, 0] },
  { from: [19, 5, 17], to: [18, 4, 15], look: [8.5, 1.2, 0] },
  { from: [17, 2.5, 11], to: [15, 2, 9], look: [8.6, 0.8, 0] },
  { from: [20, 1.6, 12], to: [18, 1.4, 10], look: [8.8, 0.8, 0] },
  { from: [19, 5.5, 13], to: [17, 4.8, 11.5], look: [8, 2.4, 0] },
  { from: [21, 3, 12], to: [19, 2.6, 11], look: [9, 0.9, 0] },
  { from: [24, 5, 17], to: [26, 5, 18], look: [10, 0.6, 0] },
  { from: [-2.5, 203.2, 11], to: [0, 202.6, 9.5], look: [0, 201.4, -0.5] },
  { from: [23, 9, 19], to: [19, 10, 20], look: [5, 1, 0], lookTo: [1, 1, 0] },
  { from: [30, 3, 3], to: [27, 3, 2], look: [0, 1.5, 0] },
  { from: [34, 4, 6], to: [38, 5, 10], look: [0, 1.5, 0] },
  { from: [34, 7, 24], to: [40, 10, 28], look: [0, 0, 0] },
  { from: [30, 8, 24], to: [42, 20, 34], look: [0, 0, 0] },
];

const Camera: React.FC<{ t: number; shake: number }> = ({ t, shake }) => {
  const camera = useThree((s) => s.camera);
  let i = 0;
  while (i < S.length - 1 && t >= S[i + 1]) i++;
  const k = Math.min(1, (t - S[i]) / ((S[i + 1] ?? END) - S[i]));
  const s = SHOTS[i];
  const at = (a: V, b: V) => a.map((v, j) => v + (b[j] - v) * k) as V;
  const look = at(s.look, s.lookTo ?? s.look);
  const p = at(s.from, s.to).map((v, j) => look[j] + (v - look[j]) * (i === 9 || i === 1 ? 1 : 0.85));
  camera.position.set(p[0] + Math.sin(t * 61) * shake, p[1] + Math.sin(t * 47) * shake, p[2]);
  camera.lookAt(...look);
  return null;
};

const Sea: React.FC<{ t: number; rough: number }> = ({ t, rough }) => {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 240, 160, 160);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, rough * (Math.sin(x * 0.45 + t * 2.1) * 0.6 + Math.sin(z * 0.7 - t * 1.6 + x * 0.2) * 0.4) - 0.1);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#14364f" roughness={0.45} metalness={0.2} flatShading />
    </mesh>
  );
};

export const Estonia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const bang = S[6] + 2.6;
  const tear = S[8];
  const state: ShipState = {
    roll:
      ramp(t, [0, 4, S[1]], [0.04, 0.2, 0]) * (t < S[1] ? 1 : 0) +
      (t >= S[1] ? Math.sin(t * 1.3) * ramp(t, [S[11], S[11] + 1], [0.035, 0]) : 0) +
      ramp(t, [S[11], S[12], S[13], S[14] + 2], [0, 0.3, 0.7, 1.45]),
    sink: ramp(t, [S[12], S[13], S[14], S[14] + 2], [0, 0.6, 3.2, 8]),
    cutaway: t >= S[3] && t < S[13] && !(t >= S[6] && t < S[7]),
    visorLift: ramp(t, [S[2] + 0.8, S[2] + 2.6, S[2] + 3.8, S[3]], [0, 1.15, 1.15, 0]),
    visorFall: ramp(t, [tear + 0.4, tear + 3], [0, 1]),
    ramp: ramp(t, [tear + 1.2, tear + 2.8], [0, 1.75]),
    fill: ramp(t, [S[10] + 0.5, S[11], S[13]], [0, 0.22, 0.5]),
    lockGlow:
      t >= S[4] && t < tear ? ramp(t, [S[4], S[4] + 0.5], [0, 0.6]) + 0.4 * Math.max(0, Math.sin(t * 7)) : 0,
    locksBroken: t >= S[7] + 2.6,
  };
  const shake =
    (t >= bang && t < bang + 0.7 ? 0.22 * (1 - (t - bang) / 0.7) : 0) +
    (t >= S[7] && t < S[8] ? 0.05 * Math.max(0, Math.sin((t - S[7]) * 4.5)) : 0);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0b1630, #3b5478)" }}>
      <Audio src={voice} />
      <ThreeCanvas width={width} height={height} camera={{ position: [34, 12, 34], fov: 45 }}>
        <fog attach="fog" args={["#24395a", 55, 130]} />
        <hemisphereLight args={["#a9c4ea", "#1a2436", 1.5]} />
        <directionalLight position={[12, 18, 14]} intensity={2.2} color="#e8f0ff" />
        <Camera t={t} shake={shake} />
        <Sea t={t} rough={t >= S[13] ? 0.3 : 0.38} />
        <PaperSea t={t} />
        <Moon />
        <Ship {...state} />
        {((t >= S[1] && t < S[2]) || (t >= S[9] && t < S[10])) && <Bridge t={t} />}
        {/* a lookout on the foredeck: only before the water comes in */}
        {t < S[8] && (
          <Cutout
            outfit={SAILOR}
            at={[7.3, 2.6, 0.6]}
            scale={1.15}
            opts={
              t >= bang && t < S[7] + 1.5
                ? { expr: "alarmed", lift: 0, arm: "up", armK: Math.min(1, (t - bang) * 6), seed: 5 }
                : { expr: "neutral", look: Math.sin(t * 0.9), blink: t % 2.9 < 0.12, shoulder: Math.sin(t * 2.2) * 2, seed: 5 }
            }
          />
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
