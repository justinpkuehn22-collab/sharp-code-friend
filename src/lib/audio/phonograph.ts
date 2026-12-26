import { records, type RecordSide } from "@/lib/audio/records";

type Listener = () => void;

// One record player for the whole app, so music keeps going between rooms
class Phonograph {
  private audio: HTMLAudioElement | null = null;
  private volume = 0.6;
  private fade: number | null = null;
  private failures = 0;
  private listeners = new Set<Listener>();
  track = 0;
  playing = false;
  // Whether the record list is showing
  open = false;

  get side(): RecordSide {
    return records[this.track];
  }
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  private notify() {
    this.listeners.forEach((l) => l());
  }

  private player(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const a = new Audio();
    a.preload = "none";
    a.addEventListener("ended", () => this.skip(1));
    a.addEventListener("playing", () => (this.failures = 0));
    // A record that won't load is skipped, unless nothing will
    a.addEventListener("error", () => {
      if (!this.playing) return;
      if (++this.failures >= 3) this.stop();
      else this.skip(1);
    });
    this.audio = a;
    return a;
  }
  // Rises or falls smoothly; some phones only let the person set the volume, and that's fine
  private fadeTo(target: number, ms: number, then?: () => void) {
    const a = this.player();
    if (this.fade !== null) window.clearInterval(this.fade);
    const from = a.volume;
    const started = performance.now();
    this.fade = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - started) / ms);
      a.volume = Math.min(1, Math.max(0, from + (target - from) * t));
      if (t < 1) return;
      if (this.fade !== null) window.clearInterval(this.fade);
      this.fade = null;
      then?.();
    }, 40);
  }

  start(): void {
    if (typeof Audio === "undefined") return;
    const a = this.player();
    if (a.dataset.side !== this.side.id) {
      a.dataset.side = this.side.id;
      a.src = this.side.src;
    }
    this.playing = true;
    a.volume = Math.min(a.volume, 0.05);
    void a.play()?.catch((e: unknown) => {
      // Anything but "the browser wants a tap first" arrives as an error event too
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        this.playing = false;
        this.notify();
      }
    });
    this.fadeTo(this.volume, 700);
    this.notify();
  }
  stop(): void {
    if (!this.playing) return;
    this.playing = false;
    this.fadeTo(0, 450, () => !this.playing && this.audio?.pause());
    this.notify();
  }
  toggle(): void {
    if (this.playing) this.stop();
    else this.start();
  }
  // Tapping any record player: puts a record on and shows the list; tapping again takes it off
  tap(): void {
    if (this.playing && this.open) {
      this.open = false;
      this.stop();
      return;
    }
    this.open = true;
    if (this.playing) this.notify();
    else this.start();
  }
  close(): void {
    this.open = false;
    this.notify();
  }
  choose(index: number): void {
    this.track = ((index % records.length) + records.length) % records.length;
    this.start();
  }
  skip(direction: 1 | -1): void {
    const next = (this.track + direction + records.length) % records.length;
    if (this.playing) return this.choose(next);
    this.track = next;
    this.notify();
  }
  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.audio && this.playing && this.fade === null) this.audio.volume = this.volume;
  }
}

export const phonograph = new Phonograph();
