import * as THREE from "three";

export const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, color = true) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const tiled = (t: THREE.Texture, x: number, y: number) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  return t;
};

// Long, uneven grain running across
export const woodTexture = (hue: number, light: number, seed: number) =>
  tiled(
    paint(512, 256, (c) => {
      const r = seeded(seed);
      c.fillStyle = `hsl(${hue} 34% ${light}%)`;
      c.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 420; i++) {
        const y = r() * 256;
        const dark = r() > 0.4;
        c.strokeStyle = dark ? `hsl(${hue - 4} 46% ${light * 0.45}% / ${0.08 + r() * 0.26})` : `hsl(${hue + 8} 48% ${light * 1.6}% / ${0.05 + r() * 0.13})`;
        c.lineWidth = 0.5 + r() * 1.8;
        c.beginPath();
        const x = r() * 512 - 200;
        const len = 120 + r() * 420;
        c.moveTo(x, y);
        c.bezierCurveTo(x + len * 0.3, y + (r() - 0.5) * 9, x + len * 0.7, y + (r() - 0.5) * 9, x + len, y + (r() - 0.5) * 5);
        c.stroke();
      }
    }),
    1,
    1,
  );

// Gilt fans on a dark ground, matching the paper on the shelf's wall
export const wallpaperTexture = (hue: number, x: number, y: number) =>
  tiled(
    paint(256, 256, (c) => {
      c.fillStyle = `hsl(${hue} 46% 13%)`;
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "hsl(42 58% 52% / 0.5)";
      c.lineWidth = 2;
      const fan = (cx: number, cy: number) => {
        for (let k = 1; k <= 4; k++) {
          c.beginPath();
          c.arc(cx, cy, k * 32, Math.PI, 0);
          c.stroke();
        }
      };
      fan(128, 128);
      for (const cx of [0, 256]) fan(cx, 256);
    }),
    x,
    y,
  );

const romans = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
export const dialTexture = () =>
  paint(1024, 1024, (c) => {
    const g = c.createRadialGradient(512, 470, 60, 512, 512, 512);
    g.addColorStop(0, "#efe6cf");
    g.addColorStop(0.75, "#ddcfae");
    g.addColorStop(1, "#a98f63");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "#3a2a1a";
    c.lineWidth = 4;
    for (const r of [484, 436, 300]) {
      c.globalAlpha = r === 300 ? 0.4 : 0.9;
      c.beginPath();
      c.arc(512, 512, r, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = "#2a1c10";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 60; i++) {
      c.save();
      c.translate(512, 512);
      c.rotate((i * Math.PI) / 30);
      c.fillRect(i % 5 ? -2 : -5, -484, i % 5 ? 4 : 10, i % 5 ? 24 : 46);
      c.restore();
    }
    romans.forEach((n, i) => {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      c.font = "700 78px 'Playfair Display', Georgia, serif";
      c.fillText(n, 512 + Math.cos(a) * 366, 512 + Math.sin(a) * 366);
    });
  });

// The house sign: the nib and keyhole, then the cast letters
export const signTexture = () =>
  paint(1280, 256, (c) => {
    c.clearRect(0, 0, 1280, 256);
    const brass = c.createLinearGradient(0, 40, 0, 216);
    for (const [at, col] of [[0, "#f2dc9c"], [0.42, "#cda252"], [0.58, "#86602a"], [0.8, "#d3ac5e"], [1, "#8f6a33"]] as const) brass.addColorStop(at, col);
    c.fillStyle = brass;
    c.save();
    c.translate(70, 20);
    c.scale(2.2, 2.2);
    c.fill(new Path2D("M18 2h28v13h-3v4c0 7 15 15 15 33 0 17-15 29-26 43C21 81 6 69 6 52c0-18 15-26 15-33v-4h-3z M32 33a9 9 0 0 0-4.6 16.7L24 65h16l-3.4-15.3A9 9 0 0 0 32 33z M31.1 65h1.8v23h-1.8z"), "evenodd");
    c.restore();
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.font = "400 214px 'League Gothic', Impact, sans-serif";
    (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "8px";
    c.fillText("THE POETRY ROOM", 252, 134, 980);
  });

export const slateTexture = () =>
  paint(1024, 460, (c) => {
    c.fillStyle = "#22332f";
    c.fillRect(0, 0, 1024, 460);
    const r = seeded(9);
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgb(220 230 215 / ${r() * 0.022})`;
      c.beginPath();
      c.ellipse(r() * 1024, r() * 460, 60 + r() * 200, 12 + r() * 40, r() * 3, 0, 7);
      c.fill();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#eceadb";
    c.font = "400 128px 'League Gothic', Impact, sans-serif";
    c.fillText("RHYME SCHOOL", 512, 120);
    c.font = "400 62px 'Playfair Display', Georgia, serif";
    const row = (y: number, words: Array<[string, string]>) => {
      const total = words.reduce((s, [w]) => s + c.measureText(w).width, 0);
      let x = 512 - total / 2;
      c.textAlign = "left";
      for (const [w, col] of words) {
        c.fillStyle = col;
        c.fillText(w, x, y);
        x += c.measureText(w).width;
      }
    };
    const chalk = "#cfd2c2";
    row(258, [["night ", chalk], ["A", "#f0cd6a"], ["    stone ", chalk], ["B", "#7ed0ac"]]);
    row(360, [["light ", chalk], ["A", "#f0cd6a"], ["    alone ", chalk], ["B", "#7ed0ac"]]);
  });

export const typedTexture = () =>
  paint(256, 256, (c) => {
    c.fillStyle = "#ece3cb";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#3a332b";
    const r = seeded(5);
    for (let y = 34; y < 200; y += 26) {
      let x = 26;
      const end = 130 + r() * 96;
      while (x < end) {
        const w = 10 + r() * 34;
        c.fillRect(x, y, w, 6);
        x += w + 8;
      }
    }
  });

// Soft round glow, for flames, lamps and dust
export const glowTexture = () =>
  paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgb(255 255 255 / 1)");
    g.addColorStop(0.35, "rgb(255 255 255 / 0.42)");
    g.addColorStop(1, "rgb(255 255 255 / 0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

export const flameTexture = () =>
  paint(128, 256, (c) => {
    c.filter = "blur(5px)";
    for (const [w, h, col] of [[50, 218, "#a8690f"], [36, 172, "#f2b93a"], [19, 108, "#fff3c4"]] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(64, 246 - h);
      c.bezierCurveTo(64 + w * 0.5, 246 - h * 0.55, 64 + w, 246 - h * 0.3, 64, 246);
      c.bezierCurveTo(64 - w, 246 - h * 0.3, 64 - w * 0.5, 246 - h * 0.55, 64, 246 - h);
      c.fill();
    }
  });

export const rugTexture = () =>
  paint(512, 512, (c) => {
    c.fillStyle = "#240b10";
    c.fillRect(0, 0, 512, 512);
    const r = seeded(17);
    c.strokeStyle = "#6e5628";
    for (const [i, w] of [[16, 5], [34, 2], [92, 2], [104, 4]]) {
      c.lineWidth = w;
      c.strokeRect(i, i, 512 - 2 * i, 512 - 2 * i);
    }
    // A border of small diamonds and a quiet repeating field
    const diamond = (x: number, y: number, k: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y - k);
      c.lineTo(x + k, y);
      c.lineTo(x, y + k);
      c.lineTo(x - k, y);
      c.fill();
    };
    for (let i = 0; i < 14; i++) {
      const p = 64 + i * 29.5;
      for (const [x, y] of [[p, 63], [p, 449], [63, p], [449, p]]) {
        diamond(x, y, 11, "#0e2a21");
        diamond(x, y, 5, "#6e5628");
      }
    }
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) diamond(136 + x * 30, 136 + y * 30, (x + y) % 2 ? 9 : 5, (x + y) % 2 ? "#12302a" : "#54401f");
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = `rgb(0 0 0 / ${r() * 0.18})`;
      c.fillRect(r() * 512, r() * 512, 3, 1);
    }
  });
