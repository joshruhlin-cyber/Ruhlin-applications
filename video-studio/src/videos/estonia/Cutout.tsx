// Cartoon crew as paper cutouts, drawn with the skill's toon.ts and edged like its diorama style.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { bodyFront, FrontOpts, INK, Outfit, Pen } from "../../vendor/cartoon/toon";

const UNIT = 0.00216, K = 1, TOP = 160;

export const CAPTAIN: Outfit = { jacket: "#2b3f63", pants: "#27304a", boots: INK, hat: "police", band: "#e8c45a", buttons: "#e8c45a", build: "stout", moustache: "#6a4a30", belt: null };
export const OFFICER: Outfit = { jacket: "#2b3f63", pants: "#27304a", boots: INK, hat: "police", band: "#e8e4d8", buttons: "#e8c45a", build: "tall", belt: null };
export const SAILOR: Outfit = { jacket: "#d9772f", pants: "#33405c", boots: INK, hat: "cap", cap: "#c23b32", build: "adult", belt: null };

// White paper margin and a thin grey cut edge around the drawing.
const paperEdge = (cv: HTMLCanvasElement) => {
  const g = cv.getContext("2d")!;
  const tint = (color: string) => {
    const c = document.createElement("canvas");
    c.width = cv.width;
    c.height = cv.height;
    const t = c.getContext("2d")!;
    t.drawImage(cv, 0, 0);
    t.globalCompositeOperation = "source-in";
    t.fillStyle = color;
    t.fillRect(0, 0, c.width, c.height);
    return c;
  };
  const white = tint("#fffaf0"), grey = tint("#8e8272");
  g.save();
  g.globalCompositeOperation = "destination-over";
  for (const [img, r] of [[white, 4], [white, 8], [grey, 10]] as const) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.drawImage(img, Math.cos(a) * r * K, Math.sin(a) * r * K);
    }
  }
  g.restore();
};

export const Cutout: React.FC<{ outfit: Outfit; at: [number, number, number]; scale?: number; opts: FrontOpts }> = ({ outfit, at, scale = 1, opts }) => {
  const camera = useThree((s) => s.camera);
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 600 * K;
    c.height = (1000 + TOP) * K;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, texture: t };
  }, []);
  // redraw only when the pose changes visibly
  const key = JSON.stringify(opts, (_, v) => (typeof v === "number" ? Math.round(v * 4) / 4 : v));
  useLayoutEffect(() => {
    const g = canvas.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(K, 0, 0, K, 0, TOP * K);
    bodyFront(new Pen(g), outfit, opts);
    g.setTransform(1, 0, 0, 1, 0, 0);
    paperEdge(canvas);
    texture.needsUpdate = true;
  }, [canvas, texture, outfit, key]);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(600 * UNIT, (1000 + TOP) * UNIT);
    g.translate(0, (975 + TOP - (1000 + TOP) / 2) * UNIT, 0); // origin at the feet
    return g;
  }, []);
  return (
    <mesh
      geometry={geometry}
      position={at}
      scale={scale}
      // turn to face the camera, after the camera has moved this frame
      onBeforeRender={function (this: THREE.Mesh) {
        this.rotation.y = Math.atan2(camera.position.x - at[0], camera.position.z - at[2]);
        this.updateMatrixWorld();
        this.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, this.matrixWorld);
      }}
    >
      <meshBasicMaterial map={texture} alphaTest={0.5} side={THREE.DoubleSide} toneMapped={false} fog={false} color="#d8dbe6" />
    </mesh>
  );
};
