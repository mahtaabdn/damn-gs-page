/* One Quad, moved by the paper's equations:
   rigid pose (Eq. 2), bilinear corner warp delta = b0 + b1 u + b2 v + b3 u v (Eq. 5-6),
   child centres x_j = mu' + R'(xi_j + delta(u_j, v_j)) (Eq. 7) and in-plane child rotation from the warp Jacobian (Eq. 8-9). */
import * as THREE from 'three';
import { OrbitControls } from '../vendor/jsm/OrbitControls.js';

const canvas = document.getElementById('quad-canvas');
const form = document.getElementById('pg-controls');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && form) {
  try { start(); } catch (err) {
    const fb = document.getElementById('pg-fallback');
    if (fb) fb.hidden = false;
    console.warn('Quad playground disabled:', err);
  }
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 4 / 3, 0.1, 50);
  camera.position.set(3.5, 2.35, 5.0);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.92, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 9;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 0.7;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  scene.add(new THREE.HemisphereLight(0xEEF4FF, 0xF6DCC6, 1.6));
  const key = new THREE.DirectionalLight(0xFFF2E2, 2.3);
  key.position.set(3, 5.5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xD8E6FF, 1.1);
  rim.position.set(-3, 2.5, -4);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ---------------- the Quad ---------------- */
  const S1 = 1.0, S2 = 0.72;                 // half extents (world units)
  const MU = new THREE.Vector3(0, 0.95, 0);  // canonical centre
  const SIGNS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const INK = 0x2A2140;

  const faceGeo = new THREE.PlaneGeometry(2 * S1, 2 * S2, 24, 18);
  const rest = faceGeo.attributes.position.array.slice();
  const face = new THREE.Mesh(faceGeo, new THREE.MeshStandardMaterial({
    color: 0xFDEBDD, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, roughness: 0.6
  }));
  scene.add(face);

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xD9651F, roughness: 0.45 });
  const edgeGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 12, 1);
  const edges = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(edgeGeo, edgeMat); m.castShadow = true; scene.add(m); return m; });
  const dotMat = new THREE.MeshStandardMaterial({ color: INK, roughness: 0.35 });
  const dots = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), dotMat); m.castShadow = true; scene.add(m); return m; });

  // children: a 3x3 grid in the parent's frame, coloured like a little texture
  const PALETTE = [0xF08A3C, 0x7B2F86, 0x2E8B83, 0xF2C14E, 0x6B7A99, 0xE9637A];
  const pattern = [0, 1, 3, 2, 0, 5, 3, 4, 1];
  const childGeo = new THREE.SphereGeometry(1, 40, 24);
  const children = [];
  let n = 0;
  for (const vv of [-0.58, 0, 0.58]) {
    for (const uu of [-0.62, 0, 0.62]) {
      const mat = new THREE.MeshPhysicalMaterial({ color: PALETTE[pattern[n]], roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.3 });
      const mesh = new THREE.Mesh(childGeo, mat);
      mesh.castShadow = true;
      const hat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ((n * 37) % 90 - 45) * Math.PI / 180 * 0.6);
      children.push({
        mesh,
        xi: new THREE.Vector3(uu * S1, vv * S2, (n % 2 ? 1 : -1) * 0.03),
        scale: new THREE.Vector3(0.27, 0.17, 0.085),
        hat
      });
      scene.add(mesh);
      n++;
    }
  }

  // corner trajectories (shown while the cubic motion plays)
  const pathMat = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.35 });
  const paths = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), pathMat); m.visible = false; scene.add(m); return m; });

  /* ---------------- parameters ---------------- */
  const inputs = {};
  ['turn', 'pitch', 'stretch', 'shear', 'lean', 'taper', 'saddle'].forEach((name) => { inputs[name] = form.elements[name]; });
  const P = {};
  function readInputs() { for (const k in inputs) P[k] = parseFloat(inputs[k].value); }
  function writeOutputs() {
    for (const k in inputs) {
      const out = inputs[k].parentElement.querySelector('output');
      const v = parseFloat(inputs[k].value);
      out.textContent = (k === 'turn' || k === 'pitch') ? Math.round(v) + '°' : v.toFixed(2);
    }
  }

  // b-vectors in the parent's local frame (x = u, y = v, z = normal)
  function coeffs(p) {
    return {
      b0: new THREE.Vector3(0, 0, 0),
      b1: new THREE.Vector3(p.stretch, 0, p.lean),
      b2: new THREE.Vector3(p.shear, 0, 0),
      b3: new THREE.Vector3(p.taper, 0, p.saddle)
    };
  }
  function delta(b, ub, vb, out) {
    return out.copy(b.b0).addScaledVector(b.b1, ub).addScaledVector(b.b2, vb).addScaledVector(b.b3, ub * vb);
  }
  function pose(p) {
    const R = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch * Math.PI / 180, p.turn * Math.PI / 180, 0, 'YXZ'));
    return { mu: MU.clone(), q: R };
  }

  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const zAxis = new THREE.Vector3(0, 0, 1);

  function place(p) {
    const b = coeffs(p);
    const { mu, q } = pose(p);
    // parent surface, Eq. (6)
    const pos = faceGeo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const u = rest[i], v = rest[i + 1];
      delta(b, u / S1, v / S2, tmp);
      tmp2.set(u, v, 0).add(tmp).applyQuaternion(q).add(mu);
      pos[i] = tmp2.x; pos[i + 1] = tmp2.y; pos[i + 2] = tmp2.z;
    }
    faceGeo.attributes.position.needsUpdate = true;
    faceGeo.computeVertexNormals();
    faceGeo.computeBoundingSphere();
    // corners, Eq. (4)
    const corners = SIGNS.map(([s, t]) => {
      delta(b, s, t, tmp);
      return new THREE.Vector3(s * S1, t * S2, 0).add(tmp).applyQuaternion(q).add(mu);
    });
    corners.forEach((c, k) => {
      dots[k].position.copy(c);
      const a = c, e = corners[(k + 1) % 4];
      const d = tmp.copy(e).sub(a);
      const len = d.length();
      edges[k].position.copy(a).addScaledVector(d, 0.5);
      edges[k].scale.set(1, len, 1);
      edges[k].quaternion.setFromUnitVectors(up, d.normalize());
    });
    // children, Eq. (7)-(9)
    for (const ch of children) {
      const ub = THREE.MathUtils.clamp(ch.xi.x / S1, -1, 1), vb = THREE.MathUtils.clamp(ch.xi.y / S2, -1, 1);
      delta(b, ub, vb, tmp);
      ch.mesh.position.copy(ch.xi).add(tmp).applyQuaternion(q).add(mu);
      // Jacobian of the warp in the plane (delta(0) = 0 here, so eta = delta)
      const du = tmp.copy(b.b1).addScaledVector(b.b3, vb).multiplyScalar(1 / S1);
      const dv = tmp2.copy(b.b2).addScaledVector(b.b3, ub).multiplyScalar(1 / S2);
      const A11 = 1 + du.x, A12 = dv.x, A21 = du.y, A22 = 1 + dv.y;
      const theta = Math.atan2(A21 - A12, A11 + A22);
      const qJ = new THREE.Quaternion().setFromAxisAngle(zAxis, theta);
      ch.mesh.quaternion.copy(q).multiply(qJ).multiply(ch.hat);
      ch.mesh.scale.copy(ch.scale);
    }
  }

  /* ---------------- cubic motion ---------------- */
  // each value is a cubic in t with zero constant term (the rest shape): c1 t + c2 t^2 + c3 t^3
  const CUBIC = {
    stretch: [0.9, -1.2, 0.6],
    shear: [-0.8, 2.6, -2.0],
    lean: [0.0, 1.5, -1.1],
    taper: [0.6, -2.2, 1.9],
    saddle: [1.6, -1.0, -0.1]
  };
  function cubicAt(t) {
    const p = {};
    for (const k in CUBIC) { const c = CUBIC[k]; p[k] = c[0] * t + c[1] * t * t + c[2] * t * t * t; }
    p.turn = 50 * (t - 0.5);
    p.pitch = 16 * Math.sin(Math.PI * t);
    return p;
  }
  function buildPaths() {
    for (let k = 0; k < 4; k++) {
      const pts = [];
      for (let i = 0; i <= 64; i++) {
        const p = cubicAt(i / 64), b = coeffs(p), { mu, q } = pose(p);
        const [s, t] = SIGNS[k];
        delta(b, s, t, tmp);
        pts.push(new THREE.Vector3(s * S1, t * S2, 0).add(tmp).applyQuaternion(q).add(mu));
      }
      paths[k].geometry.dispose();
      paths[k].geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.009, 6, false);
    }
  }
  buildPaths();

  let playing = false, t0 = 0;
  const playBtn = document.getElementById('pg-play');
  const resetBtn = document.getElementById('pg-reset');
  const faceBox = document.getElementById('pg-face');

  function setPlaying(on) {
    playing = on;
    playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    playBtn.textContent = on ? 'Pause' : 'Play cubic motion';
    paths.forEach((m) => { m.visible = on; });
    t0 = performance.now();
    if (!on) { readInputs(); place(P); }
  }
  playBtn.addEventListener('click', () => setPlaying(!playing));
  resetBtn.addEventListener('click', () => {
    setPlaying(false);
    for (const k in inputs) inputs[k].value = 0;
    writeOutputs(); readInputs(); place(P);
  });
  faceBox.addEventListener('change', () => { face.visible = faceBox.checked; edges.forEach((e) => { e.visible = faceBox.checked; }); });
  form.addEventListener('input', (ev) => {
    if (ev.target.type !== 'range') return;
    if (playing) setPlaying(false);
    writeOutputs(); readInputs(); place(P);
  });

  /* ---------------- render loop (only while visible) ---------------- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true, raf = 0;
  function frame(now) {
    raf = 0;
    if (playing) {
      const period = 4200;
      const phase = ((now - t0) % period) / period;
      const t = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);   // smooth back-and-forth over t in [0, 1]
      const p = cubicAt(t);
      for (const k in p) {
        const inp = inputs[k];
        const v = THREE.MathUtils.clamp(p[k], parseFloat(inp.min), parseFloat(inp.max));
        inp.value = v; p[k] = v;
      }
      writeOutputs();
      place(p);
    }
    controls.update();
    renderer.render(scene, camera);
    if (visible) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(canvas);

  readInputs(); writeOutputs(); place(P);
  raf = requestAnimationFrame(frame);
}
