/* ── The page's score ────────────────────────────────
   Plays a recorded track (TRACK), looped, and shapes it with the
   scrolling. How fast the page is being scrolled is its "pace": at rest the
   track sits far away, soft and muffled; as the pace rises it comes forward,
   brighter and louder, and it settles again when the scrolling stops. A few
   short effects mark moments on the page. Nothing plays until the visitor
   turns it on, and it goes quiet when the tab is hidden. Until a track file
   is in place, `available()` answers no and the control is not shown. */

type Listener = (on: boolean) => void;

/* Two tracks blended: the calm one is always there, the rising one comes in
   over it as the scrolling picks up and leaves again when it stops. The
   second is optional; with only the first the page still has its score. */
export const TRACK = '/audio/space-calm.mp3';
export const TRACK_RISE = '/audio/space-rise.mp3';

let ctx: AudioContext | null = null;
let el: HTMLAudioElement | null = null;
let el2: HTMLAudioElement | null = null;
let rise: GainNode | null = null;
let hasRise = false;
let master: GainNode, wet: GainNode, tone: BiquadFilterNode, body: GainNode, analyser: AnalyserNode;
let noise: AudioBuffer;
let on = false;
let held = false; // quiet for now, e.g. behind an open page
let timer = 0;
let pace = 0, push = 0, lastY = 0, lastT = 0;
let has: Promise<boolean> | null = null;
const listeners = new Set<Listener>();
const levels = new Uint8Array(64);

function build() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  const c = ctx;
  master = c.createGain();
  master.gain.value = 0;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 2.5;
  analyser = c.createAnalyser();
  analyser.fftSize = 128;
  master.connect(comp).connect(analyser).connect(c.destination);

  /* a long, dark room made from fading noise: the track sits in it while the page is still */
  const len = c.sampleRate * 4;
  const imp = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = imp.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  const room = c.createConvolver();
  room.buffer = imp;
  wet = c.createGain();
  wet.gain.value = 0.5;
  wet.connect(room).connect(master);

  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  el = new Audio(TRACK);
  el.loop = true;
  el.preload = 'auto';
  tone = c.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 1100;
  tone.Q.value = 0.5;
  body = c.createGain();
  body.gain.value = 0.55;
  c.createMediaElementSource(el).connect(tone).connect(body);
  body.connect(master);
  body.connect(wet);

  if (hasRise) {
    el2 = new Audio(TRACK_RISE);
    el2.loop = true;
    el2.preload = 'auto';
    rise = c.createGain();
    rise.gain.value = 0;
    c.createMediaElementSource(el2).connect(rise);
    rise.connect(master);
    rise.connect(wet);
  }
}

/* runs a few times a second: follows the scrolling */
function tick() {
  if (!ctx || !on) return;
  const now = ctx.currentTime;
  push *= 0.82;
  pace += (Math.min(1, push) - pace) * (push > pace ? 0.35 : 0.05);
  tone.frequency.setTargetAtTime(1100 + pace * pace * 15000, now, 0.3);
  body.gain.setTargetAtTime(0.55 + pace * 0.45, now, 0.4);
  wet.gain.setTargetAtTime(0.5 - pace * 0.35, now, 0.5);
  /* the rising track swells in slowly and lingers a while after the scrolling stops */
  rise?.gain.setTargetAtTime(Math.min(0.85, pace * 1.3), now, pace > 0.12 ? 0.9 : 2.6);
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
  if (document.hidden) {
    el?.pause();
    el2?.pause();
    void ctx.suspend();
  } else {
    void ctx.resume();
    void el?.play();
    void el2?.play();
  }
}

export const spaceSound = {
  isOn: () => on,
  subscribe(f: Listener) {
    listeners.add(f);
    return () => void listeners.delete(f);
  },
  /* is there a track to play? Asked once. */
  available() {
    const there = (u: string) =>
      fetch(u, { method: 'HEAD' })
        .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('audio'))
        .catch(() => false);
    has ??= Promise.all([there(TRACK), there(TRACK_RISE)]).then(([a, b]) => {
      hasRise = b;
      return a;
    });
    return has;
  },
  async start() {
    if (on || !(await this.available())) return;
    if (!ctx) build();
    await ctx!.resume();
    try {
      await el!.play();
      void el2?.play().catch(() => {});
    } catch {
      return;
    }
    on = true;
    lastY = window.scrollY;
    lastT = performance.now();
    level(held ? 0 : 0.8, 2.4);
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
    window.setTimeout(() => {
      if (on) return;
      el?.pause();
      el2?.pause();
      void c.suspend();
    }, 900);
    listeners.forEach((f) => f(false));
  },
  /* fade out while another page is open over the home page, and back after */
  hold(h: boolean) {
    held = h;
    if (on) level(h ? 0 : 0.8, 1);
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
