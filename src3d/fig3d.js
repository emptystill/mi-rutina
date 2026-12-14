// Animaciones 3D de los ejercicios sin foto (Three.js).
// Usa las mismas poses que js/figures.js (lienzo 2D de 200×134, suelo en y=120) y las convierte a 3D:
// el plano de la pose es X/Y, la profundidad (Z) separa brazo/pierna cercanos y lejanos.
// Se empaqueta con esbuild en vendor/fig3d.js (ver README).
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Mesh, MeshStandardMaterial,
  CylinderGeometry, SphereGeometry, BoxGeometry, PlaneGeometry, Vector2, Vector3, PCFShadowMap,
  ACESFilmicToneMapping, SRGBColorSpace,
} from 'three';

const U = 1 / 60; // 60 unidades del lienzo = 1 metro (persona de ~1,75 m)
const SHOULDER = 11, HIP = 5.5; // media anchura de hombros y cadera (unidades del lienzo)
const Y = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0);

const COLORS = { skin: '#e7b08a', shirt: '#4f7cff', shorts: '#232a36', shoe: '#f1f3f6', sole: '#9aa3b0', hair: '#2b1d14', eye: '#151515' };
const mat = {};
const M = (c, r = 0.62, m = 0) => (mat[c + r] ||= new MeshStandardMaterial({ color: c, roughness: r, metalness: m }));

const to3 = (p, z = 0) => new Vector3((p[0] - 100) * U, (120 - p[1]) * U, z * U);

// ---------- Piezas ----------
function mesh(geo, material, parent, shadow = true) {
  const m = new Mesh(geo, material);
  m.castShadow = shadow; m.receiveShadow = shadow;
  parent.add(m);
  return m;
}
// Cilindro (cónico) de a hacia b. Geometría de altura 1 que se estira.
function seg(parent, ra, rb, material) {
  const m = mesh(new CylinderGeometry(rb * U, ra * U, 1, 20), material, parent);
  m.userData.place = (a, b) => {
    const d = new Vector3().subVectors(b, a);
    const L = d.length() || 1e-4;
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.divideScalar(L));
    m.scale.set(1, L, 1);
  };
  return m;
}
const ball = (parent, r, material) => mesh(new SphereGeometry(r * U, 24, 16), material, parent);

// ---------- Persona ----------
function buildPerson(scene, face) {
  const front = face === 0;
  const P = {};
  P.torso = seg(scene, 10.2, 8.4, M(COLORS.shirt));
  P.chest = ball(scene, 10.2, M(COLORS.shirt));
  P.waist = seg(scene, 8.6, 8.6, M(COLORS.shorts));
  P.pelvis = ball(scene, 8.6, M(COLORS.shorts));
  P.neck = seg(scene, 3.4, 3.2, M(COLORS.skin));
  P.head = ball(scene, 8.2, M(COLORS.skin));
  P.hair = ball(scene, 8.5, M(COLORS.hair, 0.9));
  P.faceSkin = ball(scene, 7.7, M(COLORS.skin));
  P.nose = ball(scene, 1.4, M(COLORS.skin));
  P.eyeL = ball(scene, 1.05, M(COLORS.eye, 0.3));
  P.eyeR = ball(scene, 1.05, M(COLORS.eye, 0.3));
  for (const s of ['1', '2']) {
    P['sh' + s] = ball(scene, 4.6, M(COLORS.shirt));
    P['ua' + s] = seg(scene, 3.8, 3.1, M(COLORS.skin));
    P['sl' + s] = seg(scene, 4.6, 4.2, M(COLORS.shirt));
    P['el' + s] = ball(scene, 3.1, M(COLORS.skin));
    P['fa' + s] = seg(scene, 3.1, 2.4, M(COLORS.skin));
    P['ha' + s] = ball(scene, 3.0, M(COLORS.skin));
    P['hp' + s] = ball(scene, 6.0, M(COLORS.shorts));
    P['th' + s] = seg(scene, 5.8, 4.4, M(COLORS.skin));
    P['so' + s] = seg(scene, 6.3, 5.6, M(COLORS.shorts));
    P['kn' + s] = ball(scene, 4.4, M(COLORS.skin));
    P['sn' + s] = seg(scene, 4.3, 3.0, M(COLORS.skin));
    P['an' + s] = ball(scene, 3.0, M(COLORS.skin));
    P['sh_' + s] = ball(scene, 1, M(COLORS.shoe, 0.5)); // zapatilla (esfera estirada)
  }
  P.front = front; P.face = face;
  return P;
}

// Mueve todas las piezas a la pose 2D p (ver js/figures.js)
function posePerson(P, p) {
  const front = P.front, face = front ? 1 : P.face;
  const neck = to3(p.neck), hip = to3(p.hip), head = to3(p.head);
  const spine = new Vector3().subVectors(hip, neck).normalize();
  const shoulderC = neck.clone().addScaledVector(spine, 3 * U);
  const up = new Vector3().subVectors(head, neck).normalize();

  // Hombros y caderas: de perfil se separan en Z; de frente, en X
  const side = (k, s) => {
    if (!front) return new Vector3(0, 0, (s === '1' ? 1 : -1) * k * U);
    const ref = s === '1' ? p.e1 : p.e2;
    return new Vector3((ref[0] < p.neck[0] ? -1 : 1) * k * U, 0, 0);
  };
  const sideLeg = (s) => {
    if (!front) return new Vector3(0, 0, (s === '1' ? 1 : -1) * HIP * U);
    const ref = s === '1' ? p.f1 : p.f2;
    return new Vector3((ref[0] < p.hip[0] ? -1 : 1) * HIP * U, 0, 0);
  };

  // Torso con sección ovalada (más ancho que profundo)
  P.torso.userData.place(shoulderC, hip);
  const depth = 0.62;
  P.torso.scale.x *= front ? 1 : depth; P.torso.scale.z *= front ? depth : 1;
  P.chest.position.copy(shoulderC); P.chest.quaternion.copy(P.torso.quaternion); P.chest.scale.set(front ? 1 : depth, 0.55, front ? depth : 1);
  const waistTop = shoulderC.clone().lerp(hip, 0.84);
  P.waist.userData.place(waistTop, hip);
  P.waist.scale.x *= front ? 1 : depth; P.waist.scale.z *= front ? depth : 1;
  P.pelvis.position.copy(hip); P.pelvis.quaternion.copy(P.torso.quaternion); P.pelvis.scale.set(front ? 1 : depth, 0.6, front ? depth : 1);
  P.neck.userData.place(neck, neck.clone().addScaledVector(up, 6 * U));

  // Cabeza: pelo detrás/arriba, cara hacia donde mira
  const fw = front ? new Vector3(0, 0, 1) : new Vector3(up.y, -up.x, 0).multiplyScalar(face);
  const lat = new Vector3().crossVectors(fw, up).normalize();
  P.head.position.copy(head);
  P.hair.position.copy(head).addScaledVector(fw, -1.7 * U).addScaledVector(up, 1.4 * U);
  P.faceSkin.position.copy(head).addScaledVector(fw, 1.3 * U).addScaledVector(up, -0.9 * U);
  P.nose.position.copy(head).addScaledVector(fw, 8.6 * U).addScaledVector(up, -0.8 * U);
  P.eyeL.position.copy(head).addScaledVector(fw, 7.6 * U).addScaledVector(up, 0.9 * U).addScaledVector(lat, 2.9 * U);
  P.eyeR.position.copy(head).addScaledVector(fw, 7.6 * U).addScaledVector(up, 0.9 * U).addScaledVector(lat, -2.9 * U);

  for (const s of ['1', '2']) {
    const off = side(SHOULDER, s);
    const sh = shoulderC.clone().add(off);
    const el = to3(p['e' + s]).add(off), ha = to3(p['h' + s]).add(off.clone().multiplyScalar(0.9));
    P['sh' + s].position.copy(sh);
    P['ua' + s].userData.place(sh, el);
    P['sl' + s].userData.place(sh, sh.clone().lerp(el, 0.45));
    P['el' + s].position.copy(el);
    P['fa' + s].userData.place(el, ha);
    P['ha' + s].position.copy(ha);

    const offL = sideLeg(s);
    const hp = hip.clone().add(offL), kn = to3(p['k' + s]).add(offL), an = to3(p['f' + s]).add(offL);
    P['hp' + s].position.copy(hp);
    P['th' + s].userData.place(hp, kn);
    P['so' + s].userData.place(hp, hp.clone().lerp(kn, front ? 0.4 : 0.46));
    P['kn' + s].position.copy(kn);
    P['sn' + s].userData.place(kn, an);
    P['an' + s].position.copy(an);
    // Zapatilla: hacia delante, perpendicular a la espinilla
    const shin = new Vector3().subVectors(an, kn).normalize();
    let dir = front ? new Vector3(offL.x > 0 ? 0.35 : -0.35, 0, 1).normalize() : new Vector3(-shin.y, shin.x, 0).multiplyScalar(-face);
    if (!front && dir.length() < 0.5) dir = new Vector3(face, 0, 0);
    dir.normalize();
    const shoe = P['sh_' + s];
    shoe.position.copy(an).addScaledVector(dir, 4.2 * U).addScaledVector(shin, 1.6 * U);
    shoe.quaternion.setFromUnitVectors(X, dir);
    shoe.scale.set(7.4 * U, 3.4 * U, 3.9 * U);
  }
}

// ---------- Accesorios ----------
function buildProps(scene, fig) {
  const dyn = [];
  const floor = mesh(new PlaneGeometry(14, 14), M('#262c36', 0.95), scene);
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  for (const pr of fig.props) {
    if (pr.t === 'mat') {
      const w = (pr.x2 - pr.x1) * U;
      const m = mesh(new BoxGeometry(w, 0.012, 0.62), M('#2f6f5a', 0.9), scene);
      m.position.set(((pr.x1 + pr.x2) / 2 - 100) * U, 0.006, 0);
    } else if (pr.t === 'wall') {
      // Pared detrás de la persona; si está delante (a la derecha) es una columna angosta para no tapar la cámara
      const r = pr.side === 'r';
      const m = mesh(new BoxGeometry(0.1, r ? 2.3 : 3.2, r ? 0.6 : 3), M(r ? '#4a5262' : '#363d4a', 0.95), scene);
      m.position.set((pr.x - 100) * U + (r ? 0.12 : -0.12), r ? 1.15 : 1.6, 0);
    } else if (pr.t === 'door') {
      const x = (pr.x - 100) * U;
      const frame = mesh(new BoxGeometry(0.08, 2.15, 1.05), M('#4a5160'), scene); frame.position.set(x + 0.06, 1.075, 0);
      const panel = mesh(new BoxGeometry(0.05, 2.0, 0.86), M('#6b4f3b', 0.7), scene); panel.position.set(x + 0.02, 1.0, 0);
      const knob = ball(scene, 2.2, M('#d1d5db', 0.3, 0.8)); knob.position.copy(to3([pr.x, 66])).setX(x - 0.03);
    } else if (pr.t === 'chair') {
      const x0 = (pr.x - 100) * U, seatY = (120 - pr.y) * U, w = 40 * U;
      const seat = mesh(new BoxGeometry(w, 0.05, 0.46), M('#8a6548', 0.7), scene); seat.position.set(x0 + w / 2, seatY, 0);
      for (const [dx, dz] of [[0.03, 0.19], [w - 0.03, 0.19], [0.03, -0.19], [w - 0.03, -0.19]]) {
        const leg = mesh(new BoxGeometry(0.04, seatY, 0.04), M('#5e4433', 0.7), scene); leg.position.set(x0 + dx, seatY / 2, dz);
      }
      const back = mesh(new BoxGeometry(0.05, 0.5, 0.46), M('#7a5a43', 0.7), scene); back.position.set(x0 + w - 0.03, seatY + 0.27, 0);
    } else if (pr.t === 'towel') {
      const a = seg(scene, 1.8, 1.8, M('#f3f4f6', 0.95)), b = seg(scene, 1.8, 1.8, M('#f3f4f6', 0.95));
      const anchor = to3(pr.from).setX((174 - 100) * U - 0.02);
      dyn.push((P) => { a.userData.place(anchor, P.ha1.position); b.userData.place(anchor, P.ha2.position); });
    } else if (pr.t === 'bag') {
      const g = mesh(new BoxGeometry(0.2, 0.26, 0.3), M('#ef6b4a', 0.75), scene);
      const pocket = mesh(new BoxGeometry(0.03, 0.1, 0.2), M('#d85638', 0.75), g); pocket.position.set(0.11, -0.04, 0);
      dyn.push((P) => { g.position.copy(P.ha1.position).lerp(P.ha2.position, 0.5); g.position.y -= 0.1; g.position.x += 0.03; });
    } else if (pr.t === 'dumbbell') {
      const g = mesh(new CylinderGeometry(0.02, 0.02, 0.2, 12), M('#cfd4dc', 0.35, 0.7), scene);
      for (const y of [0.085, -0.085]) {
        const pl = mesh(new CylinderGeometry(0.065, 0.065, 0.06, 24), M('#e0533d', 0.55, 0.1), g); pl.position.y = y;
      }
      dyn.push((P) => { g.position.copy(P.ha1.position); g.position.z += 0.035; g.position.y -= 0.02; g.rotation.set(0, 0, Math.PI / 2); });
    }
  }
  return dyn;
}

// ---------- Escena y dibujo ----------
let renderer = null;
const rigs = {};

export function init() {
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.outputColorSpace = SRGBColorSpace;
    return true;
  } catch (e) {
    renderer = null;
    return false;
  }
}

function rig(id, F) {
  if (rigs[id]) return rigs[id];
  const fig = F.data(id);
  const scene = new Scene();
  scene.add(new HemisphereLight('#e6ecff', '#3a3f4a', 1.25));
  const sun = new DirectionalLight('#ffffff', 2.4);
  sun.position.set(1.6, 3.2, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.5, far: 9 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const fill = new DirectionalLight('#9fb4ff', 0.6); fill.position.set(-2, 1.5, -1.5); scene.add(fill);
  const P = buildPerson(scene, fig.face);
  const dyn = buildProps(scene, fig);
  // Encuadre a partir del encuadre 2D de la figura
  const [x0, y0, w, h] = F.viewBox(id).split(' ').map(Number);
  const target = new Vector3((x0 + w / 2 - 100) * U, (120 - (y0 + h / 2)) * U, 0);
  const camera = new PerspectiveCamera(32, 1.5, 0.05, 50);
  const dist = (h * U / 2) / Math.tan((32 / 2) * Math.PI / 180) * 1.22;
  sun.target.position.copy(target); scene.add(sun.target);
  // Con pared a la derecha la cámara se queda casi de perfil para que la pared no tape a la persona
  const wallR = fig.props.some((pr) => pr.t === 'wall' && pr.side === 'r');
  return (rigs[id] = { scene, P, dyn, camera, target, dist, wallR });
}

// Dibuja la figura `id` en el instante `time` sobre el lienzo 2D `canvas`
export function draw(id, time, canvas, F) {
  if (!renderer) return false;
  const r = rig(id, F);
  posePerson(r.P, F.poseAt(id, time));
  r.dyn.forEach((fn) => fn(r.P));
  // Cámara a 3/4 que se balancea suavemente para mostrar el volumen
  const az = r.wallR ? 0.1 + 0.1 * Math.sin(time * 0.45) : (r.P.front ? 0.32 : 0.55) + 0.22 * Math.sin(time * 0.45);
  const el = 0.2;
  r.camera.position.set(
    r.target.x + Math.sin(az) * Math.cos(el) * r.dist,
    r.target.y + Math.sin(el) * r.dist,
    r.target.z + Math.cos(az) * Math.cos(el) * r.dist,
  );
  r.camera.lookAt(r.target);
  const w = canvas.width, h = canvas.height;
  r.camera.aspect = w / h; r.camera.updateProjectionMatrix();
  const size = renderer.getSize(new Vector2());
  if (size.x !== w || size.y !== h) renderer.setSize(w, h, false);
  renderer.render(r.scene, r.camera);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(renderer.domElement, 0, 0);
  return true;
}
