// Paper-cutout scenery: layered waves, a moon, and the ship's bridge as a small model.
import React, { useMemo } from "react";
import * as THREE from "three";
import { CAPTAIN, Cutout, OFFICER } from "./Cutout";

const scallop = (width: number, height: number, step: number, drop: number) => {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, -drop);
  s.lineTo(-width / 2, 0);
  for (let x = -width / 2; x < width / 2; x += step) s.quadraticCurveTo(x + step * 0.6, height * 2, x + step, 0);
  s.lineTo(width / 2 + step, -drop);
  return new THREE.ShapeGeometry(s);
};

// Rows of wave strips on both sides of the ship, each with a white cut edge, sliding past each other.
export const PaperSea: React.FC<{ t: number }> = ({ t }) => {
  const wave = useMemo(() => scallop(130, 0.28, 2.4, 1.6), []);
  return (
    <group>
      {[-24, -17, -11, -5.5, 4.5, 9, 14, 20, 27].map((z, i) => (
        <group key={z} position={[Math.sin(t * 0.9 + i * 1.7) * 1.2, -0.3 + Math.sin(t * 1.8 + i) * 0.1, z]}>
          <mesh geometry={wave} position={[0, 0.09, -0.02]}>
            <meshBasicMaterial color="#b9d6e4" />
          </mesh>
          <mesh geometry={wave}>
            <meshStandardMaterial color={i % 2 ? "#1d4a6b" : "#245a7d"} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const Moon: React.FC = () => (
  <group position={[-38, 19, -45]} rotation={[0, 0.7, 0]}>
    <mesh position={[0, 0, -0.1]}>
      <circleGeometry args={[3.5, 40]} />
      <meshBasicMaterial color="#fffaf0" fog={false} />
    </mesh>
    <mesh>
      <circleGeometry args={[3.1, 40]} />
      <meshBasicMaterial color="#f6dc8c" fog={false} />
    </mesh>
  </group>
);

export const BRIDGE_AT: [number, number, number] = [0, 200, 0];

const Box: React.FC<{ size: [number, number, number]; at: [number, number, number]; color: string; glow?: number }> = ({ size, at, color, glow = 0 }) => (
  <mesh position={at}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.9} />
  </mesh>
);

// The officers watch the sea ahead while every warning lamp stays calm green.
export const Bridge: React.FC<{ t: number }> = ({ t }) => {
  const blink = t % 3.1 < 0.12;
  const look = Math.sin(t * 0.8) * 0.5;
  const breathe = Math.sin(t * 2.4) * 2;
  return (
    <group position={BRIDGE_AT}>
      <Box size={[12, 0.3, 14]} at={[0, -0.15, 3]} color="#8a5d3c" />
      <Box size={[12, 1.6, 0.25]} at={[0, 0.8, -3.6]} color="#6f7f8f" />
      <Box size={[12, 0.6, 0.25]} at={[0, 5.3, -3.6]} color="#6f7f8f" />
      <Box size={[12, 3.4, 0.1]} at={[0, 3.3, -3.8]} color="#152a4a" glow={0.5} />
      {[-6, -3, 0, 3, 6].map((x) => <Box key={x} size={[0.22, 3.6, 0.3]} at={[x, 3.3, -3.55]} color="#6f7f8f" />)}
      <Cutout outfit={CAPTAIN} at={[-1.15, 0, -1]} scale={1.35} opts={{ expr: "neutral", look, blink, shoulder: breathe, seed: 3 }} />
      <Cutout outfit={OFFICER} at={[1.25, 0, -1.2]} scale={1.3} opts={{ expr: "content", look: -look, blink: t % 3.7 < 0.12, shoulder: -breathe, seed: 7 }} />
      {/* console with the warning lamps, in front of the officers */}
      <Box size={[5.6, 0.85, 1.1]} at={[0, 0.42, 0.5]} color="#4a5662" />
      <Box size={[5.7, 0.14, 1.2]} at={[0, 0.92, 0.5]} color="#2c343e" />
      {[-1.5, 0, 1.5].map((x) => (
        <mesh key={x} position={[x, 0.52, 1.1]}>
          <sphereGeometry args={[0.24, 24, 16]} />
          <meshStandardMaterial color="#3ddc6a" emissive="#22c04f" emissiveIntensity={1} />
        </mesh>
      ))}
      <pointLight position={[0, 4, 2]} intensity={25} color="#ffd9a0" distance={14} />
    </group>
  );
};
