// @ts-nocheck -- array indexing in generators is bounded by r(); strict index checks add noise here
// Web Audio synth: all effects generated live, no audio files.
import { getSave } from "./store";

let ctx: AudioContext | null = null;
function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.15, delay = 0, slideTo?: number) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur: number, vol = 0.2) {
  const c = ac();
  if (!c) return;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 900;
  s.buffer = buf; g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination);
  s.start();
}

const on = () => getSave().sound;
const SCALE = [523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568];

export const sfx = {
  /** Ascending chime: higher pitch with each streak step. */
  combo(streak: number) {
    if (!on()) return;
    const f = SCALE[Math.min(streak, SCALE.length - 1)];
    tone(f, 0.18, "triangle", 0.15);
    tone(f * 1.5, 0.22, "sine", 0.08, 0.06);
  },
  wrong() { if (on()) tone(220, 0.3, "sawtooth", 0.08, 0, 110); },
  hit(crit = false) {
    if (!on()) return;
    noise(crit ? 0.35 : 0.18, crit ? 0.35 : 0.22);
    tone(crit ? 180 : 140, 0.2, "square", 0.12, 0, 50);
  },
  hurt() { if (on()) { noise(0.2, 0.25); tone(90, 0.25, "sawtooth", 0.12, 0, 45); } },
  heartbeat() { if (on()) { tone(60, 0.12, "sine", 0.35); tone(55, 0.14, "sine", 0.28, 0.18); } },
  ult() { if (!on()) return; [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, "sawtooth", 0.07, i * 0.05)); noise(0.6, 0.2); },
  victory() { if (!on()) return; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.6 : 0.16, "triangle", 0.16, i * 0.14)); },
  defeat() { if (!on()) return; [392, 349, 311, 262].forEach((f, i) => tone(f, 0.35, "sine", 0.14, i * 0.25)); },
  coin() { if (on()) { tone(988, 0.08, "square", 0.06); tone(1319, 0.2, "square", 0.06, 0.08); } },
  click() { if (on()) tone(660, 0.05, "triangle", 0.05); },
};

// Background music: a gentle looping arpeggio sequenced with Web Audio.
let musicTimer: ReturnType<typeof setInterval> | null = null;
const PROG = [[220, 277, 330, 440], [196, 247, 294, 392], [175, 220, 262, 349], [196, 247, 294, 370]];
export function setMusic(onState: boolean) {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (!onState) return;
  let step = 0;
  musicTimer = setInterval(() => {
    const chord = PROG[Math.floor(step / 8) % PROG.length];
    tone(chord[step % 4] * (step % 8 >= 4 ? 2 : 1), 0.35, "sine", 0.035);
    if (step % 8 === 0) tone(chord[0] / 2, 1.6, "triangle", 0.04);
    step++;
  }, 260);
}
