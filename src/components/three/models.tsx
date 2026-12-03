"use client";
// Original procedural 3D representations of Pure Harvest packaging.
// Geometry is generated in code; the printed artwork is the brand's real pack photography used as a texture.
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

export const TEXTURES = {
  "premium-desi-wheat-flour": "/images/tex/premium-desi-wheat-flour.jpg",
  "desi-white-wheat-flour": "/images/tex/desi-white-wheat-flour.jpg",
  "stone-grounded-wheat-flour": "/images/tex/stone-grounded-wheat-flour.jpg",
  "brown-white-mixed-wheat-flour": "/images/tex/brown-white-mixed-wheat-flour.jpg",
  "premium-multigrain-flour": "/images/tex/premium-multigrain-flour.jpg",
  ghee: "/images/tex/ghee-label.jpg",
} as const;
export type PouchSlug = Exclude<keyof typeof TEXTURES, "ghee">;

/** Pillow-pouch half: a subdivided plane pushed outward with a soft superellipse falloff. */
function makePouchHalf(w: number, h: number, bulge: number, side: 1 | -1) {
  const g = new THREE.PlaneGeometry(w, h, 48, 64);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (w / 2);
    const y = pos.getY(i) / (h / 2);
    // flatter crimped seals near top & bottom
    const sealY = Math.max(0, (Math.abs(y) - 0.9) / 0.1);
    const fx = Math.pow(Math.max(0, 1 - x * x), 0.55);
    const fy = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y), 2.6)), 0.7) * (1 - sealY);
    // gentle wrinkles to sell the "paper" feel
    const wr = 0.012 * Math.sin(x * 9 + y * 3) * Math.sin(y * 14) * fx;
    pos.setZ(i, side * (bulge * fx * fy + wr * fy));
    // pull the sides in slightly as the bag fills
    pos.setX(i, pos.getX(i) * (1 - 0.045 * fy));
  }
  if (side === -1) {
    // mirror winding so normals face outward on the back half
    g.scale(-1, 1, 1);
  }
  g.computeVertexNormals();
  return g;
}

const pouchGeoCache = new Map<string, { front: THREE.BufferGeometry; back: THREE.BufferGeometry }>();
function getPouchGeo(aspect: number) {
  const key = aspect.toFixed(3);
  if (!pouchGeoCache.has(key)) {
    const h = 1.6;
    const w = h * aspect;
    pouchGeoCache.set(key, { front: makePouchHalf(w, h, 0.17, 1), back: makePouchHalf(w, h, 0.14, -1) });
  }
  return pouchGeoCache.get(key)!;
}

export function Pouch({ slug, ...props }: { slug: PouchSlug } & ThreeElements["group"]) {
  const tex = useTexture(TEXTURES[slug]);
  const { front, back } = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const img = tex.image as { width: number; height: number } | undefined;
    return getPouchGeo(img ? img.width / img.height : 0.72);
  }, [tex]);
  return (
    <group {...props}>
      <mesh geometry={front} castShadow>
        <meshPhysicalMaterial map={tex} roughness={0.52} metalness={0} clearcoat={0.35} clearcoatRoughness={0.45} sheen={0.3} sheenColor="#fff6dc" />
      </mesh>
      <mesh geometry={back}>
        <meshPhysicalMaterial map={tex} color="#cfc2a5" roughness={0.6} clearcoat={0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Glass jar of Desi Ghee: lathe-turned glass, golden ghee body, wrapped label, ridged gold lid. */
export function GheeJar(props: ThreeElements["group"]) {
  const label = useTexture(TEXTURES.ghee);
  label.colorSpace = THREE.SRGBColorSpace;
  label.anisotropy = 8;

  const glassGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const R = 0.5;
    pts.push(new THREE.Vector2(0.001, -0.6));
    pts.push(new THREE.Vector2(R - 0.06, -0.6));
    pts.push(new THREE.Vector2(R - 0.01, -0.57));
    pts.push(new THREE.Vector2(R, -0.5));
    pts.push(new THREE.Vector2(R, 0.42));
    pts.push(new THREE.Vector2(R - 0.02, 0.5));
    pts.push(new THREE.Vector2(R - 0.07, 0.55));
    pts.push(new THREE.Vector2(R - 0.08, 0.62));
    return new THREE.LatheGeometry(pts, 72);
  }, []);
  const LABEL_ARC = 2.05;

  return (
    <group {...props}>
      {/* ghee */}
      <mesh position={[0, -0.01, 0]}>
        <cylinderGeometry args={[0.475, 0.475, 1.16, 64]} />
        <meshPhysicalMaterial color="#f3c94a" emissive="#c98a12" emissiveIntensity={0.18} roughness={0.35} clearcoat={0.4} sheen={0.6} sheenColor="#fff1b0" />
      </mesh>
      {/* label wrapped on the front arc */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.503, 0.503, 0.9, 64, 1, true, -LABEL_ARC / 2, LABEL_ARC]} />
        <meshStandardMaterial map={label} roughness={0.55} />
      </mesh>
      {/* glass */}
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial color="#fff8e6" transparent opacity={0.22} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.03} ior={1.5} specularIntensity={1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* lid */}
      <group position={[0, 0.68, 0]}>
        <mesh>
          <cylinderGeometry args={[0.45, 0.45, 0.17, 72]} />
          <meshStandardMaterial color="#c9a24a" metalness={1} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.086, 0]}>
          <cylinderGeometry args={[0.43, 0.45, 0.01, 72]} />
          <meshStandardMaterial color="#e2c070" metalness={1} roughness={0.22} />
        </mesh>
        {[-0.05, 0, 0.05].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.452, 0.008, 8, 72]} />
            <meshStandardMaterial color="#a8822f" metalness={1} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const grainGeo = new THREE.SphereGeometry(1, 10, 8);

/** Floating wheat grains — instanced, animated on the GPU-friendly path (one draw call). */
export function Grains({ count = 220, spread = [9, 6, 5] as [number, number, number], color = "#c9a064", speed = 1 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const rnd = mulberry32(7);
    return Array.from({ length: count }, () => ({
      p: new THREE.Vector3((rnd() - 0.5) * spread[0], (rnd() - 0.5) * spread[1], -rnd() * spread[2] + 0.8),
      r: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6),
      s: 0.014 + rnd() * 0.014,
      v: 0.2 + rnd() * 0.6,
      o: rnd() * 10,
    }));
  }, [count, spread]);
  const m = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed;
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      m.position.set(d.p.x + Math.sin(t * 0.3 * d.v + d.o) * 0.15, d.p.y + Math.sin(t * 0.5 * d.v + d.o) * 0.25, d.p.z);
      m.rotation.set(d.r.x + t * 0.3 * d.v, d.r.y + t * 0.2, d.r.z);
      m.scale.set(d.s, d.s * 1.9, d.s);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[grainGeo, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial color={color} roughness={0.55} />
    </instancedMesh>
  );
}

/** Procedural wheat stalk: curved stem + alternating spikelets + fine awns. */
export function WheatStalk({ height = 3, lean = 0.3, seed = 1, ...props }: { height?: number; lean?: number; seed?: number } & ThreeElements["group"]) {
  const g = useRef<THREE.Group>(null);
  const { stem, spikes, awns } = useMemo(() => {
    const rnd = mulberry32(seed);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.2, height * 0.35, 0),
      new THREE.Vector3(lean * 0.6, height * 0.7, 0.05),
      new THREE.Vector3(lean, height, 0.1),
    ]);
    const stem = new THREE.TubeGeometry(curve, 40, 0.012, 6, false);
    const spikes: { p: THREE.Vector3; r: THREE.Euler; s: number }[] = [];
    const awnPts: number[] = [];
    const n = 18;
    for (let i = 0; i < n; i++) {
      const t = 0.68 + (i / n) * 0.32;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const side = i % 2 === 0 ? 1 : -1;
      const s = 0.055 * (1 - (i / n) * 0.45);
      const off = new THREE.Vector3(side * 0.035, 0, (rnd() - 0.5) * 0.02);
      const pos = p.clone().add(off);
      const ang = Math.atan2(tan.x, tan.y);
      spikes.push({ p: pos, r: new THREE.Euler(0, 0, -ang - side * 0.45), s });
      const end = pos.clone().add(new THREE.Vector3(side * 0.12 + tan.x * 0.25, tan.y * 0.32, 0));
      awnPts.push(pos.x, pos.y, pos.z, end.x, end.y, end.z);
    }
    const awns = new THREE.BufferGeometry();
    awns.setAttribute("position", new THREE.Float32BufferAttribute(awnPts, 3));
    return { stem, spikes, awns };
  }, [height, lean, seed]);

  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.z = Math.sin(clock.elapsedTime * 0.6 + seed) * 0.04;
  });

  return (
    <group ref={g} {...props}>
      <mesh geometry={stem}>
        <meshStandardMaterial color="#b89155" roughness={0.7} />
      </mesh>
      {spikes.map((s, i) => (
        <mesh key={i} position={s.p} rotation={s.r} scale={[s.s * 0.62, s.s, s.s * 0.62]} geometry={grainGeo}>
          <meshStandardMaterial color="#d2a95e" roughness={0.6} />
        </mesh>
      ))}
      <lineSegments geometry={awns}>
        <lineBasicMaterial color="#d8bd84" transparent opacity={0.8} />
      </lineSegments>
    </group>
  );
}

const leafShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.18, 0.15, 0.2, 0.5, 0, 0.8);
  s.bezierCurveTo(-0.2, 0.5, -0.18, 0.15, 0, 0);
  return s;
})();
const leafGeo = new THREE.ShapeGeometry(leafShape, 12);

export function Leaf({ color = "#6f8f68", ...props }: { color?: string } & ThreeElements["mesh"]) {
  const ref = useRef<THREE.Mesh>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.5 + seed) * 0.4;
    ref.current.rotation.y += 0.003;
  });
  return (
    <mesh ref={ref} geometry={leafGeo} {...props}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.6} />
    </mesh>
  );
}

export function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
