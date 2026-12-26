// The house mark: a black fountain pen writing across a leather-bound pad. Kept as plain
// shapes so the page, the 3D sign and the browser tab all draw the same one.
export const markBox = { w: 116, h: 104 };
interface Turn {
  x: number;
  y: number;
  deg: number;
}
export const padTurn: Turn = { x: 44, y: 54, deg: -7 };
export const penTurn: Turn = { x: 47, y: 80, deg: 44 };

const brass = "#c9a052";
const pale = "#e8cc86";
const ink = "#12100d";
export interface Shape {
  on: "pad" | "pen";
  d: string;
  fill?: string;
  line?: string;
  width?: number;
}
// Pad shapes are centred on the pad; pen shapes have the nib's tip at 0,0 and the barrel straight up
export const markShapes: Shape[] = [
  { on: "pad", d: "M-34 -40H34V44H-34z", fill: "#6f4d1f" },
  { on: "pad", d: "M-32 -40H32V42H-32z", fill: brass },
  { on: "pad", d: "M-29 -36H29V39H-29z", fill: "#eadfc2" },
  { on: "pad", d: "M-23 -14H23M-23 -4H23M-23 6H8M-23 16H-4", line: "#8f7a52", width: 1.8 },
  { on: "pad", d: "M-23 27c3-6 6-6 6-1s4 4 6-1 5-4 5 0 4 3 8-1", line: ink, width: 2.4 },
  { on: "pad", d: "M-35 -45q0 -4 4 -4H31q4 0 4 4V-26H-35z", fill: "#27160e" },
  { on: "pad", d: "M-35 -29.5H35V-26H-35z", fill: brass },
  { on: "pad", d: "M-30 -44.5H30", line: "#9c7436", width: 1.4 },
  // Pen, outlined in brass so it holds up against a dark wall
  { on: "pen", d: "M0 1L-7.5 -18L-6.5 -28L-9 -34V-84Q-9 -93 0 -93Q9 -93 9 -84V-34L6.5 -28L7.5 -18z", fill: brass },
  { on: "pen", d: "M0 -1L-5.6 -17.5L-4.8 -24H4.8L5.6 -17.5z", fill: pale },
  { on: "pen", d: "M0 -3V-15", line: ink, width: 1.3 },
  { on: "pen", d: "M0 -14.4a2 2 0 1 0 0 -4a2 2 0 1 0 0 4z", fill: ink },
  { on: "pen", d: "M-5 -25H5L7 -32H-7z", fill: ink },
  { on: "pen", d: "M-7.2 -35.5H7.2V-56H-7.2z", fill: ink },
  { on: "pen", d: "M-7.2 -60H7.2V-84Q7.2 -91 0 -91Q-7.2 -91 -7.2 -84z", fill: ink },
  { on: "pen", d: "M-4.4 -37V-55M-4.4 -61.5V-84", line: "#5d564b", width: 1.8 },
  { on: "pen", d: "M1.6 -87H5.4V-66Q5.4 -63 3.5 -63Q1.6 -63 1.6 -66z", fill: pale },
];
