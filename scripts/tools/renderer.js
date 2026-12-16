import * as THREE from 'three';

const SIZE = 1024;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(SIZE, SIZE);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 60);
camera.position.set(2.9, 2.45, 4.0);
camera.lookAt(0, 0.85, 0);

function mat(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: options.roughness ?? 0.58,
    metalness: options.metalness ?? 0.04,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide,
  });
}
function add(g, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}
function box(g, w, h, d, m, x=0, y=0, z=0, rx=0, ry=0, rz=0) { return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz); }
function cyl(g, rt, rb, h, m, x=0, y=0, z=0, rx=0, ry=0, rz=0, seg=36) { return add(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, rx, ry, rz); }
function sphere(g, r, m, x=0, y=0, z=0, sx=1, sy=1, sz=1) { const mesh = add(g, new THREE.SphereGeometry(r, 32, 24), m, x, y, z); mesh.scale.set(sx, sy, sz); return mesh; }
function torus(g, r, tube, m, x=0, y=0, z=0, rx=0, ry=0, rz=0, arc=Math.PI*2) { return add(g, new THREE.TorusGeometry(r, tube, 16, 48, arc), m, x, y, z, rx, ry, rz); }
function cone(g, r, h, m, x=0, y=0, z=0, rx=0, ry=0, rz=0, seg=36) { return add(g, new THREE.ConeGeometry(r, h, seg), m, x, y, z, rx, ry, rz); }
function lathe(g, pts, m, x=0, y=0, z=0) { return add(g, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 52), m, x, y, z); }
function shade(color, f) { return new THREE.Color(color).multiplyScalar(f); }
function light(color, f) { return new THREE.Color(color).lerp(new THREE.Color(0xffffff), f); }
const cream = mat(0xf2e8d8);
const dark = mat(0x2b2520);
const white = mat(0xf8f6ef);
const gold = mat(0xd7b46a, { metalness: 0.55, roughness: 0.32 });

function createScene() {
  const s = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xfff5e6, 0x5e4a3a, 1.35));
  const key = new THREE.DirectionalLight(0xffe4bd, 2.35);
  key.position.set(4.5, 7.5, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4.5; key.shadow.camera.right = 4.5; key.shadow.camera.top = 4.5; key.shadow.camera.bottom = -4.5;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 22; key.shadow.bias = -0.0004;
  s.add(key);
  const fill = new THREE.DirectionalLight(0xfffaf0, 0.8);
  fill.position.set(-5, 3.5, 4);
  s.add(fill);
  const rim = new THREE.DirectionalLight(0xffd2a0, 1.2);
  rim.position.set(-3, 3.5, -4.5);
  s.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3.8, 64), new THREE.ShadowMaterial({ color: 0x1d130e, opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  return s;
}
function fitToFrame(g, target = 1.32) {
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g);
  const size = b.getSize(new THREE.Vector3());
  const c = b.getCenter(new THREE.Vector3());
  const scale = target / Math.max(size.x, size.y, size.z);
  g.scale.setScalar(scale);
  g.position.set(-c.x * scale, -b.min.y * scale, -c.z * scale);
}
function disposeScene(scene) {
  scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (!o.material) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.dispose()); });
}

/* Helpers */
function flower(g, color, x, y, z, r = 0.22, layers = 5) {
  const petal = mat(color, { roughness: 0.5 });
  const core = mat(light(color, 0.55));
  for (let i = 0; i < layers; i++) {
    const a = (i / layers) * Math.PI * 2;
    sphere(g, r, petal, x + Math.cos(a) * r * 0.55, y, z + Math.sin(a) * r * 0.55, 1, 0.55, 0.8).rotation.y = -a;
  }
  sphere(g, r * 0.45, core, x, y + 0.03, z, 1, 0.6, 1);
}
function leaf(g, m, x, y, z, len = 0.5, ry = 0) {
  const l = sphere(g, 0.2, m, x, y, z, 0.65, 0.2, 1.8);
  l.rotation.y = ry; return l;
}
function stem(g, m, x, y, z, h = 1.2, rz = 0, rx = 0) { return cyl(g, 0.03, 0.045, h, m, x, y, z, rx, 0, rz); }

function buildFlorist(g, v, color) {
  const c = mat(color, { roughness: 0.55 });
  const leafM = mat(0x52705a);
  const wrap = mat(v % 2 ? 0xf6e0e0 : 0xbfa07a, { roughness: 0.75 });
  if (v === 6) {
    const bunch = mat(0xb9a78b, { roughness: 0.8 });
    cyl(g, 0.09, 0.09, 1.3, mat(0x8d7358), 0, 0.65, 0);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      cyl(g, 0.025, 0.03, 1.35 + (i % 3) * 0.15, bunch, Math.cos(a) * 0.16, 1.2, Math.sin(a) * 0.16, Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16);
      sphere(g, 0.14, mat(0xd9c7a8), Math.cos(a) * 0.3, 1.92, Math.sin(a) * 0.3, 0.7, 1.4, 0.7);
    }
    cyl(g, 0.15, 0.15, 0.08, mat(0xe3d4b8), 0, 0.85, 0);
    return;
  }
  if (v === 2 || v === 4) {
    lathe(g, [[0,0],[0.55,0],[0.7,0.16],[0.86,0.66],[0.8,0.72],[0.66,0.5],[0,0.3]], mat(v === 2 ? 0xf1e6d2 : 0xdbe7e1, { roughness: 0.4 }));
    cyl(g, 0.74, 0.74, 0.08, mat(0x58483c), 0, 0.62, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2; const r = i === 0 ? 0 : 0.34;
      stem(g, leafM, Math.cos(a) * r, 0.95, Math.sin(a) * r, 0.42);
      flower(g, i % 2 ? light(color, 0.2) : c, Math.cos(a) * r, 1.18 + (i % 2) * 0.08, Math.sin(a) * r, i === 0 ? 0.24 : 0.19);
    }
    leaf(g, leafM, -0.55, 1.0, 0.1, 0.5, 0.5).rotation.z = 0.4;
    leaf(g, leafM, 0.52, 0.95, -0.1, 0.5, -0.4).rotation.z = -0.4;
    return;
  }
  // hand-tied bouquet or jar / hat box
  const isBox = v === 7;
  const isJar = v === 3;
  if (isJar) {
    const glass = mat(0xd9e5df, { roughness: 0.1, transparent: true, opacity: 0.45 });
    const water = mat(0xc7d7d2, { roughness: 0.15, transparent: true, opacity: 0.5 });
    lathe(g, [[0,0],[0.46,0],[0.5,0.1],[0.5,1.15],[0.42,1.2],[0.38,1.0],[0,0.95]], glass);
    cyl(g, 0.42, 0.44, 0.68, water, 0, 0.4, 0);
  } else if (isBox) {
    lathe(g, [[0,0],[0.9,0],[0.95,0.1],[0.98,0.7],[0.92,0.75],[0.86,0.62],[0.8,0.2],[0,0.12]], mat(color, { roughness: 0.7 }));
    cyl(g, 0.94, 0.94, 0.06, mat(light(color, 0.3)), 0, 0.74, 0);
  } else {
    // wrapped paper cone
    lathe(g, [[0,0],[0.16,0],[0.72,1.05],[0.9,1.28],[0.76,1.32],[0.12,0.38],[0,0.34]], wrap).rotation.y = 0.3;
    cyl(g, 0.44, 0.52, 0.2, wrap, 0, 0.66, 0);
  }
  const baseY = isBox ? 0.82 : isJar ? 1.15 : 0.98;
  const count = v === 0 ? 7 : 6;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.42;
    const h = 0.55 + (i % 3) * 0.14;
    stem(g, leafM, Math.cos(a) * r * 0.6, baseY + h / 2, Math.sin(a) * r * 0.6, h, Math.cos(a) * 0.2, Math.sin(a) * 0.2);
    flower(g, v === 5 ? mat(0xf7f2e8) : (i % 2 ? mat(light(color, 0.25)) : c), Math.cos(a) * r, baseY + h + 0.12, Math.sin(a) * r, v === 1 ? 0.3 : 0.23);
    if (i % 2 === 0) leaf(g, leafM, Math.cos(a) * (r + 0.16), baseY + h * 0.55, Math.sin(a) * (r + 0.16), 0.5, -a);
  }
  if (v === 0) torus(g, 0.48, 0.06, mat(0x7b2d3d), 0, 0.62, 0, 0, 0, 0);
}

function buildPerfume(g, v, color) {
  const glass = mat(light(color, 0.35), { roughness: 0.12, transparent: true, opacity: 0.72 });
  const liquid = mat(color, { roughness: 0.28 });
  const cap = v % 2 ? gold : mat(0x1c1618, { roughness: 0.3 });
  const label = mat(0xf7f1e3);
  if (v === 2) {
    cyl(g, 0.42, 0.42, 1.65, glass, 0, 0.85, 0);
    cyl(g, 0.36, 0.36, 1.25, liquid, 0, 0.75, 0);
    sphere(g, 0.28, cap, 0, 1.86, 0, 1, 0.7, 1);
    torus(g, 0.2, 0.05, gold, 0, 2.05, 0);
  } else if (v === 6) {
    box(g, 2.1, 1.45, 0.75, mat(color));
    box(g, 1.92, 1.28, 0.78, mat(light(color, 0.25)));
    for (let i = -1; i <= 1; i++) {
      cyl(g, 0.1, 0.1, 0.62, glass, i * 0.5, 0.95, 0.45);
      cyl(g, 0.06, 0.06, 0.5, mat(light(color, 0.5)), i * 0.5, 0.92, 0.46);
      sphere(g, 0.1, gold, i * 0.5, 1.34, 0.45);
    }
    box(g, 0.78, 0.55, 0.03, label, 0, 0.8, 0.4);
  } else if (v === 4) {
    // dropper bottle
    lathe(g, [[0,0],[0.44,0],[0.48,0.12],[0.48,1.35],[0.28,1.58],[0.24,1.64],[0.24,2.06],[0,2.06]], glass);
    cyl(g, 0.38, 0.4, 0.92, liquid, 0, 0.56, 0);
    cyl(g, 0.26, 0.26, 0.34, mat(0x1f1c1c), 0, 2.2, 0);
    cyl(g, 0.15, 0.2, 0.2, mat(0xd6cdbf), 0, 2.48, 0);
    box(g, 0.52, 0.52, 0.03, label, 0, 0.9, 0.49);
  } else if (v === 5) {
    // slim travel spray
    lathe(g, [[0,0],[0.28,0],[0.3,0.08],[0.3,1.7],[0.16,1.86],[0.16,2.14],[0,2.14]], glass);
    cyl(g, 0.24, 0.26, 1.42, liquid, 0, 0.78, 0);
    cyl(g, 0.17, 0.17, 0.28, cap, 0, 2.28, 0);
    box(g, 0.34, 0.6, 0.03, label, 0, 1.0, 0.31);
  } else if (v === 7) {
    // rounded amphora
    lathe(g, [[0,0],[0.4,0],[0.62,0.38],[0.68,0.85],[0.42,1.35],[0.22,1.5],[0.26,1.78],[0.34,1.82],[0.18,1.84],[0.14,1.5],[0,1.42]], glass);
    sphere(g, 0.46, liquid, 0, 0.74, 0, 1, 0.95, 1);
    cyl(g, 0.2, 0.24, 0.22, cap, 0, 1.95, 0);
    torus(g, 0.56, 0.06, gold, 0, 0.82, 0, 0, 0, 0);
  } else {
    // rectangular or square flacon
    const w = v === 0 ? 1.05 : v === 1 ? 0.92 : 1.15;
    box(g, w, 1.35, 0.58, glass, 0, 0.72, 0);
    box(g, w - 0.14, 1.0, 0.52, liquid, 0, 0.66, 0);
    box(g, w * 0.86, 0.34, 0.46, cap, 0, 1.6, 0);
    if (v === 3) cyl(g, 0.26, 0.26, 0.2, gold, 0, 1.86, 0);
    else sphere(g, 0.24, cap, 0, 1.86, 0);
    box(g, w * 0.62, 0.5, 0.03, label, 0, 0.78, 0.3);
    box(g, w * 0.4, 0.05, 0.035, mat(0x3a3330), 0, 0.86, 0.32);
  }
}

function buildCinema(g, v, color) {
  const ink = mat(0x1d1a18);
  const red = mat(0xb92b24);
  const creamM = mat(0xf1e7d3);
  const brass = mat(0xd0a85a, { metalness: 0.5, roughness: 0.35 });
  if (v === 0) { // film reel
    cyl(g, 1.25, 1.25, 0.18, mat(color), 0, 1.35, 0, Math.PI / 2, 0, 0, 56);
    cyl(g, 0.28, 0.28, 0.22, dark, 0, 1.35, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cyl(g, 0.26, 0.26, 0.2, ink, Math.cos(a) * 0.72, 1.35 + Math.sin(a) * 0.72, 0, Math.PI / 2, 0, 0, 28); }
    cyl(g, 0.9, 0.9, 0.32, mat(0x221b18), 0, 0.16, 0);
  } else if (v === 1) { // ticket stub
    box(g, 2.2, 1.05, 0.1, creamM, 0, 0.62, 0);
    box(g, 1.25, 1.05, 0.14, red, -0.42, 0.62, 0);
    box(g, 0.05, 0.42, 0.16, ink, -0.42, 0.62, 0);
    box(g, 0.55, 0.16, 0.16, ink, 0.65, 0.82, 0);
    box(g, 0.36, 0.06, 0.16, ink, 0.55, 0.62, 0);
    box(g, 0.24, 0.1, 0.16, ink, 0.42, 0.46, 0);
  } else if (v === 2) { // popcorn bucket
    lathe(g, [[0,0],[0.55,0],[0.75,1.35],[0.82,1.4],[0.72,1.42],[0.5,0.12],[0,0.12]], mat(0xf6efe2));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; box(g, 0.2, 1.25, 0.03, red, Math.cos(a) * 0.62, 0.68, Math.sin(a) * 0.62, 0, -a, 0).rotation.z = 0.12; }
    for (let i = 0; i < 12; i++) { const a = i * 2.1; sphere(g, 0.16, mat(0xf8e6b0), Math.cos(a) * 0.44 * (i % 3), 1.46 + (i % 4) * 0.1, Math.sin(a) * 0.44 * (i % 3), 1, 0.85, 1); }
  } else if (v === 3) { // clapperboard
    box(g, 1.8, 1.25, 0.1, ink, 0, 0.95, 0, 0, -0.1, 0);
    box(g, 1.8, 0.22, 0.12, creamM, 0, 1.62, 0.04, 0, -0.1, -0.22);
    for (let i = 0; i < 5; i++) box(g, 0.2, 0.22, 0.14, ink, -0.72 + i * 0.36, 1.65 + i * 0.07, 0.06, 0, -0.1, -0.22);
    for (let i = 0; i < 3; i++) box(g, 1.3, 0.04, 0.12, creamM, -0.1, 1.24 - i * 0.22, 0.06, 0, -0.1, 0);
  } else if (v === 4) { // film projector
    box(g, 1.5, 0.85, 1.1, mat(color), 0, 0.78, 0);
    cyl(g, 0.45, 0.45, 0.12, ink, 0, 1.42, 0.25, Math.PI / 2, 0, 0);
    cyl(g, 0.28, 0.28, 0.16, brass, 0.58, 1.42, 0.25, Math.PI / 2, 0, 0);
    cyl(g, 0.55, 0.55, 0.1, red, -0.25, 1.72, -0.1, Math.PI / 2, 0, 0);
    box(g, 0.12, 0.9, 0.12, brass, 0.65, 1.3, -0.25);
    cyl(g, 0.08, 0.08, 0.35, brass, 1.02, 1.72, -0.25, 0, 0, 0.3);
  } else if (v === 5) { // vintage camera
    box(g, 1.7, 1.05, 0.85, mat(color), 0, 0.9, 0);
    cyl(g, 0.44, 0.5, 0.55, ink, 0.1, 0.95, 0.64, Math.PI / 2, 0, 0, 40);
    cyl(g, 0.32, 0.32, 0.16, brass, 0.1, 0.95, 0.92, Math.PI / 2, 0, 0, 36);
    box(g, 0.62, 0.28, 0.5, ink, -0.35, 1.56, 0);
    cyl(g, 0.1, 0.1, 0.16, brass, 0.6, 1.46, 0.1);
    torus(g, 0.2, 0.04, ink, 0.55, 0.95, -0.46);
  } else if (v === 6) { // marquee letter
    const plate = mat(color);
    box(g, 0.35, 1.9, 0.9, plate, -0.28, 1.05, 0);
    box(g, 0.35, 0.32, 0.9, plate, 0.02, 1.72, 0);
    box(g, 0.35, 0.32, 0.9, plate, 0.02, 0.95, 0);
    box(g, 0.35, 0.32, 0.9, plate, 0.02, 1.32, 0);
    box(g, 0.35, 1.9, 0.9, plate, 0.34, 1.05, 0);
    for (let i = 0; i < 8; i++) sphere(g, 0.08, mat(0xfff1c4), -0.52, 0.35 + i * 0.24, 0);
  } else { // film strip coil
    for (let i = 0; i < 5; i++) torus(g, 0.75 - i * 0.1, 0.14, mat(i % 2 ? ink : color), 0, 0.24 + i * 0.16, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      box(g, 0.16, 0.06, 0.12, creamM, Math.cos(a) * 0.7, 0.34, Math.sin(a) * 0.7, 0, -a, 0);
    }
  }
}

function buildAlpine(g, v, color) {
  const wood = mat(color);
  const roof = mat(shade(color, 0.52));
  const snow = mat(0xf7fbfa);
  const glass = mat(0x6d8a92, { roughness: 0.14 });
  const tree = mat(0x2f5a4a);
  box(g, 3.0, 0.18, 2.1, snow, 0, 0.09, 0);
  if (v === 0) { // A-frame
    box(g, 1.8, 0.16, 1.5, wood, 0, 0.22, 0);
    for (let s = -1; s <= 1; s += 2) box(g, 0.16, 2.3, 1.6, wood, s * 0.62, 1.35, 0, 0, 0, s * -0.55);
    box(g, 0.6, 1.45, 0.08, glass, 0, 1.12, 0.76);
    box(g, 0.08, 1.3, 1.1, glass, -0.66, 1.15, 0.8, 0, 0, -0.55);
  } else if (v === 1) { // glass cabin
    box(g, 2.1, 1.25, 1.2, mat(0x8eaaa8, { transparent: true, opacity: 0.5, roughness: 0.12 }), 0, 0.78, 0);
    box(g, 2.35, 0.14, 1.45, roof, 0, 1.48, 0);
    for (const x of [-1.05, 1.05]) for (const z of [-0.6, 0.6]) box(g, 0.09, 1.25, 0.09, dark, x, 0.78, z);
    box(g, 0.75, 0.9, 0.05, mat(0x433a34), -0.5, 0.66, 0.63);
  } else if (v === 2) { // barn loft
    box(g, 2.3, 1.5, 1.5, wood, 0, 0.9, 0);
    add(g, new THREE.ConeGeometry(1.8, 0.85, 4), roof, 0, 2.05, 0, 0, Math.PI / 4, 0);
    box(g, 0.8, 0.65, 0.06, glass, -0.45, 1.0, 0.77);
    box(g, 0.42, 0.95, 0.06, dark, 0.55, 0.65, 0.77);
    box(g, 0.32, 0.8, 0.32, mat(0x7a6f63), -0.7, 2.42, -0.35);
  } else if (v === 3) { // stone hut
    box(g, 2.2, 1.15, 1.5, mat(light(color, 0.25)), 0, 0.72, 0);
    box(g, 2.5, 0.2, 1.75, roof, 0, 1.38, 0);
    box(g, 0.62, 0.62, 0.06, glass, -0.35, 0.92, 0.77);
    box(g, 0.42, 0.85, 0.06, mat(0x4c3a2f), 0.5, 0.6, 0.77);
  } else if (v === 4) { // pine cabin
    box(g, 1.9, 1.25, 1.4, wood, 0, 0.78, 0);
    const roofMesh = box(g, 2.25, 0.14, 1.75, roof, 0, 1.55, 0, 0, 0, 0.08);
    box(g, 0.9, 0.7, 0.05, glass, 0, 0.9, 0.72);
    box(g, 0.09, 0.55, 0.09, dark, 0, 0.53, 0.78);
    for (let i = 0; i < 3; i++) cone(g, 0.42 - i * 0.05, 0.9, tree, -1.35 - i * 0.18, 0.85 + i * 0.16, -0.55);
  } else if (v === 5) { // ridge lodge
    box(g, 2.6, 1.45, 1.7, wood, 0, 0.9, 0);
    box(g, 2.85, 0.2, 1.95, roof, 0, 1.75, 0);
    for (let i = -1; i <= 1; i++) box(g, 0.42, 0.6, 0.05, glass, i * 0.7, 1.05, 0.87);
    box(g, 0.44, 0.98, 0.06, mat(0x513c2f), 0, 0.67, 0.87);
    box(g, 0.28, 0.75, 0.28, mat(0x7b7064), 0.7, 2.22, -0.4);
  } else if (v === 6) { // treehouse
    for (const x of [-0.7, 0.7]) for (const z of [-0.5, 0.5]) cyl(g, 0.12, 0.15, 2.1, mat(0x6f5642), x, 1.05, z);
    box(g, 2.0, 1.0, 1.4, wood, 0, 2.3, 0);
    box(g, 2.3, 0.14, 1.65, roof, 0, 2.9, 0);
    box(g, 1.0, 0.62, 0.05, glass, 0, 2.36, 0.72);
    box(g, 0.9, 0.1, 0.55, mat(0x7c6049), -1.2, 1.8, 0.1);
  } else { // sauna cabin
    box(g, 1.5, 1.05, 1.25, wood, -0.35, 0.68, 0);
    box(g, 1.75, 0.14, 1.45, roof, -0.35, 1.3, 0);
    box(g, 0.95, 0.92, 0.95, mat(shade(color, 0.68)), 0.95, 0.62, 0.1);
    box(g, 0.55, 0.85, 0.05, mat(0x4f382b), -0.35, 0.62, 0.66);
    for (let i = 0; i < 4; i++) sphere(g, 0.14, mat(0x7c7468), 0.7 + i * 0.12, 1.16, 0.1, 1, 0.7, 1);
    box(g, 0.22, 0.65, 0.22, mat(0x8b7e70), 0.95, 1.44, -0.3);
  }
}

function buildBarber(g, v, color) {
  const metal = mat(0xc8c4bc, { metalness: 0.55, roughness: 0.3 });
  const ox = mat(color);
  const creamM = mat(0xf1eadf);
  if (v === 0) { // barber chair
    box(g, 1.1, 0.24, 1.05, ox, 0, 0.65, 0.05);
    box(g, 1.1, 1.15, 0.22, ox, 0, 1.38, -0.5, -0.12, 0, 0);
    box(g, 0.85, 0.16, 0.8, ox, 0, 1.0, 0.45, -0.1, 0, 0);
    box(g, 1.3, 0.12, 0.28, metal, 0, 0.42, 0.62);
    cyl(g, 0.16, 0.2, 0.5, metal, 0, 0.32, 0.02);
    cyl(g, 0.44, 0.48, 0.12, metal, 0, 0.08, 0.02);
    torus(g, 0.42, 0.05, metal, 0.68, 0.95, 0.2, 0, Math.PI / 2, 0, Math.PI);
  } else if (v === 1) { // clippers
    box(g, 0.62, 1.35, 0.46, ox, 0, 0.78, 0);
    box(g, 0.72, 0.18, 0.5, metal, 0, 1.54, 0);
    for (let i = 0; i < 7; i++) box(g, 0.06, 0.12, 0.06, metal, -0.27 + i * 0.09, 1.68, 0.18);
    box(g, 0.48, 0.08, 0.04, dark, 0, 0.95, 0.24);
    box(g, 0.16, 0.28, 0.06, mat(0xd6c8a6), 0, 0.42, 0.24);
    torus(g, 0.16, 0.05, metal, 0, 0.18, 0.05, 0, 0, 0);
  } else if (v === 2) { // straight razor
    box(g, 1.9, 0.42, 0.06, metal, -0.45, 0.62, 0, 0, 0, 0.12);
    box(g, 1.9, 0.08, 0.08, mat(light(color, 0.3)), -0.45, 0.81, 0, 0, 0, 0.12);
    cyl(g, 0.13, 0.15, 1.5, ox, 0.92, 0.72, 0, 0, 0, -0.75);
    torus(g, 0.12, 0.04, metal, 0.16, 0.66, 0);
  } else if (v === 3) { // scissors
    for (const s of [-1, 1]) {
      box(g, 0.1, 1.6, 0.06, metal, s * 0.16, 1.02, 0, 0, 0, s * -0.2);
      torus(g, 0.25, 0.06, metal, s * 0.56, 0.95, 0, 0, 0, s * -0.3);
    }
    cyl(g, 0.08, 0.08, 0.14, dark, 0, 1.1, 0, Math.PI / 2, 0, 0);
  } else if (v === 4) { // shaving brush
    lathe(g, [[0,0],[0.36,0],[0.42,0.12],[0.32,1.15],[0.22,1.25],[0,1.25]], ox);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2;
      cone(g, 0.16, 0.85, creamM, Math.cos(a) * 0.16, 1.62, Math.sin(a) * 0.16, Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
    }
    sphere(g, 0.32, creamM, 0, 1.55, 0, 1, 1.15, 1);
  } else if (v === 5) { // comb
    box(g, 1.9, 0.26, 0.18, ox, 0, 0.95, 0);
    for (let i = 0; i < 13; i++) box(g, 0.07, 0.78, 0.12, mat(light(color, 0.45)), -0.84 + i * 0.14, 0.46, 0);
  } else if (v === 6) { // pomade jar
    lathe(g, [[0,0],[0.68,0],[0.74,0.1],[0.74,0.72],[0.66,0.8],[0,0.8]], ox);
    cyl(g, 0.72, 0.72, 0.22, metal, 0, 0.9, 0);
    cyl(g, 0.46, 0.46, 0.03, creamM, 0, 0.6, 0.74);
    box(g, 0.46, 0.05, 0.04, dark, 0, 0.64, 0.77);
  } else { // round mirror
    torus(g, 0.86, 0.1, metal, 0, 1.35, 0, 0, 0, 0);
    cyl(g, 0.8, 0.8, 0.08, mat(0xaab8bb, { roughness: 0.08, metalness: 0.4 }), 0, 1.35, -0.06, Math.PI / 2, 0, 0);
    box(g, 0.12, 1.2, 0.12, dark, 0, 0.56, -0.02);
    box(g, 0.9, 0.12, 0.42, dark, 0, 0.06, 0);
    box(g, 0.32, 0.4, 0.06, creamM, 0.55, 0.2, 0.15);
  }
}

function buildPets(g, v, color) {
  const m = mat(color);
  const l = mat(light(color, 0.35));
  const d = mat(shade(color, 0.5));
  const darkM = mat(0x30261e);
  const eye = mat(0x1a1512);
  if (v === 0 || v === 4 || v === 7) { // dogs
    const scale = v === 4 ? 0.78 : 1;
    sphere(g, 0.62, m, 0, 0.7, 0, 1, 0.95, 1.55);
    sphere(g, 0.46, m, 0, 1.18, 0.68, 1, 1, 1);
    sphere(g, 0.26, l, 0, 1.02, 1.06, 1, 0.75, 0.9);
    sphere(g, 0.14, darkM, -0.2, 1.36, 0.68, 0.55, 1.25, 0.5);
    sphere(g, 0.14, darkM, 0.2, 1.36, 0.68, 0.55, 1.25, 0.5);
    sphere(g, 0.07, eye, -0.18, 1.24, 1.02);
    sphere(g, 0.07, eye, 0.18, 1.24, 1.02);
    for (const x of [-0.34, 0.34]) for (const z of [-0.48, 0.46]) cyl(g, 0.13, 0.15, 0.52, m, x, 0.28, z);
    const tail = cyl(g, 0.08, 0.11, 0.72, m, 0.1, 0.92, -1.0, 0.75, 0, 0);
    torus(g, 0.2, 0.06, d, 0, 1.3, -0.05, Math.PI / 2, 0, 0);
    g.scale.setScalar(scale);
  } else if (v === 1 || v === 5) { // cats
    const base = v === 5 ? mat(light(color, 0.18)) : m;
    lathe(g, [[0,0],[0.5,0.02],[0.62,0.45],[0.46,1.05],[0.26,1.18],[0,1.18]], base);
    sphere(g, 0.44, base, 0, 1.35, 0.05, 1, 0.9, 1);
    cone(g, 0.19, 0.42, base, -0.26, 1.78, 0.02, 0, 0, 0.18);
    cone(g, 0.19, 0.42, base, 0.26, 1.78, 0.02, 0, 0, -0.18);
    sphere(g, 0.07, eye, -0.16, 1.4, 0.4);
    sphere(g, 0.07, eye, 0.16, 1.4, 0.4);
    torus(g, 0.42, 0.09, base, 0.54, 0.55, -0.25, 0, 0, -0.3, Math.PI * 1.1);
    sphere(g, 0.3, l, 0, 0.55, 0.42, 0.9, 0.8, 0.55);
  } else if (v === 2) { // rabbit
    lathe(g, [[0,0],[0.46,0.02],[0.56,0.5],[0.42,0.95],[0,1.05]], m);
    sphere(g, 0.36, m, 0, 1.26, 0.2, 1, 0.9, 1);
    for (const s of [-1, 1]) sphere(g, 0.13, m, s * 0.17, 1.82, 0.15, 0.55, 2.1, 0.55).rotation.z = s * -0.15;
    sphere(g, 0.07, eye, -0.13, 1.32, 0.5);
    sphere(g, 0.07, eye, 0.13, 1.32, 0.5);
    sphere(g, 0.1, l, 0, 1.22, 0.54);
    sphere(g, 0.2, l, 0, 0.34, 0.44, 1.2, 0.8, 0.7);
    torus(g, 0.16, 0.06, l, -0.36, 0.3, -0.42, 1.3, 0, 0);
  } else if (v === 3) { // bird
    const teal = mat(0x4c8f8b);
    sphere(g, 0.42, m, 0, 0.98, 0, 1, 0.9, 1.4);
    sphere(g, 0.34, l, 0, 1.42, 0.34, 1, 0.95, 1);
    cone(g, 0.13, 0.26, mat(0xe0a34a), 0, 1.36, 0.7, Math.PI / 2, 0, 0);
    sphere(g, 0.07, eye, -0.17, 1.5, 0.58);
    sphere(g, 0.07, eye, 0.17, 1.5, 0.58);
    sphere(g, 0.28, teal, -0.42, 1.0, -0.02, 0.35, 0.75, 1.2);
    sphere(g, 0.28, teal, 0.42, 1.0, -0.02, 0.35, 0.75, 1.2);
    cone(g, 0.18, 0.52, m, 0, 1.0, -0.66, -1.2, 0, 0);
    cone(g, 0.1, 0.42, m, 0, 1.86, 0.12);
    for (const x of [-0.14, 0.14]) cyl(g, 0.03, 0.03, 0.42, mat(0xc5914a), x, 0.42, 0.06);
    box(g, 0.7, 0.12, 0.12, mat(0x8a6b4e), 0, 0.2, 0.06);
  } else if (v === 6) { // guinea pig
    sphere(g, 0.62, m, 0, 0.66, 0, 1.2, 0.95, 1.45);
    sphere(g, 0.42, m, 0, 0.9, 0.6, 1, 0.95, 0.9);
    sphere(g, 0.16, d, -0.28, 1.25, 0.42, 0.8, 0.8, 0.55);
    sphere(g, 0.16, d, 0.28, 1.25, 0.42, 0.8, 0.8, 0.55);
    sphere(g, 0.06, eye, -0.15, 1.0, 0.98);
    sphere(g, 0.06, eye, 0.15, 1.0, 0.98);
    sphere(g, 0.09, mat(0xc98d7b), 0, 0.92, 1.04);
    for (let i = 0; i < 4; i++) sphere(g, 0.18, l, -0.5 + i * 0.33, 0.26, 0.35, 1, 0.8, 1);
    sphere(g, 0.2, l, 0, 0.56, -0.82, 1, 0.8, 0.8);
    cone(g, 0.12, 0.35, mat(0x7fa04a), 0.65, 0.35, 0.45, 0, 0, -0.6);
  }
}

function buildCocktail(g, v, color) {
  const glass = mat(0xe6f0ee, { roughness: 0.08, transparent: true, opacity: 0.42 });
  const liquid = mat(color, { roughness: 0.2, transparent: true, opacity: 0.86 });
  const brass = gold;
  const ice = mat(0xf2f8f7, { roughness: 0.1, transparent: true, opacity: 0.55 });
  const pick = mat(0xd8b06a);
  if (v === 0) { // coupe + foam
    lathe(g, [[0,0],[0.62,0],[0.68,0.05],[0.1,0.18],[0.09,1.25],[0.42,1.32],[0.58,1.85],[0.52,1.9],[0.1,1.5],[0,1.5]], glass);
    lathe(g, [[0,0],[0.5,0],[0.55,0.08],[0.36,0.3],[0,0.32]], liquid, 0, 1.56, 0);
    sphere(g, 0.36, mat(0xf7f2e8), 0, 1.8, 0, 1, 0.1, 1);
    box(g, 0.05, 0.05, 0.95, pick, 0.15, 1.9, -0.1, 0.5, 0, 0);
  } else if (v === 1) { // rocks glass + big rock
    lathe(g, [[0,0],[0.58,0],[0.62,0.08],[0.6,1.0],[0.54,1.02],[0.5,0.12],[0,0.12]], glass);
    cyl(g, 0.52, 0.52, 0.58, liquid, 0, 0.46, 0);
    box(g, 0.5, 0.5, 0.5, ice, 0.02, 0.72, 0.02, 0.2, 0.4, 0.1);
    torus(g, 0.85, 0.08, mat(0xd9853d), 0.3, 1.08, 0, 0.2, 0, 0.2, Math.PI * 0.8);
  } else if (v === 2) { // highball
    lathe(g, [[0,0],[0.44,0],[0.48,0.08],[0.46,1.85],[0.42,1.88],[0.4,0.14],[0,0.14]], glass);
    cyl(g, 0.41, 0.41, 1.35, liquid, 0, 0.86, 0);
    for (let i = 0; i < 3; i++) box(g, 0.32, 0.32, 0.32, ice, (i - 1) * 0.14, 0.5 + i * 0.32, (i % 2) * 0.12 - 0.06, 0.2, i, 0.1);
    cyl(g, 0.04, 0.04, 1.45, pick, 0.12, 1.25, 0.1, 0, 0, 0.08);
    torus(g, 0.55, 0.09, mat(0x56a055), 0.16, 1.78, 0, 0, 0, 0.4, Math.PI * 0.85);
  } else if (v === 3) { // wine glass spritz
    lathe(g, [[0,0],[0.52,0],[0.58,0.05],[0.08,0.2],[0.08,1.45],[0.36,1.55],[0.58,2.25],[0.5,2.32],[0.36,1.95],[0.28,1.58],[0.06,1.5],[0,1.5]], glass);
    lathe(g, [[0,0],[0.42,0],[0.52,0.25],[0.3,0.55],[0,0.58]], liquid, 0, 1.68, 0);
    sphere(g, 0.2, mat(0xe95771), 0.06, 2.0, 0.2, 1, 0.8, 1);
    sphere(g, 0.16, mat(0xf4c74a), -0.15, 2.06, 0.12, 1, 0.9, 1);
    torus(g, 0.38, 0.08, mat(0xdf7d51), 0, 1.7, 0, Math.PI / 2, 0, 0);
  } else if (v === 4) { // copper mug
    lathe(g, [[0,0],[0.62,0],[0.66,0.1],[0.64,1.3],[0.58,1.34],[0.54,0.14],[0,0.14]], mat(0xb96b3f, { metalness: 0.55, roughness: 0.32 }));
    cyl(g, 0.54, 0.54, 0.86, liquid, 0, 0.6, 0);
    torus(g, 0.46, 0.1, mat(0xb96b3f, { metalness: 0.55 }), 0.72, 0.75, 0, 0, 0, Math.PI * 0.55);
    torus(g, 0.58, 0.05, mat(0xc47a4d, { metalness: 0.5 }), 0, 1.32, 0, Math.PI / 2, 0, 0);
    sphere(g, 0.2, mat(0x6aa84f), -0.2, 1.5, 0.1);
  } else if (v === 5) { // tiki mug
    lathe(g, [[0,0],[0.5,0],[0.6,0.35],[0.64,1.2],[0.44,1.62],[0.26,1.72],[0.28,1.95],[0.36,2.02],[0.2,2.06],[0.14,1.75],[0,1.7]], mat(color, { roughness: 0.5 }));
    sphere(g, 0.16, mat(0xf4e8d2), 0, 1.02, 0.56, 1, 0.85, 0.4);
    sphere(g, 0.05, mat(0x161616), -0.09, 1.12, 0.7);
    sphere(g, 0.05, mat(0x161616), 0.09, 1.12, 0.7);
    box(g, 0.32, 0.05, 0.08, mat(0xf4e8d2), 0, 0.86, 0.67);
    for (let i = 0; i < 4; i++) cone(g, 0.08, 0.24, mat(0xe7b24e), -0.24 + i * 0.16, 2.18, 0.02);
  } else if (v === 6) { // julep cup
    lathe(g, [[0,0],[0.48,0],[0.52,0.08],[0.55,1.1],[0.58,1.15],[0.5,1.2],[0.45,0.14],[0,0.14]], mat(0xcfc6b3, { metalness: 0.65, roughness: 0.25 }));
    lathe(g, [[0,0],[0.43,0],[0.5,0.85],[0.45,0.86],[0.4,0.1],[0,0.1]], liquid, 0, 0.2, 0);
    for (let i = 0; i < 4; i++) sphere(g, 0.16, ice, Math.cos(i * 1.6) * 0.18, 1.0 + i * 0.03, Math.sin(i * 1.6) * 0.18, 1, 0.8, 1);
    for (let i = 0; i < 5; i++) cone(g, 0.14, 0.46, mat(0x3f8a52), Math.cos(i * 1.25) * 0.22, 1.46, Math.sin(i * 1.25) * 0.22);
  } else { // decanter
    const glassD = mat(0xdde8e6, { roughness: 0.08, transparent: true, opacity: 0.45 });
    lathe(g, [[0,0],[0.72,0],[0.82,0.22],[0.78,1.15],[0.42,1.55],[0.28,1.7],[0.26,2.25],[0.16,2.3],[0,2.3]], glassD);
    lathe(g, [[0,0],[0.62,0],[0.72,0.22],[0.68,0.8],[0,0.9]], mat(color, { transparent: true, opacity: 0.65, roughness: 0.2 }), 0, 0.15, 0);
    sphere(g, 0.26, glassD, 0, 2.48, 0, 1, 0.75, 1);
    torus(g, 0.38, 0.07, glassD, 0.82, 1.35, 0, 0, 0, Math.PI * 0.55);
  }
}

function buildMuseum(g, v, color) {
  const clay = mat(color, { roughness: 0.6 });
  const goldM = mat(0xd9b36a, { metalness: 0.55, roughness: 0.3 });
  const stone = mat(0xd8d2c4);
  if (v === 0) { // amphora
    lathe(g, [[0,0],[0.42,0],[0.5,0.12],[0.86,0.75],[0.7,1.55],[0.36,1.95],[0.42,2.18],[0.3,2.25],[0.22,2.0],[0,1.92]], clay);
    for (const s of [-1, 1]) torus(g, 0.34, 0.07, clay, s * 0.66, 1.45, 0, 0, 0, s * 0.2, Math.PI * 0.9);
    torus(g, 0.56, 0.05, mat(light(color, 0.5)), 0, 1.2, 0, 0, 0, 0);
  } else if (v === 1) { // bust
    lathe(g, [[0,0],[0.5,0],[0.56,0.12],[0.44,0.95],[0.72,1.25],[0.5,1.42],[0,1.42]], stone);
    sphere(g, 0.44, stone, 0, 1.72, 0, 0.9, 1.12, 0.92);
    sphere(g, 0.19, stone, 0, 1.52, 0.36, 0.7, 1.4, 0.6);
    sphere(g, 0.1, stone, -0.22, 1.58, 0.05, 1, 1, 0.5);
    sphere(g, 0.1, stone, 0.22, 1.58, 0.05, 1, 1, 0.5);
    box(g, 0.95, 0.14, 0.95, dark, 0, 0.07, 0);
  } else if (v === 2) { // framed painting
    box(g, 2.2, 1.65, 0.12, mat(shade(color, 0.5)), 0, 1.05, 0);
    box(g, 1.92, 1.37, 0.14, mat(0xf0e7d2), 0, 1.05, 0.03);
    const c1 = mat(0x274d8f); const c2 = mat(0xe7b84b); const c3 = mat(0xd55a3a);
    sphere(g, 0.45, c1, -0.35, 0.92, 0.12, 1.2, 1, 0.15);
    sphere(g, 0.3, c2, 0.35, 1.25, 0.12, 1, 1, 0.15);
    box(g, 0.75, 0.2, 0.06, c3, 0.24, 0.74, 0.12, 0, 0, -0.25);
    torus(g, 0.86, 0.08, dark, 0, 1.88, -0.02, 0, 0, 0, Math.PI);
    box(g, 0.08, 0.35, 0.08, dark, 0, 2.02, -0.02);
  } else if (v === 3) { // mask
    sphere(g, 0.72, mat(0x5e3b2a), 0, 1.1, 0, 0.85, 1.15, 0.45);
    for (const s of [-1, 1]) { sphere(g, 0.16, dark, s * 0.28, 1.22, 0.28, 1, 0.7, 0.4); sphere(g, 0.06, cream, s * 0.28, 1.22, 0.36, 1, 0.7, 0.5); }
    box(g, 0.2, 0.42, 0.22, mat(0x5e3b2a), 0, 1.0, 0.3);
    box(g, 0.42, 0.09, 0.18, dark, 0, 0.72, 0.28);
    for (let i = 0; i < 5; i++) {
      const c = mat([0xd54a32, 0xe9b74a, 0x3e7d72, 0xf0e4ca, 0x2a3f73][i]);
      cone(g, 0.15, 0.96, c, (i - 2) * 0.25, 1.95 + (i % 2) * 0.12, -0.1, 0, 0, (i - 2) * -0.14);
    }
  } else if (v === 4) { // crown
    cyl(g, 0.72, 0.78, 0.5, goldM, 0, 0.45, 0);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      cone(g, 0.18, 0.62, goldM, Math.cos(a) * 0.68, 0.98, Math.sin(a) * 0.68);
      sphere(g, 0.09, mat(i % 2 ? 0xb83232 : 0x2b6f9c), Math.cos(a) * 0.72, 0.66, Math.sin(a) * 0.72);
    }
    torus(g, 0.72, 0.06, mat(light(0xd9b36a, 0.2)), 0, 0.7, 0);
  } else if (v === 5) { // astrolabe
    const brass = mat(0xc49c4a, { metalness: 0.65, roughness: 0.3 });
    torus(g, 1.1, 0.07, brass, 0, 1.2, 0);
    torus(g, 0.88, 0.05, brass, 0, 1.2, 0, 0, 0.4, 0);
    torus(g, 0.7, 0.035, brass, 0, 1.2, 0, 0.45, 0, 0);
    torus(g, 0.52, 0.035, brass, 0, 1.2, 0, 0, 0, 0.55);
    cyl(g, 0.08, 0.08, 0.34, brass, 0, 1.2, 0, Math.PI / 2, 0, 0);
    sphere(g, 0.21, mat(0x3c6f91), 0, 1.2, 0);
    torus(g, 0.2, 0.05, brass, 0, 2.42, 0, 0, 0, 0);
    box(g, 0.1, 0.72, 0.1, brass, 0, 0.42, 0);
    cyl(g, 0.45, 0.52, 0.12, dark, 0, 0.06, 0);
  } else if (v === 6) { // ceramic plate
    const c = mat(color, { roughness: 0.4 });
    lathe(g, [[0,0],[0.62,0],[0.68,0.05],[1.36,0.18],[1.48,0.28],[1.4,0.34],[1.0,0.2],[0,0.18]], c);
    torus(g, 0.74, 0.035, mat(light(color, 0.4)), 0, 0.16, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      sphere(g, 0.16, mat(0x274d8f), Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.9, 1.5, 0.12, 0.8).rotation.y = -a;
    }
    sphere(g, 0.24, mat(0xe7b84b), 0, 0.22, 0, 1, 0.12, 1);
    box(g, 1.7, 0.16, 1.7, mat(0x2a2a2a), 0, -0.04, 0);
  } else { // modern sculpture
    const c = mat(color, { roughness: 0.35 });
    cyl(g, 0.65, 0.72, 0.18, dark, 0, 0.09, 0);
    torus(g, 0.62, 0.16, c, 0, 0.86, 0, 0.3, 0.4, 0);
    torus(g, 0.48, 0.14, mat(light(color, 0.35)), 0.06, 1.58, 0.1, 1.1, 0.2, 0.4);
    sphere(g, 0.32, mat(0xe7b84b), -0.48, 1.72, 0.2);
    box(g, 0.14, 1.1, 0.14, dark, 0.52, 0.78, -0.2, 0, 0, 0.22);
  }
}

function buildFestival(g, v, color) {
  const ink = mat(0x1c1820);
  const chrome = mat(0xd8d4da, { metalness: 0.6, roughness: 0.25 });
  const lime = mat(0xd7ff3f);
  const mag = mat(0xff2fa0);
  const cyan = mat(0x45e0ff);
  if (v === 0) { // guitar
    lathe(g, [[0,0],[0.48,0],[0.62,0.3],[0.4,0.72],[0.58,1.05],[0.34,1.35],[0,1.35]], mat(color, { roughness: 0.4 })).rotation.x = 0.2;
    cyl(g, 0.13, 0.15, 1.5, mat(0x7a5a3b), 0.1, 2.02, 0, 0.2, 0, -0.12);
    box(g, 0.34, 0.58, 0.12, mat(0x2c2320), 0.2, 2.95, 0.04, 0, 0, -0.12);
    for (let i = 0; i < 4; i++) cyl(g, 0.06, 0.06, 0.12, chrome, 0.12 + i * 0.07, 3.08, 0.02, 0, 0, i * 0.3 - 0.45);
    cyl(g, 0.19, 0.19, 0.05, ink, 0, 0.92, 0.44, Math.PI / 2, 0, 0);
  } else if (v === 1) { // microphone
    cyl(g, 0.14, 0.18, 1.75, ink, 0, 0.88, 0, 0.12, 0, 0);
    sphere(g, 0.4, chrome, 0, 1.9, 0.11, 1, 1.15, 1);
    for (let i = 0; i < 5; i++) torus(g, 0.36 - i * 0.03, 0.025, ink, 0, 1.62 + i * 0.14, 0.11, Math.PI / 2, 0, 0);
    cyl(g, 0.45, 0.5, 0.1, dark, 0, 0.05, 0);
    torus(g, 0.16, 0.06, mag, 0, 1.05, 0, 0, 0, 0);
  } else if (v === 2) { // speaker stack
    box(g, 1.55, 2.0, 1.15, mat(0x1a1622), 0, 1.05, 0);
    cyl(g, 0.48, 0.48, 0.08, ink, 0, 0.72, 0.6, Math.PI / 2, 0, 0, 48);
    cyl(g, 0.19, 0.19, 0.1, orangeMat(), 0, 0.72, 0.64, Math.PI / 2, 0, 0, 36);
    cyl(g, 0.23, 0.23, 0.08, ink, 0, 1.62, 0.6, Math.PI / 2, 0, 0, 36);
    box(g, 1.72, 0.14, 1.25, lime, 0, 2.08, 0);
    box(g, 1.1, 0.2, 0.6, mat(0x2a2434), -0.85, 0.3, 0.2);
  } else if (v === 3) { // keyboard
    box(g, 2.5, 0.22, 1.05, mat(0x1b1822), 0, 0.55, 0);
    for (let i = 0; i < 12; i++) box(g, 0.17, 0.1, 0.65, mat(0xf7f4ea), -1.02 + i * 0.185, 0.7, 0.12);
    for (let i = 0; i < 8; i++) box(g, 0.1, 0.14, 0.38, ink, -0.93 + i * 0.26, 0.76, -0.04);
    box(g, 1.3, 0.14, 0.08, cyan, 0, 0.68, -0.46);
    box(g, 0.18, 0.2, 0.2, mag, 1.02, 0.76, -0.36);
  } else if (v === 4) { // drums
    for (const [x, z, r, h, c] of [[-0.5, 0.1, 0.62, 0.58, mag], [0.62, 0.05, 0.5, 0.42, cyan], [0, -0.05, 0.46, 0.75, lime]]) {
      cyl(g, r, r, h, mat(0x1b1822), x, 0.85 + (h === 0.42 ? 0.55 : 0), z);
      torus(g, r, 0.05, mat(0xeae4d4), x, 1.14 + (h === 0.42 ? 0.55 : 0), z, Math.PI / 2, 0, 0);
      sphere(g, r * 0.92, mat(c === 0xd7ff3f ? 0xd7ff3f : 0x1f1b27), x, 0.57 + (h === 0.42 ? 0.55 : 0), z, 1, 0.04, 1);
    }
    for (const x of [-0.85, 1.0]) { cyl(g, 0.04, 0.04, 1.45, chrome, x, 1.5, 0); cyl(g, 0.55, 0.55, 0.04, mat(0xd7a54a, { metalness: 0.55 }), x, 2.26, 0, 0.22, 0, 0); }
    sphere(g, 0.3, mat(0x3f3b45), -0.5, 0.35, 0.1);
  } else if (v === 5) { // headphones
    torus(g, 0.95, 0.12, mat(color), 0, 1.45, 0, 0, 0, 0, Math.PI);
    for (const s of [-1, 1]) {
      cyl(g, 0.4, 0.44, 0.24, mat(0x1c1820), s * 0.95, 0.92, 0, 0, 0, Math.PI / 2, 44);
      cyl(g, 0.32, 0.32, 0.1, mag, s * 0.8, 0.92, 0, 0, 0, Math.PI / 2, 40);
      box(g, 0.12, 0.45, 0.1, chrome, s * 0.95, 1.3, 0);
    }
    torus(g, 0.22, 0.05, cyan, 0, 0.2, 0, Math.PI / 2, 0, 0);
  } else if (v === 6) { // spotlight
    cyl(g, 0.16, 0.22, 1.3, mat(0x1a1720), 0, 0.68, 0);
    cyl(g, 0.65, 0.65, 0.12, dark, 0, 0.06, 0);
    sphere(g, 0.58, mat(0x1a1720), 0, 1.62, 0, 1, 0.8, 1);
    cyl(g, 0.48, 0.58, 0.26, lime, 0.28, 1.72, 0.28, Math.PI / 2, 0, -0.4, 40);
    cyl(g, 0.38, 0.38, 0.05, mat(0xfff6c7), 0.42, 1.77, 0.42, Math.PI / 2, 0, -0.4, 36);
    for (let i = 0; i < 3; i++) box(g, 0.08, 0.5, 0.08, chrome, Math.cos(i * 2.1) * 0.3, 1.24, Math.sin(i * 2.1) * 0.3);
  } else { // festival pass + lanyard
    box(g, 1.45, 2.0, 0.12, mat(0x1b143e), 0, 1.08, 0, 0, -0.15, 0);
    box(g, 1.2, 0.52, 0.16, lime, 0, 1.52, 0.02, 0, -0.15, 0);
    box(g, 1.08, 0.08, 0.18, dark, 0, 1.52, 0.04, 0, -0.15, 0);
    box(g, 0.95, 0.55, 0.16, mag, 0, 0.78, 0.02, 0, -0.15, 0);
    torus(g, 0.62, 0.06, cyan, 0, 2.15, 0, 0, 0, 0, Math.PI);
    box(g, 0.14, 0.24, 0.14, chrome, 0, 2.1, 0);
    for (let i = 0; i < 3; i++) box(g, 0.5, 0.05, 0.18, cream, -0.3 + i * 0.3, 1.22, 0.03, 0, -0.15, 0);
  }
}
function orangeMat() { return mat(0xff6a3d); }

function buildCycling(g, v, color) {
  const tire = mat(0x17191d, { roughness: 0.7 });
  const rim = mat(0xd6dde5, { metalness: 0.55, roughness: 0.3 });
  const frame = mat(color);
  const lime = mat(0xc9f53a);
  const chrome = mat(0xd8dee5, { metalness: 0.6, roughness: 0.25 });
  if (v === 0 || v === 1) { // bikes
    for (const x of [-0.95, 0.95]) {
      torus(g, 0.62, 0.07, tire, x, 0.68, 0);
      torus(g, 0.54, 0.025, rim, x, 0.68, 0);
      cyl(g, 0.09, 0.09, 0.14, chrome, x, 0.68, 0, Math.PI / 2, 0, 0);
      for (let i = 0; i < 6; i++) box(g, 0.02, 1.04, 0.02, rim, x, 0.68, 0, i * Math.PI / 6, 0, 0);
    }
    const pts = [[-0.95,0.68,0,0.95,0.68],[-0.95,0.68,0,0.1,1.22],[-0.95,0.68,0,-0.25,1.48],[-0.25,1.48,0,0.82,1.45],[0.82,1.45,0,0.95,0.68],[0.1,1.22,0,0.82,1.45]];
    pts.forEach(([x1,y1,,x2,y2]) => {
      const dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy), ang=Math.atan2(dy,dx);
      box(g, len, 0.07, 0.07, v === 1 ? lime : frame, (x1+x2)/2, (y1+y2)/2, 0, 0, 0, ang);
    });
    box(g, 0.16, 0.09, 0.26, dark, -0.25, 1.56, 0);
    box(g, 0.32, 0.06, 0.08, dark, 0.88, 1.58, 0);
    box(g, 0.05, 0.42, 0.05, chrome, 0.78, 1.36, 0, 0, 0, 0.25);
    box(g, 0.36, 0.05, 0.05, dark, 0.92, 1.54, 0);
    cyl(g, 0.12, 0.12, 0.08, chrome, 0.1, 1.14, 0, Math.PI / 2, 0, 0);
    box(g, 0.55, 0.06, 0.05, dark, 0.1, 1.12, 0.12, 0, 0, 0.1);
    box(g, 0.26, 0.18, 0.1, mat(0x272b31), -0.25, 1.42, 0.02);
    if (v === 1) { box(g, 0.12, 0.26, 0.24, lime, -0.62, 0.95, 0); box(g, 0.36, 0.22, 0.26, lime, 0.85, 1.05, 0); }
  } else if (v === 2) { // helmet
    sphere(g, 0.9, frame, 0, 0.82, 0, 1.05, 0.62, 1.22);
    for (let i = 0; i < 5; i++) box(g, 0.1, 0.08, 1.2, dark, -0.55 + i * 0.28, 1.3, 0, 0, 0, 0);
    sphere(g, 0.82, mat(0x16191d), 0, 0.72, 0, 1.02, 0.4, 1.15);
    box(g, 0.08, 0.35, 0.08, lime, 0, 1.04, 0.95);
    torus(g, 0.44, 0.035, dark, 0, 0.35, 0.2, 0.25, 0, 0.2);
  } else if (v === 3) { // wheel
    torus(g, 1.08, 0.1, tire, 0, 1.12, 0);
    torus(g, 0.94, 0.03, rim, 0, 1.12, 0);
    cyl(g, 0.2, 0.2, 0.28, chrome, 0, 1.12, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      box(g, 0.022, 0.94, 0.022, rim, Math.cos(a) * 0.47, 1.12 + Math.sin(a) * 0.47, 0, 0, 0, a - Math.PI / 2);
    }
    box(g, 0.4, 0.14, 0.12, lime, 0.55, 1.95, 0);
    cyl(g, 0.05, 0.05, 0.32, chrome, 0.65, 2.13, 0);
  } else if (v === 4) { // pump
    cyl(g, 0.24, 0.28, 1.15, frame, 0, 0.72, 0);
    cyl(g, 0.07, 0.07, 1.15, chrome, 0, 1.85, 0);
    box(g, 0.92, 0.12, 0.16, lime, 0, 2.42, 0);
    cyl(g, 0.18, 0.18, 0.12, dark, 0, 1.28, 0);
    box(g, 0.52, 0.08, 0.58, dark, 0, 0.1, 0);
    box(g, 0.46, 0.08, 0.1, chrome, 0.45, 0.35, 0.0);
    cyl(g, 0.12, 0.1, 0.2, dark, 0.58, 0.46, 0);
    torus(g, 0.16, 0.05, dark, 0.66, 0.58, 0, 0, 0, 0, Math.PI);
  } else if (v === 5) { // bottle
    lathe(g, [[0,0],[0.45,0],[0.5,0.1],[0.5,1.55],[0.32,1.82],[0.26,1.88],[0.26,2.15],[0,2.15]], mat(0x253235, { roughness: 0.4 }));
    cyl(g, 0.28, 0.28, 0.22, lime, 0, 2.26, 0);
    box(g, 0.78, 0.72, 0.03, mat(0xf7f8f5), 0, 1.0, 0.52);
    box(g, 0.46, 0.07, 0.04, dark, 0, 1.12, 0.54);
    box(g, 0.32, 0.05, 0.04, mat(0x525b66), 0, 0.94, 0.54);
    torus(g, 0.44, 0.05, dark, 0, 1.87, 0, Math.PI / 2, 0, 0);
  } else if (v === 6) { // saddle bag
    box(g, 1.55, 0.95, 0.85, frame, 0, 0.68, 0);
    box(g, 1.42, 0.26, 0.94, mat(shade(color, 0.6)), 0, 1.18, 0);
    box(g, 0.42, 0.38, 0.06, lime, 0, 0.68, 0.45);
    box(g, 0.08, 0.98, 0.92, dark, -0.48, 0.74, 0);
    box(g, 0.08, 0.98, 0.92, dark, 0.48, 0.74, 0);
    torus(g, 0.26, 0.05, dark, -0.62, 1.22, 0, 0, 0, 0);
    torus(g, 0.26, 0.05, dark, 0.62, 1.22, 0, 0, 0, 0);
    cyl(g, 0.1, 0.1, 0.48, mat(0x5a4a38), 0, 0.25, 0, Math.PI / 2, 0, 0);
  } else if (v === 7) { // tool kit
    box(g, 1.6, 0.18, 1.05, dark, 0, 0.16, 0);
    box(g, 1.45, 0.12, 0.9, frame, 0, 0.3, 0);
    for (const [x, c] of [[-0.4, lime], [0, chrome], [0.4, lime]]) {
      box(g, 0.12, 0.68, 0.3, mat(c), x, 0.68, 0, 0, 0, x * 0.2);
    }
    torus(g, 0.22, 0.06, chrome, 0.55, 0.55, 0.26, 0, 0, 0.4);
    box(g, 0.6, 0.06, 0.2, chrome, -0.35, 0.46, 0.2, 0, 0.1, 0);
  } else { // jersey / cap? replaced by route sign
    cyl(g, 0.12, 0.14, 1.8, chrome, 0, 0.9, 0);
    box(g, 1.55, 1.05, 0.12, mat(0xf7f8f5), 0, 1.85, 0);
    box(g, 1.55, 0.42, 0.14, frame, 0, 1.55, 0.01);
    box(g, 0.75, 0.3, 0.14, lime, 0, 2.08, 0.02);
    box(g, 0.4, 0.07, 0.16, dark, 0, 1.55, 0.03);
    cone(g, 0.35, 0.55, dark, 0, 2.62, 0);
  }
}

const BUILDERS = {
  florist: buildFlorist,
  perfume: buildPerfume,
  cinema: buildCinema,
  alpine: buildAlpine,
  barber: buildBarber,
  pets: buildPets,
  cocktail: buildCocktail,
  museum: buildMuseum,
  festival: buildFestival,
  cycling: buildCycling,
};

function buildModel(item) {
  const { concept, variant, color } = item.model;
  const build = BUILDERS[concept];
  if (!build) throw new Error(`Unknown model concept: ${concept}`);
  const group = new THREE.Group();
  build(group, variant, color);
  return group;
}

async function renderItem(item, size = SIZE) {
  const scene = createScene();
  const group = buildModel(item);
  scene.add(group);
  fitToFrame(group);
  renderer.setSize(size, size, false);
  camera.aspect = 1;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  renderer.getContext().finish();
  const dataUrl = renderer.domElement.toDataURL('image/png');
  disposeScene(scene);
  return dataUrl;
}

window.renderItem = renderItem;
window.__itemRendererReady = true;
