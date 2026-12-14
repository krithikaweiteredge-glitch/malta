/* The opening: a wedding ceremony on a limestone terrace above the Grand Harbour, built in 3D the way the real
   Malta weddings look. A round arch covered in roses and eucalyptus, rows of white chiavari chairs, petals on the
   aisle, a Maltese balustrade and the open sea, under a real photographed Mediterranean sky (a CC0 HDRI from Poly Haven) that also lights the scene.
   Roses are modelled petal by petal (cupped, curled, darker at the heart) so they read as flowers, not balls.
   setProgress(0…1) moves the camera along its path; below 0 it stands further back for the opening drift. */
import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Opening = {
  ready: Promise<void>;
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  setActive: (on: boolean) => void;
};

/* ---------- small helpers ---------- */
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* A canvas texture drawn by a function */
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/* ---------- a rose, petal by petal ---------- */
function petal(w: number, h: number, cup: number, flare: number, shade: number, sx = 7, sy = 9) {
  const g = new THREE.PlaneGeometry(1, 1, sx, sy);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5;                                  // u across, v base → tip
    const width = Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * v)), 0.7) * (0.45 + 0.55 * v) + 0.06;
    const x = (u - 0.5) * w * width;
    const nx = x / (w * 0.5);
    const z = cup * nx * nx * h * 0.32                                                 // the sides cup inwards
      - flare * Math.pow(v, 3) * h * 0.42                                              // the lip rolls back
      + Math.sin(u * Math.PI * 3 + v * 4) * 0.012 * h;                                 // a little ripple
    p.setXYZ(i, x, v * h, z);
    const c = shade * (0.74 + 0.26 * Math.pow(v, 0.6)) * (0.94 + 0.06 * (1 - Math.abs(nx)));
    col.push(c, c, c);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function roseGeometry(n = 30, sx = 7, sy = 9) {
  const parts: THREE.BufferGeometry[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const h = 0.42 + 0.58 * t, w = h * (0.95 + 0.5 * t);
    const g = petal(w, h, 1.7 - 0.8 * t, 0.1 + 0.7 * t * t, 0.86 + 0.14 * t, sx, sy);
    const m = new THREE.Matrix4()
      .multiply(new THREE.Matrix4().makeRotationY(i * golden))
      .multiply(new THREE.Matrix4().makeTranslation(0, -0.14 * t, -(0.02 + 0.17 * t)))
      .multiply(new THREE.Matrix4().makeRotationX(-(0.06 + 0.82 * Math.pow(t, 1.8))));
    g.applyMatrix4(m);
    parts.push(g);
  }
  const rose = mergeGeometries(parts)!;
  rose.computeVertexNormals();
  rose.scale(0.5, 0.5, 0.5);   // about one unit across
  return rose;
}
/* a small open blossom: four papery petals, like bougainvillea */
function blossomGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const g = petal(0.9, 1, 0.5, 0.15, 0.95, 2, 3);
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(i * Math.PI / 2 + 0.3).multiply(new THREE.Matrix4().makeRotationX(-1.15)));
    parts.push(g);
  }
  const b = mergeGeometries(parts)!; b.computeVertexNormals();
  return b;
}
/* wisteria: a hanging raceme of small florets, wide at the top and tapering down (one unit long, pointing down) */
function racemeGeometry() {
  // dozens of small pea-shaped florets in a spiral, packed full at the top and tapering to buds at the tip
  const parts: THREE.BufferGeometry[] = [];
  const n = 56;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1), r = 0.05 * Math.pow(1 - t, 0.8) + 0.008;
    for (let j = 0; j < 3; j++) {
      const a = k * 2.4 + j * 2.1 + rnd(-0.3, 0.3);
      const g = petal(1, 1, 1.6, 0.5, 0.78 + 0.22 * (1 - t) * rnd(0.85, 1), 3, 3);
      const sc = 0.032 * (1 - 0.55 * t) * rnd(0.85, 1.15);
      g.applyMatrix4(new THREE.Matrix4().makeTranslation(Math.cos(a) * r, -t + rnd(-0.006, 0.006), Math.sin(a) * r)
        .multiply(new THREE.Matrix4().makeRotationY(-a + Math.PI / 2))
        .multiply(new THREE.Matrix4().makeRotationX(0.5 + rnd(-0.3, 0.3)))
        .multiply(new THREE.Matrix4().makeScale(sc, sc, sc)));
      parts.push(g);
    }
  }
  const g = mergeGeometries(parts)!; g.computeVertexNormals();
  return g;
}
/* a leaf: pointed, folded along its midrib, gently bent */
function leafGeometry() {
  const g = new THREE.PlaneGeometry(1, 1, 4, 8);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5;
    const width = Math.pow(Math.sin(Math.PI * v), 0.85) * 0.42;
    const x = (u - 0.5) * width;
    p.setXYZ(i, x, v, Math.abs(x) * 0.5 + v * v * 0.18);
    const c = 0.6 + 0.4 * v;
    col.push(c, c, c);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
/* a white chiavari chair, facing -z (its back towards +z) */
function chairGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const cyl = (r: number, h: number, x: number, y: number, z: number, rx = 0, rz = 0) => {
    const g = new THREE.CylinderGeometry(r, r, h, 10);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)));
    g.translate(x, y, z); parts.push(g);
  };
  const box = (w: number, h: number, d: number, x: number, y: number, z: number) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); parts.push(g); };
  for (const x of [-0.19, 0.19]) for (const z of [-0.18, 0.18]) cyl(0.014, 0.45, x, 0.225, z);
  box(0.43, 0.035, 0.41, 0, 0.455, 0);              // seat
  box(0.40, 0.05, 0.37, 0, 0.495, -0.01);           // cushion
  for (const x of [-0.19, 0.19]) cyl(0.014, 0.5, x, 0.72, 0.2, -0.1);   // back posts, leaning back
  for (const y of [0.66, 0.8, 0.93]) cyl(0.012, 0.38, 0, y, 0.2 + (y - 0.47) * 0.1, 0, Math.PI / 2);
  for (const x of [-0.09, -0.03, 0.03, 0.09]) cyl(0.008, 0.13, x, 0.865, 0.2 + 0.04, -0.1);
  for (const y of [0.15]) { cyl(0.009, 0.38, 0, y, -0.18, 0, Math.PI / 2); cyl(0.009, 0.38, 0, y, 0.18, 0, Math.PI / 2); cyl(0.009, 0.36, -0.19, y, 0, Math.PI / 2); cyl(0.009, 0.36, 0.19, y, 0, Math.PI / 2); }
  const g = mergeGeometries(parts.map((x) => x.toNonIndexed()))!;
  g.computeVertexNormals();
  return g;
}
/* a turned limestone baluster */
function balusterGeometry() {
  const pr: [number, number][] = [[0, 0], [0.07, 0], [0.07, 0.05], [0.05, 0.07], [0.045, 0.12], [0.075, 0.28], [0.08, 0.34], [0.05, 0.5], [0.04, 0.58], [0.055, 0.62], [0.065, 0.66], [0.065, 0.7], [0, 0.7]];
  return new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 16);
}

/* Things placed many times: collect transforms, then one draw */
class Batch {
  m: THREE.Matrix4[] = []; c: THREE.Color[] = [];
  private q = new THREE.Quaternion();
  add(pos: THREE.Vector3, up: THREE.Vector3, s: number, color: THREE.Color | number, spin = rnd(0, 6.28)) {
    this.q.setFromUnitVectors(V(0, 1, 0), up.clone().normalize());
    this.q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), spin));
    this.m.push(new THREE.Matrix4().compose(pos, this.q.clone(), V(s, s, s)));
    this.c.push(color instanceof THREE.Color ? color : new THREE.Color(color));
  }
  build(geo: THREE.BufferGeometry, mat: THREE.Material, shadows = true) {
    const im = new THREE.InstancedMesh(geo, mat, this.m.length);
    this.m.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, this.c[i]); });
    im.castShadow = shadows; im.receiveShadow = true;
    return im;
  }
}

/* ---------- the camera's path ---------- */
type Key = { pos: [number, number, number]; look: [number, number, number]; fov: number };
const KEYS: Key[] = [
  { pos: [5.4, 3.6, 21], look: [0, 1.8, 0], fov: 38 },       // the whole ceremony, the sea behind
  { pos: [1.2, 2.2, 16.5], look: [0, 1.8, 0], fov: 40 },     // gliding down to the end of the aisle
  { pos: [0, 1.75, 11], look: [0, 1.75, 0], fov: 40 },       // down the aisle
  { pos: [-4.6, 2.3, 7.4], look: [0, 1.6, 0], fov: 40 },     // a slow arc: the mandap, the stage and the rows together
  { pos: [-3.6, 2.1, 5.2], look: [0, 1.7, -0.3], fov: 42 },
  { pos: [0, 1.75, 5.6], look: [0, 1.9, -30], fov: 46 },     // centred: the mandap framing the sea
  { pos: [0, 1.85, 2.4], look: [0, 2.0, -60], fov: 48 },
  { pos: [0, 1.8, -2.6], look: [0, 2.6, -120], fov: 46 },     // under the wisteria, between the chairs, out to sea
];

export function createOpening(canvas: HTMLCanvasElement, opts: { small: boolean; reduced: boolean }): Opening {
  const { small, reduced } = opts;
  const dpr = Math.min(devicePixelRatio, small ? 1.5 : 2);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const HAZE = new THREE.Color(0x9fb6cc);
  scene.fog = new THREE.Fog(HAZE, 160, 4200);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.03, 30000);

  /* ---- A real sky: a photographed Mediterranean panorama on a dome, and its HDR version lighting the scene.
     Only the sky half is kept; the sea and the terrace cover everything below the horizon. ---- */
  const BASE = import.meta.env.BASE_URL;
  const SKY_U = 0.02, SUN_U = 0.599, SUN_EL = 26 * Math.PI / 180;    // where the view and the sun sit in the photograph
  const angleOf = (u: number) => Math.PI - (1 - u) * 2 * Math.PI;   // a texture column's direction, as atan2(z, x)
  const SPIN = -(-Math.PI / 2 - angleOf(SKY_U));                      // turns the dome so SKY_U lies straight ahead (-z)
  const sunA = angleOf(SUN_U) - SPIN;
  const sun = V(Math.cos(sunA) * Math.cos(SUN_EL), Math.sin(SUN_EL), Math.sin(sunA) * Math.cos(SUN_EL));
  const loads: Promise<unknown>[] = [];
  {
    const tex = new THREE.TextureLoader().load(`${BASE}sky/mondello_sky.webp`);
    loads.push(new Promise((r) => { tex.onUpdate = () => r(null); setTimeout(r, 8000); }));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1;               // seen from inside, so mirrored
    tex.anisotropy = 8;
    const BELOW = (64 / 3072) * Math.PI;                               // the strip kept under the horizon
    const dome = new THREE.Mesh(new THREE.SphereGeometry(20000, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2 + BELOW),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }));
    dome.rotation.y = SPIN; dome.renderOrder = -1;
    scene.add(dome);
    const pmrem = new THREE.PMREMGenerator(renderer);
    loads.push(new HDRLoader().loadAsync(`${BASE}sky/mondello_1k.hdr`).then((hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = pmrem.fromEquirectangular(hdr).texture;
      scene.environmentRotation.y = SPIN;
      hdr.dispose(); pmrem.dispose();
    }).catch(() => {}));
  }
  scene.environmentIntensity = 0.75;

  const sunLight = new THREE.DirectionalLight(0xfff4e6, 2.6);
  sunLight.position.copy(sun).multiplyScalar(40).add(V(0, 0, 6));
  sunLight.target.position.set(0, 0, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sunLight.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 90 });
  sunLight.shadow.bias = -0.0003; sunLight.shadow.normalBias = 0.02; sunLight.shadow.radius = 4;
  scene.add(sunLight, sunLight.target);
  scene.add(new THREE.HemisphereLight(0xcfe3f7, 0xd8c3a3, 0.45));

  /* ---- The terrace: sun-warmed limestone flags ---- */
  const texLoader = new THREE.TextureLoader();
  const pbr = (name: string, srgb = false) => {
    const t = texLoader.load(`${BASE}tex/${name}.webp`);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40 / 1.5, 48 / 1.5); t.anisotropy = 16;
    return t;
  };
  const floorMat = new THREE.MeshStandardMaterial({ map: pbr('marble_diff', true), normalMap: pbr('marble_nor_gl'), roughnessMap: pbr('marble_rough'), roughness: 1, color: 0xfff6ea });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 48), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.z = 20.4; floor.receiveShadow = true;
  scene.add(floor);
  const limestone = new THREE.MeshStandardMaterial({ color: 0xe3cfa8, roughness: 0.9 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(40, 3.2, 0.6), limestone);
  wall.position.set(0, -1.6, -3.9); wall.receiveShadow = true;
  scene.add(wall);

  /* the balustrade along the edge, the harbour beyond */
  {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 0.34), limestone); rail.position.set(0, 0.86, -3.75); rail.castShadow = rail.receiveShadow = true;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 0.32), limestone); plinth.position.set(0, 0.06, -3.75); plinth.receiveShadow = true;
    scene.add(rail, plinth);
    const b = new Batch();
    for (let x = -19.8; x <= 19.8; x += 0.27) b.add(V(x, 0.12, -3.75), V(0, 1, 0), 1, 0xe3cfa8, 0);
    scene.add(b.build(balusterGeometry(), limestone, !small));
    for (let x = -18; x <= 18; x += 4.5) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.4), limestone); post.position.set(x, 0.47, -3.75); post.castShadow = true; scene.add(post); }
  }
  {
    const ripples = canvasTex(512, 512, (g) => {
      g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 4 + Math.random() * 22; g.fillStyle = `rgba(${Math.random() < 0.5 ? 100 : 156},${Math.random() < 0.5 ? 108 : 148},255,0.18)`; g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); g.fill(); }
    }, false);
    ripples.repeat.set(2000, 1000);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(60000, 30000), new THREE.MeshStandardMaterial({ color: 0x14618a, roughness: 0.1, metalness: 0.1, normalMap: ripples, normalScale: new THREE.Vector2(0.35, 0.35) }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -3.2, -14900);
    scene.add(sea);
    (sea.material as THREE.MeshStandardMaterial).userData.ripples = ripples;
    scene.userData.ripples = ripples;
  }


  /* ---- Flowers ---- */
  const roseHi = roseGeometry(28, 6, 8), rose = roseGeometry(small ? 18 : 22, small ? 4 : 5, small ? 5 : 6), leaf = leafGeometry(), petalOnly = petal(1, 1, 1.1, 0.4, 1);
  const blossom = blossomGeometry(), raceme = racemeGeometry();
  const roseMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xfff2ee), side: THREE.DoubleSide });
  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, side: THREE.DoubleSide });
  const softMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.65, sheen: 0.4, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide });
  const rosesHi = new Batch(), rosesLo = new Batch();
  const roses = {
    add: (pos: THREE.Vector3, up: THREE.Vector3, sc: number, color: number, shade = 1) => {
      const c = new THREE.Color(color).offsetHSL(rnd(-0.008, 0.008), rnd(-0.05, 0.03), rnd(-0.035, 0.035)).multiplyScalar(shade);
      (!small && pos.z > -0.6 ? rosesHi : rosesLo).add(pos, up, sc, c);
    },
  };
  const leaves = new Batch(), petals = new Batch(), blossoms = new Batch(), moss = new Batch(), racemes = new Batch();
  // the palette of the mandap: blush, pink and peach garden roses with white and lilac, hot-pink bougainvillea
  const PINK = [0xa3091f, 0x8c0619, 0xb5142c, 0x7a0414, 0xc01f35, 0x9a0a22, 0xa3091f, 0x8c0619, 0xfff8f0, 0xfdf1e6];
  const BOUG = [0xa50d22, 0x8e0a1c, 0xc0182f, 0x6f0612, 0xb3122a];
  const MOSS = [0x86a83c, 0x739a32, 0x93b74f, 0x66892b];
  const GREEN = [0x7d9a4a, 0x6e8b3e, 0x8fae5a, 0x5f7a38];

  const mound = (cx: number, cz: number, r: number, n: number, boug = 0.3, y = 0) => {
    for (let i = 0; i < n; i++) {
      const th = rnd(0, Math.PI * 2), ph = Math.acos(rnd(0.05, 1)), d = r * Math.cbrt(rnd(0.6, 1));
      const dir = V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      const p = V(cx, 0, cz).addScaledVector(dir, d);
      p.y = y + p.y * (y ? 1.1 : 0.85);
      const k = Math.random();
      if (k < 0.5) roses.add(p, dir, rnd(0.11, 0.16), pick(PINK));
      else if (k < 0.75) blossoms.add(p, dir, rnd(0.04, 0.055), pick(BOUG));
      else leaves.add(p, dir.clone().add(V(0, 0.3, 0)), rnd(0.12, 0.2), pick(GREEN));
    }
  };

  /* ---- The mandap: four pillars and a canopy, every surface dressed in garden roses, bougainvillea and moss-green
     foliage; white and magenta wisteria hanging inside; black lanterns on the front beam; a white stage ---- */
  const W = 2.25, D = 1.5, TOP = 3.4, STAGE = 0.36;     // pillar centres at x ±W, z ±D
  const white = new THREE.MeshStandardMaterial({ color: 0xf8f6f3, roughness: 0.55 });
  {
    const stage = new THREE.Mesh(new THREE.BoxGeometry(2 * W + 1.1, STAGE, 2 * D + 1.0), white);
    stage.position.y = STAGE / 2; stage.castShadow = stage.receiveShadow = true;
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 0.32), white); s1.position.set(0, 0.12, D + 0.66);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.32), white); s2.position.set(0, 0.06, D + 0.98);
    for (const m of [s1, s2]) { m.castShadow = m.receiveShadow = true; }
    scene.add(stage, s1, s2);
  }
  // shadows come from simple stand-ins for the flower masses, so thousands of petals need not draw twice
  const shadowOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const proxy = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), shadowOnly); m.position.set(x, y, z); m.castShadow = true; scene.add(m);
  };

  /* dress a box-shaped floral volume: moss underneath, roses and bougainvillea on top, a few leaves breaking out */
  const dress = (c: THREE.Vector3, size: THREE.Vector3, n: number, opts: { bulge?: (y: number) => number; skipBottom?: boolean } = {}) => {
    const faces = [
      { n: V(1, 0, 0), a: size.y * size.z }, { n: V(-1, 0, 0), a: size.y * size.z },
      { n: V(0, 0, 1), a: size.x * size.y }, { n: V(0, 0, -1), a: size.x * size.y },
      { n: V(0, 1, 0), a: size.x * size.z }, { n: V(0, -1, 0), a: opts.skipBottom ? 0 : size.x * size.z },
    ];
    const total = faces.reduce((s, f) => s + f.a, 0);
    for (let i = 0; i < n; i++) {
      let r = Math.random() * total, f = faces[0];
      for (const ff of faces) { if ((r -= ff.a) <= 0) { f = ff; break; } }
      const p = V(rnd(-0.5, 0.5) * size.x, rnd(-0.5, 0.5) * size.y, rnd(-0.5, 0.5) * size.z);
      if (f.n.x) p.x = f.n.x * size.x / 2; if (f.n.y) p.y = f.n.y * size.y / 2; if (f.n.z) p.z = f.n.z * size.z / 2;
      const b = opts.bulge ? opts.bulge(p.y / size.y + 0.5) : 1;
      p.x *= b; p.z *= b;
      p.add(c);
      const dir = f.n.clone().add(V(rnd(-0.45, 0.45), rnd(-0.45, 0.45), rnd(-0.45, 0.45))).normalize();
      const k = Math.random();
      moss.add(p.clone().addScaledVector(f.n, -0.03), dir, rnd(0.07, 0.11), pick(MOSS));
      if (k < 0.64) { const off = rnd(-0.01, 0.08); roses.add(p.clone().addScaledVector(dir, off), dir, rnd(0.14, 0.21), pick(PINK), Math.min(1, 0.62 + off * 5)); }
      else if (k < 0.86) { for (let j = 0; j < 4; j++) blossoms.add(p.clone().add(V(rnd(-0.06, 0.06), rnd(-0.06, 0.06), rnd(-0.06, 0.06))).addScaledVector(dir, 0.05), dir, rnd(0.04, 0.06), pick(BOUG)); }
      else leaves.add(p.clone().addScaledVector(dir, 0.04), dir, rnd(0.12, 0.2), pick(GREEN));
    }
  };
  const PILLAR = small ? 260 : 560, BEAM = small ? 300 : 680;
  for (const x of [-W, W]) for (const z of [-D, D]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, TOP, 0.16), white); post.position.set(x, TOP / 2, z); scene.add(post);
    // fuller at the foot, the way the florists build them out over the stage
    dress(V(x, STAGE + (TOP - STAGE) / 2, z), V(0.46, TOP - STAGE, 0.46), z > 0 ? PILLAR : Math.round(PILLAR * 0.6), { bulge: (t) => 1 + 0.9 * Math.pow(1 - t, 3), skipBottom: true });
    proxy(0.5, TOP - STAGE, 0.5, x, STAGE + (TOP - STAGE) / 2, z);
    mound(x, z, 0.5, small ? 30 : 60, 0.3, STAGE);
  }
  // the canopy: four beams, front and back long, sides short; the front one dressed fullest
  for (const [cx, cz, sx, sz, k] of [[0, D, 2 * W + 0.5, 0.5, 1.2], [0, -D, 2 * W + 0.5, 0.5, 0.6], [W, 0, 0.5, 2 * D, 0.55], [-W, 0, 0.5, 2 * D, 0.55]] as const) {
    dress(V(cx, TOP - 0.2, cz), V(sx, 0.48, sz), Math.round(BEAM * k));
    proxy(sx, 0.5, sz, cx, TOP - 0.2, cz);
  }
  // a mossy top across the whole canopy, as in a living roof
  for (let i = 0; i < (small ? 500 : 1100); i++) moss.add(V(rnd(-W, W), TOP + 0.02, rnd(-D, D)), V(rnd(-0.3, 0.3), 1, rnd(-0.3, 0.3)), rnd(0.08, 0.12), pick(MOSS));

  // wisteria hanging inside: a white curtain round the edges, magenta and violet through the front and middle
  const WIS_W = [0xf7f2f0, 0xffffff, 0xf3ece6], WIS_M = [0xfffaf5, 0xf6efe8, 0xffffff, 0xa3091f];
  for (let i = 0; i < (small ? 180 : 380); i++) {
    const x = rnd(-W + 0.25, W - 0.25), z = rnd(-D + 0.2, D - 0.15);
    const edge = Math.min(W - Math.abs(x), D - Math.abs(z));
    const magenta = Math.abs(x) < 1.5 && z > -0.5 && Math.random() < 0.6;
    if (edge > 0.55 && !magenta && Math.random() < 0.55) continue;           // thinner in the middle so the couple are seen
    // short over the middle, where the camera passes between the couple's chairs
    const len = Math.abs(x) < 0.95 ? rnd(0.35, 0.58) : rnd(0.55, 1.0);
    racemes.add(V(x, TOP - 0.42, z), V(rnd(-0.06, 0.06), 1, rnd(-0.06, 0.06)), len, pick(magenta ? WIS_M : WIS_W));
  }

  // black lanterns hanging from the front beam
  {
    const iron = new THREE.MeshStandardMaterial({ color: 0x151313, roughness: 0.4, metalness: 0.8 });
    const body = new THREE.CylinderGeometry(0.13, 0.15, 0.32, 24), rim = new THREE.TorusGeometry(0.15, 0.015, 8, 24), lens = new THREE.CircleGeometry(0.12, 24);
    const bracket = new THREE.BoxGeometry(0.05, 0.22, 0.05);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0xfff1d8, toneMapped: false });
    for (const x of [-1.55, -0.52, 0.52, 1.55]) {
      const g = new THREE.Group(), head = new THREE.Group();
      const b = new THREE.Mesh(body, iron); b.rotation.x = Math.PI / 2;
      const r = new THREE.Mesh(rim, iron); r.position.z = 0.16;
      const l = new THREE.Mesh(lens, lensMat); l.position.z = 0.165;
      head.add(b, r, l); head.rotation.x = 0.55;
      const y = new THREE.Mesh(bracket, iron); y.position.set(0, 0.2, -0.06);
      g.add(head, y);
      g.position.set(x, TOP - 0.68, D - 0.1);
      g.traverse((o) => { o.castShadow = true; });
      scene.add(g);
    }
  }

  /* the couple's chairs: carved gold frames, tall tufted backs in champagne, red cushions; cream chairs for the families */
  {
    const goldChair = new THREE.MeshStandardMaterial({ color: 0xd4a94f, metalness: 1, roughness: 0.3 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xeee3cf, roughness: 0.45, metalness: 0.15 });
    const champagne = new THREE.MeshStandardMaterial({ color: 0xbfa98d, roughness: 0.9 });
    const linen = new THREE.MeshStandardMaterial({ color: 0xece4d6, roughness: 0.9 });
    const velvet = new THREE.MeshStandardMaterial({ color: 0xb3121f, roughness: 0.8 });
    const chairOf = (frame: THREE.Material, up: THREE.Material, backH: number, arms: boolean) => {
      const g = new THREE.Group();
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
      add(new THREE.BoxGeometry(0.56, 0.1, 0.5), up, 0, 0.47, 0);
      add(new THREE.BoxGeometry(0.6, 0.05, 0.54), frame, 0, 0.41, 0);
      // cabriole legs that curve outwards
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const curve = new THREE.CatmullRomCurve3([V(sx * 0.25, 0.41, sz * 0.22), V(sx * 0.27, 0.25, sz * 0.24), V(sx * 0.24, 0.1, sz * 0.2), V(sx * 0.27, 0, sz * 0.24)]);
        add(new THREE.TubeGeometry(curve, 12, 0.025, 8), frame);
      }
      // the back: a tall panel with an arched top, framed in carved gold
      const s = new THREE.Shape();
      s.moveTo(-0.24, 0); s.lineTo(0.24, 0); s.lineTo(0.24, backH - 0.12);
      s.quadraticCurveTo(0.22, backH + 0.04, 0, backH + 0.04); s.quadraticCurveTo(-0.22, backH + 0.04, -0.24, backH - 0.12); s.lineTo(-0.24, 0);
      const panel = add(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 16 }), up, 0, 0.52, -0.25);
      panel.rotation.x = -0.08;
      const outline = new THREE.CatmullRomCurve3(s.getPoints(24).map((p) => V(p.x * 1.08, p.y * 1.03 + 0.52, -0.2)), true);
      const rim = add(new THREE.TubeGeometry(outline, 80, 0.028, 8, true), frame); rim.rotation.x = -0.08;
      const crest = add(new THREE.TorusGeometry(0.06, 0.018, 8, 20), frame, 0, 0.52 + backH + 0.1, -0.24); crest.rotation.x = -0.08;
      if (arms) for (const sx of [-1, 1]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sx * 0.28, 0.85, -0.2), V(sx * 0.3, 0.72, 0.05), V(sx * 0.28, 0.45, 0.2)]), 12, 0.022, 8), frame);
      return g;
    };
    for (const sx of [-1, 1]) {
      const c = chairOf(goldChair, champagne, 0.62, false); c.position.set(sx * 0.4, STAGE, -0.75); scene.add(c);
      const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.09, 0.32, 5, 0.04), velvet); cushion.position.set(sx * 0.4, STAGE + 0.56, -0.7); cushion.rotation.y = rnd(-0.15, 0.15); cushion.castShadow = true; scene.add(cushion);
      for (const [x, z, ry] of [[1.35, -0.55, -0.55], [1.8, 0.1, -0.75]] as const) {
        const f = chairOf(cream, linen, 0.42, true); f.position.set(sx * x, STAGE, z); f.rotation.y = sx * ry; scene.add(f);
      }
    }
    // the sacred fire's copper kund and a brass plate before the couple
    const copper = new THREE.MeshStandardMaterial({ color: 0xb5652f, metalness: 1, roughness: 0.35 });
    const kund = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.14, 4), copper); kund.rotation.y = Math.PI / 4; kund.position.set(0, STAGE + 0.07, 0.15); kund.castShadow = true;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 32), goldChair); plate.position.set(0.55, STAGE + 0.01, 0.35);
    scene.add(kund, plate);
  }

  /* the guests' chairs, and small arrangements at the aisle end of each row */
  const chair = chairGeometry();
  const chairMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f3ee, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const chairs = new Batch();
  for (let row = 0; row < 9; row++) {
    const z = 3.6 + row * 1.25;
    for (let k = 0; k < 6; k++) for (const side of [-1, 1]) chairs.add(V(side * (1.05 + k * 0.55), 0, z), V(0, 1, 0), 1, 0xffffff, 0);
    if (row % 2 === 0) for (const side of [-1, 1]) mound(side * 0.85, z - 0.1, 0.22, small ? 14 : 24);
  }
  const chairMesh = chairs.build(chair, chairMat, true);
  scene.add(chairMesh);

  /* ---- The luxury touches: an ivory runner, glass hurricanes with candles down the aisle, gilded urns of roses
     either side of the arch ---- */
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc8a165, metalness: 1, roughness: 0.26 });
  {
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 16.4), new THREE.MeshPhysicalMaterial({ color: 0xfbf7f0, roughness: 0.8, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }));
    runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.004, 8.6); runner.receiveShadow = true;
    scene.add(runner);

    const spots: THREE.Vector3[] = [];
    for (let row = 1; row < 9; row += 2) for (const side of [-1, 1]) spots.push(V(side * 0.8, 0, 3.6 + row * 1.25 - 0.1));
    for (const side of [-1, 1]) spots.push(V(side * 1.05, 0, 2.75), V(side * 3.1, 0, 2.1));
    const lathe = (pr: [number, number][], seg = 24) => new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), seg);
    const base = lathe([[0, 0], [0.1, 0], [0.1, 0.02], [0.07, 0.04], [0.05, 0.09], [0.09, 0.11], [0.09, 0.12], [0, 0.12]]);
    const glass = new THREE.CylinderGeometry(0.085, 0.08, 0.5, 28, 1, true);
    const candle = new THREE.CylinderGeometry(0.045, 0.045, 0.22, 20);
    const flame = new THREE.SphereGeometry(0.012, 10, 8); flame.scale(1, 2.4, 1);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false });
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e6, roughness: 0.5, emissive: 0x3a2010, emissiveIntensity: 0.4 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc77a, toneMapped: false });
    const place = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, shadow = true) => {
      const im = new THREE.InstancedMesh(geo, mat, spots.length), m = new THREE.Matrix4();
      spots.forEach((s, i) => im.setMatrixAt(i, m.makeTranslation(s.x, y, s.z)));
      im.castShadow = shadow; scene.add(im);
    };
    place(base, goldMat, 0); place(candle, waxMat, 0.23); place(glass, glassMat, 0.37, false); place(flame, flameMat, 0.375, false);
    const glow = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,220,170,1)'); r.addColorStop(0.3, 'rgba(255,180,110,0.35)'); r.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    const glowGeo = new THREE.BufferGeometry().setFromPoints(spots.map((s) => V(s.x, 0.38, s.z)));
    scene.add(new THREE.Points(glowGeo, new THREE.PointsMaterial({ map: glow, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));

  }

  // petals strewn down the aisle, thicker at its edges
  for (let i = 0; i < (small ? 400 : 900); i++) {
    const edge = Math.random() < 0.65, x = edge ? (Math.random() < 0.5 ? -1 : 1) * rnd(0.45, 0.75) : rnd(-0.45, 0.45);
    petals.add(V(x, 0.006, rnd(0.8, 16)), V(rnd(-0.15, 0.15), 1, rnd(-0.15, 0.15)), rnd(0.03, 0.045), pick([0xa3091f, 0x8c0619, 0xb5142c, 0xfff8f0, 0x7a0414]));
  }

  scene.add(rosesHi.build(roseHi, roseMat, false), rosesLo.build(rose, roseMat, false), leaves.build(leaf, leafMat, false), petals.build(petalOnly.clone().rotateX(-Math.PI / 2).translate(0, 0.02, 0), roseMat, false),
    blossoms.build(blossom, softMat, false), moss.build(leaf, leafMat, false), racemes.build(raceme, softMat, false));

  /* a few petals drifting down in the breeze */
  const DRIFT = small ? 14 : 30;
  const drift = new THREE.InstancedMesh(petalOnly, roseMat, DRIFT);
  drift.frustumCulled = false;
  const dp = Array.from({ length: DRIFT }, () => ({ x: rnd(-2.5, 2.5), y: rnd(0, 2.6), z: rnd(-0.5, 6), sp: rnd(0.12, 0.3), ph: rnd(0, 6.3), r: V(rnd(0, 6), rnd(0, 6), rnd(0, 6)) }));
  dp.forEach((_, i) => drift.setColorAt(i, new THREE.Color(pick([0xa3091f, 0xb5142c, 0x8c0619]))));
  scene.add(drift);

  /* ---- The walk ---- */
  const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => V(...k.pos)), false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => V(...k.look)), false, 'centripetal');
  const fovAt = (u: number) => {
    const x = u * (KEYS.length - 1), i = Math.min(Math.floor(x), KEYS.length - 2), t = x - i, s = t * t * (3 - 2 * t);
    return KEYS[i].fov + (KEYS[i + 1].fov - KEYS[i].fov) * s;
  };
  let target = -0.04, current = -0.04, px = 0, py = 0, sx = 0, sy = 0;
  const look = V();
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const clock = new THREE.Clock(), o = new THREE.Object3D();
  const ripples = scene.userData.ripples as THREE.Texture;
  let active = true;
  renderer.setAnimationLoop(() => {
    if (!active) return;
    const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
    current += (target - current) * Math.min(1, dt * 4);
    sx += (px - sx) * Math.min(1, dt * 2); sy += (py - sy) * Math.min(1, dt * 2);
    const u = THREE.MathUtils.clamp(current, 0, 1);
    camera.position.copy(posCurve.getPoint(u));
    if (current < 0) camera.position.add(V(current * 10, -current * 4, -current * 25));
    look.copy(lookCurve.getPoint(u));
    if (!reduced) {
      camera.position.x += Math.sin(time * 0.5) * 0.02 + sx * 0.12;
      camera.position.y += Math.sin(time * 0.8) * 0.012 + sy * 0.06;
      look.x += sx * 0.4; look.y += sy * 0.25;
    }
    camera.lookAt(look);
    camera.fov = fovAt(u); camera.updateProjectionMatrix();

    ripples.offset.set(time * 0.004, time * 0.006);
    if (!reduced) {
      dp.forEach((p, i) => {
        p.y -= p.sp * dt; p.x += Math.sin(time * 0.6 + p.ph) * 0.18 * dt; p.z += 0.05 * dt;
        if (p.y < 0.01) { p.y = 2.6; p.x = rnd(-2.5, 2.5); p.z = rnd(-0.5, 6); }
        p.r.x += dt * 1.1; p.r.z += dt * 0.7;
        o.position.set(p.x, p.y, p.z); o.rotation.set(p.r.x, p.r.y, p.r.z); o.scale.setScalar(0.04); o.updateMatrix();
        drift.setMatrixAt(i, o.matrix);
      });
      drift.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  });

  return {
    ready: Promise.all([...loads, renderer.compileAsync(scene, camera)]).then(() => {}),
    setProgress: (p) => { target = p; },
    setPointer: (x, y) => { px = x; py = y; },
    setActive: (on) => { active = on; if (on) clock.getDelta(); },
  };
}

export function canDraw() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
