// The ferry, built from simple shapes. +x is the bow, +z the side nearest the camera in cutaway shots.
import React, { useMemo } from "react";
import * as THREE from "three";
import { DECK, waterShape } from "./water";

export type ShipState = {
  roll: number;
  sink: number;
  cutaway: boolean;
  visorLift: number; // radians, hinged at the top
  visorFall: number; // 0..1, torn off and tumbling into the sea
  ramp: number; // radians, 0 = closed
  fill: number; // water on the car deck, 0..1
  lockGlow: number; // 0..1
  locksBroken: boolean;
};

const PIVOT = 0.6;
const WHITE = "#dfe6ea", BLUE = "#2b4f7a", RED = "#8c3b34", DECKGREY = "#6d747c";

const Box: React.FC<{ size: [number, number, number]; at: [number, number, number]; color: string; glow?: number }> = ({ size, at, color, glow = 0 }) => (
  <mesh position={at}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.8} />
  </mesh>
);

// A pointed bow section: plan outline from x = 0 to the tip, extruded upwards.
const nose = (length: number, half: number, height: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, -half);
  s.quadraticCurveTo(length * 0.75, -half * 0.85, length, 0);
  s.quadraticCurveTo(length * 0.75, half * 0.85, 0, half);
  const g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
};

export const Ship: React.FC<ShipState> = (p) => {
  const lowerNose = useMemo(() => nose(3, 2, 1.7), []);
  const visor = useMemo(() => nose(2.6, 2.05, 2), []);
  const water = useMemo(() => {
    if (p.fill <= 0) return null;
    const pts = waterShape(p.roll, p.fill);
    if (pts.length < 3) return null;
    const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 15.6, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.translate(-8, 0, 0);
    return g;
  }, [p.roll, p.fill]);
  const f = p.visorFall;

  return (
    <group position={[0, PIVOT - p.sink, 0]} rotation={[p.roll, 0, 0]}>
      <group position={[0, -PIVOT, 0]}>
        {/* hull */}
        <Box size={[17, 1.7, 4]} at={[-0.5, -0.25, 0]} color={BLUE} />
        <mesh geometry={lowerNose} position={[8, -1.1, 0]}>
          <meshStandardMaterial color={BLUE} />
        </mesh>
        <Box size={[17.05, 0.35, 4.05]} at={[-0.5, -0.95, 0]} color={RED} />
        {/* car deck: floor, far wall, stern, and the near wall unless cut away */}
        <Box size={[16, 0.06, 3.8]} at={[0, 0.6, 0]} color={DECKGREY} />
        <Box size={[17, 1.8, 0.12]} at={[-0.5, 1.5, -1.94]} color={WHITE} />
        <Box size={[0.12, 1.8, 4]} at={[-8.95, 1.5, 0]} color={WHITE} />
        {!p.cutaway && <Box size={[17, 1.8, 0.12]} at={[-0.5, 1.5, 1.94]} color={WHITE} />}
        {/* cars and trucks */}
        {Array.from({ length: 12 }).map((_, i) => {
          const x = -7.4 + Math.floor(i / 2) * 2.5, z = i % 2 ? 0.85 : -0.85;
          const c = ["#c9533f", "#d9a63d", "#4a8a6a", "#7d93b8", "#cfcfcf"][i % 5];
          return (
            <group key={i} position={[x, 0, z]}>
              <Box size={[1.5, 0.4, 0.8]} at={[0, 0.9, 0]} color={c} />
              <Box size={[0.8, 0.32, 0.74]} at={[-0.15, 1.24, 0]} color={c} />
            </group>
          );
        })}
        {/* upper decks and funnel */}
        <Box size={[17.2, 0.2, 4.1]} at={[-0.5, 2.5, 0]} color={WHITE} />
        <Box size={[13, 1.5, 3.6]} at={[-1.5, 3.35, 0]} color={WHITE} />
        <Box size={[9, 1, 3.2]} at={[-1.5, 4.6, 0]} color={WHITE} />
        <Box size={[1.2, 1.5, 1.6]} at={[-5, 5.8, 0]} color={BLUE} />
        {[3.0, 3.7, 4.6].map((y) => (
          <Box key={y} size={[y > 4 ? 8.4 : 12.2, 0.2, y > 4 ? 3.24 : 3.64]} at={[-1.5, y, 0]} color="#ffd98a" glow={0.9} />
        ))}
        {/* water on the car deck */}
        {water && (
          <mesh geometry={water}>
            <meshStandardMaterial color="#3fb0c8" emissive="#1c6f86" emissiveIntensity={0.6} transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        )}
        {/* ramp, hinged at its foot */}
        <group position={[8.02, 0.6, 0]} rotation={[0, 0, -p.ramp]}>
          <Box size={[0.16, 2.1, 3.3]} at={[0, 1.05, 0]} color="#e8b23f" />
          {[0.4, 0.9, 1.4].map((y) => <Box key={y} size={[0.2, 0.08, 3.34]} at={[0, y, 0]} color="#7a5a1c" />)}
        </group>
        {/* locks, on the hull side of the visor joint */}
        {[[0.75, 1.5], [0.75, -1.5], [-0.35, 1.2]].map(([y, z], i) => (
          <mesh key={i} position={[8.25, p.locksBroken ? y - 0.15 : y, z]} rotation={[0, 0, p.locksBroken ? 0.7 : 0]}>
            <boxGeometry args={[0.8, 0.36, 0.46]} />
            <meshStandardMaterial color="#ff5a36" emissive="#ff3a10" emissiveIntensity={p.lockGlow * 1.8} />
          </mesh>
        ))}
        {/* visor: lifts about its top edge, then tears off */}
        <group position={[8.15 + f * 5, 2.5 - f * f * 5, 0]} rotation={[0, 0, p.visorLift - f * 2.2]}>
          <mesh geometry={visor} position={[0, -2.1, 0]}>
            <meshStandardMaterial color={WHITE} transparent={p.cutaway && f === 0} opacity={p.cutaway && f === 0 ? 0.28 : 1} />
          </mesh>
          <Box size={[0.5, 0.18, 4.1]} at={[0.25, -0.05, 0]} color={BLUE} />
        </group>
      </group>
    </group>
  );
};
