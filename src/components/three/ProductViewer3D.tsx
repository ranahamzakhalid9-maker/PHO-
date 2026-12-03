"use client";
import { Suspense, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, Html } from "@react-three/drei";
import { GheeJar, Grains, Pouch, TEXTURES, type PouchSlug } from "./models";

export function has3DModel(slug: string) {
  return slug === "premium-desi-ghee" || slug in TEXTURES;
}

function Loader() {
  return (
    <Html center>
      <div className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-forest-800 shadow">
        <span className="size-2 animate-ping rounded-full bg-gold-500" /> Preparing 3D view…
      </div>
    </Html>
  );
}

export default function ProductViewer3D({ slug }: { slug: string }) {
  const [interacted, setInteracted] = useState(false);
  const isGhee = slug === "premium-desi-ghee";
  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.2, isGhee ? 4.2 : 4.6], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
        }}
        onPointerDown={() => setInteracted(true)}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 4]} intensity={2} color="#ffeccc" />
        <directionalLight position={[-4, 1, -3]} intensity={0.8} color="#cfe2cf" />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2} color="#fff3dc" position={[0, 5, -2]} scale={[10, 4, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="ring" intensity={2.2} color="#ffd994" position={[4, 1, 3]} scale={2} />
          <Lightformer form="rect" intensity={1} color="#e9f1e2" position={[-5, 1, 1]} scale={[3, 8, 1]} rotation-y={Math.PI / 2} />
        </Environment>
        <Suspense fallback={<Loader />}>
          {isGhee ? <GheeJar position={[0, -0.05, 0]} /> : <Pouch slug={slug as PouchSlug} position={[0, 0, 0]} />}
        </Suspense>
        <Grains count={50} spread={[5, 4, 3]} speed={0.6} />
        <ContactShadows position={[0, -0.95, 0]} opacity={0.4} scale={6} blur={2.2} far={2} color="#173024" />
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={2.6}
          maxDistance={6.5}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.62}
          autoRotate={!interacted}
          autoRotateSpeed={1.6}
          enableDamping
        />
      </Canvas>
      <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[11px] font-semibold tracking-wide text-forest-800/70">
        Drag to rotate · Scroll / pinch to zoom
      </p>
    </div>
  );
}
