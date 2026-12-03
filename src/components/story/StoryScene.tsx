"use client";
/**
 * "From organic farm to your home" — one continuous real-time 3D world driven by scroll progress.
 * Everything here is generated in code (wheat field, sky, village, stone chakki, flour, bowl);
 * the six products are the site's existing procedural 3D packs wrapped in the brand's real pack art.
 */
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GheeJar, Pouch, mulberry32, TEXTURES, type PouchSlug } from "@/components/three/models";

export type Progress = { value: number };

const CHAKKI = new THREE.Vector3(0, 0, -40);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ camera path */
type Key = { t: number; p: [number, number, number]; l: [number, number, number] };
const KEYS: Key[] = [
  { t: 0.0, p: [0, 46, 34], l: [0, 8, -140] }, // high in the dawn sky
  { t: 0.12, p: [0, 15, 4], l: [0, 2, -60] }, // gliding down over the fields
  { t: 0.21, p: [0.2, 2.3, -14], l: [0.7, 1.3, -21.5] }, // into the wheat
  { t: 0.29, p: [0.55, 1.36, -20.55], l: [0.85, 1.3, -21.5] }, // close-up of a ripe ear
  { t: 0.37, p: [0, 2.6, -28.5], l: [0, 0.9, -40] }, // the path to the village chakki
  { t: 0.46, p: [3.7, 2.7, -36.4], l: [0, 1.0, -40] }, // orbit: the stones turning
  { t: 0.55, p: [-2.1, 2.75, -37.4], l: [0, 1.45, -40] }, // grains pouring into the eye
  { t: 0.64, p: [0.95, 1.22, -35.95], l: [0, 0.5, -37.95] }, // fresh atta falling into the bowl
  { t: 0.72, p: [0, 1.55, -34.6], l: [0, 0.8, -38] },
  { t: 0.82, p: [0, 1.95, -33.2], l: [0, 1.45, -37.4] }, // products revealed
  { t: 1.0, p: [0, 2.25, -31.9], l: [0, 1.45, -37.4] },
];
const V = (a: [number, number, number]) => new THREE.Vector3(...a);
const KP = KEYS.map((k) => V(k.p));
const KL = KEYS.map((k) => V(k.l));
function catmull(pts: THREE.Vector3[], i: number, u: number, out: THREE.Vector3) {
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[Math.min(pts.length - 1, i + 1)], p3 = pts[Math.min(pts.length - 1, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  return out.set(0, 0, 0)
    .addScaledVector(p0, -0.5 * u3 + u2 - 0.5 * u)
    .addScaledVector(p1, 1.5 * u3 - 2.5 * u2 + 1)
    .addScaledVector(p2, -1.5 * u3 + 2 * u2 + 0.5 * u)
    .addScaledVector(p3, 0.5 * u3 - 0.5 * u2);
}

function CameraRig({ prog }: { prog: Progress }) {
  const { camera, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const p = prog.value;
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].t) i++;
    const u = smooth(0, 1, (p - KEYS[i].t) / (KEYS[i + 1].t - KEYS[i].t));
    catmull(KP, i, u, pos);
    catmull(KL, i, u, look);
    // portrait screens: step back for the product line-up so all six fit
    const aspect = size.width / size.height;
    if (aspect < 1.2) {
      const cam = camera as THREE.PerspectiveCamera;
      const need = 5.6 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect);
      const extra = Math.max(0, need - pos.distanceTo(look)) * smooth(0.7, 0.8, p);
      dir.subVectors(pos, look).normalize();
      pos.addScaledVector(dir, extra);
    }
    // a breath of hand-held drift
    const t = state.clock.elapsedTime;
    pos.x += Math.sin(t * 0.5) * 0.03;
    pos.y += Math.sin(t * 0.7) * 0.02;
    camera.position.copy(pos);
    camera.lookAt(look);
  });
  return null;
}

/* ------------------------------------------------------------------ sky + light */
function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uSun: { value: new THREE.Vector3(0, 0.07, -1).normalize() } },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `
          varying vec3 vDir; uniform vec3 uSun;
          void main(){
            float h = vDir.y;
            vec3 top = vec3(0.32,0.55,0.86);
            vec3 mid = vec3(0.98,0.80,0.55);
            vec3 hor = vec3(1.0,0.62,0.32);
            vec3 col = mix(hor, mid, smoothstep(-0.02, 0.12, h));
            col = mix(col, top, smoothstep(0.12, 0.6, h));
            float s = max(dot(normalize(vDir), uSun), 0.0);
            col += vec3(1.0,0.75,0.4) * pow(s, 18.0) * 0.9;   // glow
            col += vec3(1.0,0.95,0.8) * smoothstep(0.9993, 0.9997, s); // disc
            col = mix(col, vec3(0.55,0.48,0.32), smoothstep(0.0, -0.15, h)); // below horizon
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  );
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[480, 32, 16]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ wheat field */
function makeTuft() {
  const parts: THREE.BufferGeometry[] = [];
  const tint = (g: THREE.BufferGeometry, c: THREE.Color) => {
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  };
  const stemC = new THREE.Color("#9aa650"), headC = new THREE.Color("#e3b553");
  [[0, 0, 1.15], [0.07, 0.05, 1.02], [-0.06, 0.04, 1.08]].forEach(([x, z, h], k) => {
    const stem = new THREE.CylinderGeometry(0.007, 0.011, h, 3, 1);
    stem.translate(0, h / 2, 0);
    stem.rotateZ((k - 1) * 0.06);
    stem.translate(x, 0, z);
    parts.push(tint(stem.toNonIndexed(), stemC));
    const head = new THREE.SphereGeometry(1, 6, 5);
    head.scale(0.026, 0.11, 0.026);
    head.translate(x + (k - 1) * 0.06 * h, h + 0.07, z);
    parts.push(tint(head.toNonIndexed(), headC));
  });
  parts.forEach((g) => g.deleteAttribute("uv"));
  return mergeGeometries(parts)!;
}

function Field({ lite, time }: { lite: boolean; time: { value: number } }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(makeTuft, []);
  const count = lite ? 4200 : 13000;
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = time;
      s.vertexShader = "uniform float uTime;\n" + s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
         float hh = clamp(transformed.y / 1.25, 0.0, 1.0);
         float w = sin(uTime * 1.6 + ip.x * 0.31 + ip.z * 0.22) + 0.45 * sin(uTime * 2.7 + ip.x * 0.9 - ip.z * 0.4);
         transformed.x += w * 0.085 * hh * hh;
         transformed.z += w * 0.05 * hh * hh;`,
      );
    };
    return m;
  }, [time]);

  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const rnd = mulberry32(7);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const green = new THREE.Color("#8fb04e"), gold = new THREE.Color("#f0c35a");
    let n = 0, guard = 0;
    while (n < count && guard++ < count * 4) {
      const x = (rnd() - 0.5) * 92;
      const z = 10 - rnd() * 92;
      const dc = Math.hypot(x - CHAKKI.x, z - CHAKKI.z);
      if (dc < 6.2) continue; // village clearing
      if (Math.hypot(x - 0.85, z + 21.5) < 0.42) continue; // room for the hero ear
      if (Math.abs(x) < 1.3 && z < -26 && z > -34) continue; // footpath to the chakki
      o.position.set(x, 0, z);
      o.rotation.set((rnd() - 0.5) * 0.12, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.12);
      const s = 0.85 + rnd() * 0.35;
      o.scale.set(s, s * (0.9 + rnd() * 0.25), s);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      // greener near the edges, golden towards the village
      const g = Math.min(1, Math.max(0, 0.35 + rnd() * 0.5 + (z < -20 ? 0.25 : 0)));
      m.setColorAt(n, c.copy(green).lerp(gold, g));
      n++;
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count]);

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}

/** One big ripe wheat ear for the close-up: individual grains on a stem with fine awns. */
function HeroEar({ time }: { time: { value: number } }) {
  const g = useRef<THREE.Group>(null);
  const grains = useMemo(() => {
    const arr: { p: [number, number, number]; r: [number, number, number] }[] = [];
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1;
      const y = 1.1 + i * 0.0105;
      arr.push({ p: [side * 0.018, y, (i % 4 < 2 ? 1 : -1) * 0.012], r: [0, 0, side * 0.45] });
    }
    return arr;
  }, []);
  useFrame(() => {
    if (g.current) g.current.rotation.z = Math.sin(time.value * 1.3) * 0.025;
  });
  return (
    <group ref={g} position={[0.85, 0, -21.5]}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.006, 0.009, 1.2, 6]} />
        <meshStandardMaterial color="#b3a24f" roughness={0.8} />
      </mesh>
      {grains.map((_, k) => (
        <group key={k} position={grains[k].p} rotation={grains[k].r} scale={[0.0135, 0.023, 0.0135]}>
          <mesh>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color={k % 3 ? "#ebbd5e" : "#d6a142"} roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.2, 0]} scale={[0.04, 3.2, 0.04]}>
            <cylinderGeometry args={[1, 0.2, 1, 3]} />
            <meshStandardMaterial color="#e8cd8a" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ village + chakki */
function useStoneTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    x.fillStyle = "#8f8676";
    x.fillRect(0, 0, 256, 256);
    const r = mulberry32(3);
    for (let i = 0; i < 5000; i++) {
      const v = 95 + r() * 90;
      x.fillStyle = `rgba(${v},${v - 6},${v - 16},${0.25 + r() * 0.35})`;
      x.fillRect(r() * 256, r() * 256, 1 + r() * 2.5, 1 + r() * 2.5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

function Village() {
  const bricks = useMemo(() => {
    const out: [number, number, number, number][] = [];
    for (let a = -1.1; a <= 1.1; a += 0.22) out.push([Math.sin(a) * 7.5, Math.cos(a) * -7.5, a, 0]);
    return out;
  }, []);
  return (
    <group position={CHAKKI.toArray()}>
      {/* mud courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[6.4, 48]} />
        <meshStandardMaterial color="#a77f55" roughness={1} />
      </mesh>
      {/* low mud wall behind */}
      {bricks.map(([x, z, a], i) => (
        <mesh key={i} position={[x, 0.45, z]} rotation={[0, a, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.62, 0.9 + (i % 3) * 0.06, 0.32]} />
          <meshStandardMaterial color="#b98d62" roughness={1} />
        </mesh>
      ))}
      {/* hut with thatched roof */}
      <group position={[-5.2, 0, -4.4]} rotation={[0, 0.6, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 2.1, 2.2]} />
          <meshStandardMaterial color="#c49b6c" roughness={1} />
        </mesh>
        <mesh position={[0, 2.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.2, 1.3, 4]} />
          <meshStandardMaterial color="#b8933f" roughness={1} />
        </mesh>
        <mesh position={[0, 0.75, 1.11]}>
          <planeGeometry args={[0.8, 1.5]} />
          <meshStandardMaterial color="#4a3423" />
        </mesh>
      </group>
      {/* a few trees */}
      {[[6.5, -5], [8.5, -2], [-8, 1.5], [5, -9]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 2.2, 6]} />
            <meshStandardMaterial color="#5a4128" />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow>
            <icosahedronGeometry args={[1.4 + (i % 2) * 0.3, 1]} />
            <meshStandardMaterial color={i % 2 ? "#4f7a35" : "#3f6b2c"} roughness={0.9} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Stone chakki: base stone, turning runner stone with a wooden handle, grain hopper, flour spout and bowl. */
function Chakki({ prog, lite }: { prog: Progress; lite: boolean }) {
  const stoneTex = useStoneTexture();
  const runner = useRef<THREE.Group>(null);
  const heap = useRef<THREE.Mesh>(null);
  const stream = useRef<THREE.InstancedMesh>(null);
  const flour = useRef<THREE.Points>(null);
  const dust = useRef<THREE.Points>(null);

  const bowlGeo = useMemo(() => {
    const pts = [[0.001, 0], [0.32, 0.01], [0.5, 0.1], [0.58, 0.26], [0.6, 0.32], [0.55, 0.32], [0.53, 0.27], [0.45, 0.13], [0.3, 0.06], [0.001, 0.05]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const hopperGeo = useMemo(() => new THREE.LatheGeometry([[0.06, 0], [0.1, 0.05], [0.5, 0.45], [0.52, 0.5], [0.48, 0.5], [0.08, 0.06]].map(([x, y]) => new THREE.Vector2(x, y)), 32), []);
  const soft = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,250,235,0.6)");
    g.addColorStop(1, "rgba(255,250,235,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  const STREAM = 70;
  const FLOUR = lite ? 260 : 700;
  const DUST = lite ? 260 : 900;
  const flourSeeds = useMemo(() => Float32Array.from({ length: FLOUR * 3 }, (_, i) => mulberry32(i + 11)()), [FLOUR]);
  const dustBase = useMemo(() => {
    const r = mulberry32(5);
    return Float32Array.from({ length: DUST * 3 }, (_, i) => (i % 3 === 0 ? (r() - 0.5) * 4 : i % 3 === 1 ? r() * 2.2 : 0.6 + r() * 3));
  }, [DUST]);
  const flourPos = useMemo(() => new Float32Array(FLOUR * 3), [FLOUR]);
  const dustPos = useMemo(() => new Float32Array(DUST * 3), [DUST]);
  const o = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const p = prog.value;
    const t = state.clock.elapsedTime;
    const active = smooth(0.36, 0.44, p) * (1 - smooth(0.86, 0.95, p));
    // the runner stone turns with the scroll (and keeps a gentle turn of its own)
    if (runner.current) runner.current.rotation.y = -(p * 46 + t * 0.35 * active);
    // grains pouring from the hopper into the eye of the stone
    const m = stream.current;
    if (m) {
      const pour = smooth(0.4, 0.5, p) * (1 - smooth(0.7, 0.8, p));
      for (let i = 0; i < STREAM; i++) {
        const ph = (t * 0.9 + i / STREAM) % 1;
        const a = i * 2.4;
        o.position.set(Math.cos(a) * 0.03 * (1 - ph), 1.6 - ph * 0.42, Math.sin(a) * 0.03 * (1 - ph));
        o.rotation.set(t * 3 + i, i, 0);
        const s = pour * (ph < 0.95 ? 1 : 0);
        o.scale.set(0.016 * s, 0.027 * s, 0.016 * s);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
    // fresh atta flowing from the spout into the bowl
    const flowing = smooth(0.5, 0.58, p) * (1 - smooth(0.78, 0.86, p));
    for (let i = 0; i < FLOUR; i++) {
      const s = flourSeeds[i * 3], s2 = flourSeeds[i * 3 + 1], s3 = flourSeeds[i * 3 + 2];
      const ph = (t * (0.35 + s * 0.25) + s2) % 1;
      const k = i * 3;
      flourPos[k] = (s3 - 0.5) * 0.12 * (0.4 + ph);
      flourPos[k + 1] = 0.6 - ph * ph * 0.28 + (ph > 0.85 ? (ph - 0.85) * 0.6 * s : 0);
      flourPos[k + 2] = 1.62 + ph * 0.42;
    }
    if (flour.current) {
      flour.current.geometry.attributes.position.needsUpdate = true;
      (flour.current.material as THREE.PointsMaterial).opacity = 0.85 * flowing;
    }
    // golden dust floating in the sunlight
    const glow = smooth(0.52, 0.62, p) * (1 - smooth(0.9, 0.98, p));
    for (let i = 0; i < DUST; i++) {
      const k = i * 3;
      dustPos[k] = dustBase[k] + Math.sin(t * 0.3 + i) * 0.15;
      dustPos[k + 1] = 0.3 + ((dustBase[k + 1] + t * 0.05 * (1 + (i % 5) * 0.2)) % 2.4);
      dustPos[k + 2] = dustBase[k + 2] + Math.cos(t * 0.25 + i * 1.7) * 0.15;
    }
    if (dust.current) {
      dust.current.geometry.attributes.position.needsUpdate = true;
      (dust.current.material as THREE.PointsMaterial).opacity = 0.7 * glow;
    }
    // the heap of atta grows in the bowl
    if (heap.current) {
      const g = smooth(0.52, 0.72, p);
      heap.current.scale.set(0.12 + g * 0.4, 0.02 + g * 0.17, 0.12 + g * 0.4);
    }
  });

  return (
    <group position={CHAKKI.toArray()}>
      {/* raised platform */}
      <mesh position={[0, 0.17, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.5, 2.6, 0.34, 48]} />
        <meshStandardMaterial color="#a07a53" roughness={1} />
      </mesh>
      {/* base (bed) stone */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.5, 1.55, 0.42, 64]} />
        <meshStandardMaterial map={stoneTex} bumpMap={stoneTex} bumpScale={2} roughness={0.95} />
      </mesh>
      {/* runner stone with handle */}
      <group ref={runner} position={[0, 0.96, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.42, 1.45, 0.38, 64]} />
          <meshStandardMaterial map={stoneTex} bumpMap={stoneTex} bumpScale={2} roughness={0.92} color="#d8cfbf" />
        </mesh>
        <mesh position={[0, 0.192, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.1, 0.2, 32]} />
          <meshStandardMaterial color="#3a3128" roughness={1} />
        </mesh>
        <mesh position={[0, 0.193, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.1, 24]} />
          <meshStandardMaterial color="#1f1a15" />
        </mesh>
        {/* carved rim lines so the turning reads clearly */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 1.44, 0, Math.sin((i / 6) * Math.PI * 2) * 1.44]} rotation={[0, -(i / 6) * Math.PI * 2, 0]}>
            <boxGeometry args={[0.03, 0.3, 0.05]} />
            <meshStandardMaterial color="#6b6255" />
          </mesh>
        ))}
        <mesh position={[1.12, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 0.6, 12]} />
          <meshStandardMaterial color="#6e4526" roughness={0.7} />
        </mesh>
        <mesh position={[1.12, 0.77, 0]}>
          <sphereGeometry args={[0.075, 12, 10]} />
          <meshStandardMaterial color="#5a371d" roughness={0.6} />
        </mesh>
      </group>
      {/* hopper (funnel of grain) on a wooden tripod */}
      <group position={[0, 1.6, 0]}>
        <mesh geometry={hopperGeo} castShadow>
          <meshStandardMaterial color="#8a5a32" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.42, 0]} scale={[0.44, 0.1, 0.44]}>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#d9a547" roughness={0.6} />
        </mesh>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + 0.5;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.05, -0.2, Math.sin(a) * 1.05]} rotation={[Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55]}>
              <cylinderGeometry args={[0.035, 0.04, 1.6, 6]} />
              <meshStandardMaterial color="#6b4425" />
            </mesh>
          );
        })}
      </group>
      <instancedMesh ref={stream} args={[undefined, undefined, STREAM]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#e2ae4f" roughness={0.5} />
      </instancedMesh>
      {/* flour spout */}
      <mesh position={[0, 0.62, 1.58]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.34, 0.05, 0.3]} />
        <meshStandardMaterial map={stoneTex} roughness={1} />
      </mesh>
      {/* wooden bowl with the growing heap of atta */}
      <group position={[0, 0.34, 2.05]}>
        <mesh geometry={bowlGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#8b5a2b" roughness={0.55} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={heap} position={[0, 0.2, 0]}>
          <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f6efe2" roughness={1} />
        </mesh>
      </group>
      <points ref={flour} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[flourPos, 3]} />
        </bufferGeometry>
        <pointsMaterial map={soft} size={0.05} color="#fffaf0" transparent opacity={0} depthWrite={false} />
      </points>
      <points ref={dust} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPos, 3]} />
        </bufferGeometry>
        <pointsMaterial map={soft} size={0.045} color="#ffe2a6" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

/* ------------------------------------------------------------------ the six products */
const POUCHES = Object.keys(TEXTURES).filter((k) => k !== "ghee") as PouchSlug[];
const SPOTS: [number, number, number][] = [[-2.25, 1.85, 2.35], [-1.12, 1.95, 2.25], [0, 2.02, 2.2], [1.12, 1.95, 2.25], [2.25, 1.85, 2.35]];

function Products({ prog }: { prog: Progress }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const jar = useRef<THREE.Group>(null);
  const swirl = useRef<THREE.Points>(null);
  const N = 420;
  const sp = useMemo(() => new Float32Array(N * 3), []);
  const from = new THREE.Vector3(0, 0.6, 2.05);
  useFrame((state) => {
    const p = prog.value;
    const t = state.clock.elapsedTime;
    const ease = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); // ease-out-back
    POUCHES.forEach((_, i) => {
      const g = refs.current[i];
      if (!g) return;
      const k = smooth(0.73 + i * 0.012, 0.8 + i * 0.012, p);
      const [x, y, z] = SPOTS[i];
      g.position.set(from.x + (x - from.x) * k, from.y + (y - from.y) * k + Math.sin(t * 0.9 + i) * 0.03 * k, from.z + (z - from.z) * k);
      const s = k > 0 ? 0.52 * Math.max(0.001, ease(k)) : 0.001;
      g.scale.setScalar(s);
      g.rotation.y = -x * 0.12 + Math.sin(t * 0.5 + i) * 0.06 + (1 - k) * 3;
      g.visible = k > 0.001;
    });
    if (jar.current) {
      const k = smooth(0.79, 0.86, p);
      jar.current.position.set(0, 0.55 + 0.58 * k + Math.sin(t * 0.8) * 0.02 * k, 2.05 + 1.15 * k);
      jar.current.scale.setScalar(k > 0 ? 0.62 * Math.max(0.001, ease(k)) : 0.001);
      jar.current.rotation.y = (1 - k) * 4 + Math.sin(t * 0.4) * 0.25;
      jar.current.visible = k > 0.001;
    }
    // atta lifting out of the bowl and turning into the packs
    const vis = smooth(0.71, 0.75, p) * (1 - smooth(0.8, 0.84, p));
    for (let i = 0; i < N; i++) {
      const target = SPOTS[i % 5];
      const k = Math.min(1, Math.max(0, (p - 0.71) / 0.1 + ((i * 37) % 100) / 400));
      const a = i * 0.7 + t * 2;
      const r = (1 - k) * 0.35;
      sp[i * 3] = from.x + (target[0] - from.x) * k + Math.cos(a) * r;
      sp[i * 3 + 1] = from.y + (target[1] - from.y) * k + Math.sin(k * Math.PI) * 0.4 + Math.sin(a * 1.3) * r * 0.5;
      sp[i * 3 + 2] = from.z + (target[2] - from.z) * k + Math.sin(a) * r;
    }
    if (swirl.current) {
      swirl.current.geometry.attributes.position.needsUpdate = true;
      (swirl.current.material as THREE.PointsMaterial).opacity = 0.9 * vis;
    }
  });
  return (
    <group position={CHAKKI.toArray()}>
      {POUCHES.map((slug, i) => (
        <group key={slug} ref={(el) => { refs.current[i] = el; }} visible={false}>
          <Pouch slug={slug} />
        </group>
      ))}
      <group ref={jar} visible={false}>
        <GheeJar />
      </group>
      <spotLight position={[0, 5, 6]} angle={0.5} penumbra={0.8} intensity={30} color="#fff1d6" />
      <points ref={swirl} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sp, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.04} color="#fff6e2" transparent opacity={0} depthWrite={false} />
      </points>
    </group>
  );
}

/* ------------------------------------------------------------------ scene */
function World({ prog, lite }: { prog: Progress; lite: boolean }) {
  const time = useMemo(() => ({ value: 0 }), []);
  const sun = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.Fog("#f3cf98", 28, 150);
  }, [scene]);
  useFrame((state) => {
    time.value = state.clock.elapsedTime;
    // the sun climbs a little as the story moves on
    if (sun.current) {
      const p = prog.value;
      sun.current.intensity = 1.6 + p * 1.2;
      sun.current.position.set(-8 + p * 4, 8 + p * 10, -60);
      sun.current.target.position.copy(CHAKKI);
      sun.current.target.updateMatrixWorld();
    }
  });
  return (
    <>
      <Sky />
      <hemisphereLight args={["#ffe2b0", "#4b5a2a", 0.9]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        ref={sun}
        color="#ffcf91"
        castShadow={!lite}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={10}
        shadow-camera-far={120}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[6, 6, 10]} intensity={0.5} color="#fff3dd" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#7a6a33" roughness={1} />
      </mesh>
      {/* distant hills */}
      {[[-90, -160, 70], [10, -190, 90], [110, -150, 60], [-180, -60, 80], [180, -40, 70]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -r * 0.72, z]} scale={[1, 0.5, 1]}>
          <sphereGeometry args={[r, 24, 12]} />
          <meshStandardMaterial color="#5f7a3e" roughness={1} />
        </mesh>
      ))}
      <Field lite={lite} time={time} />
      <HeroEar time={time} />
      <Village />
      <Chakki prog={prog} lite={lite} />
      <Suspense fallback={null}>
        <Products prog={prog} />
      </Suspense>
      <CameraRig prog={prog} />
    </>
  );
}

export default function StoryScene({ prog, lite, active, onReady }: { prog: Progress; lite: boolean; active: boolean; onReady?: () => void }) {
  return (
    <Canvas
      dpr={lite ? [1, 1.25] : [1, 1.6]}
      shadows={!lite}
      frameloop={active ? "always" : "never"}
      camera={{ position: KEYS[0].p, fov: lite ? 55 : 42, near: 0.05, far: 900 }}
      gl={{ antialias: !lite, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        onReady?.();
      }}
    >
      <World prog={prog} lite={lite} />
    </Canvas>
  );
}
