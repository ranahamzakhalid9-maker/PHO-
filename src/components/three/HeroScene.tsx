"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, PerformanceMonitor, AdaptiveDpr } from "@react-three/drei";
import { GheeJar, Grains, Leaf, Pouch, WheatStalk } from "./models";

export type ScrollState = { progress: number };

const damp = THREE.MathUtils.damp;

function Rig({ scroll, lite }: { scroll: ScrollState; lite: boolean }) {
  const { camera, pointer } = useThree();
  useFrame((_, dt) => {
    const p = scroll.progress;
    const tx = pointer.x * (lite ? 0.2 : 0.55);
    const ty = pointer.y * (lite ? 0.12 : 0.3) + 0.15;
    camera.position.x = damp(camera.position.x, tx, 2.5, dt);
    camera.position.y = damp(camera.position.y, ty - p * 0.8, 2.5, dt);
    camera.position.z = damp(camera.position.z, (lite ? 8.2 : 7) - p * 2.2, 2.5, dt);
    camera.lookAt(0, -p * 0.6, 0);
  });
  return null;
}

function Products({ scroll, lite }: { scroll: ScrollState; lite: boolean }) {
  const root = useRef<THREE.Group>(null);
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const c = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    const k = Math.min(1, (t - start.current) / 1.8);
    const e = 1 - Math.pow(1 - k, 3);
    const p = scroll.progress;
    if (root.current) {
      // desktop: composition sits right of the headline; mobile: above the copy
      root.current.position.x = damp(root.current.position.x, lite ? 0 : 1.6 - p * 1.6, 3, dt);
      root.current.position.y = lite ? 0.6 : -0.75;
      root.current.scale.setScalar(lite ? 0.78 : 1.22);
    }
    if (a.current) {
      a.current.position.set(-1.45 - p * 1.6, -0.05 + (1 - e) * -3 + p * 0.3, -0.5 - p * 0.6);
      a.current.rotation.set(0, -0.38 + Math.sin(t * 0.35) * 0.12 - p * 0.9, 0.07);
    }
    if (b.current) {
      b.current.position.set(0, 0.15 + (1 - e) * -3.6 - p * 0.2, 0.5 + p * 1.4);
      b.current.rotation.set(0, Math.sin(t * 0.3) * 0.16 + p * Math.PI * 0.85, 0);
    }
    if (c.current) {
      c.current.position.set(1.5 + p * 1.6, -0.3 + (1 - e) * -4.2 + p * 0.4, -0.2 - p * 0.6);
      c.current.rotation.set(0, 0.45 + Math.sin(t * 0.4 + 1) * 0.12 + p * 0.9, 0);
    }
  });
  return (
    <group ref={root}>
      <group ref={a}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5}>
          <Pouch slug="stone-grounded-wheat-flour" scale={0.95} />
        </Float>
      </group>
      <group ref={b}>
        <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.45}>
          <Pouch slug="premium-desi-wheat-flour" scale={1.12} />
        </Float>
      </group>
      <group ref={c}>
        <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.55}>
          <GheeJar scale={0.95} />
        </Float>
      </group>
    </group>
  );
}

function Scene({ scroll, lite }: { scroll: ScrollState; lite: boolean }) {
  return (
    <>
      <ambientLight intensity={0.45} color="#fff4df" />
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#ffe7bf" />
      <directionalLight position={[-6, 2, -3]} intensity={0.7} color="#bcd7c0" />
      <pointLight position={[0, -1.5, 3]} intensity={6} distance={7} color="#ffd38a" />
      <Environment resolution={lite ? 64 : 256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff3dc" position={[0, 5, -2]} scale={[10, 4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} color="#e9f1e2" position={[-6, 1, 1]} scale={[3, 8, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="ring" intensity={2.5} color="#ffd994" position={[5, 2, 3]} scale={2.5} />
        <Lightformer form="rect" intensity={0.6} color="#1f4030" position={[0, -4, 0]} scale={[12, 6, 1]} rotation-x={-Math.PI / 2} />
      </Environment>

      <Suspense fallback={null}>
        <Products scroll={scroll} lite={lite} />
      </Suspense>

      <Grains count={lite ? 60 : 130} spread={lite ? [6, 7, 4] : [12, 7, 5]} />

      {!lite && (
        <group position={[0, -2.6, -3.2]}>
          {[-4.6, -3.7, -3.1, 3.2, 3.9, 4.7].map((x, i) => (
            <WheatStalk key={x} position={[x, 0, (i % 3) * -0.6]} height={3.4 + (i % 3) * 0.5} lean={x < 0 ? 0.45 : -0.45} seed={i + 3} />
          ))}
        </group>
      )}
      <Leaf position={[-2.9, 1.7, 0.6]} scale={0.5} color="#7f9c7b" />
      <Leaf position={[2.7, 1.9, 0.2]} scale={0.38} color="#5d7f57" />
      {!lite && <Leaf position={[0.9, -1.9, 1.6]} scale={0.32} color="#9db598" />}

      <ContactShadows position={[lite ? 0 : 1.2, lite ? -0.45 : -1.45, 0]} opacity={0.35} scale={14} blur={2.6} far={4} resolution={lite ? 256 : 512} color="#173024" frames={lite ? 1 : Infinity} />
      <Rig scroll={scroll} lite={lite} />
    </>
  );
}

export default function HeroScene({ scroll, onReady }: { scroll: ScrollState; onReady?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [lite, setLite] = useState(false);
  const [dpr, setDpr] = useState<[number, number]>([1, 1.75]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const lowCpu = (navigator.hardwareConcurrency || 8) <= 4;
    const update = () => {
      setLite(mq.matches || lowCpu);
      if (mq.matches) setDpr([1, 1.5]);
    };
    update();
    mq.addEventListener("change", update);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      mq.removeEventListener("change", update);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.2, 7], fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          onReady?.();
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr([1, 1.2])} onIncline={() => setDpr([1, lite ? 1.5 : 1.75])} />
        <AdaptiveDpr pixelated={false} />
        <Scene scroll={scroll} lite={lite} />
      </Canvas>
    </div>
  );
}
