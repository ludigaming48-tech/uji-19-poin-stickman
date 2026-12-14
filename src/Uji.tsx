// UJI LATAR + BAYANGAN + 19 POIN (14 Des 2026). Set 3D bersih bidang besar + tokoh cutout bergaris tegas,
// mengikuti SPESIFIKASI-ACUAN.md (gajah XcJhN8CZ4EE): langit biru jenuh, 3 lapis, satu pusat (sumur),
// satu matahari, bayangan cutout render sungguhan (alphaTest depth, tanpa elips tempel), tanpa DOF.
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, type PersonP} from './engine/chars/rig';

export const TOTAL = 494; // 16,449 dtk x 30
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const easeIO = (t: number) => { t = cl(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const CAPS: [string, number, number][] = [["Pagi itu,", 0.0, 0.64], ["halaman kampung", 0.66, 1.3], ["masih sepi,", 1.3, 1.94], ["cuma ada", 2.04, 2.56], ["satu sumur", 2.56, 3.16], ["tua di tengahnya.", 3.16, 3.96], ["Raka datang", 4.3, 4.94], ["membawa ember", 4.94, 5.46], ["kosong, lalu", 5.46, 6.38], ["berhenti tepat", 6.38, 7.14], ["di depan engkolnya.", 7.14, 8.02], ["Dua tangannya", 8.3, 8.86], ["memutar engkol,", 8.86, 9.74], ["tali menegang,", 9.82, 10.6], ["dan ember", 10.78, 11.14], ["penuh naik perlahan.", 11.14, 12.2], ["Airnya dingin sekali.", 12.44, 13.42], ["Tetangganya kaget,", 13.78, 14.72], ["lalu tertawa", 14.76, 15.36], ["melihat wajah Raka.", 15.36, 16.38]];

// ---------- tekstur kanvas: bidang besar, nat tegas, kontras rendah di dalam bidang ----------
const texCache = new Map<string, THREE.Texture>();
function makeTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) {
  let t = texCache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry); t.anisotropy = 8; texCache.set(key, t); return t;
}
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tileTex = () => makeTex('ubin', 1024, 1024, (g) => {
  g.fillStyle = '#413a33'; g.fillRect(0, 0, 1024, 1024); // nat gelap tegas
  const N = 4, s = 1024 / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const v = rnd(i * 7 + j * 13);
    g.fillStyle = ['#e6d2ab', '#dfc9a0', '#e9d6b2', '#dcc49a'][Math.floor(v * 4)];
    g.fillRect(i * s + 7, j * s + 7, s - 14, s - 14);
    g.fillStyle = 'rgba(150,118,80,0.10)';
    for (let k = 0; k < 26; k++) g.fillRect(i * s + rnd(k + i * 31 + j) * s, j * s + rnd(k * 3 + j * 17) * s, 5, 3);
  }
}, 2.2, 2.2);
const stoneTex = () => makeTex('batu', 1024, 512, (g) => {
  g.fillStyle = '#4a423a'; g.fillRect(0, 0, 1024, 512);
  const rows = 4, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 128;
    for (let i = -1; i < 5; i++) {
      const v = rnd(r * 11 + i * 5);
      g.fillStyle = ['#cbb391', '#c2a87f', '#d2ba98', '#bda37c'][Math.floor(v * 4)];
      const x = i * 256 + off, y = r * rh;
      g.beginPath(); g.roundRect(x + 8, y + 8, 240, rh - 16, 26); g.fill();
      g.fillStyle = 'rgba(120,92,60,0.16)';
      for (let k = 0; k < 18; k++) g.fillRect(x + 20 + rnd(k + r * 7 + i) * 210, y + 16 + rnd(k * 5 + i) * (rh - 32), 7, 4);
    }
  }
}, 2, 1);
const woodTex = () => makeTex('kayu', 512, 512, (g) => {
  g.fillStyle = '#7d5a3a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = i % 3 ? 'rgba(70,45,24,0.35)' : 'rgba(160,118,74,0.4)'; g.lineWidth = 2 + rnd(i) * 4;
    g.beginPath(); const x = rnd(i * 3) * 512; g.moveTo(x, 0);
    g.bezierCurveTo(x + 14, 170, x - 14, 340, x + 6, 512); g.stroke();
  }
});
const roofTex = () => makeTex('genteng', 512, 512, (g) => {
  g.fillStyle = '#5d4a42'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
    g.fillStyle = ['#7d665a', '#756052', '#846c5e'][Math.floor(rnd(r * 9 + i) * 3)];
    g.fillRect(i * 128 + 4, r * 128 + 4, 120, 120);
  }
  g.fillStyle = 'rgba(30,20,18,0.55)';
  for (let r = 0; r <= 4; r++) g.fillRect(0, r * 128 - 4, 512, 8);
}, 2, 1.4);

// ---------- primitif ----------
const M: React.FC<{c?: string; map?: THREE.Texture; flat?: boolean; side?: THREE.Side; rough?: number}> =
  ({c = '#ffffff', map, flat, side, rough = 1}) => <meshStandardMaterial color={c} map={map} flatShading={flat} side={side} roughness={rough} metalness={0} />;
const Box: React.FC<{p: V3; s: V3; c?: string; map?: THREE.Texture; r?: V3; noCast?: boolean}> = ({p, s, c, map, r, noCast}) => (
  <mesh position={p} rotation={r} castShadow={!noCast} receiveShadow><boxGeometry args={s} /><M c={c} map={map} /></mesh>);
const Cyl: React.FC<{p: V3; rt: number; rb?: number; h: number; c?: string; map?: THREE.Texture; r?: V3; seg?: number; open?: boolean; side?: THREE.Side}> =
  ({p, rt, rb, h, c, map, r, seg = 28, open, side}) => (
    <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[rt, rb ?? rt, h, seg, 1, open]} /><M c={c} map={map} side={side} /></mesh>);
const Rod: React.FC<{a: V3; b: V3; r: number; c: string}> = ({a, b, r, c}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 0.001;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} castShadow>
    <cylinderGeometry args={[r, r, len, 10]} /><M c={c} /></mesh>;
};

// ---------- langit gradasi biru jenuh acuan #2f5aa8 -> #5782d0 ----------
const Sky = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 v; void main(){
      float h = normalize(v).y;
      vec3 top = vec3(0.184,0.353,0.659);   // #2f5aa8
      vec3 mid = vec3(0.282,0.451,0.761);   // #4873c2
      vec3 hor = vec3(0.341,0.510,0.816);   // #5782d0
      vec3 c = h > 0.16 ? mix(mid, top, smoothstep(0.16,0.62,h)) : mix(hor, mid, smoothstep(-0.02,0.16,h));
      gl_FragColor = vec4(c,1.0); }`,
  }), []);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[90, 32, 16]} /></mesh>;
};
const Cloud: React.FC<{p: V3; s: number}> = ({p, s}) => (
  <group position={p} scale={s}>
    {([[0, 0, 0, 1.6], [1.3, -0.12, 0, 1.1], [-1.3, -0.15, 0, 1.05], [0.5, 0.28, 0, 1.0]] as number[][]).map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.42, 0.6]}><sphereGeometry args={[r, 20, 14]} />
        <meshBasicMaterial color="#e9edf2" fog={false} /></mesh>))}
  </group>);

// ---------- rumah kampung sederhana: satu bidang krem + siluet atap + 2 bukaan ----------
const House: React.FC<{p: V3; ry?: number; w?: number; wall?: string; roof?: string}> = ({p, ry = 0, w = 3.4, wall = '#ecd9b4', roof}) => {
  const h = 1.85, d = 2.4;
  return <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} c={wall} />
    <Box p={[0, 0.09, 0]} s={[w + 0.12, 0.18, d + 0.12]} c="#b49b78" />
    {/* atap pelana: dua bidang + bubungan + lis gelap tegas */}
    {[1, -1].map((s) => <Box key={s} p={[0, h + 0.42, s * 0.68]} s={[w + 0.7, 0.09, 1.75]} map={roof ? undefined : roofTex()} c={roof} r={[s * 0.62, 0, 0]} />)}
    <Box p={[0, h + 0.86, 0]} s={[w + 0.72, 0.1, 0.16]} c="#3c2f2a" />
    {[1, -1].map((s) => <mesh key={'g' + s} position={[s * (w / 2 - 0.01), h, 0]} rotation={[0, s * Math.PI / 2, 0]} castShadow receiveShadow>
      <shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, 0.82); sh.closePath(); return sh; })()]} />
      <M c={wall} side={THREE.DoubleSide} /></mesh>)}
    <Box p={[-w * 0.24, 0.72, d / 2 + 0.03]} s={[0.62, 1.44, 0.07]} c="#4c3524" map={woodTex()} />
    <Box p={[-w * 0.24, 1.47, d / 2 + 0.05]} s={[0.74, 0.09, 0.09]} c="#33261c" />
    <Box p={[w * 0.26, 1.12, d / 2 + 0.03]} s={[0.78, 0.78, 0.07]} c="#33261c" />
    <Box p={[w * 0.26, 1.12, d / 2 + 0.06]} s={[0.64, 0.64, 0.04]} c="#2c4258" />
    <Box p={[w * 0.26, 1.12, d / 2 + 0.09]} s={[0.06, 0.64, 0.03]} c="#33261c" />
    <Box p={[w * 0.26, 1.12, d / 2 + 0.09]} s={[0.64, 0.06, 0.03]} c="#33261c" />
  </group>;
};
const Tree: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.9, 0]} rt={0.09} rb={0.16} h={1.8} map={woodTex()} seg={10} />
    <Rod a={[0, 1.5, 0]} b={[0.55, 2.15, 0.1]} r={0.05} c="#6b4c30" />
    <Rod a={[0, 1.65, 0]} b={[-0.5, 2.3, -0.1]} r={0.045} c="#6b4c30" />
    {([[0, 2.75, 0, 1.05, '#5c7a38'], [0.75, 2.35, 0.15, 0.72, '#688644'], [-0.78, 2.45, -0.1, 0.78, '#546f34'], [0.1, 3.35, -0.15, 0.7, '#637f3e']] as [number, number, number, number, string][]).map(([x, y, z, r, c], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.86, 1]} castShadow receiveShadow>
        <icosahedronGeometry args={[r, 2]} /><M c={c} flat /></mesh>))}
  </group>);

// ---------- sumur + engkol + ember: satu sistem yang bekerja ----------
export const DRUM_Y = 1.08, CRANK_R = 0.14, CRANK_X = 0.87;
export const handleAt = (a: number): V3 => [CRANK_X, DRUM_Y + CRANK_R * Math.cos(a), CRANK_R * Math.sin(a)];
const Bucket: React.FC<{p: V3; water?: number; tilt?: number}> = ({p, water = 0, tilt = 0}) => (
  <group position={p} rotation={[tilt, 0, tilt * 0.6]}>
    <Cyl p={[0, 0, 0]} rt={0.165} rb={0.128} h={0.29} c="#e85d1f" seg={24} open side={THREE.DoubleSide} />
    <Cyl p={[0, -0.145, 0]} rt={0.128} h={0.02} c="#c24a16" seg={24} />
    {[0.125, -0.02, -0.13].map((y, i) => <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[i === 0 ? 0.166 : i === 1 ? 0.15 : 0.132, 0.014, 8, 28]} /><M c="#39424c" /></mesh>)}
    {water > 0 && <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.152, 24]} /><meshStandardMaterial color="#2e7fc4" roughness={0.15} /></mesh>}
    <mesh position={[0, 0.14, 0]} castShadow><torusGeometry args={[0.155, 0.011, 8, 24, Math.PI]} /><M c="#2c333c" /></mesh>
  </group>);
const Well: React.FC<{angle: number; bucket: V3 | null; water: number; rope: boolean; wound: number; tilt?: number}> =
  ({angle, bucket, water, rope, wound, tilt = 0}) => {
    const hp = handleAt(angle);
    return <group>
      {/* cincin batu */}
      <Cyl p={[0, 0.34, 0]} rt={0.60} rb={0.64} h={0.68} map={stoneTex()} seg={36} open />
      <mesh position={[0, 0.34, 0]} receiveShadow><cylinderGeometry args={[0.52, 0.52, 0.68, 36, 1, true]} /><M c="#3d362f" side={THREE.BackSide} /></mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.52, 36]} /><M c="#18303e" /></mesh>
      <mesh position={[0, 0.685, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.565, 0.055, 10, 40]} /><M c="#c9b08a" /></mesh>
      <Cyl p={[0, 0.035, 0]} rt={0.78} rb={0.84} h={0.07} c="#b7a07c" seg={36} />
      {/* tiang + atap kecil */}
      {[1, -1].map((s) => <group key={s}>
        <Box p={[s * 0.68, 0.82, 0]} s={[0.1, 1.64, 0.1]} map={woodTex()} />
        <Rod a={[s * 0.68, 1.28, 0]} b={[s * 0.40, 1.58, 0]} r={0.032} c="#6b4c30" />
      </group>)}
      {[1, -1].map((s) => <Box key={'r' + s} p={[0, 1.76, s * 0.34]} s={[1.95, 0.06, 0.92]} map={roofTex()} r={[s * 0.58, 0, 0]} />)}
      <Box p={[0, 1.99, 0]} s={[1.97, 0.08, 0.13]} c="#3c2f2a" />
      {/* drum kayu berputar + lilitan tali yang bertambah */}
      <group position={[0, DRUM_Y, 0]} rotation={[angle, 0, 0]}>
        <Cyl p={[0, 0, 0]} rt={0.085} h={1.34} map={woodTex()} r={[0, 0, Math.PI / 2]} seg={20} />
        {[0.60, -0.60].map((x) => <Cyl key={x} p={[x, 0, 0]} rt={0.13} h={0.045} c="#5d4128" r={[0, 0, Math.PI / 2]} seg={20} />)}
        <Box p={[0, 0.088, 0]} s={[1.1, 0.02, 0.05]} c="#4c3524" />
      </group>
      {Array.from({length: 3 + Math.round(wound * 6)}).map((_, i) => (
        <mesh key={i} position={[-0.14 + i * 0.038, DRUM_Y, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.092, 0.016, 8, 24]} /><M c="#a98a5f" /></mesh>))}
      {/* engkol: lengan besi + gagang kayu tempat dua tangan */}
      <Cyl p={[0.78, DRUM_Y, 0]} rt={0.035} h={0.22} c="#39424c" r={[0, 0, Math.PI / 2]} seg={12} />
      <Rod a={[CRANK_X, DRUM_Y, 0]} b={hp} r={0.030} c="#39424c" />
      <Rod a={[CRANK_X - 0.02, hp[1], hp[2]]} b={[1.24, hp[1], hp[2]]} r={0.016} c="#39424c" />
      <Cyl p={[1.10, hp[1], hp[2]]} rt={0.036} h={0.30} map={woodTex()} r={[0, 0, Math.PI / 2]} seg={14} />
      {rope && bucket && <Rod a={[0.02, DRUM_Y - 0.06, 0.06]} b={[bucket[0], bucket[1] + 0.30, bucket[2]]} r={0.014} c="#a98a5f" />}
      {bucket && <Bucket p={bucket} water={water} tilt={tilt} />}
    </group>;
  };

// cipratan kausal: tetes biru kecil berbusur, hanya saat ember muncul / memercik
const Splash: React.FC<{t: number; from: V3; dir: V3; n?: number; spread?: number}> = ({t, from, dir, n = 22, spread = 1}) => {
  if (t < 0 || t > 1) return null;
  return <>{Array.from({length: n}).map((_, i) => {
    const u = cl(t * 1.25 - rnd(i * 7) * 0.25), a = rnd(i * 13) * Math.PI * 2, v = (0.35 + rnd(i * 3) * 0.8) * spread;
    const x = from[0] + (dir[0] + Math.cos(a) * 0.35) * v * u, z = from[2] + (dir[2] + Math.sin(a) * 0.35) * v * u;
    const y = from[1] + (0.7 + rnd(i * 5) * 0.7) * u - 1.5 * u * u;
    if (y < 0.02) return null;
    return <mesh key={i} position={[x, y, z]} scale={[1, 1.7, 1]}><sphereGeometry args={[0.014 + rnd(i) * 0.012, 8, 8]} />
      <meshStandardMaterial color="#7fc2ea" roughness={0.1} /></mesh>;
  })}</>;
};

// ---------- set halaman kampung: 3 lapis, bidang besar, <=6 kelompok benda ----------
const SetKampung = () => <group>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -6]} receiveShadow>
    <planeGeometry args={[90, 70]} /><M c="#cdb287" /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, -13]} receiveShadow>
    <planeGeometry args={[90, 14]} /><M c="#8a9a5c" /></mesh>
  {/* pelataran ubin besar di sekitar sumur, tanah depan kosong untuk caption */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.8]} receiveShadow>
    <planeGeometry args={[8.4, 7.6]} /><M map={tileTex()} /></mesh>
  <House p={[-4.6, 0, -6.4]} ry={0.30} w={3.6} />
  <House p={[4.9, 0, -7.2]} ry={-0.22} w={3.2} wall="#e4d0aa" />
  <House p={[0.4, 0, -10.5]} ry={0.05} w={3.0} wall="#dcc7a0" />
  <Tree p={[-4.4, 0, -4.6]} s={0.95} />
  <Tree p={[7.6, 0, -5.4]} s={0.9} />
  {/* tiang listrik jauh kiri */}
  <group position={[-8.6, 0, -6.2]}>
    <Cyl p={[0, 2.2, 0]} rt={0.05} rb={0.07} h={4.4} c="#5a4a3c" seg={8} />
    <Box p={[0, 4.05, 0]} s={[1.15, 0.07, 0.07]} c="#5a4a3c" />
  </group>
  {/* pagar rendah satu segmen kanan belakang */}
  <group position={[3.4, 0, -3.4]} rotation={[0, -0.18, 0]}>
    {[-1.5, -0.75, 0, 0.75, 1.5].map((x) => <Box key={x} p={[x, 0.36, 0]} s={[0.07, 0.72, 0.07]} map={woodTex()} />)}
    {[0.58, 0.30].map((y) => <Box key={y} p={[0, y, 0.02]} s={[3.2, 0.07, 0.045]} map={woodTex()} />)}
  </group>
  <Cloud p={[-15, 13, -42]} s={1.7} />
  <Cloud p={[13, 15, -46]} s={2.0} />
  <Cloud p={[-2, 19, -55]} s={2.4} />
</group>;

// ---------- adegan per beat ----------
type Shot = {cam: V3; look: V3; fov: number; people: PersonP[]; well: React.ReactNode; extra?: React.ReactNode};
const CRANK_POS: V3 = [1.46, 0, 0.18];

function shotAt(t: number): Shot {
  if (t < 4.3) {
    // BEAT 1 lebar: push-in pelan, sumur pusat, langit +-26%, tanah depan kosong
    const k = easeIO(t / 4.3);
    return {
      cam: l3([3.4, 2.2, 8.8], [2.8, 1.92, 7.4], k), look: [0, 1.0, -0.4], fov: 40, people: [],
      well: <Well angle={0.7} bucket={[0, 0.30, 0.02]} water={0} rope wound={0.15} />,
    };
  }
  if (t < 8.3) {
    // BEAT 2 tracking: jalan 1,03 m/dtk bawa ember, berhenti, ember dimasukkan ke sumur
    const walkEnd = 7.1, wk = cl((t - 4.3) / (walkEnd - 4.3));
    const we = wk < 0.82 ? wk : 0.82 + sm((wk - 0.82) / 0.18) * 0.18; // melambat saat berhenti
    const from: V3 = [-1.95, 0, 1.55];
    const pos = l3(l3(from, [0.35, 0, 1.75], we), l3([0.35, 0, 1.75], CRANK_POS, we), we); // melengkung di depan sumur
    const walking = t < walkEnd - 0.12;
    const put = cl((t - 7.25) / 0.95); // ember diangkat melewati bibir lalu turun ke dalam
    const sway = Math.sin((t - 4.3) * 6.9) * 0.05 * (walking ? 1 : 0);
    const carry: V3 = [pos[0] + 0.34, 0.34 + Math.abs(Math.sin((t - 4.3) * 6.9)) * 0.02, pos[2] + 0.22 + sway];
    let bucket: V3 = carry;
    if (put > 0) {
      const a = sm(cl(put / 0.55)), b = sm(cl((put - 0.55) / 0.45));
      const over: V3 = [0.18, 0.98, 0.18];
      bucket = l3(l3([CRANK_POS[0] + 0.34, 0.34, CRANK_POS[2] + 0.22], over, a), [0, 0.30, 0.02], b);
      bucket[1] += Math.sin(a * Math.PI) * 0.12 * (1 - b);
    }
    const grip = put < 0.62 ? {r: [bucket[0], bucket[1] + 0.30, bucket[2]] as V3} : undefined;
    const camX = lerp(-1.2, 2.6, sm(cl((t - 4.3) / 3.4)));
    return {
      cam: [camX + 0.7, 1.6, 5.3], look: [lerp(pos[0], 0.35, sm(put) * 0.7 + 0.12), 0.82, 0.1], fov: 40,
      people: [{who: 'raka', p: pos, act: walking ? 'walk' : 'idle', expr: walking ? 'happy' : 'neutral',
        view: walking ? 'side' : 'front', dir: 1, pace: 1.1, seed: 3, gripPts: grip, gaze: walking ? undefined : [0, 0.8, 0]}],
      well: <><Well angle={0.7} bucket={null} water={0} rope={false} wound={0.15} />
        <Bucket p={bucket} tilt={walking ? sway * 1.6 : 0} />
        {put > 0.55 && <Rod a={[0.02, DRUM_Y - 0.06, 0.06]} b={[bucket[0], bucket[1] + 0.30, bucket[2]]} r={0.014} c="#a98a5f" />}</>,
    };
  }
  if (t < 12.44) {
    // BEAT 3 mekanisme: dua tangan IK menempel gagang sepanjang 2,5 putaran, ember penuh naik
    const k = cl((t - 8.3) / 4.14);
    const p = k < 0.1 ? sm(k / 0.1) * 0.07 : k > 0.9 ? 0.93 + sm((k - 0.9) / 0.1) * 0.07 : 0.07 + (k - 0.1) / 0.8 * 0.86;
    const angle = 0.7 + p * Math.PI * 5; // 2,5 putaran
    const hp = handleAt(angle);
    const by = lerp(0.30, 0.84, p);
    const swayX = Math.sin(angle) * 0.025, bob = Math.abs(Math.cos(angle)) * 0.012;
    const camK = easeIO(k);
    return {
      cam: l3([2.75, 1.66, 5.4], [2.45, 1.56, 4.85], camK), look: [0.55, 0.86, 0], fov: 40,
      people: [{who: 'raka', p: [CRANK_POS[0] + swayX, bob * 0.4, CRANK_POS[2]], act: 'idle',
        expr: k < 0.75 ? 'angry' : 'neutral', view: 'side', dir: -1, seed: 3,
        gripPts: {l: [1.05, hp[1], hp[2]], r: [1.17, hp[1], hp[2]]}}],
      well: <Well angle={angle} bucket={[0, by, 0.02]} water={1} rope wound={0.15 + p * 0.85}
        tilt={Math.sin(t * 2.6) * 0.05 * (by > 0.7 ? 1 : 0.3)} />,
      extra: <><Splash t={(t - 10.9) / 0.7} from={[0, 0.78, 0.05]} dir={[0.1, 0, 0.2]} n={14} spread={0.7} />
        <Splash t={(t - 11.9) / 0.6} from={[0, 0.92, 0.05]} dir={[0.2, 0, 0.25]} n={12} spread={0.6} /></>,
    };
  }
  // BEAT 4 close-up: cipratan dingin, Raka menggigil, tetangga kaget lalu tertawa
  const k = cl((t - 12.44) / 4.009);
  const shiver = t > 12.75 ? Math.sin(t * 46) * 0.008 : 0;
  const rakaExpr = t < 12.9 ? 'shock' : t < 14.6 ? 'worried' : 'sad';
  const tetExpr = t < 13.7 ? 'neutral' : t < 14.7 ? 'surprised' : 'grin';
  const laugh = t >= 14.7;
  return {
    cam: l3([1.12, 1.35, 5.3], [1.08, 1.27, 4.7], easeIO(k)), look: [1.08, 0.92, 0.5], fov: 40,
    people: [
      {who: 'raka', p: [0.62 + shiver, 0, 0.95], act: t < 12.9 ? 'idle' : 'cross', expr: rakaExpr as any,
        view: 'front', seed: 3, lf: Math.max(0, (t - 12.9) * 30), gaze: [1.62, 1.1, 0.85]},
      {who: 'oldman', p: [1.62, laugh ? Math.abs(Math.sin(t * 11)) * 0.03 : 0, 0.85],
        act: laugh ? 'talk' : 'idle', expr: tetExpr as any, view: 'front', seed: 11, talk: laugh, gaze: [0.62, 1.1, 0.95]},
    ],
    well: <Well angle={0.7 + Math.PI * 5} bucket={[0, 0.84, 0.02]} water={1} rope wound={1} tilt={Math.sin(t * 3.2) * 0.07 * Math.exp(-(t - 12.44) * 1.2)} />,
    extra: <Splash t={(t - 12.44) / 0.75} from={[0.05, 0.95, 0.1]} dir={[0.75, 0, 0.55]} n={30} spread={1.15} />,
  };
}

const CamRig: React.FC<{s: Shot}> = ({s}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...s.cam); c.fov = s.fov; c.lookAt(...s.look); c.updateProjectionMatrix();
  return null;
};
const Scene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const s = shotAt(t);
  const cam = new THREE.Vector3(...s.cam);
  return <>
    <Sky />
    <fog attach="fog" args={['#9db8dc', 20, 62]} />
    <CamRig s={s} />
    {/* satu matahari hangat di belakang-samping subjek: bayangan jatuh diagonal ke kamera, ambient langit biru dingin */}
    <hemisphereLight args={['#7fa8e0', '#cbb28a', 0.55]} />
    <directionalLight position={[6.5, 8.5, -7.5]} intensity={2.7} color="#fff0d2" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9}
      shadow-camera-bottom={-9} shadow-camera-near={1} shadow-camera-far={35} shadow-bias={-0.0003} shadow-normalBias={0.02} />
    <directionalLight position={[-6, 1.6, 9]} intensity={0.95} color="#dfe9f5" />
    <SetKampung />
    {s.well}
    {s.extra}
    {s.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} />)}
  </>;
};

const BOUNDS = [4.3, 8.3, 12.44];
export const Uji: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready).then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  const t = f / 30;
  const bound = BOUNDS.find((b) => t >= b && t < b + 0.16); // dissolve +-5 frame di batas beat
  const cap = CAPS.find(([, a, b]) => t >= a && t <= b + 0.12);
  const k = width / 1080;
  const canvas = (tt: number, ff: number) => (
    <ThreeCanvas width={width} height={height} shadows="soft"
      gl={{antialias: true, toneMapping: THREE.NoToneMapping}} camera={{fov: 40, near: 0.05, far: 220}}>
      <Scene t={tt} f={ff} />
    </ThreeCanvas>);
  return <AbsoluteFill style={{backgroundColor: '#4873c2'}}>
    <Audio src={staticFile('audio.wav')} />
    {bound !== undefined && <div style={{position: 'absolute', inset: 0}}>{canvas(bound - 0.01, Math.round((bound - 0.01) * 30))}</div>}
    <div style={{position: 'absolute', inset: 0, opacity: bound !== undefined ? cl((t - bound) / 0.16) : 1}}>{canvas(t, f)}</div>
    {cap && <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.703, transform: 'translateY(-50%)', textAlign: 'center',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: 72 * k, lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * k}px 0 rgba(0,0,0,.5)`, padding: `0 ${46 * k}px`}}>
      {cap[0].toLowerCase()}</div>}
  </AbsoluteFill>;
};
