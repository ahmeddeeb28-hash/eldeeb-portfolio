/* ── The page's score ────────────────────────────────
   An original piece made in the browser, not a recording: a slow organ-like
   pad that moves through four chords, a sparse shimmer of high notes, and a
   low pulse. How fast the page is being scrolled is its "pace": as it rises
   the pad opens up, the shimmer gets busier and the pulse comes in; when the
   scrolling stops it settles again. Nothing plays until the visitor turns it
   on, and it goes quiet when the tab is hidden. */

type Listener = (on: boolean) => void;

const CHORDS = [
  [73.42, 174.61, 220.0, 329.63], // D minor, with the ninth on top
  [58.27, 174.61, 220.0, 293.66], // B flat major seventh
  [87.31, 174.61, 261.63, 392.0], // F with the ninth
  [65.41, 196.0, 261.63, 293.66], // C suspended
];
const BAR = 9; // seconds on each chord

let ctx: AudioContext | null = null;
let master: GainNode, wet: GainNode, padFilter: BiquadFilterNode, padGain: GainNode, analyser: AnalyserNode;
let voices: { a: OscillatorNode; b: OscillatorNode; c: OscillatorNode }[] = [];
let noise: AudioBuffer;
let on = false;
let held = false; // quiet for now, e.g. behind an open page
let timer = 0;
let pace = 0, push = 0, lastY = 0, lastT = 0;
let chord = 0, nextChord = 0, nextNote = 0, nextPulse = 0;
const listeners = new Set<Listener>();
const levels = new Uint8Array(64);

function build() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  const c = ctx;
  master = c.createGain();
  master.gain.value = 0;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  analyser = c.createAnalyser();
  analyser.fftSize = 128;
  master.connect(comp).connect(analyser).connect(c.destination);

  /* a long, dark room made from fading noise */
  const len = c.sampleRate * 5;
  const imp = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = imp.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  const room = c.createConvolver();
  room.buffer = imp;
  wet = c.createGain();
  wet.gain.value = 0.9;
  const dark = c.createBiquadFilter();
  dark.type = 'lowpass';
  dark.frequency.value = 3200;
  wet.connect(room).connect(dark).connect(master);

  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  /* the pad: four voices that glide from chord to chord */
  padFilter = c.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = 420;
  padFilter.Q.value = 0.6;
  padGain = c.createGain();
  padGain.gain.value = 0.5;
  padFilter.connect(padGain);
  padGain.connect(master);
  padGain.connect(wet);
  voices = CHORDS[0].map((f, i) => {
    const g = c.createGain();
    g.gain.value = i === 0 ? 0.16 : 0.075;
    const mk = (type: OscillatorType, mul: number, cents: number, vol: number) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = f * mul;
      o.detune.value = cents;
      const v = c.createGain();
      v.gain.value = vol;
      o.connect(v).connect(g);
      o.start();
      return o;
    };
    const v = { a: mk('sawtooth', 1, -6, 0.5), b: mk('sawtooth', 1, 7, 0.5), c: mk('sine', 2, 0, 0.35) };
    /* each voice breathes at its own slow rate */
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.023;
    const depth = c.createGain();
    depth.gain.value = g.gain.value * 0.35;
    lfo.connect(depth).connect(g.gain);
    lfo.start();
    g.connect(padFilter);
    return v;
  });
}

function toChord(i: number, at: number) {
  CHORDS[i].forEach((f, k) => {
    const v = voices[k];
    v.a.frequency.setTargetAtTime(f, at, 1.1);
    v.b.frequency.setTargetAtTime(f, at, 1.1);
    v.c.frequency.setTargetAtTime(f * 2, at, 1.1);
  });
}

function bell(freq: number, at: number, vol: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6);
  o.connect(g);
  g.connect(wet);
  g.connect(master);
  o.start(at);
  o.stop(at + 1.7);
}

function thump(at: number, vol: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(92, at);
  o.frequency.exponentialRampToValueAtTime(44, at + 0.22);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
  o.connect(g).connect(master);
  o.start(at);
  o.stop(at + 0.55);
}

/* runs a few times a second: follows the scrolling and schedules what comes next */
function tick() {
  if (!ctx || !on) return;
  const now = ctx.currentTime;
  push *= 0.82;
  pace += (Math.min(1, push) - pace) * (push > pace ? 0.35 : 0.06);
  padFilter.frequency.setTargetAtTime(380 + pace * pace * 2600, now, 0.25);
  padGain.gain.setTargetAtTime(0.5 + pace * 0.25, now, 0.4);
  if (now >= nextChord) {
    chord = (chord + 1) % CHORDS.length;
    toChord(chord, now);
    nextChord = now + BAR;
  }
  while (nextNote < now + 0.25) {
    const tones = CHORDS[chord];
    const f = tones[1 + Math.floor(Math.random() * 3)] * (Math.random() < 0.3 + pace * 0.4 ? 4 : 2);
    bell(f, Math.max(now, nextNote), 0.012 + pace * 0.05);
    nextNote = Math.max(now, nextNote) + (1.7 - pace * 1.45) * (0.7 + Math.random() * 0.6);
  }
  if (pace > 0.28) {
    if (nextPulse < now) nextPulse = now + 0.05;
    while (nextPulse < now + 0.25) {
      thump(nextPulse, 0.1 + pace * 0.22);
      nextPulse += 1.05 - pace * 0.5;
    }
  }
}

function onScroll() {
  const t = performance.now(), y = window.scrollY;
  const dt = t - lastT;
  if (dt > 0 && dt < 400) push = Math.max(push, Math.abs(y - lastY) / dt / 2.4);
  lastT = t;
  lastY = y;
}

function level(to: number, over = 1.2) {
  if (!ctx) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(to, ctx.currentTime, over / 3);
}

function onHide() {
  if (!ctx || !on) return;
  if (document.hidden) void ctx.suspend();
  else void ctx.resume();
}

export const spaceSound = {
  isOn: () => on,
  subscribe(f: Listener) {
    listeners.add(f);
    return () => void listeners.delete(f);
  },
  async start() {
    if (on) return;
    if (!ctx) build();
    await ctx!.resume();
    on = true;
    const now = ctx!.currentTime;
    chord = 0;
    toChord(0, now);
    nextChord = now + BAR;
    nextNote = now + 0.6;
    lastY = window.scrollY;
    lastT = performance.now();
    level(held ? 0 : 0.6, 2.4);
    timer = window.setInterval(tick, 110);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onHide);
    listeners.forEach((f) => f(true));
  },
  stop() {
    if (!on || !ctx) return;
    on = false;
    level(0, 0.6);
    window.clearInterval(timer);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onHide);
    const c = ctx;
    window.setTimeout(() => !on && void c.suspend(), 900);
    listeners.forEach((f) => f(false));
  },
  /* fade out while another page is open over the home page, and back after */
  hold(h: boolean) {
    held = h;
    if (on) level(h ? 0 : 0.6, 1);
  },
  /* a short effect for a moment on the page */
  fx(kind: 'pick' | 'pass') {
    if (!ctx || !on || held) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    const long = kind === 'pick' ? 0.7 : 0.45;
    bp.frequency.setValueAtTime(kind === 'pick' ? 260 : 900, now);
    bp.frequency.exponentialRampToValueAtTime(kind === 'pick' ? 2600 : 300, now + long);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(kind === 'pick' ? 0.16 : 0.07, now + long * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + long);
    src.connect(bp).connect(g);
    g.connect(wet);
    g.connect(master);
    src.start(now);
    src.stop(now + long + 0.05);
    if (kind === 'pick') bell(CHORDS[chord][2] * 2, now + 0.12, 0.07);
  },
  /* how loud it is right now, 0 to 1, in four bands: for the control's little meter */
  bands(): [number, number, number, number] {
    if (!ctx || !on) return [0, 0, 0, 0];
    analyser.getByteFrequencyData(levels);
    const avg = (a: number, b: number) => {
      let s = 0;
      for (let i = a; i < b; i++) s += levels[i];
      return Math.min(1, s / (b - a) / 215);
    };
    return [avg(0, 2), avg(2, 5), avg(5, 12), avg(12, 30)];
  },
};
