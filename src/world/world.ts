// One continuous place: the bar with the bookcase, the works of the clock, the study, and
// the room behind the study. The camera travels between them; nothing is swapped out.
import * as THREE from "three";
import type { Room } from "@/components/room-switcher";
import * as props from "@/world/props";
import * as tex from "@/world/textures";

export type ThingId = "readings" | "schemes" | "music" | "voice" | "ear" | "sprint" | "dice" | "duel" | "secret";
export interface WorldOptions {
  wallHue: number;
  lateNight: boolean;
  portrait: boolean;
}
interface Stop {
  p: [number, number, number];
  l: [number, number, number];
  roll?: number;
}
interface Thing {
  id: ThingId;
  object: THREE.Object3D;
  anchor: THREE.Vector3;
  lift: number;
}
export interface Label {
  id: ThingId;
  x: number;
  y: number;
}

const BAR = 9; // where the clock's face stands
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class World {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(46, 1, 0.03, 40);
  readonly renderer: THREE.WebGLRenderer;
  onLabels: (labels: Label[]) => void = () => undefined;
  onProgress: (from: Room, to: Room, t: number) => void = () => undefined;
  at: Room = "shelf";
  moving = false;
  // Whether a record is on
  playing = false;

  private kit = props.makeKit();
  private things: Thing[] = [];
  private hovered: ThingId | null = null;
  private focused: ThingId | null = null;
  private focus = 0;
  private pointer = new THREE.Vector2();
  private drift = new THREE.Vector2();
  private flames: THREE.Mesh[] = [];
  private candles: Array<{ flame: THREE.Sprite; halo: THREE.Sprite }> = [];
  private fire!: THREE.PointLight;
  private clock!: props.ClockModel;
  private gears: Array<{ o: THREE.Object3D; v: number }> = [];
  private arm!: THREE.Object3D;
  private turntables: props.GramophoneModel[] = [];
  private door!: THREE.Group;
  private goldBook!: THREE.Object3D;
  private dust!: THREE.Points;
  private bar = new THREE.Group();
  private works = new THREE.Group();
  private study = new THREE.Group();
  private back = new THREE.Group();
  private clockTime = 0;
  private last = 0;
  private raf = 0;
  private trip: { from: Room; to: Room; path: Stop[]; t: number; seconds: number; hurry: number; reverse: boolean; done: () => void } | null = null;
  private slow = 0;
  private ratio: number;
  private ray = new THREE.Raycaster();

  constructor(canvas: HTMLCanvasElement, private o: WorldOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = o.lateNight ? 0.72 : 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    this.scene.background = new THREE.Color("#050403");
    this.scene.fog = new THREE.Fog("#0a0705", 7, 17);
    this.reflections();
    this.lights();
    this.buildBar();
    this.buildWorks();
    this.buildStudy();
    this.buildBack();
    this.buildDust();
    this.scene.add(this.bar, this.works, this.study, this.back);
    this.place(this.rest("shelf"));
  }

  // ---------- Light ----------
  private reflections() {
    // A little warm room for the brass and glass to reflect
    const env = new THREE.Scene();
    env.background = new THREE.Color("#0d0a08");
    const lamp = (c: string, k: number, x: number, y: number, z: number, w: number, h: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    lamp("#ffd591", 14, 0, 5, 0, 3, 3);
    lamp("#ffc66a", 6, 0, 0, -5, 3, 2);
    lamp("#2c7a5c", 3, -5, 1, 1, 3, 4);
    lamp("#ffe0ab", 5, 5, 2, 2, 1, 3);
    const gen = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = gen.fromScene(env, 0.03).texture;
    this.scene.environmentIntensity = this.o.lateNight ? 0.22 : 0.42;
    gen.dispose();
  }
  private point(color: string, power: number, reach: number, x: number, y: number, z: number) {
    const l = new THREE.PointLight(color, power * (this.o.lateNight ? 0.4 : 1), reach, 1.8);
    l.position.set(x, y, z);
    this.scene.add(l);
    return l;
  }
  private lights() {
    this.scene.add(new THREE.HemisphereLight("#ffdca6", "#1c2a22", this.o.lateNight ? 0.16 : 0.4));
    this.point("#ffcf87", 26, 8, 0, 3.5, BAR + 2.4);
    this.point("#ffbe63", 9, 5, 0, 2.2, 6.8);
    this.fire = this.point("#ffb84d", 15, 6, 0, 0.75, -3.35);
    this.point("#ffd08a", 9, 6, -2.4, 2.9, -2.2);
    this.point("#ffd08a", 9, 6, 2.4, 2.9, -2.2);
    this.point("#ffd08a", 13, 7, this.doorX(), 2.3, -6.6);
    const lamp = new THREE.SpotLight("#ffdca0", this.o.lateNight ? 20 : 38, 6, 0.86, 0.75, 1.7);
    lamp.position.set(-0.55, 2.7, 0.25);
    lamp.target.position.set(0, 0.7, -0.4);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.bias = -0.0006;
    lamp.shadow.normalBias = 0.012;
    lamp.shadow.radius = 5;
    this.scene.add(lamp, lamp.target);
  }

  // ---------- The bar ----------
  private buildBar() {
    const g = this.bar;
    const { kit } = this;
    g.position.z = BAR;
    // Wall with the clock's mouth cut through it
    const s = new THREE.Shape();
    s.moveTo(-6, -0.5);
    s.lineTo(6, -0.5);
    s.lineTo(6, 6);
    s.lineTo(-6, 6);
    s.closePath();
    const mouth = new THREE.Path();
    mouth.absarc(0, 2.15, 0.8, 0, Math.PI * 2, true);
    s.holes.push(mouth);
    const paper = new THREE.MeshStandardMaterial({ map: tex.wallpaperTexture(this.o.wallHue, 1.1, 1.1), roughness: 0.85 });
    const wall = new THREE.Mesh(new THREE.ShapeGeometry(s, 48), paper);
    wall.position.z = -0.42;
    g.add(wall);

    // The case: uprights, crown, the glass shelves and one row of books below
    const W = 3.3;
    const back = new THREE.Shape();
    back.moveTo(-W / 2, 0);
    back.lineTo(W / 2, 0);
    back.lineTo(W / 2, 3.12);
    back.lineTo(-W / 2, 3.12);
    back.closePath();
    const cut = new THREE.Path();
    cut.absarc(0, 2.15, 0.52, 0, Math.PI * 2, true);
    back.holes.push(cut);
    const board = new THREE.Mesh(new THREE.ShapeGeometry(back, 48), new THREE.MeshStandardMaterial({ color: "#8a6a35", map: kit.wood.map, roughness: 0.6, emissive: "#6a4712", emissiveIntensity: 0.4 }));
    board.position.z = -0.3;
    g.add(board);
    for (const x of [-W / 2, W / 2]) g.add(props.box(0.1, 3.2, 0.5, kit.wood, x, 1.6, -0.08));
    g.add(props.box(W + 0.24, 0.3, 0.62, kit.wood, 0, 3.27, -0.06), props.box(W + 0.26, 0.02, 0.64, kit.brass, 0, 3.12, -0.06), props.box(W, 0.07, 0.56, kit.wood, 0, 0.79, -0.05), props.box(W, 0.016, 0.57, kit.brass, 0, 0.755, -0.05));
    const low = props.bookcase(kit, W - 0.12, 0.8, 1, 19);
    low.group.position.set(0, -0.06, -0.06);
    g.add(low.group);
    // Only what's on the real shelf: a record player on one side, a typewriter on the other
    const player = props.gramophone(kit);
    player.group.scale.setScalar(1.75);
    player.group.position.set(-1.06, 0.825, 0.07);
    player.group.rotation.y = 0.3;
    this.turntables.push(player);
    const machine = props.typewriter(kit);
    machine.scale.setScalar(1.75);
    machine.position.set(1.08, 0.825, -0.02);
    machine.rotation.y = -0.14;
    g.add(player.group, machine);
    for (const side of [-1, 1]) {
      const halo = props.glowSprite(kit, "#ffbf57", 2.2, this.o.lateNight ? 0.12 : 0.26);
      halo.position.set(side * 1.1, 1.7, -0.24);
      g.add(halo);
    }
    const c = props.clock(kit);
    this.clock = c;
    c.group.position.set(0, 0.83, -0.2);
    g.add(c.group);

    const letters = tex.signTexture();
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.617), new THREE.MeshStandardMaterial({ map: letters, transparent: true, roughness: 0.4, metalness: 0.35, emissive: "#ffffff", emissiveMap: letters, emissiveIntensity: this.o.lateNight ? 0.2 : 0.5 }));
    sign.position.set(0, 3.95, -0.3);
    const wash = props.glowSprite(kit, "#ffb84a", 4.4, this.o.lateNight ? 0.12 : 0.26);
    wash.scale.set(5, 1.7, 1);
    wash.position.set(0, 3.95, -0.36);
    g.add(wash, sign);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ map: tex.woodTexture(22, 13, 14), roughness: 0.35 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.06, 4);
    g.add(floor);
  }

  // ---------- Inside the clock ----------
  private buildWorks() {
    const { kit, works } = this;
    const y = 2.15;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 4, 40, 1, true), new THREE.MeshStandardMaterial({ map: tex.woodTexture(20, 11, 21), roughness: 0.7, side: THREE.BackSide }));
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, y, 6.55);
    works.add(tube);
    const dark = new THREE.MeshStandardMaterial({ color: "#6d5227", roughness: 0.34, metalness: 1 });
    const rnd = tex.seeded(12);
    // Rings of gears leave a way through the middle
    for (let i = 0; i < 26; i++) {
      const z = 8.35 - i * 0.145;
      const a = i * 2.05 + rnd() * 0.4;
      const r = 0.34 + rnd() * 0.46;
      const from = r + 0.4 + rnd() * 0.18;
      const teeth = Math.round(r * 46);
      const o = props.gear(kit, r, teeth, r > 0.5 ? 6 : 5, i % 3 ? kit.brass : dark);
      o.position.set(Math.cos(a) * from, y + Math.sin(a) * from, z);
      works.add(o);
      this.gears.push({ o, v: ((i % 2 ? 1 : -1) * 0.42) / r });
    }
    // Two great wheels you pass straight through, between the rim and the spokes' ring
    for (const z of [7.7, 5.6]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 12, 64), kit.brass);
      ring.position.set(0, y, z);
      works.add(ring);
      const lit = props.glowSprite(kit, "#ffb547", 3, 0.22);
      lit.position.set(0, y, z - 0.6);
      works.add(lit);
    }
    // Where it lets out, high in the study's far wall
    const s = new THREE.Shape();
    s.moveTo(-4.4, 0);
    s.lineTo(4.4, 0);
    s.lineTo(4.4, 3.7);
    s.lineTo(-4.4, 3.7);
    s.closePath();
    const p = new THREE.Path();
    p.absarc(0, y, 0.95, 0, Math.PI * 2, true);
    s.holes.push(p);
    const wall = new THREE.Mesh(new THREE.ShapeGeometry(s, 48), new THREE.MeshStandardMaterial({ map: tex.wallpaperTexture(this.o.wallHue, 1, 1), roughness: 0.85, side: THREE.DoubleSide }));
    wall.position.z = 4.5;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.05, 14, 72), kit.brass);
    rim.position.set(0, y, 4.5);
    works.add(wall, rim);
  }

  // ---------- The study ----------
  private doorX() {
    return this.o.portrait ? 1.3 : 2.5;
  }
  private add(id: ThingId, object: THREE.Object3D, x: number, z: number, anchor: [number, number, number] = [0, 0, 0.12], turn = 0) {
    object.position.set(x, 0.8, z);
    object.rotation.y += turn;
    this.study.add(object);
    this.things.push({ id, object, anchor: new THREE.Vector3(x + anchor[0], 0.8 + anchor[1], z + anchor[2]), lift: 0 });
  }
  private buildStudy() {
    const { kit, study, o } = this;
    const tall = o.portrait;
    const caseW = tall ? 1.15 : 2;
    const caseH = 2.95;
    const cx = this.doorX();
    const paper = (x: number, y: number) => new THREE.MeshStandardMaterial({ map: tex.wallpaperTexture(o.wallHue, x, y), roughness: 0.85 });
    // Back wall, in pieces, so there's a real doorway behind the second case
    const [l, r] = [cx - caseW / 2 + 0.02, cx + caseW / 2 - 0.02];
    const panel = (x0: number, x1: number, y0: number, y1: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), paper((x1 - x0) * 1.1, (y1 - y0) * 1.1));
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -4);
      m.receiveShadow = true;
      study.add(m);
    };
    panel(-4.4, l, 0, 3.7);
    panel(r, 4.4, 0, 3.7);
    panel(l, r, caseH, 3.7);
    study.add(props.box(0.06, caseH, 0.4, kit.darkWood, l, caseH / 2, -4.18), props.box(0.06, caseH, 0.4, kit.darkWood, r, caseH / 2, -4.18), props.box(caseW, 0.06, 0.4, kit.darkWood, cx, caseH, -4.18));
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.7), paper(9, 4));
      side.rotation.y = (-s * Math.PI) / 2;
      side.position.set(s * 4.4, 1.85, 0.25);
      study.add(side);
      if (!tall) {
        const c = props.bookcase(kit, 2.2, 2.95, 7, 60 + s);
        c.group.rotation.y = (-s * Math.PI) / 2;
        c.group.position.set(s * 4.2, 0, -1.9);
        study.add(c.group);
      }
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 8.6), new THREE.MeshStandardMaterial({ map: tex.woodTexture(22, 15, 4), roughness: 0.4 }));
    (floor.material.map as THREE.Texture).repeat.set(4, 5);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 0.25;
    floor.receiveShadow = true;
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 8.6), new THREE.MeshStandardMaterial({ map: kit.darkWood.map, color: "#8a8078", roughness: 1 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.7, 0.25);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.8), new THREE.MeshStandardMaterial({ map: tex.rugTexture(), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.006, -0.6);
    rug.receiveShadow = true;
    study.add(floor, ceiling, rug);

    const left = props.bookcase(kit, caseW, caseH, 7, 41);
    left.group.position.set(-cx, 0, -3.8);
    study.add(left.group);
    this.things.push({ id: "readings", object: left.group, anchor: new THREE.Vector3(tall ? -0.95 : -cx, tall ? 1.62 : 2.2, -3.6), lift: 0 });

    // The second case is a door, hinged on its far side
    const right = props.bookcase(kit, caseW, caseH, 7, 77, true);
    this.door = new THREE.Group();
    this.door.position.set(cx + caseW / 2, 0, -3.98);
    right.group.position.set(-caseW / 2, 0, 0.18);
    this.door.add(right.group);
    study.add(this.door);
    this.goldBook = right.goldBook!;
    this.things.push({ id: "secret", object: this.goldBook, anchor: new THREE.Vector3(), lift: 0 });

    const boardW = tall ? 1.05 : 2.05;
    const slate = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardW * 0.45), new THREE.MeshStandardMaterial({ map: tex.slateTexture(), roughness: 0.9, emissive: "#ffffff", emissiveMap: tex.slateTexture(), emissiveIntensity: 0.25 }));
    slab.position.z = 0.031;
    slate.add(props.box(boardW + 0.12, boardW * 0.45 + 0.12, 0.05, kit.wood, 0, 0, 0), props.box(boardW + 0.03, boardW * 0.45 + 0.03, 0.056, kit.brass, 0, 0, 0), slab);
    slate.position.set(0, tall ? 1.98 : 2.12, -3.92);
    study.add(slate);
    this.things.push({ id: "schemes", object: slate, anchor: new THREE.Vector3(0, slate.position.y - boardW * 0.225 - 0.02, -3.88), lift: 0 });
    const f = props.fireplace(kit, tall ? 1.05 : 1.75, 1.32);
    f.group.position.set(0, 0, -4);
    this.flames = f.flames;
    study.add(f.group);
    const hearth = props.glowSprite(kit, "#ffab38", 2.6, o.lateNight ? 0.5 : 0.36);
    hearth.position.set(0, 0.5, -3.6);
    study.add(hearth);

    // The table
    const [tw, td, tz] = tall ? [1.6, 2.5, -0.25] : [3.15, 1.62, -0.38];
    const top = new THREE.Shape();
    const [hw, hd, rr] = [tw / 2, td / 2, 0.22];
    top.moveTo(-hw + rr, -hd);
    top.lineTo(hw - rr, -hd);
    top.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    top.lineTo(hw, hd - rr);
    top.quadraticCurveTo(hw, hd, hw - rr, hd);
    top.lineTo(-hw + rr, hd);
    top.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    top.lineTo(-hw, -hd + rr);
    top.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    const slabG = new THREE.ExtrudeGeometry(top, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 3 });
    const table = new THREE.Mesh(slabG, kit.wood);
    table.rotation.x = Math.PI / 2;
    table.position.set(0, 0.79, tz);
    table.castShadow = table.receiveShadow = true;
    const inlay = new THREE.Mesh(new THREE.ShapeGeometry(top), new THREE.MeshStandardMaterial({ color: "#0a2319", roughness: 0.72 }));
    inlay.scale.set(1 - 0.2 / tw, 1 - 0.2 / td, 1);
    inlay.rotation.x = -Math.PI / 2;
    inlay.position.set(0, 0.8012, tz);
    inlay.receiveShadow = true;
    const gilt = new THREE.Mesh(new THREE.ShapeGeometry(top), kit.brass);
    gilt.scale.set(1 - 0.185 / tw, 1 - 0.185 / td, 1);
    gilt.rotation.x = -Math.PI / 2;
    gilt.position.set(0, 0.8006, tz);
    study.add(table, gilt, inlay, props.box(tw * 0.8, 0.12, td * 0.8, kit.darkWood, 0, 0.68, tz));
    for (const x of [-1, 1]) for (const z of [-1, 1]) study.add(props.box(0.09, 0.66, 0.09, kit.darkWood, x * (hw - 0.22), 0.33, tz + z * (hd - 0.2)));
    const lamp = props.pendant(kit);
    lamp.position.set(0, 2.72, -0.35);
    const halo = props.glowSprite(kit, "#ffd890", 1.5, 0.4);
    halo.position.set(0, 2.7, -0.35);
    study.add(lamp, halo);

    // The rest of the furniture: chairs by the fire, brass sconces, candles on the mantel
    if (!tall) {
      for (const s of [-1, 1]) {
        const chair = props.armchair(kit);
        chair.scale.setScalar(1.12);
        chair.position.set(s * 1.72, 0, -2.55);
        chair.rotation.y = -s * 0.62;
        study.add(chair);
        const light = props.sconce(kit, o.lateNight ? 0.25 : 0.6);
        light.position.set(s * 1.23, 2.18, -3.96);
        study.add(light);
      }
    }
    for (const s of [-1, 1]) {
      const c = props.candle(kit);
      c.group.scale.setScalar(0.95);
      c.group.position.set(s * (tall ? 0.44 : 0.78), 1.39, -3.82);
      this.candles.push(c);
      study.add(c.group);
    }

    const m = props.metronome(kit);
    this.arm = m.arm;
    const c = props.candle(kit);
    this.candles.push(c);
    type Spot = [number, number, number, number];
    const at: Record<string, Spot> = tall
      ? { music: [-0.4, -1.0, 1.05, 0.42], voice: [-0.5, -0.02, 1.05, 0.2], ear: [0.46, -0.98, 1.1, -0.2], sprint: [0.46, -0.42, 1, 0], duel: [0.06, 0.08, 0.95, 0], dice: [0.44, 0.62, 1.05, 0] }
      : { music: [-1.16, -0.64, 1.35, 0.5], voice: [-0.58, 0.08, 1.15, 0.2], ear: [1.08, -0.62, 1.2, -0.3], sprint: [0.58, -0.5, 1.15, 0], duel: [0, -0.26, 1.1, 0], dice: [0.78, 0.02, 1.2, 0] };
    const put = (id: ThingId, obj: THREE.Object3D, anchor: [number, number, number]) => {
      const [x, z, k, turn] = at[id];
      obj.scale.setScalar(k);
      this.add(id, obj, x, z, anchor, turn);
    };
    const player = props.gramophone(kit);
    this.turntables.push(player);
    put("music", player.group, [0.03, 0, 0.2]);
    put("voice", props.microphone(kit), [0, 0, 0.13]);
    put("ear", m.group, [0, 0, 0.14]);
    put("sprint", c.group, [0, 0, 0.11]);
    put("duel", props.chessSet(kit, 0.5), [0, 0, 0.3]);
    put("dice", props.dice(), [0.02, 0, 0.1]);
  }

  // ---------- Behind the bookcase ----------
  private buildBack() {
    const { kit, back, o } = this;
    const x = this.doorX();
    const w = o.portrait ? 3 : 4.6;
    const paper = new THREE.MeshStandardMaterial({ map: tex.wallpaperTexture(o.wallHue, 5, 4), roughness: 0.85 });
    const end = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.4), paper);
    end.position.set(x, 1.7, -9.2);
    back.add(end);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const c = props.bookcase(kit, 2.3, 3.1, 7, 90 + i * 7 + s);
        c.group.rotation.y = (-s * Math.PI) / 2;
        c.group.position.set(x + s * (w / 2 - 0.17), 0, -5.45 - i * 2.36);
        back.add(c.group);
      }
      const e = props.bookcase(kit, w * 0.3, 3.1, 7, 120 + s);
      e.group.position.set(x + s * w * 0.27, 0, -9);
      back.add(e.group);
      const chair = props.armchair(kit);
      chair.position.set(x + s * w * 0.21, 0, -7.4);
      chair.rotation.y = -s * 0.55;
      back.add(chair);
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w + 1, 5.6), new THREE.MeshStandardMaterial({ map: tex.woodTexture(22, 15, 6), roughness: 0.4 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(x, 0.001, -6.8);
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(w + 1, 5.6), kit.darkWood);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(x, 3.3, -6.8);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, 3), new THREE.MeshStandardMaterial({ map: tex.rugTexture(), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(x, 0.008, -7);
    const stand = props.box(0.6, 0.05, 0.6, kit.wood, x, 0.6, -7.9);
    const lamp = props.bankersLamp(kit);
    lamp.scale.setScalar(1.3);
    lamp.position.set(x, 0.625, -7.9);
    back.add(floor, ceiling, rug, stand, props.box(0.1, 0.6, 0.1, kit.darkWood, x, 0.3, -7.9), lamp);
    const c = props.candle(kit);
    c.group.scale.setScalar(1.5);
    c.group.position.set(x, 1.5, -8.95);
    this.candles.push(c);
    back.add(c.group, props.box(0.5, 0.04, 0.2, kit.wood, x, 1.48, -9.08));
  }

  private buildDust() {
    const n = 260;
    const pos = new Float32Array(n * 3);
    const r = tex.seeded(44);
    for (let i = 0; i < n; i++) pos.set([(r() - 0.5) * 6, 0.6 + r() * 2.6, -8.5 + r() * 21], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({ map: this.kit.glow, color: "#ffd694", size: 0.022, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.scene.add(this.dust);
  }

  // ---------- Camera ----------
  private rest(room: Room): Stop {
    const x = this.doorX();
    const t = this.o.portrait;
    if (room === "shelf") return t ? { p: [0, 1.95, BAR + 7.2], l: [0, 1.95, BAR] } : { p: [0, 2.05, BAR + 5.2], l: [0, 2.05, BAR] };
    if (room === "study") return t ? { p: [0, 2.36, 2.35], l: [0, 0.82, -1.2] } : { p: [0, 1.74, 1.82], l: [0, 1.03, -1.5] };
    return t ? { p: [x, 1.6, -4.6], l: [x, 1.25, -9] } : { p: [x, 1.55, -5.0], l: [x, 1.3, -9] };
  }
  private path(from: Room, to: Room): Stop[] {
    const t = this.o.portrait;
    const x = this.doorX();
    const y = 2.15;
    const inward: Stop[] = [
      this.rest("shelf"),
      { p: [t ? 1.1 : 1.9, 2.5, BAR + (t ? 4.6 : 3.7)], l: [0, 2.0, BAR], roll: 0.03 },
      { p: [0.75, 2.32, BAR + 1.75], l: [0, y, BAR - 0.4], roll: 0.05 },
      { p: [0.04, y, BAR + 0.42], l: [0, y, BAR - 1.4], roll: 0 },
      { p: [-0.05, y - 0.03, BAR - 1.15], l: [0.05, y, BAR - 3], roll: -0.16 },
      { p: [0.05, y + 0.03, BAR - 2.75], l: [0, y - 0.05, BAR - 5], roll: 0.1 },
      { p: [-0.12, y + 0.04, 4.55], l: [0, 1.75, 0.8], roll: 0 },
      { p: [t ? -0.35 : -1.15, 2.25, 3.35], l: [0, 1.1, -1.3], roll: -0.03 },
      this.rest("study"),
    ];
    const through: Stop[] = [
      this.rest("study"),
      { p: [t ? 0.5 : 1.15, t ? 1.95 : 1.68, t ? 0.9 : 0.55], l: [x, 1.5, -4], roll: -0.02 },
      { p: [t ? 1.05 : 2.05, 1.62, -1.7], l: [x, 1.45, -6], roll: -0.02 },
      { p: [x - 0.08, 1.56, -3.5], l: [x, 1.4, -8] },
      this.rest("back"),
    ];
    if (from === "shelf") return to === "back" ? [...inward.slice(0, -1), ...through.slice(1)] : inward;
    if (from === "study") return to === "back" ? through : [...inward].reverse();
    return to === "study" ? [...through].reverse() : [...inward.slice(0, -1), ...through.slice(1)].reverse();
  }
  private pose = { p: new THREE.Vector3(), l: new THREE.Vector3(), roll: 0 };
  private along(path: Stop[], t: number) {
    const f = Math.min(0.99999, Math.max(0, t)) * (path.length - 1);
    const i = Math.floor(f);
    const u = f - i;
    const at = (k: number) => path[Math.min(path.length - 1, Math.max(0, k))];
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const h = (p0: number, p1: number, p2: number, p3: number) => 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
    this.pose.p.set(h(a.p[0], b.p[0], c.p[0], d.p[0]), h(a.p[1], b.p[1], c.p[1], d.p[1]), h(a.p[2], b.p[2], c.p[2], d.p[2]));
    this.pose.l.set(h(a.l[0], b.l[0], c.l[0], d.l[0]), h(a.l[1], b.l[1], c.l[1], d.l[1]), h(a.l[2], b.l[2], c.l[2], d.l[2]));
    this.pose.roll = h(a.roll ?? 0, b.roll ?? 0, c.roll ?? 0, d.roll ?? 0);
  }
  private place(s: Stop) {
    this.pose.p.set(...s.p);
    this.pose.l.set(...s.l);
    this.pose.roll = s.roll ?? 0;
  }

  // Goes somewhere. Resolves on arrival; a new trip takes over from the old one.
  travel(to: Room, seconds: number): Promise<void> {
    const from = this.trip ? this.trip.to : this.at;
    if (this.trip) this.finish();
    if (from === to) return Promise.resolve();
    this.focused = null;
    this.focus = 0;
    this.moving = true;
    this.onLabels([]);
    return new Promise((done) => {
      this.trip = { from, to, path: this.path(from, to), t: 0, seconds, hurry: 0, reverse: to === "shelf" || (from === "back" && to === "study"), done };
      this.start();
    });
  }
  // Scrolling or dragging along pushes you faster
  nudge(amount: number) {
    if (this.trip) this.trip.hurry = Math.min(2.2, this.trip.hurry + amount);
  }
  skip() {
    if (this.trip) this.finish();
  }
  private finish() {
    const trip = this.trip!;
    this.trip = null;
    this.at = trip.to;
    this.moving = false;
    this.place(this.rest(trip.to));
    this.staging(trip.from, trip.to, 1);
    this.onProgress(trip.from, trip.to, 1);
    trip.done();
  }

  // Doors, dial and what's worth drawing, by how far along the way you are
  private staging(from: Room, to: Room, t: number) {
    const rev = to === "shelf" || (from === "back" && to === "study");
    const k = rev ? 1 - t : t;
    const viaClock = from === "shelf" || to === "shelf";
    const both = viaClock && (from === "back" || to === "back");
    // Where the clock section and the bookcase section fall along the path
    const span = both ? 8 / 11 : 1;
    const c = viaClock ? k / span : 1;
    const strike = smooth(0.05, 0.27, c);
    this.clock.hour.rotation.z = -(1 - strike) * 7.6;
    this.clock.minute.rotation.z = -(1 - strike) * 44;
    const open = smooth(0.285, 0.4, c);
    this.clock.doors[0].rotation.y = open * 2.0;
    this.clock.doors[1].rotation.y = -open * 2.0;
    const hands = open < 0.02;
    this.clock.hour.visible = this.clock.minute.visible = hands;
    const d = to === "back" || from === "back" ? (both ? (k - span) / (1 - span) : k) : 0;
    const swing = smooth(0.12, 0.62, d);
    this.goldBook.rotation.x = smooth(0, 0.12, d) * 0.42;
    this.door.rotation.y = -swing * 1.85;
    this.bar.visible = viaClock && c < 0.56;
    this.works.visible = viaClock && c > 0.2;
    const lit = !viaClock || c > 0.4;
    if (lit && !this.study.visible) this.renderer.shadowMap.needsUpdate = true;
    this.study.visible = lit;
    this.back.visible = d > 0.02;
    if (this.at === "study" && !this.trip) this.back.visible = false;
  }

  // ---------- Things on the table ----------
  private find(o: THREE.Object3D | null): ThingId | null {
    for (let n = o; n; n = n.parent) {
      // The gold book sits inside the case, so it wins
      const t = this.things.find((x) => x.object === n);
      if (t) return t.id;
    }
    return null;
  }
  pick(x: number, y: number): ThingId | null {
    if (this.at !== "study" || this.trip) return null;
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    const near = (id: ThingId, reach: number) => {
      const p = this.goldBook.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.12, 0));
      return this.ray.ray.distanceToPoint(p) < reach ? id : null;
    };
    const hits = this.ray.intersectObjects(this.study.children, true).filter((h) => !(h.object instanceof THREE.Sprite));
    const first = hits[0] ? this.find(hits[0].object) : null;
    return first ?? near("secret", 0.09);
  }
  hover(id: ThingId | null) {
    this.hovered = id;
  }
  point2(x: number, y: number) {
    this.pointer.set(x, y);
  }
  // Leans in toward something before it opens
  lean(id: ThingId | null) {
    if (id) this.focused = id;
    this.focus = id ? Math.max(this.focus, 0.0001) : this.focus;
    this.leaning = id !== null;
    this.start();
  }
  private leaning = false;

  // ---------- Drawing ----------
  setSize(w: number, h: number) {
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = this.o.portrait ? 62 : Math.min(62, 46 * Math.max(1, 1.5 / this.camera.aspect));
    this.camera.updateProjectionMatrix();
    this.start();
  }
  // Uploads everything ahead of time, so the first trip doesn't stutter
  compile() {
    for (const g of [this.bar, this.works, this.study, this.back]) g.visible = true;
    this.renderer.compile(this.scene, this.camera);
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.staging("study", "shelf", 1);
  }
  start() {
    if (this.raf) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      // The first frame can be stamped slightly before `last`
      const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
      // If the device is struggling, draw fewer pixels rather than fewer frames
      this.slow = this.slow * 0.94 + ((now - this.last) / 1000) * 0.06;
      this.last = now;
      if (this.slow > 0.03 && this.ratio > 0.8) {
        this.ratio = Math.max(0.8, this.ratio * 0.82);
        this.slow = 0.016;
        this.renderer.setPixelRatio(this.ratio);
        const c = this.renderer.domElement;
        this.renderer.setSize(c.clientWidth, c.clientHeight, false);
      }
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  // For tests: draw one exact moment of a trip
  still(from: Room, to: Room, t: number) {
    this.stop();
    this.along(this.path(from, to), t);
    this.trip = { from, to, path: [], t, seconds: 1, hurry: 0, reverse: false, done: () => undefined };
    this.staging(from, to, t);
    this.draw(0.016);
    this.trip = null;
  }
  settle(room: Room, focus: ThingId | null = null) {
    this.stop();
    this.at = room;
    this.trip = null;
    this.place(this.rest(room));
    this.staging(room === "back" ? "study" : "shelf", room, 1);
    this.focused = focus;
    this.focus = focus ? 1 : 0;
    this.draw(0.016);
  }

  frame(dt: number) {
    const trip = this.trip;
    if (trip) {
      trip.hurry *= Math.exp(-dt * 1.6);
      trip.t = Math.min(1, trip.t + (dt / trip.seconds) * (1 + trip.hurry));
      // Ease away and ease in, with a steady rush between
      const t = trip.t;
      const k = t < 0.5 ? (2 * t) ** 1.7 / 2 : 1 - (2 - 2 * t) ** 1.7 / 2;
      this.along(trip.path, k);
      this.staging(trip.from, trip.to, k);
      this.onProgress(trip.from, trip.to, t);
      if (t >= 1) this.finish();
    }
    this.focus += ((this.leaning ? 1 : 0) - this.focus) * (1 - Math.exp(-dt * 5));
    this.draw(dt);
  }
  private tmp = new THREE.Vector3();
  private draw(dt: number) {
    this.clockTime += dt;
    const s = this.clockTime;
    // Your head moves a little; the room answers with depth
    const sway = this.trip ? 0.25 : 1;
    this.drift.x += (this.pointer.x - this.drift.x) * (1 - Math.exp(-dt * 3));
    this.drift.y += (this.pointer.y - this.drift.y) * (1 - Math.exp(-dt * 3));
    const { p, l, roll } = this.pose;
    this.camera.position.set(p.x + (this.drift.x * 0.24 + Math.sin(s * 0.31) * 0.03) * sway, p.y + (this.drift.y * 0.12 + Math.sin(s * 0.43) * 0.015) * sway, p.z);
    this.tmp.copy(l);
    const f = this.focused && this.things.find((t) => t.id === this.focused);
    if (f && this.focus > 0.001) {
      const goal = f.id === "secret" ? this.goldBook.getWorldPosition(new THREE.Vector3()) : f.anchor;
      const e = this.focus;
      this.camera.position.lerp(goal.clone().add(new THREE.Vector3(0, 0.42, 0.72)), e * 0.62);
      this.tmp.lerp(goal, e * 0.9);
    }
    this.camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    this.camera.lookAt(this.tmp);

    const flick = 0.86 + Math.sin(s * 9.1) * 0.05 + Math.sin(s * 14.7 + 1) * 0.05 + Math.sin(s * 3.3) * 0.05;
    this.fire.intensity = (this.o.lateNight ? 11 : 15) * flick;
    this.flames.forEach((m, i) => {
      m.scale.set(1 + Math.sin(s * 7 + i * 2) * 0.08, 0.86 + Math.sin(s * 8.3 + i * 1.7) * 0.13 + Math.sin(s * 13 + i) * 0.06, 1);
      m.rotation.z = Math.sin(s * 5 + i * 2.2) * 0.07;
    });
    this.candles.forEach(({ flame, halo }, i) => {
      flame.scale.set(0.045 * (1 + Math.sin(s * 11 + i) * 0.06), 0.095 * (1 + Math.sin(s * 9 + i * 3) * 0.09), 1);
      halo.material.opacity = 0.5 * flick;
    });
    this.clock.pendulum.rotation.z = Math.sin(s * 3.1) * 0.16;
    this.arm.rotation.z = Math.sin(s * 4.2) * 0.42;
    for (const t of this.turntables) {
      if (this.playing) t.record.rotation.y -= dt * 4.6;
      t.needle.rotation.y += ((this.playing ? 0 : -0.5) - t.needle.rotation.y) * (1 - Math.exp(-dt * 4));
    }
    for (const g of this.gears) g.o.rotation.z += g.v * dt * (this.trip ? 2.4 : 1);
    this.dust.position.set(Math.sin(s * 0.09) * 0.25, Math.sin(s * 0.13) * 0.12, 0);
    for (const t of this.things) {
      const up = t.id === this.hovered ? 1 : 0;
      t.lift += (up - t.lift) * (1 - Math.exp(-dt * 10));
      if (t.id === "secret") {
        if (!this.trip) t.object.rotation.x = t.lift * 0.2;
      } else if (t.id !== "readings" && t.id !== "schemes") t.object.position.y = 0.802 + t.lift * 0.035;
    }
    this.renderer.render(this.scene, this.camera);
    if (this.at === "study" && !this.trip) this.label();
  }
  private label() {
    const c = this.renderer.domElement;
    const [w, h] = [c.clientWidth, c.clientHeight];
    this.onLabels(
      this.things
        .filter((t) => t.id !== "secret")
        .map((t) => {
          this.tmp.copy(t.anchor).project(this.camera);
          return { id: t.id, x: ((this.tmp.x + 1) / 2) * w, y: ((1 - this.tmp.y) / 2) * h };
        }),
    );
  }
  dispose() {
    this.stop();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
