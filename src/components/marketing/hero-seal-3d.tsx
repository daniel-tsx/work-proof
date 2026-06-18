"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, useGLTF } from "@react-three/drei";
import type { Group } from "three";

const MODEL_URL = "/models/seal.glb";

function SealModel({ onReady }: { onReady?: () => void }) {
  const ref = useRef<Group>(null);
  const { scene } = useGLTF(MODEL_URL);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.4;
  });

  return (
    <Center>
      <group ref={ref} rotation={[0.18, 0, 0]}>
        <primitive object={scene} />
      </group>
    </Center>
  );
}

/**
 * The 3D gold proof-seal for the hero. Loads /models/seal.glb (a Meshy export)
 * and idles with a slow spin. Lit with plain lights so it renders fully offline.
 * Wrapped by HeroSealStage, which falls back to the SVG seal on any failure.
 */
export default function HeroSeal3D({ onReady }: { onReady?: () => void }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 35 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 4]} intensity={2.1} />
      <directionalLight position={[-5, -2, 1]} intensity={0.5} color="#caa14e" />
      <Suspense fallback={null}>
        <SealModel onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
