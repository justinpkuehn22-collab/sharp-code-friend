// Everything in the rooms, modelled in metres.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as tex from "@/world/textures";

export interface Kit {
  wood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  green: THREE.MeshStandardMaterial;
  ivory: THREE.MeshStandardMaterial;
  glow: THREE.Texture;
}
const mat = (color: THREE.ColorRepresentation, roughness = 0.6, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export const makeKit = (): Kit => ({
  wood: mat("#ffffff", 0.48, 0, { map: tex.woodTexture(25, 19, 3) }),
  darkWood: mat("#ffffff", 0.55, 0, { map: tex.woodTexture(20, 15, 8) }),
  brass: mat("#c79a4b", 0.26, 1),
  iron: mat("#1a1816", 0.5, 0.6),
  green: mat("#0f3a2c", 0.35, 0.25),
  ivory: mat("#e6dabc", 0.45),
  glow: tex.glowTexture(),
});

const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
};
export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const soft = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
const cyl = (r1: number, r2: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 28) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z);
const lathe = (pts: Array<[number, number]>, seg = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

export const glowSprite = (kit: Kit, color: string, size: number, opacity: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.glow, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
};

// ---------- Bookcase ----------
const spines = ["#5e1f28", "#174334", "#1e3157", "#6a4a22", "#2a2522", "#7a6334", "#4d2a37", "#28514a", "#8a7446"];
export interface Bookcase {
  group: THREE.Group;
  goldBook?: THREE.Object3D;
}
export const bookcase = (kit: Kit, w: number, h: number, rows: number, seed: number, gold = false): Bookcase => {
  const group = new THREE.Group();
  const d = 0.34;
  const t = 0.045;
  group.add(box(w, h, 0.02, kit.darkWood, 0, h / 2, -d / 2 + 0.01));
  for (const x of [-w / 2 + t / 2, w / 2 - t / 2]) group.add(box(t, h, d, kit.wood, x, h / 2, 0));
  group.add(box(w + 0.08, 0.1, d + 0.06, kit.wood, 0, h + 0.02, 0.02), box(w + 0.02, 0.12, d + 0.02, kit.wood, 0, 0.06, 0.01));
  group.add(box(w + 0.09, 0.014, d + 0.075, kit.brass, 0, h - 0.035, 0.02));
  const strip = new THREE.MeshBasicMaterial({ color: "#a87a30" });
  strip.userData.lamp = true;
  const rnd = tex.seeded(seed);
  const rowH = (h - 0.16) / rows;
  const books: Array<{ m: THREE.Matrix4; c: THREE.Color }> = [];
  const bands: THREE.Matrix4[] = [];
  const goldAt = { row: Math.floor(rows / 2), x: -w * 0.08 };
  let goldBook: THREE.Object3D | undefined;
  for (let r = 0; r < rows; r++) {
    const y0 = 0.12 + r * rowH;
    group.add(box(w - 2 * t, 0.028, d - 0.02, kit.wood, 0, y0, 0));
    group.add(mesh(new THREE.BoxGeometry(w - 2 * t - 0.04, 0.008, 0.012), strip, 0, y0 + rowH - 0.02, d / 2 - 0.03));
    let x = -w / 2 + t + 0.01;
    while (x < w / 2 - t - 0.05) {
      const bw = 0.022 + rnd() * 0.034;
      const bh = rowH * (0.6 + rnd() * 0.26);
      const bd = 0.19 + rnd() * 0.05;
      const cx = x + bw / 2;
      if (gold && r === goldAt.row && !goldBook && x > goldAt.x) {
        const g = new THREE.Group();
        g.position.set(x + 0.024, y0 + 0.014, d / 2 - 0.045);
        const b = box(0.042, rowH * 0.78, 0.22, new THREE.MeshStandardMaterial({ color: "#e0b452", roughness: 0.28, metalness: 0.9, emissive: "#6b4a10", emissiveIntensity: 0.5 }), 0, rowH * 0.39, -0.08);
        g.add(b);
        group.add(g);
        goldBook = g;
        x += 0.052;
        continue;
      }
      if (rnd() > 0.05) {
        const lean = rnd() > 0.95 ? 0.13 : 0;
        const z = d / 2 - 0.05 - bd / 2 - rnd() * 0.015;
        const m = new THREE.Matrix4().compose(new THREE.Vector3(cx + lean * bh * 0.4, y0 + 0.014 + bh / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -lean)), new THREE.Vector3(bw, bh, bd));
        books.push({ m, c: new THREE.Color(spines[Math.floor(rnd() * spines.length)]).offsetHSL(0, 0, (rnd() - 0.5) * 0.05) });
        if (!lean && rnd() > 0.35) for (const f of [0.16, 0.84]) bands.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, y0 + 0.014 + bh * f, z), new THREE.Quaternion(), new THREE.Vector3(bw * 1.03, 0.006, bd * 1.012)));
        if (lean) x += 0.05;
      }
      x += bw + (rnd() > 0.95 ? 0.05 : 0.0025);
    }
  }
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const im = new THREE.InstancedMesh(unit, mat("#ffffff", 0.62), books.length);
  books.forEach((b, i) => {
    im.setMatrixAt(i, b.m);
    im.setColorAt(i, b.c);
  });
  const ib = new THREE.InstancedMesh(unit, kit.brass, bands.length);
  bands.forEach((m, i) => ib.setMatrixAt(i, m));
  im.castShadow = im.receiveShadow = true;
  group.add(im, ib);
  return { group, goldBook };
};

// ---------- Clock ----------
export interface ClockModel {
  group: THREE.Group;
  doors: [THREE.Group, THREE.Group];
  hour: THREE.Group;
  minute: THREE.Group;
  pendulum: THREE.Group;
  dialY: number;
  dialR: number;
}
export const clock = (kit: Kit): ClockModel => {
  const group = new THREE.Group();
  const dialY = 1.32;
  const dialR = 0.36;
  const front = 0.2;
  // Hood: a slab with a round hole where the dial sits
  const hood = new THREE.Shape();
  hood.moveTo(-0.52, 0.86);
  hood.lineTo(0.52, 0.86);
  hood.lineTo(0.52, 1.8);
  hood.quadraticCurveTo(0, 2.02, -0.52, 1.8);
  hood.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, dialY, dialR, 0, Math.PI * 2, true);
  hood.holes.push(hole);
  const slab = mesh(new THREE.ExtrudeGeometry(hood, { depth: 0.12, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 48 }), kit.wood, 0, 0, front - 0.12);
  group.add(slab);
  group.add(mesh(new THREE.TorusGeometry(dialR + 0.012, 0.026, 14, 72), kit.brass, 0, dialY, front + 0.02));
  for (const x of [-0.46, 0.46]) {
    group.add(cyl(0.028, 0.028, 0.78, kit.darkWood, x, 1.3, front + 0.04, 16));
    for (const y of [0.92, 1.69]) group.add(cyl(0.036, 0.036, 0.05, kit.brass, x, y, front + 0.04, 16));
  }
  for (const [x, y] of [[0, 2.0], [-0.47, 1.87], [0.47, 1.87]]) group.add(mesh(new THREE.SphereGeometry(0.036, 18, 14), kit.brass, x, y, front - 0.03));
  // Trunk with a window for the pendulum
  group.add(box(1.12, 0.06, 0.34, kit.darkWood, 0, 0.84, 0.06), box(0.13, 0.66, 0.24, kit.wood, -0.33, 0.48, 0.05), box(0.13, 0.66, 0.24, kit.wood, 0.33, 0.48, 0.05), box(0.6, 0.66, 0.02, kit.darkWood, 0, 0.48, -0.05), box(0.98, 0.16, 0.34, kit.wood, 0, 0.08, 0.06));
  group.add(box(0.56, 0.02, 0.02, kit.brass, 0, 0.8, 0.17), box(0.56, 0.02, 0.02, kit.brass, 0, 0.18, 0.17));
  const pendulum = new THREE.Group();
  pendulum.position.set(0, 0.84, 0.06);
  pendulum.add(cyl(0.006, 0.006, 0.42, kit.brass, 0, -0.21, 0, 8));
  const bob = cyl(0.075, 0.075, 0.022, kit.brass, 0, -0.45, 0, 32);
  bob.rotation.x = Math.PI / 2;
  pendulum.add(bob);
  group.add(pendulum);
  // The dial is a pair of doors, hinged at its edges and meeting at twelve
  const face = new THREE.MeshStandardMaterial({ map: tex.dialTexture(), roughness: 0.6, side: THREE.DoubleSide });
  const doors = [-1, 1].map((s) => {
    const hinge = new THREE.Group();
    hinge.position.set(s * dialR, dialY, front - 0.05);
    const half = mesh(new THREE.CircleGeometry(dialR, 48, s < 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), face, -s * dialR, 0, 0);
    hinge.add(half);
    group.add(hinge);
    return hinge;
  }) as [THREE.Group, THREE.Group];
  const hand = (len: number, w: number) => {
    const g = new THREE.Group();
    const sh = new THREE.Shape();
    sh.moveTo(-w, -0.05);
    sh.lineTo(-w * 0.8, len * 0.6);
    sh.lineTo(-w * 2.4, len * 0.72);
    sh.lineTo(0, len);
    sh.lineTo(w * 2.4, len * 0.72);
    sh.lineTo(w * 0.8, len * 0.6);
    sh.lineTo(w, -0.05);
    g.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }), kit.iron));
    g.position.set(0, dialY, front - 0.035);
    group.add(g);
    return g;
  };
  return { group, doors, hour: hand(0.19, 0.011), minute: hand(0.3, 0.008), pendulum, dialY, dialR };
};

// ---------- Works ----------
export const gear = (kit: Kit, r: number, teeth: number, spokes: number, m: THREE.Material = kit.brass) => {
  const sh = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    for (const [f, rr] of [[0, r * 0.9], [0.22, r * 0.9], [0.32, r], [0.62, r], [0.72, r * 0.9]] as const) {
      const p = a + f * step;
      if (i === 0 && f === 0) sh.moveTo(Math.cos(p) * rr, Math.sin(p) * rr);
      else sh.lineTo(Math.cos(p) * rr, Math.sin(p) * rr);
    }
  }
  sh.closePath();
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2 + 0.12;
    const a1 = ((i + 1) / spokes) * Math.PI * 2 - 0.12;
    const p = new THREE.Path();
    p.absarc(0, 0, r * 0.76, a0, a1, false);
    p.absarc(0, 0, r * 0.26, a1, a0, true);
    p.closePath();
    sh.holes.push(p);
  }
  return mesh(new THREE.ExtrudeGeometry(sh, { depth: r * 0.1 + 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 10 }), m);
};

// ---------- Study furniture ----------
export const fireplace = (kit: Kit, w: number, h: number) => {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.closePath();
  const o = new THREE.Path();
  const ow = w * 0.31;
  o.moveTo(-ow, 0);
  o.lineTo(-ow, h * 0.42);
  o.quadraticCurveTo(-ow, h * 0.7, 0, h * 0.7);
  o.quadraticCurveTo(ow, h * 0.7, ow, h * 0.42);
  o.lineTo(ow, 0);
  s.holes.push(o);
  g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 24 }), kit.darkWood));
  g.add(box(w + 0.2, 0.07, 0.42, kit.darkWood, 0, h + 0.035, 0.16), box(w + 0.21, 0.012, 0.43, kit.brass, 0, h - 0.004, 0.16));
  g.add(box(ow * 2.2, h * 0.8, 0.02, mat("#0c0806", 1), 0, h * 0.4, 0.01), box(ow * 2.4, 0.03, 0.55, mat("#2a2420", 0.9), 0, 0.015, 0.2));
  const line = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(o.getPoints(20).map((p) => new THREE.Vector3(p.x, p.y, 0.262)), false, "catmullrom", 0.1), 60, 0.011, 8);
  g.add(mesh(line, kit.brass));
  const log = mat("#2b1a0e", 0.95);
  for (const [x, y, r] of [[-0.08, 0.07, 0.15], [0.1, 0.07, -0.2], [0, 0.14, 0.06]]) {
    const l = cyl(0.04, 0.045, ow * 1.25, log, x, y, 0.12, 12);
    l.rotation.z = Math.PI / 2 + r;
    g.add(l);
  }
  const flames: THREE.Mesh[] = [];
  const fm = new THREE.MeshBasicMaterial({ map: tex.flameTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const [x, z, k] of [[-0.14, 0.13, 0.75], [0.02, 0.1, 1.05], [0.15, 0.14, 0.7], [0.08, 0.17, 0.55], [-0.05, 0.18, 0.6]]) {
    const pg = new THREE.PlaneGeometry(0.24 * k, 0.46 * k);
    pg.translate(0, 0.23 * k, 0);
    const f = new THREE.Mesh(pg, fm);
    f.position.set(x * (w / 1.7), 0.08, z);
    flames.push(f);
    g.add(f);
  }
  return { group: g, flames };
};

const profile: Record<string, Array<[number, number]>> = {
  p: [[0, 0], [0.013, 0], [0.013, 0.004], [0.007, 0.009], [0.0045, 0.022], [0.008, 0.025], [0.004, 0.027], [0.0075, 0.034], [0.0055, 0.041], [0, 0.043]],
  r: [[0, 0], [0.015, 0], [0.015, 0.005], [0.009, 0.01], [0.0075, 0.036], [0.012, 0.039], [0.012, 0.05], [0.008, 0.05], [0.008, 0.046], [0, 0.046]],
  b: [[0, 0], [0.015, 0], [0.015, 0.005], [0.008, 0.01], [0.0055, 0.036], [0.01, 0.039], [0.005, 0.042], [0.0088, 0.05], [0.006, 0.06], [0.002, 0.064], [0.003, 0.067], [0, 0.07]],
  q: [[0, 0], [0.017, 0], [0.017, 0.005], [0.009, 0.011], [0.006, 0.045], [0.012, 0.048], [0.006, 0.051], [0.012, 0.068], [0.007, 0.066], [0.004, 0.072], [0, 0.075]],
  k: [[0, 0], [0.017, 0], [0.017, 0.005], [0.009, 0.011], [0.0065, 0.048], [0.012, 0.051], [0.0065, 0.054], [0.0115, 0.07], [0.004, 0.075], [0, 0.076]],
};
type Man = [kind: string, white: boolean, file: number, rank: number];
const game: Man[] = [
  ["k", false, 6, 0], ["r", false, 5, 0], ["r", false, 0, 0], ["q", false, 3, 1], ["p", false, 0, 1], ["p", false, 1, 1], ["p", false, 5, 1], ["p", false, 6, 1], ["p", false, 7, 2], ["n", false, 5, 2], ["b", false, 2, 3], ["p", false, 4, 3],
  ["p", true, 4, 4], ["n", true, 3, 4], ["b", true, 2, 4], ["p", true, 2, 6], ["p", true, 1, 6], ["p", true, 0, 5], ["q", true, 4, 6], ["p", true, 5, 6], ["p", true, 6, 6], ["p", true, 7, 6], ["r", true, 3, 7], ["k", true, 6, 7],
];
export const chessSet = (kit: Kit, size: number) => {
  const g = new THREE.Group();
  const sq = size / 8;
  g.add(soft(size + 0.05, 0.03, size + 0.05, 0.008, kit.wood, 0, 0.015, 0));
  const tile = new THREE.InstancedMesh(new THREE.BoxGeometry(sq, 0.003, sq), mat("#ffffff", 0.35), 64);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 64; i++) {
    const [f, r] = [i % 8, Math.floor(i / 8)];
    tile.setMatrixAt(i, m.makeTranslation((f - 3.5) * sq, 0.031, (r - 3.5) * sq));
    tile.setColorAt(i, new THREE.Color((f + r) % 2 ? "#2c1a0f" : "#cdb487"));
  }
  tile.receiveShadow = true;
  g.add(tile);
  const k = sq / 0.036;
  const mats = [mat("#0e3a2b", 0.3, 0.1), mat("#e9dcbd", 0.38)];
  for (const [kind, white, f, r] of game) {
    const o = new THREE.Group();
    if (kind === "n") {
      o.add(mesh(lathe(profile.r.slice(0, 4).concat([[0.008, 0.014], [0, 0.014]]), 20), mats[+white]));
      const s = new THREE.Shape();
      ([[-0.008, 0.012], [0.009, 0.012], [0.007, 0.03], [0.009, 0.046], [0.002, 0.058], [-0.001, 0.053], [-0.013, 0.043], [-0.012, 0.037], [-0.003, 0.037], [-0.009, 0.024]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      const head = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.0018, bevelThickness: 0.002, bevelSegments: 2 });
      head.translate(0, 0, -0.004);
      const hm = mesh(head, mats[+white]);
      hm.rotation.y = white ? 0.6 : 2.4;
      o.add(hm);
    } else o.add(mesh(lathe(profile[kind], 22), mats[+white]));
    if (kind === "k") o.add(box(0.003, 0.014, 0.003, mats[+white], 0, 0.082, 0), box(0.009, 0.003, 0.003, mats[+white], 0, 0.083, 0));
    o.scale.setScalar(k);
    o.position.set((f - 3.5) * sq, 0.032, (r - 3.5) * sq);
    g.add(o);
  }
  return g;
};

export const typewriter = (kit: Kit) => {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  ([[-0.17, 0], [0.17, 0], [0.17, 0.025], [0.03, 0.085], [-0.02, 0.135], [-0.15, 0.135], [-0.17, 0.1]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  body.translate(0, 0.008, -0.17);
  const b = mesh(body, kit.green);
  b.rotation.y = -Math.PI / 2;
  g.add(b);
  const platen = cyl(0.026, 0.026, 0.42, kit.iron, 0, 0.165, -0.085);
  platen.rotation.z = Math.PI / 2;
  g.add(platen);
  for (const x of [-0.225, 0.225]) {
    const k = cyl(0.026, 0.026, 0.022, kit.brass, x, 0.165, -0.085, 20);
    k.rotation.z = Math.PI / 2;
    g.add(k);
  }
  const page = mesh(new THREE.PlaneGeometry(0.22, 0.2), new THREE.MeshStandardMaterial({ map: tex.typedTexture(), color: "#c9c0ae", side: THREE.DoubleSide, roughness: 0.9 }), 0, 0.27, -0.1);
  page.rotation.x = -0.2;
  g.add(page);
  const keys = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.008, 16), kit.ivory, 40);
  const rims = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0132, 0.0132, 0.006, 16), kit.brass, 40);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) {
    const [c, r] = [i % 10, Math.floor(i / 10)];
    const x = (c - 4.5) * 0.031 + (r % 2 ? 0.007 : -0.007);
    const z = 0.06 + r * 0.03;
    const y = 0.092 - r * 0.0135;
    keys.setMatrixAt(i, m.makeTranslation(x, y + 0.004, z));
    rims.setMatrixAt(i, m.makeTranslation(x, y, z));
  }
  g.add(keys, rims);
  return g;
};

export const metronome = (kit: Kit) => {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.035, 0.095, 0.27, 4);
  geo.rotateY(Math.PI / 4);
  g.add(mesh(geo, kit.wood, 0, 0.155, 0), soft(0.16, 0.024, 0.16, 0.006, kit.darkWood, 0, 0.012, 0));
  const arm = new THREE.Group();
  arm.position.set(0, 0.05, 0.078);
  arm.rotation.x = -0.16;
  arm.add(cyl(0.003, 0.003, 0.23, kit.brass, 0, 0.115, 0, 8), box(0.03, 0.026, 0.012, kit.brass, 0, 0.165, 0));
  g.add(arm);
  const tip = new THREE.ConeGeometry(0.03, 0.03, 4);
  tip.rotateY(Math.PI / 4);
  g.add(mesh(tip, kit.brass, 0, 0.305, 0));
  return { group: g, arm };
};

export const candle = (kit: Kit) => {
  const g = new THREE.Group();
  g.add(mesh(lathe([[0, 0], [0.055, 0], [0.058, 0.006], [0.02, 0.014], [0.014, 0.05], [0.042, 0.062], [0.042, 0.068], [0, 0.068]]), kit.brass));
  g.add(cyl(0.02, 0.021, 0.13, new THREE.MeshStandardMaterial({ color: "#ede2c6", roughness: 0.5, emissive: "#a87a35", emissiveIntensity: 0.35 }), 0, 0.13, 0, 20));
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.flameTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  flame.center.set(0.5, 0.06);
  flame.scale.set(0.045, 0.095, 1);
  flame.position.y = 0.198;
  const halo = glowSprite(kit, "#ffc861", 0.6, 0.5);
  halo.position.y = 0.24;
  // Otherwise the table slices a straight edge through the glow
  halo.material.depthTest = false;
  g.add(flame, halo);
  return { group: g, flame, halo };
};

export const dice = () => {
  const g = new THREE.Group();
  const ivory = mat("#eadfc4", 0.35);
  const pip = mat("#12382a", 0.5);
  const spots: Array<[number, number]>[] = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  const die = (faces: [number, number, number]) => {
    const d = new THREE.Group();
    d.add(soft(0.046, 0.046, 0.046, 0.008, ivory));
    faces.forEach((n, axis) =>
      spots[n - 1].forEach(([a, b]) => {
        const p = mesh(new THREE.SphereGeometry(0.0045, 10, 8), pip);
        const [u, v, w] = [a * 0.013, b * 0.013, 0.0215];
        p.position.set(...((axis === 0 ? [u, w, v] : axis === 1 ? [u, v, w] : [w, u, v]) as [number, number, number]));
        d.add(p);
      }),
    );
    return d;
  };
  const a = die([5, 3, 6]);
  a.position.set(-0.045, 0.023, 0);
  a.rotation.y = 0.5;
  const b = die([2, 6, 4]);
  b.position.set(0.035, 0.023, 0.03);
  b.rotation.y = -0.35;
  g.add(a, b);
  for (let i = 0; i < 4; i++) g.add(cyl(0.028, 0.028, 0.008, mat(i % 2 ? "#d9cba8" : "#5a1722", 0.5), 0.075, 0.005 + i * 0.0088, -0.045, 28));
  return g;
};

export const pendant = (kit: Kit) => {
  const g = new THREE.Group();
  const shade = new THREE.MeshStandardMaterial({ color: "#0f5a41", roughness: 0.18, metalness: 0.1, side: THREE.DoubleSide, emissive: "#0a4a34", emissiveIntensity: 0.6 });
  g.add(mesh(lathe([[0.04, 0.16], [0.09, 0.15], [0.2, 0.09], [0.29, 0]]), shade), cyl(0.045, 0.045, 0.05, kit.brass, 0, 0.18, 0), cyl(0.006, 0.006, 1.2, kit.brass, 0, 0.8, 0, 8), mesh(new THREE.TorusGeometry(0.29, 0.007, 8, 48).rotateX(Math.PI / 2), kit.brass));
  const bulb = new THREE.MeshBasicMaterial({ color: "#ffe2a6" });
  bulb.userData.lamp = true;
  g.add(mesh(new THREE.SphereGeometry(0.055, 18, 14), bulb, 0, 0.06, 0));
  g.traverse((o) => (o.castShadow = false));
  return g;
};

export const bankersLamp = (kit: Kit) => {
  const g = new THREE.Group();
  const shade = new THREE.MeshStandardMaterial({ color: "#12704f", roughness: 0.15, side: THREE.DoubleSide, emissive: "#0f6a49", emissiveIntensity: 0.9 });
  const hood = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 24, 1, true, 0, Math.PI), shade, 0, 0.33, 0);
  hood.rotation.set(0, 0, Math.PI / 2);
  g.add(hood, cyl(0.075, 0.08, 0.02, kit.brass, 0, 0.01, 0), cyl(0.009, 0.009, 0.36, kit.brass, 0, 0.19, -0.02, 10));
  const halo = glowSprite(kit, "#ffd27a", 1.1, 0.4);
  halo.position.y = 0.26;
  g.add(halo);
  return g;
};

export const armchair = (kit: Kit) => {
  const g = new THREE.Group();
  const leather = mat("#12392b", 0.42);
  g.add(soft(0.72, 0.2, 0.7, 0.07, leather, 0, 0.34, 0), soft(0.78, 0.72, 0.2, 0.09, leather, 0, 0.7, -0.32), soft(0.18, 0.4, 0.74, 0.08, leather, -0.4, 0.42, 0), soft(0.18, 0.4, 0.74, 0.08, leather, 0.4, 0.42, 0));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.add(mesh(new THREE.SphereGeometry(0.011, 8, 6), kit.brass, (c - 1.5) * 0.15 + (r % 2) * 0.05 - 0.025, 0.62 + r * 0.13, -0.215));
  for (const x of [-0.36, 0.36]) for (const z of [-0.3, 0.3]) g.add(cyl(0.025, 0.018, 0.2, kit.darkWood, x, 0.1, z, 10));
  return g;
};

// A horn gramophone, about 1925
export interface GramophoneModel {
  group: THREE.Group;
  record: THREE.Group;
  needle: THREE.Group;
}
export const gramophone = (kit: Kit): GramophoneModel => {
  const group = new THREE.Group();
  const top = 0.135;
  group.add(box(0.36, 0.022, 0.36, kit.darkWood, 0, 0.011, 0), soft(0.32, 0.1, 0.32, 0.006, kit.wood, 0, 0.07, 0), box(0.345, 0.014, 0.345, kit.darkWood, 0, 0.126, 0));
  for (const y of [0.028, 0.113]) group.add(box(0.325, 0.004, 0.325, kit.brass, 0, y, 0));
  // Crank
  const crank = cyl(0.005, 0.005, 0.07, kit.brass, 0.19, 0.07, 0.03, 10);
  crank.rotation.z = Math.PI / 2;
  group.add(crank, cyl(0.005, 0.005, 0.06, kit.brass, 0.223, 0.095, 0.03, 10), cyl(0.011, 0.011, 0.03, kit.darkWood, 0.223, 0.135, 0.03, 14));
  // Record, with an off-centre shine so you can see it turn
  const record = new THREE.Group();
  record.position.set(-0.01, top + 0.008, 0.02);
  const shellac = mat("#0c0b0a", 0.22, 0.1);
  record.add(cyl(0.14, 0.14, 0.005, shellac, 0, 0, 0, 56), cyl(0.045, 0.045, 0.0062, mat("#6d1a22", 0.5), 0, 0.0006, 0, 32), cyl(0.004, 0.004, 0.018, kit.brass, 0, 0.006, 0, 10));
  for (const r of [0.07, 0.092, 0.115]) record.add(mesh(new THREE.TorusGeometry(r, 0.0006, 4, 60).rotateX(Math.PI / 2), mat("#38322a", 0.4), 0, 0.0028, 0));
  const mark = mesh(new THREE.RingGeometry(0.052, 0.134, 24, 1, 0, 0.32).rotateX(-Math.PI / 2), mat("#3a352d", 0.3), 0, 0.0032, 0);
  const label = box(0.03, 0.001, 0.006, kit.brass, 0.024, 0.0042, 0);
  record.add(mark, label);
  group.add(record);
  // Arm and sound box, swinging from the back corner
  const needle = new THREE.Group();
  needle.position.set(0.135, top + 0.045, -0.13);
  const tube = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.02, 0.012, 0.06), new THREE.Vector3(-0.055, 0.004, 0.125)]), 24, 0.0075, 10), kit.brass);
  const head = cyl(0.021, 0.021, 0.013, kit.brass, -0.06, -0.008, 0.135, 28);
  head.rotation.set(0, 0.4, Math.PI / 2);
  needle.add(tube, head);
  group.add(needle, cyl(0.016, 0.02, 0.05, kit.brass, 0.135, top + 0.02, -0.13, 18));
  // Horn: an elbow up from the arm, opening into fluted petals
  const from = new THREE.Vector3(0.135, top + 0.04, -0.13);
  const throat = new THREE.Vector3(0.07, top + 0.225, -0.115);
  group.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, new THREE.Vector3(0.142, top + 0.12, -0.165), new THREE.Vector3(0.115, top + 0.2, -0.16), throat]), 30, 0.014, 14), kit.brass));
  const rows = 26;
  const seg = 80;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    for (let k = 0; k <= seg; k++) {
      const a = (k / seg) * Math.PI * 2;
      const flute = 1 + (Math.abs(Math.cos(a * 5)) - 0.6) * 0.13 * t ** 2;
      const r = (0.014 + 0.05 * t + 0.135 * t ** 4.2) * flute;
      pos.push(Math.cos(a) * r, 0.3 * t - 0.035 * t ** 9, Math.sin(a) * r);
    }
  }
  for (let i = 0; i < rows; i++) for (let k = 0; k < seg; k++) {
    const p = i * (seg + 1) + k;
    idx.push(p, p + seg + 1, p + 1, p + 1, p + seg + 1, p + seg + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const horn = mesh(geo, new THREE.MeshStandardMaterial({ color: "#c79a4b", roughness: 0.3, metalness: 0.92, side: THREE.DoubleSide }));
  // Its own shadow on the inside of the flare comes out as speckles
  horn.receiveShadow = false;
  horn.position.copy(throat);
  horn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.32, 0.52, 0.79).normalize());
  group.add(horn);
  return { group, record, needle };
};

// A brass wall light with a frosted shade
export const sconce = (kit: Kit, bright: number) => {
  const g = new THREE.Group();
  g.add(box(0.075, 0.24, 0.02, kit.brass, 0, 0, 0.01), box(0.05, 0.28, 0.024, kit.brass, 0, 0, 0.01), cyl(0.008, 0.008, 0.09, kit.brass, 0, -0.02, 0.06, 10), cyl(0.036, 0.016, 0.03, kit.brass, 0, 0, 0.1, 20));
  g.add(mesh(lathe([[0.022, 0], [0.036, 0.03], [0.05, 0.1], [0.062, 0.16]]), new THREE.MeshStandardMaterial({ color: "#f0dcae", emissive: "#ffc86e", emissiveIntensity: bright * 1.5, roughness: 0.7, side: THREE.DoubleSide }), 0, 0.015, 0.1));
  const halo = glowSprite(kit, "#ffc768", 1.25, bright * 0.6);
  halo.position.set(0, 0.12, 0.14);
  g.add(halo);
  g.traverse((o) => (o.castShadow = false));
  return g;
};

// A bandstand microphone: chrome ribs, a green enamel band and a heavy foot
export const microphone = (kit: Kit) => {
  const g = new THREE.Group();
  const chrome = mat("#cfc9bd", 0.2, 1);
  g.add(mesh(lathe([[0, 0], [0.085, 0], [0.088, 0.01], [0.06, 0.022], [0.018, 0.03], [0.014, 0.05], [0, 0.05]]), chrome), cyl(0.0085, 0.0085, 0.14, chrome, 0, 0.11, 0, 14), cyl(0.016, 0.016, 0.025, kit.brass, 0, 0.18, 0, 18));
  const head = new THREE.Group();
  head.position.set(0, 0.19, 0);
  head.rotation.x = -0.16;
  const width = (t: number) => 0.058 * Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 3.2));
  const core = mesh(lathe(Array.from({ length: 17 }, (_, i) => [width(i / 16) * 0.86, (i / 16) * 0.17] as [number, number])), mat("#14110e", 0.8));
  core.scale.z = 0.72;
  head.add(core);
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    if (t > 0.42 && t < 0.62) continue;
    const rib = mesh(new THREE.TorusGeometry(width(t), 0.0036, 8, 40).rotateX(Math.PI / 2), chrome, 0, t * 0.17, 0);
    rib.scale.z = 0.76;
    head.add(rib);
  }
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const spine = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(Math.sin(a) * width(i / 12) * 1.03, (i / 12) * 0.17, Math.cos(a) * width(i / 12) * 0.78))), 30, 0.0052, 8), chrome);
    head.add(spine);
  }
  const band = cyl(0.0605, 0.0605, 0.032, kit.green, 0, 0.088, 0, 40);
  band.scale.z = 0.78;
  head.add(band);
  for (const y of [0.072, 0.104]) {
    const r = mesh(new THREE.TorusGeometry(0.061, 0.0025, 8, 44).rotateX(Math.PI / 2), kit.brass, 0, y, 0);
    r.scale.z = 0.78;
    head.add(r);
  }
  g.add(head);
  return g;
};
