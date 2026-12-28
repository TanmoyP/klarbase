// world.js — LOWHEARTH previs: a walkable night valley in three.js r170.
// Previs, not final art: it shows layout, scale, depth, light intent and the core rules
// (warmth, fuel, Break, Kill or Mercy, the Hush level, relit Hearthfires). Positions are metres
// from data.js (window.LH). Everything is built from code; no model or texture files.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const C = h => new THREE.Color(h);
// Height fog: valleys hold the mist, peaks rise out of it. Patched into three's fog chunks once.
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogWorld;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z; vFogWorld = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogWorld;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float yA = mix(cameraPosition.y, vFogWorld.y, 0.5);
    float hf = exp(-max(yA - 4.0, 0.0) / 70.0);
    float fogFactor = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth) * exp(-fogDensity * 1.6 * vFogDepth * hf);
  #else
    float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(fogFactor, 0.0, 1.0));
#endif`;

// ---------------------------------------------------------------- terrain: one height function
const PN = new ImprovedNoise();
const n2 = (x, z) => PN.noise(x, z, 0.37);
function fbm(x, z, o = 5) { let a = 0, f = 1, s = 0.5, t = 0; for (let i = 0; i < o; i++) { a += n2(x * f, z * f) * s; t += s; f *= 2.03; s *= 0.5; } return a / t; }
function ridged(x, z, o = 5) { let a = 0, f = 1, s = 0.5, t = 0; for (let i = 0; i < o; i++) { const v = 1 - Math.abs(n2(x * f + 11.3, z * f - 7.1)); a += v * v * s; t += s; f *= 2.1; s *= 0.5; } return a / t; }

// Valleys the player walks: polylines of [x, z, height]. Everything else is mountain.
const PATHS = [
  [[0, 0, 2], [-360, 70, 1], [-720, 120, -3]],                         // to the Drowned Pines
  [[0, 0, 2], [30, 420, 3], [80, 860, 2]],                             // to Shipbreak Strand
  [[0, 0, 2], [420, -20, 5], [800, -60, 6]],                           // to Deepmine
  [[0, 0, 2], [-300, -300, 1], [-240, -600, 80], [-160, -860, 230]],   // Stillwater, up to the High Pass
  [[-160, -860, 230], [120, -1140, 410], [480, -1380, 600]]            // on to the Crown
];
const STACKS = [[180, 985, 15, 58], [60, 1065, 11, 46], [275, 1050, 10, 38], [-90, 1010, 8, 32], [-210, 1080, 12, 50], [395, 1120, 9, 30]];
const stackTop = (x, z) => { for (const [sx, sz, r, sh] of STACKS) if (Math.hypot(x - sx, z - sz) < r) return sh - 8; return -1e9; };
function corridor(x, z) {
  let best = 1e9, bh = 0;
  for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) {
    const [ax, az, ah] = p[i], [bx, bz, bhh] = p[i + 1];
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / L, 0, 1);
    const qx = ax + dx * t - x, qz = az + dz * t - z, d = Math.sqrt(qx * qx + qz * qz);
    if (d < best) { best = d; bh = lerp(ah, bhh, t); }
  }
  return [best, bh];
}
function H(x, z) {
  const [d, ch] = corridor(x, z);
  const wob = fbm(x / 340, z / 340, 3) * 120;
  const m = sstep(60, 430, d + wob);
  const M = 90 + 380 * ridged(x / 900, z / 900) + 40 * fbm(x / 230, z / 230) + Math.max(0, -z - 300) * 0.12;
  let h = lerp(ch + 6 * fbm(x / 120, z / 120, 3), M, m);
  const r0 = Math.hypot(x, z);                                         // Lowhearth: a flat shelf
  h = lerp(2 + 0.6 * fbm(x / 40, z / 40, 2), h, sstep(115, 170, r0));
  const rp = Math.hypot(x + 720, z - 120);                             // the flooded basin
  h = lerp(-1.55 + 1.5 * fbm(x / 45, z / 45, 3) + 9 * Math.exp(-((x + 760) ** 2 + (z - 60) ** 2) / 900), h, sstep(230, 330, rp));
  const rs = Math.hypot(x + 300, z + 300);                             // Stillwater's lake bed
  h = lerp(0.2, h, sstep(72, 115, rs));
  h += 70 * Math.exp(-((x - 480) ** 2 + (z + 1380) ** 2) / (2 * 150 * 150)) - 55 * Math.exp(-((x - 480) ** 2 + (z + 1380) ** 2) / (2 * 40 * 40));
  h += 150 * sstep(860, 905, x) * (1 - sstep(220, 380, Math.abs(z + 60)));   // Deepmine's cliff
  const c = sstep(800, 990, z + 30 * fbm(x / 200, 3.1, 2));             // the sea
  h = lerp(h, -16, c);
  return h;
}

export function createWorld(host, opt = {}) {
  const D = window.LH;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const R = id => D.regions.find(r => r.id === id);
  const rand = rng(20261227);

  // ---------------------------------------------------------------- renderer, scene, camera
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.45;
  let pr = Math.min(devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pr);
  const cvs = renderer.domElement;
  cvs.tabIndex = 0;
  cvs.setAttribute('aria-label', 'Walkable 3D previs of the Lowhearth valley. Click, then use W A S D to walk, Space to flare, F to finish, E to warm back.');
  host.appendChild(cvs);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 9000);
  scene.fog = new THREE.FogExp2(0x0f1c26, 0.0011);

  // ---------------------------------------------------------------- canvas textures
  function canvasTex(size, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const dot = canvasTex(64, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  // periodic value noise so tiles do not seam
  function periodic(size, oct, seed) {
    const r = rng(seed), out = new Float32Array(size * size);
    for (let o = 0; o < oct; o++) {
      const cells = 4 << o, lat = new Float32Array(cells * cells).map(() => r()), amp = 0.5 ** o;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const fx = x / size * cells, fy = y / size * cells, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
        const s = q => q * q * (3 - 2 * q), a = lat[(j % cells) * cells + i % cells], b = lat[(j % cells) * cells + (i + 1) % cells];
        const c2 = lat[((j + 1) % cells) * cells + i % cells], d2 = lat[((j + 1) % cells) * cells + (i + 1) % cells];
        out[y * size + x] += lerp(lerp(a, b, s(u)), lerp(c2, d2, s(u)), s(v)) * amp;
      }
    }
    return out;
  }
  const detail = (() => {
    const S = 256, h = periodic(S, 6, 9), img = new ImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const hx = h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S], hy = h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x];
      const nx = -hx * 6, ny = -hy * 6, l = Math.hypot(nx, ny, 1), k = (y * S + x) * 4;
      img.data[k] = (nx / l * 0.5 + 0.5) * 255; img.data[k + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
    }
    const t = canvasTex(S, g => g.putImageData(img, 0, 0), false);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return t;
  })();
  const cloud = (() => {
    const S = 256, h = periodic(S, 5, 4);
    const t = canvasTex(S, g => { const img = g.createImageData(S, S); for (let i = 0; i < S * S; i++) { const v = clamp((h[i] - 0.45) * 2.4, 0, 1); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = v * 255; } g.putImageData(img, 0, 0); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  })();
  const puff = canvasTex(128, (g, s) => {
    const h = periodic(s, 4, 11), img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const d = Math.hypot(x - s / 2, y - s / 2) / (s / 2), a = clamp((1 - d) * 1.6, 0, 1) * clamp(h[y * s + x] * 1.6 - 0.2, 0, 1), k = (y * s + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = a * 255; }
    g.putImageData(img, 0, 0);
  });

  // ---------------------------------------------------------------- geometry helpers
  function paint(g, col) {
    g = g.index ? g.toNonIndexed() : g;
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const n = g.attributes.position.count, a = new Float32Array(n * 3), p = g.attributes.position, nm = g.attributes.normal;
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      if (typeof col === 'function') c.copy(col(p.getX(i), p.getY(i), p.getZ(i), nm.getY(i))); else c.set(col);
      a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return g;
  }
  const at = (g, x, y, z, ry = 0) => { g.rotateY(ry); g.translate(x, y, z); return g; };
  const merged = (parts, mat) => new THREE.Mesh(mergeGeometries(parts), mat);
  const vc = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, ...o });

  // ---------------------------------------------------------------- terrain mesh
  const T = { size: 3600, seg: 360, cx: 0, cz: -200 };
  const N = T.seg + 1, step = T.size / T.seg, x0 = T.cx - T.size / 2, z0 = T.cz - T.size / 2;
  const HG = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) HG[j * N + i] = H(x0 + i * step, z0 + j * step);
  function ground(x, z) {
    const fx = (x - x0) / step, fz = (z - z0) / step, i = clamp(Math.floor(fx), 0, N - 2), j = clamp(Math.floor(fz), 0, N - 2);
    const u = clamp(fx - i, 0, 1), v = clamp(fz - j, 0, 1);
    return lerp(lerp(HG[j * N + i], HG[j * N + i + 1], u), lerp(HG[(j + 1) * N + i], HG[(j + 1) * N + i + 1], u), v);
  }
  const terrGeo = new THREE.PlaneGeometry(T.size, T.size, T.seg, T.seg);
  terrGeo.rotateX(-Math.PI / 2); terrGeo.translate(T.cx, 0, T.cz);
  { const p = terrGeo.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, HG[k]); }
  terrGeo.computeVertexNormals();
  {
    const p = terrGeo.attributes.position, nm = terrGeo.attributes.normal, n = p.count;
    const cs = new Float32Array(n * 3), ct = new Float32Array(n * 3), a = new THREE.Color(), b = new THREE.Color();
    const SNOW = C('#d3dde5'), SNOW2 = C('#b9c6d0'), ROCK = C('#45474b'), ROCK2 = C('#5b5751'), SOIL = C('#2b2620'), SAND = C('#1f2023'),
      MUD = C('#2a2c26'), MOSS = C('#34402d'), GRASS = C('#455430'), DRY = C('#5e5c3c'), ICE = C('#9dbccd');
    for (let k = 0; k < n; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), ny = nm.getY(k), q = fbm(x / 45, z / 45, 3), st = 1 - ny;
      const rock = sstep(0.22, 0.42, st + q * 0.12);
      const pines = 1 - sstep(240, 330, Math.hypot(x + 720, z - 120));
      const glacier = sstep(180, 260, y) * (1 - sstep(0.3, 0.5, st)) * sstep(-700, -820, z);
      const coast = sstep(760, 860, z) * (1 - sstep(1.5, 5, y));
      // snowy (now)
      a.copy(SNOW).lerp(SNOW2, clamp(q + 0.5, 0, 1) * 0.6);
      if (y < 60) a.lerp(SOIL, sstep(0.25, 0.6, q) * 0.35);
      a.lerp(MUD, pines * 0.55).lerp(ICE, glacier * 0.7);
      a.lerp(ROCK.clone().lerp(ROCK2, clamp(q + 0.5, 0, 1)), rock).lerp(SAND, coast);
      // thawed (after a Hearthfire)
      b.copy(GRASS).lerp(DRY, clamp(q + 0.4, 0, 1) * 0.5).lerp(MOSS, pines * 0.8);
      if (y > 420) b.copy(a);
      b.lerp(ROCK.clone().lerp(ROCK2, clamp(q + 0.5, 0, 1)), rock).lerp(SAND, coast).lerp(ICE, glacier * 0.5);
      cs.set([a.r, a.g, a.b], k * 3); ct.set([b.r, b.g, b.b], k * 3);
    }
    terrGeo.setAttribute('color', new THREE.BufferAttribute(cs, 3));
    terrGeo.setAttribute('color2', new THREE.BufferAttribute(ct, 3));
  }
  const thawU = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 0)) };
  detail.repeat.set(T.size / 7, T.size / 7);
  const terrMat = vc({ roughness: 0.95, normalMap: detail, normalScale: new THREE.Vector2(0.7, 0.7) });
  terrMat.onBeforeCompile = s => {
    s.uniforms.uThaw = thawU;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color2;\nuniform vec4 uThaw[4];')
      .replace('#include <color_vertex>', `#include <color_vertex>
        { vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz; float th = 0.0;
          for (int i = 0; i < 4; i++) { vec4 u = uThaw[i]; th = max(th, u.w * (1.0 - smoothstep(u.z * 0.5, u.z, distance(wp.xz, u.xy)))); }
          vColor.rgb = mix(vColor.rgb, color2, th); }`);
  };
  const terrain = new THREE.Mesh(terrGeo, terrMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // ---------------------------------------------------------------- sky, moon, the Crown's black aurora
  const moonDir = new THREE.Vector3(-0.35, 0.5, -0.8).normalize();
  const skyU = { uHorizon: { value: C('#1a2a36') }, uZenith: { value: C('#03070c') }, uMoon: { value: moonDir }, uTime: { value: 0 }, uStars: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uHorizon, uZenith, uMoon; uniform float uTime, uStars; varying vec3 vDir;
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ vec3 d = normalize(vDir); float h = max(d.y, 0.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.5));
        float s = hash(floor(d * 520.0)); float star = step(0.9972, s) * smoothstep(0.02, 0.3, d.y) * uStars;
        col += vec3(0.8, 0.86, 1.0) * star * (0.55 + 0.45 * sin(uTime * 1.7 + s * 90.0)) * 1.6;
        float m = dot(d, uMoon);
        col += vec3(0.9, 0.93, 1.0) * smoothstep(0.99935, 0.99955, m) * 7.0;
        col += vec3(0.22, 0.3, 0.42) * pow(max(m, 0.0), 120.0) * 0.5 + vec3(0.08, 0.11, 0.17) * pow(max(m, 0.0), 8.0) * 0.15;
        col = mix(col, uHorizon * 0.7, smoothstep(0.0, -0.15, d.y));
        gl_FragColor = vec4(col, 1.0); }`
  }));
  sky.renderOrder = -1;
  scene.add(sky);
  const crownP = R('crown').pos;
  const aurora = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(2600, 700, 64, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), a = x / 1300; p.setXYZ(i, Math.sin(a * 0.9) * 1500, p.getY(i), Math.cos(a * 0.9) * 1500 - 1500 + Math.sin(a * 3) * 120); } return g; })(),
    new THREE.ShaderMaterial({ uniforms: { uTime: skyU.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime; varying vec2 vUv;
        float n(float x){ return fract(sin(x * 91.7) * 43758.5); }
        float sn(float x){ float i = floor(x), f = fract(x); return mix(n(i), n(i + 1.0), f * f * (3.0 - 2.0 * f)); }
        void main(){ float x = vUv.x * 60.0; float streak = sn(x + uTime * 0.25) * sn(x * 2.7 - uTime * 0.4);
          float band = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.5, 1.0, vUv.y));
          float core = 1.0 - smoothstep(0.0, 0.18, abs(vUv.y - 0.42 - 0.08 * sin(vUv.x * 9.0 + uTime * 0.2)));
          float edge = smoothstep(0.05, 0.9, vUv.x) * (1.0 - smoothstep(0.1, 0.95, vUv.x));
          vec3 col = mix(vec3(0.05, 0.55, 0.5), vec3(0.25, 0.1, 0.45), vUv.y) * streak * band * edge * (1.0 - core * 0.85) * 0.9;
          gl_FragColor = vec4(col, 1.0); }` }));
  aurora.position.set(crownP[0], 1500, crownP[1] - 600);
  aurora.lookAt(0, 1500, 0);
  scene.add(aurora);

  // ---------------------------------------------------------------- light
  const hemi = new THREE.HemisphereLight(0x34506a, 0x0d1013, 0.9);
  scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xa7bfdc, 0.75);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 10, far: 1400 });
  moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.8;
  scene.add(moon, moon.target);

  // ---------------------------------------------------------------- fire: flame shader, glows, embers
  const flameMat = (power = 1, seed = 0) => new THREE.ShaderMaterial({
    uniforms: { uTime: skyU.uTime, uPower: { value: power }, uSeed: { value: seed } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime, uPower, uSeed; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p){ float a = 0.0, s = 0.5; for (int i = 0; i < 4; i++){ a += no(p) * s; p *= 2.1; s *= 0.5; } return a; }
      void main(){ vec2 uv = vUv; float x = (uv.x - 0.5) * 2.0, y = uv.y;
        float n = fb(vec2(uv.x * 3.0 + uSeed, y * 2.4 - uTime * 1.7));
        float w = (1.0 - y) * 0.85 + 0.06;
        float shape = 1.0 - smoothstep(w * 0.45, w, abs(x + (n - 0.5) * 0.7 * y));
        shape *= smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.45, 1.0, y + (n - 0.5) * 0.55));
        float core = shape * (1.0 - smoothstep(0.0, 0.55, y));
        vec3 col = mix(vec3(1.0, 0.28, 0.05), vec3(1.0, 0.75, 0.4), core) * (1.0 + 3.0 * core) * uPower;
        gl_FragColor = vec4(col * shape, 1.0); }`
  });
  function flame(w, h, power = 1) {
    const g = new THREE.Group(), m = flameMat(power, rand() * 50);
    for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.y = h / 2; p.rotation.y = i * Math.PI / 3; g.add(p); }
    g.userData.mat = m;
    return g;
  }
  const glow = (color, size, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); return s; };
  // one ember pool for every fire
  const EMB = 1600, ePos = new Float32Array(EMB * 3), eCol = new Float32Array(EMB * 3), eVel = new Float32Array(EMB * 3), eLife = new Float32Array(EMB), eSrc = new Int16Array(EMB).fill(-1);
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  emberGeo.setAttribute('color', new THREE.BufferAttribute(eCol, 3));
  const embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({ size: 0.09, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  embers.frustumCulled = false;
  scene.add(embers);
  const emitters = [];   // {pos: Vector3, rate, spread, power: () => number}
  let eNext = 0;
  function spark(src, burst) {
    const e = emitters[src], k = eNext; eNext = (eNext + 1) % EMB;
    const s = e.spread * (burst ? 2 : 1);
    ePos[k * 3] = e.pos.x + (rand() - 0.5) * s; ePos[k * 3 + 1] = e.pos.y + rand() * 0.5; ePos[k * 3 + 2] = e.pos.z + (rand() - 0.5) * s;
    eVel[k * 3] = (rand() - 0.5) * (burst ? 5 : 0.8); eVel[k * 3 + 1] = (burst ? 2 : 1.2) + rand() * (burst ? 4 : 2.2); eVel[k * 3 + 2] = (rand() - 0.5) * (burst ? 5 : 0.8);
    eLife[k] = 1.5 + rand() * 2.5; eSrc[k] = src;
  }
  function addEmitter(pos, rate, spread, power = () => 1) { emitters.push({ pos, rate, spread, power, acc: 0 }); return emitters.length - 1; }

  // ---------------------------------------------------------------- trees and rocks
  function conifer() {
    const parts = [paint(new THREE.CylinderGeometry(0.12, 0.24, 3.4, 6).translate(0, 1.7, 0), '#241b14')];
    for (let i = 0; i < 6; i++) {
      const r = 2.3 * (1 - i / 6.2) + 0.35, h = 3.0 - i * 0.22, base = 1.8 + i * 1.45;
      const g = new THREE.ConeGeometry(r, h, 9, 3);
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const y = p.getY(k), w = 1 + 0.22 * Math.sin(p.getX(k) * 5.1 + p.getZ(k) * 4.3 + i); p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); p.setY(k, y - (y < -h * 0.4 ? 0.25 * Math.sin(p.getX(k) * 7) : 0)); }
      g.computeVertexNormals(); g.translate(0, base + h / 2, 0);
      parts.push(paint(g, (x, y, z) => { const t = (y - base) / h, sn = t > 0.5 ? 0.85 : t > 0.3 ? 0.35 : 0; return C('#15211a').lerp(C('#c6d1d8'), sn * (0.7 + 0.3 * Math.sin(x * 9 + z * 7))); }));
    }
    return mergeGeometries(parts);
  }
  function deadTree() {
    const parts = [paint(new THREE.CylinderGeometry(0.1, 0.32, 15, 6).translate(0, 7.5, 0), (x, y) => C('#4b5540').lerp(C('#5a554d'), clamp(y / 6, 0, 1)))];
    for (let i = 0; i < 6; i++) { const b = new THREE.CylinderGeometry(0.03, 0.08, 3 + i * 0.3, 4); b.translate(0, 1.5, 0); b.rotateZ(0.9 + i * 0.1); b.rotateY(i * 2.1); b.translate(0, 6 + i * 1.3, 0); parts.push(paint(b, '#55504a')); }
    return mergeGeometries(parts);
  }
  const trees = [], dead = [];
  for (let tries = 0; trees.length < 3800 && tries < 60000; tries++) {
    const x = (rand() - 0.5) * 3300, z = -200 + (rand() - 0.5) * 3300, y = ground(x, z);
    const r0 = Math.hypot(x, z), rp = Math.hypot(x + 720, z - 120), rs = Math.hypot(x + 300, z + 300);
    if (y < (rp < 320 ? -2.8 : -0.5) || y > 430) continue;
    if (r0 < 135 || rs < 120 || z > 790 || Math.hypot(x + 700, z - 95) < 34 || Math.hypot(x + 760, z - 60) < 22) continue;
    const sl = Math.hypot(ground(x + 3, z) - ground(x - 3, z), ground(x, z + 3) - ground(x, z - 3)) / 6;
    if (sl > 0.65) continue;
    const dens = fbm(x / 260, z / 260, 3) + (y < 200 ? 0.15 : -0.1);
    if (dens < -0.08 && rp > 260) continue;
    if (rp < 320 && (y < -0.6 || rand() < 0.5)) { dead.push([x, y, z]); continue; }
    trees.push([x, y, z]);
  }
  const treeMesh = new THREE.InstancedMesh(conifer(), vc({ roughness: 0.95 }), trees.length);
  const deadMesh = new THREE.InstancedMesh(deadTree(), vc(), dead.length);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  trees.forEach(([x, y, z], i) => { const s = 0.75 + rand() * 1.25; m4.compose(new THREE.Vector3(x, y - 0.3, z), q4.setFromAxisAngle(up, rand() * 6.28), s4.set(s, s * (0.9 + rand() * 0.3), s)); treeMesh.setMatrixAt(i, m4); treeMesh.setColorAt(i, C('#ffffff')); });
  dead.forEach(([x, y, z], i) => { const s = 0.7 + rand() * 0.6; m4.compose(new THREE.Vector3(x, y - 0.5, z), q4.setFromAxisAngle(new THREE.Vector3(rand() - 0.5, 4, rand() - 0.5).normalize(), rand() * 6.28), s4.set(s, s, s)); deadMesh.setMatrixAt(i, m4); });
  treeMesh.castShadow = deadMesh.castShadow = true; treeMesh.receiveShadow = true;
  scene.add(treeMesh, deadMesh);
  const rockGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = new THREE.Vector3().fromBufferAttribute(p, k); v.multiplyScalar(1 + 0.35 * PN.noise(v.x * 1.7, v.y * 1.7, v.z * 1.7)); v.y *= 0.65; p.setXYZ(k, v.x, v.y, v.z); } g.computeVertexNormals(); return paint(g, (x, y, z, ny) => ny > 0.55 ? C('#c3ccd3') : C('#4b4c50').lerp(C('#5d5953'), (Math.sin(x * 5) + 1) / 2)); })();
  const rocks = [];
  for (let tries = 0; rocks.length < 900 && tries < 30000; tries++) {
    const x = (rand() - 0.5) * 3300, z = -200 + (rand() - 0.5) * 3300, y = ground(x, z);
    if (Math.hypot(x, z) < 125 || y < -1) continue;
    const sl = Math.hypot(ground(x + 3, z) - ground(x - 3, z), ground(x, z + 3) - ground(x, z - 3)) / 6;
    if (sl < 0.35 && rand() < 0.85) continue;
    rocks.push([x, y, z]);
  }
  const rockMesh = new THREE.InstancedMesh(rockGeo, vc(), rocks.length);
  rocks.forEach(([x, y, z], i) => { const s = 1.5 + rand() ** 2 * 9; m4.compose(new THREE.Vector3(x, y - s * 0.2, z), q4.setFromAxisAngle(up, rand() * 6.28), s4.set(s * (0.8 + rand() * 0.5), s, s * (0.8 + rand() * 0.5))); rockMesh.setMatrixAt(i, m4); });
  rockMesh.castShadow = rockMesh.receiveShadow = true;
  scene.add(rockMesh);

  // ---------------------------------------------------------------- water and ice (reflect the sky)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const skyScene = new THREE.Scene(); skyScene.add(sky.clone());
  const envMap = pmrem.fromScene(skyScene, 0, 1, 7000).texture;
  const waterNormal = detail.clone(); waterNormal.repeat.set(60, 60); waterNormal.needsUpdate = true;
  const water = (color, rough) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.1, envMap, envMapIntensity: 0.9, normalMap: waterNormal, normalScale: new THREE.Vector2(0.25, 0.25) });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(7000, 3200).rotateX(-Math.PI / 2), water(0x0a1218, 0.07)); sea.material.normalScale.set(0.45, 0.45);
  sea.position.set(0, -1.6, 2300); scene.add(sea);
  const flood = new THREE.Mesh(new THREE.CircleGeometry(330, 64).rotateX(-Math.PI / 2), water(0x050807, 0.1)); flood.material.envMapIntensity = 0.35;
  flood.position.set(-720, -1.2, 120); flood.receiveShadow = true; scene.add(flood);
  const mirror = new Reflector(new THREE.CircleGeometry(330, 64), { textureWidth: 768, textureHeight: 768, color: 0x4a5258, clipBias: 0.003 });
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(-720, -1.15, 120); mirror.visible = false; scene.add(mirror);
  const ice = new THREE.Mesh(new THREE.CircleGeometry(112, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5d7684, roughness: 0.3, metalness: 0.05, envMap, envMapIntensity: 0.6, normalMap: detail, normalScale: new THREE.Vector2(0.15, 0.15) }));
  ice.position.set(-300, 1.0, -300); ice.receiveShadow = true; scene.add(ice);

  // ---------------------------------------------------------------- mist layers and the Hush
  // mist banks over the drowned forest
  for (let i = 0; i < 70; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: 0x8fa6b3, transparent: true, opacity: 0.06 + rand() * 0.08, depthWrite: false }));
    const a = rand() * 6.283, r = Math.sqrt(rand()) * 300;
    s.position.set(-720 + Math.cos(a) * r, 0.5 + rand() * 3.5, 120 + Math.sin(a) * r); s.scale.set(26 + rand() * 30, 6 + rand() * 6, 1);
    scene.add(s);
  }
  const hushPuffs = [];
  for (let i = 0; i < 70; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: 0x16252b, transparent: true, opacity: 0, depthWrite: false }));
    const a = rand() * 6.28, r = 140 + rand() * 420;
    s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    s.position.y = ground(s.position.x, s.position.z) + 8 + rand() * 14;
    s.scale.setScalar(40 + rand() * 50);
    s.userData = { a, r, sp: (rand() - 0.5) * 0.01, ph: rand() * 6 };
    hushPuffs.push(s); scene.add(s);
  }

  // ---------------------------------------------------------------- snow
  const SN = 7000, snowPos = new Float32Array(SN * 3), BOX = [90, 46, 90];
  for (let i = 0; i < SN; i++) { snowPos[i * 3] = (rand() - 0.5) * BOX[0]; snowPos[i * 3 + 1] = rand() * BOX[1]; snowPos[i * 3 + 2] = (rand() - 0.5) * BOX[2]; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({ size: 0.11, map: dot, color: 0xdfe8f0, transparent: true, opacity: 0.85, depthWrite: false });
  const snow = new THREE.Points(snowGeo, snowMat); snow.frustumCulled = false; scene.add(snow);
  const snowOrigin = new THREE.Vector3();

  // ---------------------------------------------------------------- Lowhearth
  const fires = [];   // warm places: {x, z, r}
  const lights = [];
  function pointLight(color, intensity, dist, pos) { const l = new THREE.PointLight(color, intensity, dist, 2); l.position.copy(pos); scene.add(l); lights.push(l); return l; }
  const village = (() => {
    const wood = [], roofs = [], win = [], stone = [];
    const house = (x, z, w, d, ry, h = 3.2) => {
      const y = ground(x, z);
      wood.push(paint(at(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), x, y, z, ry), (px, py) => C('#33261b').lerp(C('#281d15'), (Math.sin(py * 9) + 1) / 4)));
      const s = w * 0.78, rf = new THREE.BoxGeometry(s, s, d + 0.9); rf.rotateZ(Math.PI / 4); rf.translate(0, h, 0);
      roofs.push(paint(at(rf, x, y, z, ry), (px, py, pz, ny) => ny > 0.1 ? C('#cfd8de') : C('#241a13')));
      for (let k = 0; k < Math.max(1, Math.round(d / 4)); k++) for (const side of [-1, 1]) {
        const wg = new THREE.PlaneGeometry(0.7, 0.9); wg.rotateY(side * Math.PI / 2); wg.translate(side * (w / 2 + 0.04), 1.7, -d / 2 + (k + 0.5) * d / Math.max(1, Math.round(d / 4)));
        win.push(paint(at(wg, x, y, z, ry), '#ffffff'));
      }
    };
    const r2 = rng(5);
    // lanes of houses inside the palisade
    for (let ring = 0; ring < 3; ring++) {
      const R0 = 30 + ring * 17, n = 7 + ring * 5;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + ring * 0.3 + (r2() - 0.5) * 0.12;
        if (Math.abs(((a % 6.283) + 6.283) % 6.283 - Math.PI / 2) < 0.22) continue;    // keep the gate lane clear
        if (Math.abs(((a % 6.283) + 6.283) % 6.283 - Math.PI * 1.5) < 0.35 && ring === 0) continue;    // the hall
        const x = Math.cos(a) * R0, z = Math.sin(a) * R0;
        house(x, z, 5.5 + r2() * 2.5, 8 + r2() * 6, -a + Math.PI / 2 + (r2() - 0.5) * 0.2);
      }
    }
    // the Great Hall
    house(0, -32, 13, 34, Math.PI / 2, 6.5);
    const doorG = new THREE.PlaneGeometry(2.8, 3.6).translate(0, 1.8, 0); doorG.translate(0, ground(0, -25), -25.4 + 6.6 + 0.05);
    // palisade
    const logs = [];
    for (let i = 0; i < 780; i++) {
      const a = i / 780 * Math.PI * 2;
      if (Math.abs(a - Math.PI / 2) < 0.05) continue;
      const x = Math.cos(a) * 95, z = Math.sin(a) * 95, y = ground(x, z), h = 4.6 + (i % 3) * 0.3;
      logs.push(paint(at(new THREE.CylinderGeometry(0.34, 0.36, h, 5).translate(0, h / 2, 0), x, y, z), '#2e241b'));
      logs.push(paint(at(new THREE.ConeGeometry(0.34, 0.8, 5).translate(0, h + 0.4, 0), x, y, z), (px, py, pz, ny) => ny > 0.3 ? C('#c9d2d8') : C('#2e241b')));
    }
    // watchtowers and the beacon tower
    const tower = (x, z, h, top) => {
      const y = ground(x, z);
      for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) wood.push(paint(at(new THREE.BoxGeometry(0.35, h, 0.35).translate(dx, h / 2, dz), x, y, z), '#2b2119'));
      wood.push(paint(at(new THREE.BoxGeometry(3.6, 0.3, 3.6).translate(0, h, 0), x, y, z), '#2b2119'));
      const rf = new THREE.ConeGeometry(2.8, 2.2, 4).rotateY(Math.PI / 4).translate(0, h + 2.4, 0);
      roofs.push(paint(at(rf, x, y, z), (px, py, pz, ny) => ny > 0.2 ? C('#cfd8de') : C('#241a13')));
      if (top) { const f = flame(1.2, 1.8, 1.2); f.position.set(x, y + h + 0.2, z); scene.add(f); addEmitter(new THREE.Vector3(x, y + h + 0.6, z), 6, 0.6); }
      return new THREE.Vector3(x, y + h, z);
    };
    tower(68, 68, 9, true); tower(-70, 66, 9, true); tower(-60, -74, 9, true);
    const beaconTop = tower(30, -84, 20, true);
    // the square: bonfire, braziers, people
    const sq = new THREE.Vector3(0, ground(0, 8), 8);
    for (let i = 0; i < 7; i++) stone.push(paint(at(new THREE.CylinderGeometry(0.18, 0.2, 3, 5).rotateZ(1.2).translate(0, 0.5, 0), sq.x, sq.y, sq.z, i * 0.9), '#1e1712'));
    const bon = flame(3.2, 5.5, 1.3); bon.position.copy(sq); scene.add(bon);
    const bonGlow = glow(0xff7a30, 26, 0.5); bonGlow.position.set(sq.x, sq.y + 3, sq.z); scene.add(bonGlow);
    pointLight(0xff7a33, 700, 120, new THREE.Vector3(sq.x, sq.y + 3, sq.z));
    pointLight(0xff8a40, 160, 50, new THREE.Vector3(0, ground(0, -18) + 2.5, -18));
    addEmitter(new THREE.Vector3(sq.x, sq.y + 1.5, sq.z), 70, 2);
    fires.push({ x: 0, z: 0, r: 92 });
    const meshW = merged(wood, vc()), meshR = merged(roofs, vc()), meshS = merged([...logs, ...stone], vc());
    [meshW, meshR, meshS].forEach(m => { m.castShadow = m.receiveShadow = true; scene.add(m); });
    // windows: shuffled so more light up as the village grows
    for (let i = win.length - 1; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [win[i], win[j]] = [win[j], win[i]]; }
    const winMesh = merged(win, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.55, 0.22).multiplyScalar(3.2), fog: true }));
    winMesh.userData.total = win.length; scene.add(winMesh);
    const door = new THREE.Mesh(doorG, new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.5, 0.2).multiplyScalar(4) })); scene.add(door);
    // people: cloaked figures facing the fire, more as Lowhearth grows
    const fig = mergeGeometries([
      paint(new THREE.LatheGeometry([[0.01, 0], [0.34, 0.02], [0.3, 0.6], [0.22, 1.2], [0.16, 1.42], [0.01, 1.5]].map(([x, y]) => new THREE.Vector2(x, y)), 8), '#ffffff'),
      paint(new THREE.SphereGeometry(0.15, 8, 6).translate(0, 1.58, 0.02), '#ffffff')]);
    const crowd = new THREE.InstancedMesh(fig, vc({ roughness: 1 }), 260);
    const tones = ['#4a3628', '#5b4330', '#3c3a33', '#6a3b2a', '#463e36', '#2f3437', '#5e4d3a', '#743f2c'];
    for (let i = 0; i < 260; i++) {
      let x, z;
      if (i < 70) { const a = r2() * 6.283, r = 4.5 + r2() * 7; x = sq.x + Math.cos(a) * r; z = sq.z + Math.sin(a) * r; }
      else if (i < 120) { x = (r2() - 0.5) * 10; z = -14 + r2() * 9; }
      else { const a = r2() * 6.283, r = 18 + r2() * 60; x = Math.cos(a) * r; z = Math.sin(a) * r; }
      const s = 0.85 + r2() * 0.3, face = Math.atan2(sq.x - x, sq.z - z);
      m4.compose(new THREE.Vector3(x, ground(x, z), z), q4.setFromAxisAngle(up, face), s4.set(s, s * (0.9 + r2() * 0.2), s));
      crowd.setMatrixAt(i, m4); crowd.setColorAt(i, C(tones[i % tones.length]));
    }
    crowd.castShadow = true; scene.add(crowd);
    return { crowd, winMesh, beaconTop, square: sq };
  })();

  // ---------------------------------------------------------------- Hearthfire shrines
  const shrines = {};
  for (const r of D.regions.filter(r => r.shrine)) {
    const [x, z] = r.shrine, y = Math.max(ground(x, z), stackTop(x, z)), parts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; parts.push(paint(at(new THREE.BoxGeometry(1.3, 2.6 + (i % 3) * 0.6, 0.8).translate(0, 1.2, 0), x + Math.cos(a) * 5, y, z + Math.sin(a) * 5, -a), (px, py, pz, ny) => ny > 0.6 ? C('#c7d0d6') : C('#4d4e51'))); }
    parts.push(paint(at(new THREE.CylinderGeometry(1.1, 1.5, 1.6, 8).translate(0, 0.8, 0), x, y, z), '#3c3d40'));
    parts.push(paint(at(new THREE.CylinderGeometry(1.6, 0.9, 0.7, 10).translate(0, 1.95, 0), x, y, z), '#232325'));
    const m = merged(parts, vc()); m.castShadow = true; scene.add(m);
    const f = flame(3.4, 6.5, 0); f.position.set(x, y + 2.1, z); scene.add(f);
    const g = glow(0xff7a30, 0.05, 0); g.material.sizeAttenuation = false; g.position.set(x, y + 5, z); scene.add(g);
    const l = pointLight(0xff7a33, 0, 360, new THREE.Vector3(x, y + 5, z));
    const st = { lit: false, k: 0, x, z, y, f, g, l };
    st.em = addEmitter(new THREE.Vector3(x, y + 3, z), 40, 1.6, () => st.k);
    shrines[r.id] = st;
  }

  // ---------------------------------------------------------------- the regions' landmarks
  // Maren, the Mossbound: six metres of root and moss in the flooded glade
  {
    const S = 6 / 1.7, J = { fL: [-0.16, 0, 0.06], kL: [-0.14, 0.48, 0.1], hL: [-0.1, 0.92, 0], fR: [0.2, 0, -0.08], kR: [0.17, 0.48, -0.02], hR: [0.1, 0.92, 0], pv: [0, 0.96, 0], ch: [0, 1.34, 0.06], nk: [0.02, 1.5, 0.1], hd: [0.04, 1.62, 0.16], sL: [-0.21, 1.44, 0.03], eL: [-0.46, 1.22, 0.2], aL: [-0.62, 1.0, 0.42], sR: [0.21, 1.44, 0.03], eR: [0.44, 1.3, 0.18], aR: [0.66, 1.36, 0.36] };
    const chains = [['fL', 'kL', 'hL', 'pv'], ['fR', 'kR', 'hR', 'pv'], ['pv', 'ch', 'nk', 'hd'], ['ch', 'sL', 'eL', 'aL'], ['ch', 'sR', 'eR', 'aR']];
    const parts = [], r3 = rng(77), v = a => new THREE.Vector3(a[0] * S, a[1] * S, a[2] * S);
    for (const ch of chains) for (let s = 0; s < 7; s++) {
      const pts = ch.map(k => v(J[k]).add(new THREE.Vector3((r3() - 0.5) * 0.5, (r3() - 0.5) * 0.4, (r3() - 0.5) * 0.5)));
      parts.push(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.07 + r3() * 0.12, 5), () => C('#2a2a22').lerp(C('#3f4d2f'), r3() * 0.8)));
    }
    for (let s = 0; s < 14; s++) {   // roots into the water
      const a = r3() * 6.283, L = 4 + r3() * 7, pts = [];
      for (let k = 0; k < 6; k++) pts.push(new THREE.Vector3(Math.cos(a) * L * k / 5 + (r3() - 0.5), 0.2 - k * 0.18 + (r3() - 0.5) * 0.3, Math.sin(a) * L * k / 5 + (r3() - 0.5)));
      parts.push(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.18 - s * 0.006, 5), '#2c2a22'));
    }
    const mx = -700, mz = 95, my = ground(mx, mz);
    const maren = merged(parts, vc({ roughness: 1 }));
    maren.position.set(mx, Math.max(my, -1.6), mz); maren.rotation.y = 1.2; maren.castShadow = true; scene.add(maren);
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.85, 1).multiplyScalar(2.5) }));
    heart.position.set(mx, maren.position.y + 1.35 * S, mz); scene.add(heart);
    const hg = glow(0x58c8ff, 5, 0.3); hg.position.copy(heart.position); scene.add(hg);
    pointLight(0x6fc4ff, 60, 30, heart.position.clone().add(new THREE.Vector3(2, 1, 3)));
  }
  // Shipbreak Strand: sea stacks, a beached whaler and the station huts
  {
    const parts = [], r5 = rng(31);
    for (const [sx, sz, r, sh] of STACKS) {
      const g = new THREE.CylinderGeometry(r * 0.72, r * 1.1, sh + 10, 16, 14), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), a = Math.atan2(z, x), w = 1 + 0.18 * PN.noise(Math.cos(a) * 2.2, y / 9, Math.sin(a) * 2.2 + sx) + 0.08 * Math.sin(y * 0.7 + a * 3); p.setX(k, x * w); p.setZ(k, z * w); }
      g.computeVertexNormals(); g.translate(sx, (sh + 10) / 2 - 18, sz);
      parts.push(paint(g, (x, y, z, ny) => ny > 0.7 ? C('#c4cdd3') : C('#2c2d30').lerp(C('#3d3b38'), r5() * 0.6)));
    }
    const m = merged(parts, vc()); m.castShadow = m.receiveShadow = true; scene.add(m);
  }
  {
    const parts = [], x = 70, z = 905, y = Math.max(ground(x, z), -1.4);
    const hull = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); hull.scale(4.2, 3.4, 16);
    parts.push(paint(hull, '#2a2119'));
    for (let i = 0; i < 9; i++) { const rib = new THREE.TorusGeometry(4.3, 0.16, 4, 12, Math.PI); rib.rotateY(Math.PI / 2); rib.rotateX(Math.PI / 2); rib.rotateZ(Math.PI / 2); rib.translate(0, 0, -12 + i * 3); parts.push(paint(rib, '#3a3128')); }
    const ship = merged(parts, vc({ side: THREE.DoubleSide })); ship.position.set(x, y + 1.6, z); ship.rotation.set(0.05, 0.6, 0.4); ship.castShadow = true; scene.add(ship);
    const huts = [];
    for (let i = 0; i < 6; i++) { const hx = -60 + i * 18, hz = 820 + (i % 2) * 14, hy = ground(hx, hz), w = 5, d = 7; huts.push(paint(at(new THREE.BoxGeometry(w, 3, d).translate(0, 1.5, 0), hx, hy, hz, i * 0.4), '#2f2a25')); const rf = new THREE.BoxGeometry(w * 0.78, w * 0.78, d + 0.8).rotateZ(Math.PI / 4).translate(0, 3, 0); huts.push(paint(at(rf, hx, hy, hz, i * 0.4), (px, py, pz, ny) => ny > 0.1 ? C('#bfc9cf') : C('#241a13'))); }
    const hm = merged(huts, vc()); hm.castShadow = true; scene.add(hm);
  }
  // Deepmine: the headframe, the foundry mouth, chimneys
  {
    const x = 840, z = -40, y = ground(x, z), parts = [];
    for (const [dx, dz] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) parts.push(paint(at(new THREE.BoxGeometry(0.5, 24, 0.5).translate(dx * (1 - 0.5), 12, dz * 0.5), x, y, z), '#2b231c'));
    for (let k = 1; k < 6; k++) parts.push(paint(at(new THREE.BoxGeometry(5, 0.35, 5).translate(0, k * 4, 0), x, y, z), '#2b231c'));
    const wheel = new THREE.TorusGeometry(2.6, 0.22, 6, 20).translate(0, 25, 0); parts.push(paint(at(wheel, x, y, z), '#3a3a3c'));
    for (let i = 0; i < 3; i++) parts.push(paint(at(new THREE.CylinderGeometry(1.2, 1.5, 18, 8).translate(0, 9, 0), x + 20 + i * 9, ground(x + 20 + i * 9, z - 30), z - 30), '#3b3532'));
    const m = merged(parts, vc()); m.castShadow = true; scene.add(m);
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(9, 11), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.42, 0.12).multiplyScalar(3) }));
    mouth.position.set(872, ground(870, -60) + 5.5, -60); mouth.rotation.y = -Math.PI / 2; scene.add(mouth);
    pointLight(0xff6a22, 900, 140, new THREE.Vector3(862, ground(860, -60) + 6, -60));
    for (let i = 0; i < 3; i++) { const g = glow(0xff5a1c, 10, 0.6); g.position.set(x + 20 + i * 9, ground(x + 20 + i * 9, z - 30) + 18.5, z - 30); scene.add(g); addEmitter(g.position.clone(), 8, 1); }
  }
  // The High Pass: the Fellhouse on its saddle, and the bridge
  {
    const x = -150, z = -850, y = ground(x, z), parts = [];
    const blk = (dx, dz, w, h, d, ry = 0) => { parts.push(paint(at(new THREE.BoxGeometry(w, h, d).translate(dx, h / 2, dz), x, y - 1, z, ry), '#5e5c58')); const rf = new THREE.BoxGeometry(w * 0.76, w * 0.76, d + 0.8).rotateZ(Math.PI / 4).translate(dx, h, dz); parts.push(paint(at(rf, x, y - 1, z, ry), (px, py, pz, ny) => ny > 0.1 ? C('#d4dde3') : C('#3b3936'))); };
    blk(0, 0, 14, 9, 32, 0.3); blk(16, -6, 9, 7, 14, 0.3); blk(-14, 8, 8, 6, 12, 0.3);
    parts.push(paint(at(new THREE.BoxGeometry(6, 26, 6).translate(6, 13, 14), x, y - 1, z, 0.3), '#55534f'));
    parts.push(paint(at(new THREE.BoxGeometry(70, 0.8, 3.2).translate(0, 0, 0), x - 40, y + 22, z - 60, 0.9), '#3a342e'));
    const m = merged(parts, vc()); m.castShadow = m.receiveShadow = true; scene.add(m);
    const wins = []; for (let i = 0; i < 10; i++) { const wg = new THREE.PlaneGeometry(0.8, 1.4).translate(-6 + i * 1.4, 4, 7.05).rotateY(0); wins.push(paint(at(wg, x, y - 1, z, 0.3 + Math.PI / 2), '#fff')); }
    scene.add(merged(wins, new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.55, 0.25).multiplyScalar(2.2) })));
  }
  // Stillwater: the chapel and its candles
  {
    const x = -300, z = -428, y = ground(x, z), parts = [];
    parts.push(paint(at(new THREE.BoxGeometry(8, 6, 15).translate(0, 3, 0), x, y, z), '#4c4a47'));
    const rf = new THREE.BoxGeometry(6.2, 6.2, 15.8).rotateZ(Math.PI / 4).translate(0, 6, 0); parts.push(paint(at(rf, x, y, z), (px, py, pz, ny) => ny > 0.1 ? C('#d0d9df') : C('#2a2622')));
    parts.push(paint(at(new THREE.ConeGeometry(2, 9, 4).rotateY(Math.PI / 4).translate(0, 14, -6), x, y, z), '#3a3632'));
    parts.push(paint(at(new THREE.BoxGeometry(3, 8, 3).translate(0, 7, -6), x, y, z), '#4c4a47'));
    const m = merged(parts, vc()); m.castShadow = true; scene.add(m);
    const cp = new Float32Array(500 * 3); for (let i = 0; i < 500; i++) { const a = rand() * 6.283, r = 6 + rand() ** 0.7 * 22; cp[i * 3] = x + Math.cos(a) * r; cp[i * 3 + 2] = z + 14 + Math.sin(a) * r * 0.7; cp[i * 3 + 1] = Math.max(ground(cp[i * 3], cp[i * 3 + 2]), 1.0) + 0.15; }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3));
    scene.add(new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.35, map: dot, color: new THREE.Color(1, 0.6, 0.25).multiplyScalar(2.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  }
  { const g = glow(0x3ad6c0, 160, 0.09); g.position.set(crownP[0], ground(crownP[0], crownP[1]) + 10, crownP[1]); scene.add(g); }

  // ---------------------------------------------------------------- Pip and the Kindle
  const pip = (() => {
    const g = new THREE.Group(), mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
    const coatM = mat(0x2b2520), legM = mat(0x1c1a18), leatherM = mat(0x3d3026, { roughness: 0.6 }), scarfM = mat(0x6e2a1a), skinM = mat(0x8a6a58, { roughness: 0.7 });
    const coat = new THREE.Mesh(new THREE.LatheGeometry([[0.05, 0.5], [0.36, 0.52], [0.3, 0.9], [0.22, 1.3], [0.2, 1.42], [0.06, 1.48]].map(([x, y]) => new THREE.Vector2(x, y)), 14), coatM);
    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 14, 1, true).translate(0, 1.38, 0), leatherM);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.05, 6, 14).rotateX(Math.PI / 2).translate(0, 1.47, 0.01), scarfM);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10).translate(0, 1.6, 0.02), skinM);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 10, -Math.PI * 0.85, Math.PI * 1.7, 0, Math.PI * 0.62).translate(0, 1.6, -0.01), coatM);
    hood.material.side = THREE.DoubleSide;
    const legL = new THREE.Group(), legR = new THREE.Group();
    for (const [lg, sx] of [[legL, -0.1], [legR, 0.1]]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.6, 4, 8).translate(0, -0.38, 0), legM); const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.26).translate(0, -0.78, 0.04), leatherM); lg.add(m, boot); lg.position.set(sx, 0.82, 0); }
    const armL = new THREE.Group(), armR = new THREE.Group();
    for (const [ar, sx] of [[armL, -0.24], [armR, 0.24]]) { ar.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8).translate(0, -0.3, 0), coatM)); ar.position.set(sx, 1.4, 0); }
    g.add(coat, mantle, scarf, head, hood, legL, legR, armL, armR);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    // the Kindle: an iron censer on a chain
    const kindle = new THREE.Group(), iron = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.45, metalness: 0.8 });
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 4), iron); const a = i / 6 * 6.283; b.position.set(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1); kindle.add(b); }
    kindle.add(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.1, 6).translate(0, 0.17, 0), iron), new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.04, 6).translate(0, -0.14, 0), iron));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.6, 0.25).multiplyScalar(3) }));
    const kf = flame(0.2, 0.32, 1.4); kf.position.y = -0.1;
    kindle.add(core, kf);
    const kl = new THREE.PointLight(0xff8a3c, 8, 30, 2); kl.castShadow = false; kindle.add(kl);
    const kg = glow(0xff8a3c, 0.9, 0.4); kindle.add(kg);
    const chainGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 10 }, () => new THREE.Vector3()));
    const chain = new THREE.Line(chainGeo, new THREE.LineBasicMaterial({ color: 0x1a1a1a }));
    chain.frustumCulled = false;
    scene.add(g, kindle, chain);
    return { g, legL, legR, armL, armR, kindle, kl, kg, chain, pos: new THREE.Vector3(), vel: new THREE.Vector3(), face: Math.PI, kv: new THREE.Vector3(), walk: 0 };
  })();

  // ---------------------------------------------------------------- the Hushed
  const huskGeo = {
    torso: new THREE.CapsuleGeometry(0.13, 0.55, 4, 8), head: new THREE.SphereGeometry(0.1, 10, 8),
    arm: new THREE.CapsuleGeometry(0.045, 0.62, 4, 6).translate(0, -0.34, 0), leg: new THREE.CapsuleGeometry(0.06, 0.62, 4, 6).translate(0, -0.36, 0)
  };
  const husks = [];
  function makeHusk() {
    const m = new THREE.MeshStandardMaterial({ color: 0x8a96a0, roughness: 0.55, emissive: 0x1f6d80, emissiveIntensity: 0.35 });
    const g = new THREE.Group(), body = new THREE.Group();
    const t = new THREE.Mesh(huskGeo.torso, m); t.position.y = 1.15; t.rotation.x = 0.35;
    const h = new THREE.Mesh(huskGeo.head, m); h.position.set(0, 1.5, 0.2);
    const aL = new THREE.Mesh(huskGeo.arm, m), aR = new THREE.Mesh(huskGeo.arm, m); aL.position.set(-0.19, 1.38, 0.1); aR.position.set(0.19, 1.38, 0.1);
    const lL = new THREE.Mesh(huskGeo.leg, m), lR = new THREE.Mesh(huskGeo.leg, m); lL.position.set(-0.09, 0.8, 0); lR.position.set(0.09, 0.8, 0);
    body.add(t, h, aL, aR, lL, lR); g.add(body);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(g);
    return { g, body, aL, aR, lL, lR, m, st: 'stalk', t: 0, cd: 3 + rand() * 5, ph: rand() * 6, orbit: rand() < 0.5 ? 1 : -1, pos: g.position };
  }
  function spawnHusk(h) {
    for (let k = 0; k < 14; k++) {
      const a = rand() * 6.283, r = 26 + rand() * 30, x = pip.pos.x + Math.cos(a) * r, z = pip.pos.z + Math.sin(a) * r;
      if (Math.hypot(x, z) < 112 || !walkable(x, z)) continue;
      h.pos.set(x, ground(x, z), z); h.st = 'stalk'; h.t = 0; h.g.visible = true; h.g.scale.setScalar(1); h.body.rotation.set(0, 0, 0);
      h.m.color.set(0x8a96a0); h.m.emissive.set(0x1f6d80); h.m.emissiveIntensity = 0.35;
      return true;
    }
    h.g.visible = false; h.st = 'gone'; h.t = 2; return false;
  }

  // ---------------------------------------------------------------- state
  const S = {
    hush: 2, hushV: 2, people: D.population.start, warmth: 100, fuel: 100, health: 100, flare: 0, view: 'walk',
    lit: { pines: false, strand: false, deepmine: false, pass: false }, ...(opt.state || {})
  };
  S.hushV = S.hush;
  const keys = new Set();
  let walkTo = null, tween = null, orbit = null, lastAct = performance.now(), msg = '', msgT = 0, night = null;
  const camYP = { yaw: Math.PI, pitch: 0.12 };
  function walkable(x, z) {
    if (Math.abs(x) > 1700 || z < -1900 || z > 1500) return false;
    const y = ground(x, z), basin = Math.hypot(x + 720, z - 120) < 320;
    if (y < (basin ? -2.3 : -0.9)) return false;
    const sl = Math.hypot(ground(x + 1, z) - ground(x - 1, z), ground(x, z + 1) - ground(x, z - 1)) / 2;
    return sl < 1.15;
  }
  pip.pos.set(0, ground(0, 70), 70);
  pip.kv.set(0.3, pip.pos.y + 0.3, 70);

  // ---------------------------------------------------------------- HUD
  const hud = document.createElement('div');
  hud.className = 'hud';
  hud.innerHTML = `<div class="hud-top"><b data-k="where">Lowhearth</b><span data-k="hush"></span></div>
    <div class="hud-bars"><label>Warmth<i><s data-k="warmth"></s></i></label><label>Fuel<i><s data-k="fuel"></s></i></label><label>Health<i><s data-k="health"></s></i></label></div>
    <div class="hud-people"><b data-k="people">200</b> in Lowhearth</div>
    <div class="hud-msg" data-k="msg" role="status" aria-live="polite"></div>
    <div class="hud-act"><button type="button" data-a="flare">Flare <kbd>Space</kbd></button><button type="button" data-a="finish" disabled>Finish <kbd>F</kbd></button><button type="button" data-a="warm" disabled>Warm back <kbd>E</kbd></button></div>
    <div class="hud-labels"></div><div class="hud-hint">Click the valley, then <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> to walk, <kbd>Shift</kbd> to run, drag to look, or tap the ground to walk there.</div>`;
  host.appendChild(hud);
  const hk = k => hud.querySelector(`[data-k="${k}"]`), ha = a => hud.querySelector(`[data-a="${a}"]`);
  const labels = D.regions.map(r => { const s = document.createElement('span'); s.textContent = r.name; hud.querySelector('.hud-labels').appendChild(s); return { r, s, y: r.id === 'crown' ? 700 : r.id === 'pass' ? 300 : 60 }; });
  const say = (t, s = 3) => { msg = t; msgT = s; };

  // ---------------------------------------------------------------- post-processing
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.55, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
      float r(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 p = vUv - 0.5; c.rgb *= 1.0 - dot(p, p) * 0.9;
        float l = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = mix(c.rgb, c.rgb * vec3(0.92, 0.98, 1.08), 1.0 - smoothstep(0.0, 0.35, l));
        c.rgb += (r(vUv * 1000.0 + uTime) - 0.5) * 0.03; gl_FragColor = c; }`
  });
  composer.addPass(grade);
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); composer.setSize(w, h); composer.setPixelRatio(pr);
    camera.aspect = w / h;
    // narrow screens: widen the vertical field so the valley still fits side to side
    camera.fov = clamp(2 * Math.atan(Math.tan(26 * Math.PI / 180) * (16 / 9) / camera.aspect) * 180 / Math.PI, 52, 78);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  // ---------------------------------------------------------------- views
  const VIEWS = {
    valley: { pos: [380, 560, 780], at: [-80, 40, -320], label: 'The Northfells' },
    lowhearth: { pos: [70, 38, 150], at: [0, 6, 0] },
    pines: { pos: [-682, 5, 116], at: [-701, 8, 93] },
    strand: { pos: [390, 26, 1000], at: [90, 8, 935] },
    deepmine: { pos: [640, 60, 50], at: [870, 30, -60] },
    pass: { pos: [-92, 24, -790], at: [-152, 7, -852], rel: true },
    stillwater: { pos: [-190, 34, -190], at: [-300, 4, -360] },
    crown: { pos: [250, 140, -1060], at: [480, 40, -1380], rel: true },
    night: { pos: [40, 1250, 620], at: [0, 0, -260] }
  };
  const ENTRY = { lowhearth: [0, 70], pines: [-610, 150], strand: [40, 820], deepmine: [780, -40], pass: [-130, -820], stillwater: [-250, -250], crown: [400, -1300] };
  function view(id, now = false) {
    if (id === 'walk') { S.view = 'walk'; tween = null; orbit = null; cvs.focus({ preventScroll: true }); notify(); return; }
    const v = VIEWS[id]; if (!v) return;
    S.view = id; walkTo = null;
    const from = { pos: camera.position.clone(), at: camLook.clone() }, to = { pos: new THREE.Vector3(...v.pos), at: new THREE.Vector3(...v.at) };
    if (v.rel) { to.pos.y += ground(to.pos.x, to.pos.z); to.at.y += ground(to.at.x, to.at.z); }
    if (id !== 'valley' && id !== 'night') { to.pos.y = Math.max(to.pos.y, ground(to.pos.x, to.pos.z) + 20); }
    const off = to.pos.clone().sub(to.at);
    orbit = { at: to.at, r: off.length(), yaw: Math.atan2(off.x, off.z), pitch: Math.asin(off.y / off.length()), auto: id === 'valley' };
    tween = (reduce.matches || now) ? null : { from, to, t: 0, dur: 2.6 };
    if (!tween) { camera.position.copy(to.pos); camLook.copy(to.at); camera.lookAt(camLook); }
    notify();
  }
  function travel(id) { const e = ENTRY[id]; if (!e) return; pip.pos.set(e[0], ground(e[0], e[1]), e[1]); pip.kv.set(e[0], pip.pos.y + 0.6, e[1]); camYP.yaw = Math.atan2(R(id).pos[0] - e[0], R(id).pos[1] - e[1]); view('walk'); say(`You walk into ${R(id).name}.`); }
  const camLook = new THREE.Vector3(0, 4, 0);

  // ---------------------------------------------------------------- input
  const onKey = e => {
    if (document.activeElement !== cvs) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', ' ', 'f', 'e'].includes(k)) e.preventDefault();
    if (e.type === 'keydown') {
      if (S.view !== 'walk' && 'wasd'.includes(k) && k.length === 1) view('walk');
      if (k === ' ' && !e.repeat) act('flare'); if (k === 'f') act('finish'); if (k === 'e') act('warm');
      keys.add(k); walkTo = null;
    } else keys.delete(k);
    lastAct = performance.now();
  };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  cvs.addEventListener('blur', () => keys.clear());
  let drag = null;
  cvs.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, id: e.pointerId }; cvs.setPointerCapture(e.pointerId); lastAct = performance.now(); if (orbit) orbit.auto = false; });
  cvs.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    if (S.view === 'walk') { camYP.yaw -= dx * 0.005; camYP.pitch = clamp(camYP.pitch + dy * 0.004, -0.35, 0.75); }
    else if (orbit && !tween) { orbit.yaw -= dx * 0.005; orbit.pitch = clamp(orbit.pitch + dy * 0.004, 0.03, 1.35); }
    lastAct = performance.now();
  });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  cvs.addEventListener('pointerup', e => {
    const d = drag; drag = null; if (!d || d.moved > 8 || performance.now() - d.t > 450) return;
    const b = cvs.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(terrain)[0];
    if (!hit) return;
    if (S.view !== 'walk') { if (hit.distance < 1600 && walkable(hit.point.x, hit.point.z)) { pip.pos.set(hit.point.x, hit.point.y, hit.point.z); pip.kv.set(hit.point.x, hit.point.y + 0.6, hit.point.z); view('walk'); say('Pip sets out from here.'); } return; }
    if (walkable(hit.point.x, hit.point.z) && hit.distance < 220) walkTo = hit.point.clone();
  });
  hud.querySelector('.hud-act').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { act(b.dataset.a); cvs.focus({ preventScroll: true }); } });

  // ---------------------------------------------------------------- the rules (numbers from data.js meters)
  const MT = D.meters;
  const lightR = () => S.flare > 0 ? 14 : 3.5 + 4.5 * (S.fuel / 100);
  const warmAt = (x, z) => fires.some(f => Math.hypot(x - f.x, z - f.z) < f.r) || Object.values(shrines).some(s => s.lit && Math.hypot(x - s.x, z - s.z) < 40);
  function nearestBroken() { let best = null, bd = 9; for (const h of husks) if (h.st === 'broken') { const d = h.pos.distanceTo(pip.pos); if (d < bd) { bd = d; best = h; } } return best; }
  function act(a) {
    lastAct = performance.now();
    if (S.view !== 'walk') view('walk');
    if (a === 'flare') {
      if (S.fuel < MT.fuel.flare) return say('Not enough fuel to flare. Kill for fuel, or stand by a fire.');
      S.fuel -= MT.fuel.flare; S.flare = 0.9; for (let i = 0; i < 40; i++) spark(pip.em, true);
      let n = 0; for (const h of husks) if ((h.st === 'stalk' || h.st === 'lunge') && h.pos.distanceTo(pip.pos) < 14) { h.st = 'broken'; h.t = 7; n++; }
      say(n ? `${n} Broken. Finish for fuel (F) or warm them back (E, ${MT.fuel.mercy} fuel).` : 'The flare finds nothing. Fuel spent.');
    }
    const h = nearestBroken();
    if (a === 'finish' && h) { h.st = 'dying'; h.t = 1.1; S.fuel = Math.min(100, S.fuel + MT.fuel.killHushed); for (let i = 0; i < 30; i++) { emitters[pip.em].pos.copy(h.pos); spark(pip.em, true); } say(`It exhales the warmth it stole. +${MT.fuel.killHushed} fuel.`); }
    if (a === 'warm' && h) {
      if (S.fuel < MT.fuel.mercy) return say(`Warming one back takes ${MT.fuel.mercy} fuel. You have ${Math.floor(S.fuel)}.`);
      S.fuel -= MT.fuel.mercy; h.st = 'warmed'; h.t = 0; h.m.color.set(0x5b4330); h.m.emissive.set(0x000000); h.body.rotation.x = 0;
      say('Frost runs off them like water. They know their own name again, and start for home.', 4);
    }
  }
  function notify() { host.dispatchEvent(new CustomEvent('lhworld', { detail: state() })); }
  function state() { return { hush: S.hush, lit: { ...S.lit }, people: S.people, view: S.view }; }
  function setHush(n) { S.hush = clamp(n | 0, 0, 3); const want = [0, 5, 9, 14][S.hush]; while (husks.length < want) { const h = makeHusk(); husks.push(h); spawnHusk(h); } husks.forEach((h, i) => { if (i >= want) { h.g.visible = false; h.st = 'off'; } else if (h.st === 'off') spawnHusk(h); }); notify(); }
  function setLit(id, on) { const s = shrines[id]; if (!s) return; s.lit = !!on; S.lit[id] = s.lit; if (reduce.matches) s.k = s.lit ? 1 : 0; notify(); }
  function playNight() {
    if (night) return;
    for (const id in shrines) { shrines[id].lit = true; shrines[id].k = 1; S.lit[id] = true; }
    setHush(0); view('night'); night = { t: 0, order: ['pines', 'strand', 'deepmine', 'pass'], done: 0 };
    say('The Turning festival. Four Hearthfires on the mountains…', 4); notify();
  }
  pip.em = addEmitter(new THREE.Vector3(), 0, 0.3);
  const kindleEm = addEmitter(new THREE.Vector3(), 10, 0.08);

  // ---------------------------------------------------------------- the frame
  let last = performance.now(), visible = true, frames = 0, slow = 0, time = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(host);
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), tmp = new THREE.Vector3();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    const busy = keys.size || drag || walkTo || tween || S.flare > 0 || night || husks.some(h => h.st === 'broken' || h.st === 'dying' || h.st === 'warmed' || h.st === 'lunge') || now - lastAct < 1500;
    if (reduce.matches && !busy && frames > 2) return;     // reduced motion: hold a still frame until you act
    update(dt);
    composer.render(dt);
    frames++;
    // keep it smooth on slower machines
    if (dt > 0.045) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 40 && pr > 0.6) { pr -= 0.25; renderer.setPixelRatio(pr); resize(); slow = 0; }
    if (frames === 2) host.classList.add('ready');
  }
  function update(dt) {
    if (!reduce.matches) time += dt;
    skyU.uTime.value = time; grade.uniforms.uTime.value = time;

    // night of the fires: the four go out one by one
    if (night) {
      night.t += dt;
      const due = Math.floor((night.t - 2.2) / 1.5);
      while (night.done <= due && night.done < 4) { const id = night.order[night.done++]; shrines[id].lit = false; S.lit[id] = false; if (reduce.matches) shrines[id].k = 0; say(`${R(id).name}: gone dark.`, 1.6); notify(); }
      if (night.done === 4 && night.t > 9) { night = null; setHush(2); say('“Keeper. What do we do?”', 4); }
    }
    S.hushV += (S.hush - S.hushV) * Math.min(1, dt * (reduce.matches ? 60 : 1.2));
    const hv = S.hushV;
    // atmosphere follows the Hush level, and thins as the camera climbs above it
    const fogBase = [0.00045, 0.00075, 0.0011, 0.0016];
    const fb = lerp(fogBase[Math.floor(hv)], fogBase[Math.min(3, Math.floor(hv) + 1)], hv % 1);
    scene.fog.density = fb * lerp(1, 0.28, sstep(60, 900, camera.position.y));
    scene.fog.color.set(0x0f1c26).lerp(C('#121a1d'), hv / 3);
    skyU.uHorizon.value.copy(scene.fog.color).multiplyScalar(1.25);
    skyU.uStars.value = 1 - hv / 3.6;
    hemi.intensity = 1.0 - hv * 0.1; moon.intensity = 1.0 - hv * 0.12;
    hushPuffs.forEach((p, i) => { p.material.opacity = clamp(hv - 0.6 - (i % 4) * 0.5, 0, 1) * 0.5; p.userData.a += p.userData.sp * dt; p.position.x = Math.cos(p.userData.a) * p.userData.r; p.position.z = Math.sin(p.userData.a) * p.userData.r; });
    snowMat.opacity = 0.35 + hv * 0.2;
    // shrines and the thaw
    let thawing = false;
    Object.values(shrines).forEach((s, i) => {
      const tgt = s.lit ? 1 : 0; if (Math.abs(s.k - tgt) > 0.001) { s.k += Math.sign(tgt - s.k) * Math.min(Math.abs(tgt - s.k), dt / (s.lit ? 2.5 : 0.8)); thawing = true; }
      const fl = s.k * (0.9 + 0.1 * Math.sin(time * 9 + i));
      s.f.userData.mat.uniforms.uPower.value = s.k * 1.5; s.f.scale.setScalar(0.3 + 0.7 * s.k); s.g.material.opacity = s.k * 0.85; s.l.intensity = 5000 * fl;
      thawU.value[i].set(s.x, s.z, 420, s.k);
    });
    if (thawing) {
      const tc = new THREE.Color(), snowy = C('#ffffff'), green = new THREE.Color(0.55, 0.72, 0.5);
      trees.forEach(([x, , z], i) => { let k = 0; for (const u of thawU.value) k = Math.max(k, u.w * (1 - sstep(u.z * 0.5, u.z, Math.hypot(x - u.x, z - u.y)))); treeMesh.setColorAt(i, tc.copy(snowy).lerp(green, k)); });
      treeMesh.instanceColor.needsUpdate = true;
    }
    // village growth: lit windows and the crowd
    const grow = clamp((S.people - 200) / 300, 0, 1);
    village.winMesh.geometry.setDrawRange(0, Math.floor(village.winMesh.userData.total * (0.45 + 0.55 * grow)) * 6);
    village.crowd.count = clamp(Math.round(S.people * 0.5), 0, 260);

    // Pip
    if (S.view === 'walk' && !night) {
      let mx = 0, mz = 0;
      if (keys.has('w') || keys.has('arrowup')) mz += 1; if (keys.has('s') || keys.has('arrowdown')) mz -= 1;
      if (keys.has('a') || keys.has('arrowleft')) mx -= 1; if (keys.has('d') || keys.has('arrowright')) mx += 1;
      fwd.set(Math.sin(camYP.yaw), 0, Math.cos(camYP.yaw)); right.set(-Math.cos(camYP.yaw), 0, Math.sin(camYP.yaw));
      let dir = tmp.set(0, 0, 0).addScaledVector(fwd, mz).addScaledVector(right, mx);
      let speed = keys.has('shift') ? 6.5 : 3.2;
      if (walkTo && dir.lengthSq() === 0) { dir.set(walkTo.x - pip.pos.x, 0, walkTo.z - pip.pos.z); if (dir.length() < 0.6) walkTo = null; speed = 4.6; }
      if (dir.lengthSq() > 0) {
        dir.normalize();
        const nx = pip.pos.x + dir.x * speed * dt, nz = pip.pos.z + dir.z * speed * dt;
        if (walkable(nx, nz)) { pip.pos.x = nx; pip.pos.z = nz; } else if (walkable(nx, pip.pos.z)) pip.pos.x = nx; else if (walkable(pip.pos.x, nz)) pip.pos.z = nz; else walkTo = null;
        const want = Math.atan2(dir.x, dir.z); let d = want - pip.face; d = Math.atan2(Math.sin(d), Math.cos(d)); pip.face += d * Math.min(1, dt * 10);
        pip.walk += dt * speed * 2.1;
        if (!keys.size && walkTo) camYP.yaw += Math.atan2(Math.sin(pip.face - camYP.yaw), Math.cos(pip.face - camYP.yaw)) * dt * 1.5;
      } else pip.walk *= 0.9;
      pip.pos.y = ground(pip.pos.x, pip.pos.z);
    }
    const moving = Math.abs(Math.sin(pip.walk)) > 0.02 || keys.size || walkTo;
    const sw = moving ? Math.sin(pip.walk) : 0;
    pip.g.position.copy(pip.pos); pip.g.position.y += moving ? Math.abs(Math.cos(pip.walk)) * 0.04 : 0;
    pip.g.rotation.y = pip.face;
    pip.legL.rotation.x = sw * 0.55; pip.legR.rotation.x = -sw * 0.55; pip.armL.rotation.x = -sw * 0.45; pip.armR.rotation.x = 0.35 + sw * 0.15; pip.armR.rotation.z = 0.12;
    // the Kindle swings on its chain from Pip's right hand
    const hand = tmp.set(0.3, 1.02, 0.2).applyAxisAngle(up, pip.face).add(pip.pos), L = 0.62;
    const kp = pip.kindle.position;
    pip.kv.y -= 9.8 * dt; pip.kv.multiplyScalar(Math.pow(0.4, dt));
    kp.addScaledVector(pip.kv, dt);
    const off = kp.clone().sub(hand); if (off.length() > L) { off.setLength(L); const np = hand.clone().add(off); pip.kv.add(np.clone().sub(kp).divideScalar(Math.max(dt, 1e-3)).multiplyScalar(0.5)); kp.copy(np); }
    if (kp.y < pip.pos.y + 0.12) kp.y = pip.pos.y + 0.12;
    const cp = pip.chain.geometry.attributes.position; for (let i = 0; i < 10; i++) { const t = i / 9; cp.setXYZ(i, lerp(hand.x, kp.x, t), lerp(hand.y, kp.y, t) - Math.sin(t * Math.PI) * 0.04, lerp(hand.z, kp.z, t)); } cp.needsUpdate = true;
    const flick = reduce.matches ? 1 : 0.85 + 0.15 * Math.sin(time * 23) * Math.sin(time * 7.3);
    S.flare = Math.max(0, S.flare - dt);
    pip.kl.intensity = (S.flare > 0 ? 45 : 3 + 8 * S.fuel / 100) * flick; pip.kl.distance = S.flare > 0 ? 50 : 30;
    pip.kg.material.opacity = 0.25 + 0.25 * (S.fuel / 100) + (S.flare > 0 ? 0.3 : 0); pip.kg.scale.setScalar(S.flare > 0 ? 3.5 : 0.9);
    emitters[kindleEm].pos.copy(kp); emitters[pip.em].pos.copy(kp);

    // meters
    const warm = warmAt(pip.pos.x, pip.pos.z);
    if (S.view === 'walk' && !night) {
      if (warm) { S.warmth = Math.min(MT.warmth.max, S.warmth + MT.warmth.byFire * dt); S.fuel = Math.min(100, S.fuel + 2 * dt); }
      else S.warmth = Math.max(0, S.warmth - MT.warmth.drain[Math.round(hv)] * dt);
      if (S.warmth <= 0) S.health -= MT.warmth.emptyHurts * dt; else if (warm) S.health = Math.min(100, S.health + 4 * dt);
      if (S.health <= 0) { S.health = 100; S.warmth = 100; S.fuel = 60; pip.pos.set(0, ground(0, -16), -16); pip.kv.set(0, pip.pos.y + 1, -16); camYP.yaw = 0; say('You wake by the Great Hall hearth. Ida is watching you.', 4); }
    }

    // the Hushed
    const rL = lightR();
    for (const h of husks) {
      if (h.st === 'off') continue;
      if (h.st === 'gone') { h.t -= dt; if (h.t <= 0 && pip.pos.length() > 100) spawnHusk(h); continue; }
      const toP = tmp.set(pip.pos.x - h.pos.x, 0, pip.pos.z - h.pos.z), d = toP.length(); toP.normalize();
      h.ph += dt * (h.st === 'lunge' ? 9 : 3);
      let vx = 0, vz = 0;
      if (h.st === 'stalk') {
        if (d > 95) { h.st = 'gone'; h.g.visible = false; h.t = 1; continue; }
        const ring = rL + 1.4;
        if (d > ring + 0.5) { const sp = d > 20 ? 2.4 : 1.3; vx = toP.x * sp; vz = toP.z * sp; }
        else if (d < ring - 0.5) { vx = -toP.x * 1.8; vz = -toP.z * 1.8; }
        vx += -toP.z * h.orbit * 0.7; vz += toP.x * h.orbit * 0.7;
        h.cd -= dt;
        if (h.cd <= 0 && d < ring + 3 && S.view === 'walk') { h.st = 'lunge'; h.t = 0.9; }
      } else if (h.st === 'lunge') {
        vx = toP.x * 6.5; vz = toP.z * 6.5; h.t -= dt;
        if (d < 1.1) { S.warmth = Math.max(0, S.warmth - 15); S.health -= 8; say('A Husk’s grip: cold to the bone. −15 warmth.', 2); h.st = 'stalk'; h.cd = 4 + rand() * 5; vx = -toP.x * 30; vz = -toP.z * 30; }
        else if (h.t <= 0) { h.st = 'stalk'; h.cd = 3 + rand() * 4; }
      } else if (h.st === 'broken') {
        h.t -= dt; h.m.emissive.setRGB(1, 0.35, 0.08); h.m.emissiveIntensity = 0.6 + 0.4 * Math.sin(time * 8);
        h.body.rotation.x = lerp(h.body.rotation.x, 0.7, dt * 5); h.g.scale.y = lerp(h.g.scale.y, 0.72, dt * 5);
        if (h.t <= 0) { h.st = 'stalk'; h.cd = 2; h.m.emissive.set(0x1f6d80); h.m.emissiveIntensity = 0.35; h.body.rotation.x = 0; h.g.scale.setScalar(1); say('It shakes off the fire and rises.', 2); }
      } else if (h.st === 'dying') {
        h.t -= dt; h.g.scale.setScalar(Math.max(0.01, h.t / 1.1)); h.m.emissive.setRGB(1, 0.4, 0.1);
        if (h.t <= 0) { h.st = 'gone'; h.g.visible = false; h.t = 4 + rand() * 4; }
      } else if (h.st === 'warmed') {
        const gx = 0 - h.pos.x, gz = 92 - h.pos.z, gd = Math.hypot(gx, gz);
        h.g.scale.y = lerp(h.g.scale.y, 1, dt * 3);
        vx = gx / gd * 1.5; vz = gz / gd * 1.5;
        if (gd < 4 || Math.hypot(h.pos.x, h.pos.z) < 96) { S.people++; notify(); h.st = 'gone'; h.g.visible = false; h.t = 5 + rand() * 4; say(`They reach the gate. ${S.people} in Lowhearth.`, 3); }
      }
      if (vx || vz) {
        for (const o of husks) if (o !== h && o.g.visible) { const ox = h.pos.x - o.pos.x, oz = h.pos.z - o.pos.z, od = Math.hypot(ox, oz); if (od < 1.2 && od > 0) { vx += ox / od * 1.5; vz += oz / od * 1.5; } }
        const nx = h.pos.x + vx * dt, nz = h.pos.z + vz * dt;
        if (h.st === 'warmed' || (Math.hypot(nx, nz) > 100 && walkable(nx, nz))) { h.pos.x = nx; h.pos.z = nz; }
        h.g.rotation.y = h.st === 'warmed' ? Math.atan2(vx, vz) : Math.atan2(toP.x, toP.z);
      }
      h.pos.y = ground(h.pos.x, h.pos.z);
      if (h.st !== 'broken' && h.st !== 'dying') {
        const s = Math.sin(h.ph); h.lL.rotation.x = s * 0.5; h.lR.rotation.x = -s * 0.5;
        const reach = h.st === 'lunge' ? -1.4 : h.st === 'warmed' ? 0 : -0.7;
        h.aL.rotation.x = reach + s * 0.2; h.aR.rotation.x = reach - s * 0.2; h.body.rotation.z = h.st === 'warmed' ? 0 : Math.sin(h.ph * 0.5) * 0.12;
      }
    }

    // embers
    for (const [i, e] of emitters.entries()) { if (!e.rate) continue; e.acc += e.rate * e.power() * dt * (reduce.matches ? 0 : 1); while (e.acc > 1) { e.acc--; spark(i, false); } }
    for (let k = 0; k < EMB; k++) {
      if (eLife[k] <= 0) { eCol[k * 3] = eCol[k * 3 + 1] = eCol[k * 3 + 2] = 0; continue; }
      eLife[k] -= dt; eVel[k * 3 + 1] -= 0.25 * dt;
      ePos[k * 3] += (eVel[k * 3] + Math.sin(time * 2 + k) * 0.3) * dt; ePos[k * 3 + 1] += eVel[k * 3 + 1] * dt; ePos[k * 3 + 2] += eVel[k * 3 + 2] * dt;
      const a = clamp(eLife[k], 0, 1); eCol[k * 3] = 3 * a; eCol[k * 3 + 1] = 1.1 * a; eCol[k * 3 + 2] = 0.25 * a;
    }
    emberGeo.attributes.position.needsUpdate = true; emberGeo.attributes.color.needsUpdate = true;
    // snow drifts around the camera
    if (!reduce.matches) for (let i = 0; i < SN; i++) {
      snowPos[i * 3 + 1] -= (1.1 + (i % 7) * 0.12) * dt; snowPos[i * 3] += (0.6 + Math.sin(time * 0.4 + i) * 0.3) * dt;
      if (snowPos[i * 3 + 1] < 0) snowPos[i * 3 + 1] += BOX[1]; if (snowPos[i * 3] > BOX[0] / 2) snowPos[i * 3] -= BOX[0];
    }
    snowGeo.attributes.position.needsUpdate = true;

    // camera
    if (tween) {
      tween.t += dt / tween.dur; const e = ease(Math.min(1, tween.t));
      camera.position.lerpVectors(tween.from.pos, tween.to.pos, e); camLook.lerpVectors(tween.from.at, tween.to.at, e);
      camera.position.y += Math.sin(e * Math.PI) * Math.min(300, tween.from.pos.distanceTo(tween.to.pos) * 0.25);
      if (tween.t >= 1) tween = null;
    } else if (S.view === 'walk') {
      fwd.set(Math.sin(camYP.yaw), 0, Math.cos(camYP.yaw)); right.set(-Math.cos(camYP.yaw), 0, Math.sin(camYP.yaw));
      const piv = pip.pos.clone().add(new THREE.Vector3(0, 1.55, 0)), dist = 3.9;
      const want = piv.clone().addScaledVector(fwd, -dist * Math.cos(camYP.pitch)).add(new THREE.Vector3(0, dist * Math.sin(camYP.pitch) + 0.25, 0)).addScaledVector(right, 0.75);
      want.y = Math.max(want.y, ground(want.x, want.z) + 0.7);
      camera.position.lerp(want, reduce.matches ? 1 : Math.min(1, dt * 8));
      camLook.lerp(piv.clone().addScaledVector(right, 0.75).addScaledVector(fwd, 6).add(new THREE.Vector3(0, -Math.sin(camYP.pitch) * 3, 0)), reduce.matches ? 1 : Math.min(1, dt * 8));
    } else if (orbit) {
      if (orbit.auto && !reduce.matches) orbit.yaw += dt * 0.03;
      camera.position.set(orbit.at.x + Math.sin(orbit.yaw) * Math.cos(orbit.pitch) * orbit.r, orbit.at.y + Math.sin(orbit.pitch) * orbit.r, orbit.at.z + Math.cos(orbit.yaw) * Math.cos(orbit.pitch) * orbit.r);
      camera.position.y = Math.max(camera.position.y, ground(camera.position.x, camera.position.z) + 8);
      camLook.copy(orbit.at);
    }
    camera.lookAt(camLook);
    sky.position.copy(camera.position);
    mirror.visible = Math.hypot(camera.position.x + 720, camera.position.z - 120) < 520 && camera.position.y < 160;
    flood.visible = !mirror.visible;
    snow.position.set(camera.position.x - BOX[0] / 2 + BOX[0] / 2, camera.position.y - 14, camera.position.z);
    const focus = S.view === 'walk' ? pip.pos : camLook;
    moon.target.position.copy(focus); moon.position.copy(focus).addScaledVector(moonDir, 600);
    const sc = S.view === 'walk' ? 70 : 260; Object.assign(moon.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc }); moon.shadow.camera.updateProjectionMatrix();

    // HUD
    let where = 'The Northfells';
    if (Math.hypot(focus.x, focus.z) < 170) where = 'Lowhearth';
    else for (const r of D.regions) if (r.id !== 'lowhearth' && Math.hypot(focus.x - r.pos[0], focus.z - r.pos[1]) < 360) where = r.name;
    hk('where').textContent = S.view === 'valley' || S.view === 'night' ? 'The Northfells' : where;
    hk('hush').textContent = ` · Hush ${S.hush}${warm && S.view === 'walk' ? ' · by the fire' : ''}`;
    hk('warmth').style.width = S.warmth + '%'; hk('fuel').style.width = S.fuel + '%'; hk('health').style.width = Math.max(0, S.health) + '%';
    hk('people').textContent = S.people;
    msgT -= dt; hk('msg').textContent = msgT > 0 ? msg : '';
    const nb = nearestBroken(); ha('finish').disabled = !nb; ha('warm').disabled = !nb || S.fuel < MT.fuel.mercy; ha('flare').disabled = S.fuel < MT.fuel.flare;
    hud.classList.toggle('walking', S.view === 'walk');
    const allL = S.view === 'valley' || S.view === 'night', W = host.clientWidth, Hh = host.clientHeight;
    for (const l of labels) {
      const showL = allL || S.view === l.r.id;
      tmp.set(l.r.pos[0], ground(l.r.pos[0], l.r.pos[1]) + l.y, l.r.pos[1]).project(camera);
      const vis = showL && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      l.s.style.display = vis ? '' : 'none';
      if (vis) l.s.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * W}px, ${(-tmp.y * 0.5 + 0.5) * Hh}px) translate(-50%, -100%)`;
    }

  }
  let raf = requestAnimationFrame(frame);
  setHush(S.hush);
  for (const id in S.lit) if (S.lit[id]) { shrines[id].lit = true; shrines[id].k = 1; }
  camera.position.set(0, 60, 160); camLook.set(0, 2, 60);
  // advance(seconds) runs the rules without drawing: used by the page's own checks
  const api = { setHush, setLit, night: playNight, view, travel, state, act, advance(sec) { for (let t = 0; t < sec; t += 0.05) update(0.05); }, get ready() { return frames > 1; }, get meters() { return { warmth: S.warmth, fuel: S.fuel, health: S.health, people: S.people, husks: husks.map(h => h.st) }; } };
  return api;
}
