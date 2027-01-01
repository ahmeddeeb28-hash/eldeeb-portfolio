import { useEffect, useRef, type RefObject } from 'react';

/* ── Meteors beside the Earth ────────────────────────
   One small canvas laid over the shot switcher. It draws a real lump of
   rock in each button's slot: an uneven body with dents and grain, lit from
   the Earth's side and tumbling slowly. The one on stage glows gold; the
   one under the pointer turns faster and grows a little. The plain stone
   circles in the buttons stay as they are until this is ready, and for
   anyone without WebGL. With less motion asked for, the rocks hold still. */

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 at; uniform float R, ax, ay, seed, glow, burn, time; uniform vec3 L;
out vec4 o;
const vec2 TD=vec2(.829,.559);
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
mat3 M;
float body(vec3 p){vec3 q=M*p;
  float d=length(q*vec3(1.,1.2,1.1))-.6-(fbm(q*1.25+seed*11.)-.5)*.5;
  d+=smoothstep(.6,.82,n3(q*3.6+seed*3.))*.06;      // dents
  d-=(fbm(q*7.+seed)-.5)*.05;                        // grain
  return d*.62;}
void main(){
  vec2 p=(gl_FragCoord.xy-at)/R; float r=length(p);
  float ca=cos(ay),sa=sin(ay),cb=cos(ax),sb=sin(ax);
  M=mat3(ca,0.,sa,0.,1.,0.,-sa,0.,ca)*mat3(1.,0.,0.,0.,cb,-sb,0.,sb,cb);
  vec3 c=vec3(0.); float a=0.;
  if(r<1.05){
    vec3 ro=vec3(p,1.4); float t=0., d=1., near=1.;
    for(int i=0;i<46;i++){d=body(ro+vec3(0.,0.,-t));near=min(near,d);if(d<.002||t>2.8)break;t+=d;}
    float aa=1.6/R;
    a=1.-smoothstep(0.,aa,near);
    if(a>0.){
      vec3 x=ro+vec3(0.,0.,-t); vec2 e=vec2(.012,0.);
      vec3 n=normalize(vec3(body(x+e.xyy)-body(x-e.xyy),body(x+e.yxy)-body(x-e.yxy),body(x+e.yyx)-body(x-e.yyx)));
      vec3 q=M*x; float g=fbm(q*5.+seed*5.);
      vec3 alb=mix(vec3(.19,.17,.155),vec3(.56,.52,.47),g);
      alb=mix(alb,vec3(.42,.30,.22),smoothstep(.55,.8,n3(q*2.2+seed*9.))*.5);   // rusty patches
      float lam=max(0.,dot(n,L));
      float occ=smoothstep(-.08,.06,body(x+n*.09)/.62-.02)*.6+.4;                // dents stay dark
      c=alb*(lam*1.5*occ+.05);
      c+=vec3(.55,.62,.8)*pow(1.-max(0.,n.z),3.)*.16*max(0.,dot(n,vec3(-L.x,L.y,L.z))+.4); // light off the Earth
      float heat=glow*.55+burn;
      c+=vec3(1.,.74,.42)*heat*(.10+.5*pow(1.-max(0.,n.z),2.));
      c+=vec3(1.,.46,.16)*heat*pow(max(0.,dot(n,normalize(vec3(-TD,.25)))),2.5)*.8;   // the face it flies with runs hot
      c=pow(min(max(c,0.),vec3(1.)),vec3(.4545));
    }
  }
  // the tail: dust blown back along its path, streaked and flickering, with embers when it burns
  float heat=glow*.55+burn;
  float al=dot(p,TD), ac=dot(p,vec2(-TD.y,TD.x));
  float len=1.5+glow*1.1+burn*1.6;
  float w=.34+max(0.,al)*.05;
  float st=n3(vec3(ac*7.,al*1.1-time*2.2,seed*3.));
  float body_=exp(-pow(ac/w,2.))*exp(-max(0.,al)/len)*smoothstep(-.5,.5,al);
  float core=exp(-pow(ac/.045,2.))*exp(-max(0.,al)/(len*1.6))*smoothstep(0.,.6,al);
  float em=step(.93,n3(vec3(ac*15.,al*6.-time*5.,seed*7.)))*body_*heat*1.6;
  vec3 dust=mix(vec3(.62,.68,.8),vec3(1.,.72,.38),clamp(heat,0.,1.));
  vec3 tc=dust*(body_*(.10+.26*st)*(1.+heat*.9)+core*(.5+heat*.4))+vec3(1.,.82,.5)*em;
  float ta=clamp(body_*(.16+.3*st)*(1.+heat)+core*.6+em,0.,1.);
  float front=max(0.,dot(p/max(r,.001),-TD));
  float halo=exp(-max(0.,r-.62)*(7.-3.*front))*heat*(.35+.5*front);
  vec3 back=tc+vec3(1.,.72,.4)*halo; float ba=clamp(max(ta,halo),0.,1.);
  o=vec4(c*a+back*(1.-a),a+ba*(1.-a));
}`;

export function MeteorCanvas({ nav, active, hover, still, onReady }: { nav: RefObject<HTMLElement | null>; active: number; hover: number | null; still: boolean; onReady: (ok: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const st = useRef({ active, hover });
  st.current = { active, hover };

  useEffect(() => {
    const el = canvas.current;
    const row = nav.current;
    if (!el || !row) return;
    const gl = el.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (import.meta.env.DEV) console.warn(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uAt = u('at'), uR = u('R'), uAx = u('ax'), uAy = u('ay'), uSeed = u('seed'), uGlow = u('glow'), uBurn = u('burn'), uTime = u('time'), uL = u('L');
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);

    const slots = Array.from(row.querySelectorAll<HTMLElement>('[data-rock]'));
    const P = slots.map((_, i) => ({ ax: i * 1.3 + 0.4, ay: i * 2.1, glow: 0, grow: 1, burn: 0, v: 0, lx: -0.62, ly: 0.5, ox: 0, oy: 0, was: false }));
    /* the pointer: rocks near it lean towards it, catch its light and spin with its sweep */
    let ptr: { x: number; y: number; s: number } | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const s = ptr ? Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) : 0;
      ptr = { x: e.clientX, y: e.clientY, s: (ptr ? ptr.s : 0) + s };
    };
    const gone = () => (ptr = null);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', gone);
    let W = 0, H = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = el.clientWidth;
      H = el.clientHeight;
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
    };
    let raf = 0, last = 0, seen = false, dead = false, told = false;
    const draw = (t: number) => {
      raf = 0;
      if (dead) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const box = el.getBoundingClientRect();
      gl.viewport(0, 0, el.width, el.height);
      gl.scissor(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const k = 1 - Math.exp(-dt * 8);
      slots.forEach((slot, i) => {
        const q = P[i];
        const on = st.current.active === i, hot = st.current.hover === i;
        const r = slot.getBoundingClientRect();
        const mx = r.left + r.width / 2, my = r.top + r.height / 2;
        const dx = ptr ? ptr.x - mx : 0, dy = ptr ? ptr.y - my : 0, dist = Math.hypot(dx, dy);
        const prox = ptr ? Math.exp(-dist / (r.width * 2.2)) : 0;
        if (on && !q.was && told) q.burn = 1; // picked: it flares
        q.was = on;
        q.burn *= Math.exp(-dt * 1.6);
        q.glow += ((on ? 1 : 0) - q.glow) * k;
        q.grow += ((on ? 1.1 : 1) + prox * 0.2 - q.grow) * k;
        const tx = ptr ? -0.62 + (dx / (dist + 1) + 0.62) * prox : -0.62, ty = ptr ? 0.5 + (-dy / (dist + 1) - 0.5) * prox : 0.5;
        q.lx += (tx - q.lx) * k;
        q.ly += (ty - q.ly) * k;
        q.ox += ((ptr ? (dx / (dist + 1)) * prox * r.width * 0.16 : 0) - q.ox) * k;
        q.oy += ((ptr ? (dy / (dist + 1)) * prox * r.width * 0.16 : 0) - q.oy) * k;
        if (!still) {
          q.v += (ptr ? ptr.s : 0) * prox * 0.012;
          q.v *= Math.exp(-dt * 1.8);
          const sp = 0.22 + (i % 3) * 0.07 + (hot ? 0.9 : 0) + Math.min(6, q.v) + q.burn * 3;
          q.ay += dt * sp;
          q.ax += dt * sp * 0.37;
        }
        const R = (r.width / 2) * 1.5 * q.grow * dpr;
        const cx = (mx + q.ox - box.left) * dpr, cy = (box.bottom - (my + q.oy)) * dpr;
        const x0 = Math.floor(cx - R * 1.7), y0 = Math.floor(cy - R * 1.7), s = Math.ceil(R * 8);
        const ll = Math.hypot(q.lx, q.ly, 0.6);
        gl.uniform3f(uL, q.lx / ll, q.ly / ll, 0.6 / ll);
        gl.uniform1f(uBurn, q.burn);
        gl.uniform1f(uTime, still ? 3 : t / 1000 + i * 9);
        if (x0 + s < 0 || y0 + s < 0 || x0 > el.width || y0 > el.height) return;
        gl.scissor(x0, y0, s, s);
        gl.uniform2f(uAt, cx, cy);
        gl.uniform1f(uR, R);
        gl.uniform1f(uAx, q.ax);
        gl.uniform1f(uAy, q.ay);
        gl.uniform1f(uSeed, i * 1.37 + 0.5);
        gl.uniform1f(uGlow, q.glow);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
      if (ptr) ptr.s = 0;
      if (!told) {
        told = true;
        onReady(true);
      }
      if (seen) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf && !dead) raf = requestAnimationFrame(draw);
    };
    size();
    const ro = new ResizeObserver(() => {
      size();
      kick();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      last = 0;
      if (seen) kick();
    });
    io.observe(el);
    const lost = (e: Event) => {
      e.preventDefault();
      dead = true;
      onReady(false);
    };
    el.addEventListener('webglcontextlost', lost);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', gone);
      onReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav, still]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[130px] w-full lg:inset-x-auto lg:-right-[60px] lg:top-0 lg:h-full lg:w-[440px]" />;
}
