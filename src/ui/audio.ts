import type { Settings } from "../engine/storage";
let ctx: AudioContext | undefined, master: GainNode | undefined;
let ambient: GainNode | undefined;
export function engage(s: Settings) {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
      ambient = ctx.createGain();
      ambient.gain.value = 0.007;
      ambient.connect(master);
      for (const n of [130.81, 196, 261.63]) {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = n;
        o.connect(ambient);
        o.start();
      }
    }
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    setVolume(s);
  } catch {
    /* Audio is optional. */
  }
}
export function setVolume(s: Settings) {
  if (master && ctx)
    master.gain.setTargetAtTime(s.mute ? 0 : s.volume, ctx.currentTime, 0.035);
}
export function tone(
  kind: "place" | "tick" | "win" | "lose" | "buy",
  step = 0,
) {
  if (!ctx || !master) return;
  const notes =
    kind === "win"
      ? [392, 494, 587]
      : kind === "lose"
        ? [261, 207]
        : kind === "buy"
          ? [523, 659]
          : [kind === "tick" ? 260 * 2 ** (Math.min(24, step) / 16) : 330];
  notes.forEach((f, i) => {
    const t = ctx!.currentTime + i * 0.09,
      o = ctx!.createOscillator(),
      g = ctx!.createGain();
    o.type = kind === "place" ? "triangle" : "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g);
    g.connect(master!);
    o.start(t);
    o.stop(t + 0.25);
  });
}
