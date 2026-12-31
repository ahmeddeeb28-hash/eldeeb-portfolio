import { useEffect, useRef, type RefObject } from 'react';
import type { MotionValue } from 'motion/react';

/* ── The planet behind Shots ─────────────────────────
   A real sphere, drawn live. Its surface is worked out once on the visitor's
   own graphics card and wraps with no seam, so nothing is a stretched picture
   and the edge stays sharp at any size. It turns all the time and faster with
   the scroll. The light follows the pointer, a drag or a sweep spins it, and
   a tap sends a wave of light across it. Changing app changes its colour.
   With reduced motion it is one still frame; without WebGL, a plain disc. */

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

const NOISE = `
float hash(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673u,3812015801u,2798796415u);uint n=(q.x^q.y^q.z)*1597334673u;n^=n>>15;return float(n*2246822519u)*2.3283064e-10;}
float noise(vec3 x){ivec3 i=ivec3(floor(x));vec3 f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
  #define C(a,b,c) hash(i+ivec3(a,b,c))
  return mix(mix(mix(C(0,0,0),C(1,0,0),f.x),mix(C(0,1,0),C(1,1,0),f.x),f.y),mix(mix(C(0,0,1),C(1,0,1),f.x),mix(C(0,1,1),C(1,1,1),f.x),f.y),f.z);}`;

/* the surface, unrolled: R is height, G is cloud */
const BAKE = `#version 300 es
precision highp float; precision highp int; uniform vec2 size; out vec4 o;
${NOISE}
float fbm(vec3 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){s+=a*noise(p);t+=a;p=p*2.03+vec3(1.7,9.2,3.1);a*=.52;}return s/t;}
void main(){vec2 u=gl_FragCoord.xy/size; float lon=u.x*6.2831853,lat=(u.y-.5)*3.1415927;
  vec3 p=vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));
  vec3 s=p*vec3(1.5,2.3,1.5)+20.;
  vec3 q=vec3(fbm(s,4),fbm(s+5.2,4),fbm(s+9.7,4))-.5;
  vec3 r=vec3(fbm(s*1.3+q*2.6+1.7,4),fbm(s*1.3+q*2.6+8.3,4),0.)-.5;
  float h=fbm(s*1.15+r*2.5,8), c=fbm(p*vec3(2.,4.2,2.)+30.+q*3.4,7);
  o=vec4(smoothstep(.26,.74,h),smoothstep(.5,.78,c),0.,1.);}`;

const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D map; uniform vec2 mid; uniform float R, spin, tilt, drift, lod, wave; uniform vec3 L, W, lo, md, hi; out vec4 o;
${NOISE}
vec2 at(vec3 p){return vec2(atan(p.x,p.z)/6.2831853,asin(clamp(p.y,-1.,1.))/3.1415927+.5);}
void main(){
  vec2 p=(gl_FragCoord.xy-mid)/R; float r=length(p), aa=1.5/R; vec3 c=vec3(0.); float a=0.;
  if(r<1.+aa){
    float z=sqrt(max(0.,1.-r*r)); vec3 N=r>1.?vec3(p/r,0.):vec3(p,z);
    float ct=cos(tilt),st=sin(tilt),cs=cos(spin),ss=sin(spin);
    mat3 M=mat3(cs,0.,ss,0.,1.,0.,-ss,0.,cs)*mat3(1.,0.,0.,0.,ct,st,0.,-st,ct);
    vec3 P=M*N; float l=lod+max(0.,-log2(max(z,.08)))*.6;
    float cl=max(.2,sqrt(max(0.,1.-P.y*P.y))); vec2 g=at(P);
    float e=.0011*exp2(l*.8);
    float h=textureLod(map,g,l).r;
    vec2 d=vec2(textureLod(map,g+vec2(e/cl,0.),l).r-textureLod(map,g-vec2(e/cl,0.),l).r,textureLod(map,g+vec2(0.,e*2.),l).r-textureLod(map,g-vec2(0.,e*2.),l).r)/(e*12.566);
    float fine=noise(P*70.+7.)*.6+noise(P*150.+3.)*.4-.5; h=clamp(h+fine*.13*smoothstep(.1,.5,z),0.,1.);
    vec3 E=normalize(vec3(P.z,0.,-P.x)+1e-5),U=cross(P,E);
    vec3 n=normalize(N-transpose(M)*(E*d.x+U*d.y)*.05);
    float cloud=textureLod(map,g+vec2(drift,0.),l).g;
    float nl=dot(N,L), day=smoothstep(-.28,.5,nl), lam=max(0.,dot(n,L))*day;
    vec3 base=mix(mix(lo,md,smoothstep(0.,.55,h)),hi,smoothstep(.55,1.,h)*.7);
    base=mix(base,hi*1.15+.04,cloud*.42);
    float ring=0.;
    if(wave<3.){float q=acos(clamp(dot(N,W),-1.,1.)); ring=exp(-pow((q-wave*1.25)/(.035+wave*.05),2.))*exp(-wave*1.5)*smoothstep(0.,.08,wave);}
    c=base*(lam*1.5+.035)+hi*ring*(.35+h)*.9;
    vec3 V=vec3(0.,0.,1.),H=normalize(L+V); float nh=max(0.,dot(n,H)), f=pow(1.-z,3.);
    c+=(hi*.5+.5)*(pow(nh,48.)*.34*(1.-h*.7)+pow(nh,9.)*.07)*day;
    c+=mix(hi,vec3(1.),.35)*f*(day*.95+.05)*.8;
    a=1.-smoothstep(1.-aa,1.+aa,r); c=pow(clamp(c,0.,1.),vec3(.4545));
  }
  float k=max(0.,r-1.), side=.5+.5*dot(p/max(r,.001),normalize(L.xy+1e-4));
  float halo=(exp(-k*26.)*.55+exp(-k*9.)*.2)*(.12+.88*side*side)*smoothstep(.18,.0,k)*(1.-a);
  vec3 q=c*a+pow(mix(hi,vec3(1.),.25),vec3(.4545))*halo;
  q+=(hash(ivec3(gl_FragCoord.xy,3))-.5)/255.*step(.004,a+halo);
  o=vec4(max(q,0.),max(a,halo));
}`;

type C3 = [number, number, number];
const g = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as C3;
const LOOKS = {
  Sary: { lo: g('#0a1057'), md: g('#2a3bc4'), hi: g('#93a4ff'), at: 0 },
  fresh: { lo: g('#04291b'), md: g('#138a5c'), hi: g('#a5efc6'), at: 2.4 },
};

/** the drawn box is this much larger than the planet, so its glow ends inside it */
const ROOM = 1.2;

export function ShotPlanet({ app, stage, travel, still, className = '' }: { app: keyof typeof LOOKS; stage: RefObject<HTMLElement | null>; travel: MotionValue<number>; still: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const look = useRef(app);
  look.current = app;
  const redraw = useRef<() => void>(() => {});

  useEffect(() => redraw.current(), [app]);

  useEffect(() => {
    const el = canvas.current;
    const area = stage.current;
    if (!el || !area) return;
    const gl = el.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const build = (src: string) => {
      const p = gl.createProgram()!;
      [[gl.VERTEX_SHADER, VERT] as const, [gl.FRAGMENT_SHADER, src] as const].forEach(([type, code]) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, code);
        gl.compileShader(s);
        gl.attachShader(p, s);
      });
      gl.linkProgram(p);
      if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
      if (import.meta.env.DEV) console.warn(gl.getProgramInfoLog(p));
      return null;
    };
    const bake = build(BAKE);
    const ball = build(FRAG);
    if (!bake || !ball) return;
    gl.bindVertexArray(gl.createVertexArray());
    const TW = 2048;
    const TH = 1024;
    const STRIPS = 16;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 12, gl.RGBA8, TW, TH);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const loc: Record<string, WebGLUniformLocation | null> = {};
    ['mid', 'R', 'spin', 'tilt', 'drift', 'lod', 'wave', 'L', 'W', 'lo', 'md', 'hi'].forEach((n) => (loc[n] = gl.getUniformLocation(ball, n)));

    let strip = 0;
    let raf = 0;
    let last = 0;
    let seen = false;
    let dead = false;
    let sharp = Math.min(2, window.devicePixelRatio || 1);
    let slow = 0;
    const s = { spin: 0.4, v: 0, tilt: 0.28, tv: 0, drift: 0, light: [-0.55, 0.6] as [number, number], wave: 9, tap: [0, 0, 1] as C3, went: travel.get() };
    const tint = { ...LOOKS[look.current], lo: [...LOOKS[look.current].lo] as C3, md: [...LOOKS[look.current].md] as C3, hi: [...LOOKS[look.current].hi] as C3 };
    s.spin += tint.at;
    let pointer: [number, number] | null = null;
    let held: { x: number; y: number } | null = null;

    const size = () => {
      const w = Math.round(el.clientWidth * sharp);
      if (w && el.width !== w) el.width = el.height = w;
    };
    const paint = () => {
      const w = el.width;
      const R = w / 2 / ROOM;
      gl.viewport(0, 0, w, w);
      gl.useProgram(ball);
      gl.uniform2f(loc.mid, w / 2, w / 2);
      gl.uniform1f(loc.R, R);
      gl.uniform1f(loc.spin, s.spin % (Math.PI * 2));
      gl.uniform1f(loc.tilt, s.tilt);
      gl.uniform1f(loc.drift, s.drift % 1);
      gl.uniform1f(loc.lod, Math.max(0, Math.log2(TW / (Math.PI * 2 * R))));
      gl.uniform1f(loc.wave, s.wave);
      const [x, y] = s.light;
      const n = Math.hypot(x, y, 0.62);
      gl.uniform3f(loc.L, x / n, y / n, 0.62 / n);
      gl.uniform3fv(loc.W, s.tap);
      gl.uniform3fv(loc.lo, tint.lo);
      gl.uniform3fv(loc.md, tint.md);
      gl.uniform3fv(loc.hi, tint.hi);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.style.opacity = '1';
    };
    const frame = (t: number) => {
      raf = 0;
      if (dead || !seen) return;
      // the surface is worked out a strip at a time, so the page never waits for it
      if (strip < STRIPS) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, TW, TH);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, (TH / STRIPS) * strip, TW, TH / STRIPS);
        gl.useProgram(bake);
        gl.uniform2f(gl.getUniformLocation(bake, 'size'), TW, TH);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        if (++strip === STRIPS) gl.generateMipmap(gl.TEXTURE_2D);
        raf = requestAnimationFrame(frame);
        return;
      }
      const to = LOOKS[look.current];
      if (still) {
        Object.assign(tint, to);
        size();
        paint();
        return;
      }
      const gap = last ? t - last : 16;
      last = t;
      const dt = Math.min(0.05, gap / 1000);
      // a machine that can't keep up gets fewer pixels, not fewer frames
      slow = gap > 24 && gap < 200 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24 && sharp > 1) {
        sharp = Math.max(1, sharp - 0.5);
        slow = 0;
      }
      size();
      const e = 1 - Math.exp(-dt * 4);
      (['lo', 'md', 'hi'] as const).forEach((k) => to[k].forEach((v, i) => (tint[k][i] += (v - tint[k][i]) * e)));
      const went = travel.get();
      s.spin -= (went - s.went) * 1.1;
      s.went = went;
      if (!held) {
        s.v += (0.075 - s.v) * (1 - Math.exp(-dt * 1.3));
        s.spin -= s.v * dt;
        s.tilt += (0.28 - s.tilt) * (1 - Math.exp(-dt * 0.8));
      }
      s.drift += dt * 0.0035;
      s.wave += dt;
      // with no pointer the light drifts on its own
      const goal = pointer ?? [-0.55 + 0.3 * Math.sin(t / 4200), 0.6 + 0.12 * Math.sin(t / 3100)];
      const le = 1 - Math.exp(-dt * 3.5);
      s.light[0] += (goal[0] - s.light[0]) * le;
      s.light[1] += (goal[1] - s.light[1]) * le;
      paint();
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!seen || raf || dead) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    redraw.current = wake;

    const io = new IntersectionObserver(([x]) => ((seen = x.isIntersecting), wake()), { rootMargin: '30% 0px' });
    io.observe(area);
    const ro = new ResizeObserver(wake);
    ro.observe(el);

    /* where the pointer is on the planet: 1 is its edge */
    const spot = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const R = b.width / 2 / ROOM;
      return { x: (e.clientX - b.left - b.width / 2) / R, y: -(e.clientY - b.top - b.height / 2) / R, R };
    };
    const free = (e: Event) => !(e.target as HTMLElement).closest('button, a, input');
    const move = (e: PointerEvent) => {
      const p = spot(e);
      const on = Math.hypot(p.x, p.y) < 1;
      if (e.pointerType === 'mouse') {
        const far = Math.max(1, Math.hypot(p.x, p.y) / 1.1);
        pointer = [p.x / far, p.y / far];
        area.style.cursor = held ? 'grabbing' : on && free(e) ? 'grab' : '';
      }
      if (held) {
        const dx = (e.clientX - held.x) / p.R;
        const dy = (e.clientY - held.y) / p.R;
        held = { x: e.clientX, y: e.clientY };
        s.spin -= dx;
        s.v = Math.max(-5, Math.min(5, dx * 55));
        s.tilt = Math.max(-0.9, Math.min(0.9, s.tilt + dy));
      } else if (on && e.pointerType === 'mouse') s.v = Math.max(-1.6, Math.min(1.6, s.v + (e.movementX / p.R) * 1.4));
    };
    const down = (e: PointerEvent) => {
      const p = spot(e);
      const r = Math.hypot(p.x, p.y);
      if (r > 1 || !free(e)) return;
      s.wave = 0;
      s.tap = [p.x, p.y, Math.sqrt(1 - r * r)];
      held = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'mouse') e.preventDefault(); // no text selection while it is turned
    };
    const up = () => {
      held = null;
      area.style.cursor = '';
    };
    const leave = () => (pointer = null);
    const lost = (e: Event) => {
      e.preventDefault();
      dead = true;
      el.style.opacity = '0';
    };
    el.addEventListener('webglcontextlost', lost);
    if (!still) {
      area.addEventListener('pointermove', move, { passive: true });
      area.addEventListener('pointerdown', down);
      area.addEventListener('pointerleave', leave);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      redraw.current = () => {};
      el.removeEventListener('webglcontextlost', lost);
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerdown', down);
      area.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [stage, travel, still]);

  return (
    <div aria-hidden className={`pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 ${className}`}>
      <canvas ref={canvas} className="absolute max-w-none opacity-0 transition-opacity duration-700" style={{ inset: `${-(ROOM - 1) * 50}%`, width: `${ROOM * 100}%`, height: `${ROOM * 100}%` }} />
    </div>
  );
}
