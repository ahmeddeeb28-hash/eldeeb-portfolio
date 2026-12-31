import { useEffect, useRef, type RefObject } from 'react';

/* ── Eight live planets ──────────────────────────────
   One canvas laid over the row of industry buttons, drawing a real sphere
   in each button's slot. They turn all the time. The light comes from the
   pointer, so their polished stone catches it as it moves, and from the
   gold horizon under the wall, which they mirror on their lower side. A
   sweep of the pointer across a planet spins it. The images in the buttons
   stay as they are until this is ready, and for anyone without WebGL or
   who asked for less motion. */

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D map; uniform vec2 at; uniform float R, spin, tilt, dim, lod, bump, ring; uniform vec3 L, lo, hi; uniform vec2 tile;
out vec4 o;
float H(vec2 g){vec2 u=vec2(fract(g.x/6.2831853),clamp(.5-g.y/3.1415927,0.,1.));
  u=mix(vec2(.004),vec2(.996),u);return textureLod(map,(tile+u)*vec2(.5,.25),lod).r;}
// what a polished surface sees: dark sky, a cool haze above, the gold horizon below
vec3 sky(vec3 r){float h=exp(-pow((r.y+.52)/.13,2.));float below=smoothstep(-.5,-.75,r.y);
  return vec3(1.,.76,.44)*h*.95+vec3(.05,.045,.04)*below+vec3(.10,.115,.15)*smoothstep(.1,.95,r.y);}
void main(){
  vec2 p=(gl_FragCoord.xy-at)/R; float r=length(p), aa=1.4/R;
  vec3 c=vec3(0.); float a=0.;
  if(r<1.+aa){
    float z=sqrt(max(0.,1.-r*r)); vec3 N=vec3(p,z); if(r>1.)N=vec3(p/r,0.);
    float ct=cos(tilt),st=sin(tilt); mat3 T=mat3(ct,-st,0.,st,ct,0.,0.,0.,1.);
    vec3 P=T*N; float lat=asin(clamp(P.y,-1.,1.)), lon=atan(P.x,P.z)+spin; vec2 g=vec2(lon,lat);
    float e=.016*exp2(lod*.6), h=H(g), cl=max(.25,cos(lat));
    vec2 d=vec2(H(g+vec2(e/cl,0.))-H(g-vec2(e/cl,0.)),H(g+vec2(0.,e))-H(g-vec2(0.,e)))/(2.*e);
    vec3 E=normalize(vec3(P.z,0.,-P.x)+1e-5), U=cross(P,E);
    vec3 n=normalize(N-transpose(T)*(E*d.x+U*d.y)*bump);
    float day=smoothstep(-.18,.34,dot(N,L)), lam=pow(max(0.,dot(n,L)),.85)*day;
    c=mix(lo,hi,h)*(lam*1.18+.022);
    vec3 V=vec3(0.,0.,1.), hv=normalize(L+V); float nh=max(0.,dot(n,hv));
    float f=pow(1.-z,3.);
    vec3 rn=normalize(mix(N,n,.45));
    c+=sky(reflect(-V,rn))*(.17+.75*f);
    c+=vec3(1.,.97,.92)*(pow(nh,70.)*.75+pow(nh,12.)*.12)*day;
    c+=vec3(.85,.88,.95)*f*day*.45;
    a=1.-smoothstep(1.-aa,1.+aa,r); c=pow(min(max(c,0.),vec3(1.)),vec3(.4545));
  }
  float halo=exp(-max(0.,r-1.)*15.)*(.10+.34*max(0.,dot(p/max(r,.001),L.xy)))*(1.-a);
  vec3 q=c*a+vec3(1.,.92,.8)*halo; float A=max(a,halo);
  if(ring>.5){
    float s=sin(.38),k=cos(.38); vec2 w=vec2(p.x*k-p.y*s,(p.x*s+p.y*k)/.27); w.y=-w.y; float rr=length(w);
    float t=smoothstep(1.22,1.27,rr)*(1.-smoothstep(1.56,1.6,rr))*(1.-.8*exp(-pow((rr-1.43)/.016,2.)))*(.55+.45*sin(rr*58.)*sin(rr*131.));
    if(w.y<0.)t*=1.-a;
    float gloss=pow(max(0.,dot(w/rr,normalize(vec2(L.x,-L.y)+1e-4))),6.);
    vec3 rc=vec3(.62,.64,.68)+vec3(1.,.93,.82)*gloss*.5; t*=.85; q=q*(1.-t)+rc*t; A=t+A*(1.-t);
  }
  o=vec4(q*dim,A);
}`;

type Look = { lo: [number, number, number]; hi: [number, number, number]; bump: number; tilt: number; speed: number; ring?: boolean };
const g = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as [number, number, number];
/* same order as the tiles in surface.webp */
const LOOKS: Record<string, Look> = {
  commerce: { lo: g('#6e665f'), hi: g('#d9d1c7'), bump: 0.02, tilt: 0.35, speed: 1.25 },
  saas: { lo: g('#777a83'), hi: g('#ced1d8'), bump: 0.02, tilt: 0.38, speed: 1.1, ring: true },
  fintech: { lo: g('#4c504e'), hi: g('#c6cac6'), bump: 0.11, tilt: 0.2, speed: 0.8 },
  property: { lo: g('#7a8188'), hi: g('#dfe4e8'), bump: 0.07, tilt: -0.3, speed: 0.95 },
  cars: { lo: g('#54494a'), hi: g('#d0c1b7'), bump: 0.11, tilt: 0.42, speed: 0.75 },
  telecom: { lo: g('#625f6b'), hi: g('#c3c1cc'), bump: 0.03, tilt: -0.15, speed: 1.15 },
  health: { lo: g('#7b7472'), hi: g('#dcd4d1'), bump: 0.03, tilt: 0.28, speed: 1 },
  media: { lo: g('#525966'), hi: g('#bac1cd'), bump: 0.07, tilt: -0.4, speed: 0.85 },
};
const IDS = Object.keys(LOOKS);

export function PlanetCanvas({ strip, active, onReady }: { strip: RefObject<HTMLElement | null>; active: string | null; onReady: (ok: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const now = useRef(active);
  now.current = active;

  useEffect(() => {
    const el = canvas.current;
    const row = strip.current;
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
    const at = u('at'), uR = u('R'), uSpin = u('spin'), uTilt = u('tilt'), uDim = u('dim'), uLod = u('lod'), uBump = u('bump'), uRing = u('ring'), uL = u('L'), uLo = u('lo'), uHi = u('hi'), uTile = u('tile');
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);

    const slots = IDS.map((id) => row.querySelector<HTMLElement>(`[data-industry="${id}"] [data-slot]`)!);
    const P = IDS.map((_, i) => ({ spin: i * 1.7 + 0.6, v: 0, s: 0.46, dim: 1, x: 0, y: 0 }));
    let pointer: { x: number; y: number } | null = null; // on the page's screen
    const light = { x: -0.6, y: 0.55 };
    let W = 0, Hh = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = el.clientWidth;
      Hh = el.clientHeight;
      el.width = Math.round(W * dpr);
      el.height = Math.round(Hh * dpr);
    };

    let raf = 0, last = 0, seen = false, loaded = false, dead = false;
    const draw = (t: number) => {
      raf = 0;
      if (!seen || dead) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const box = el.getBoundingClientRect();
      // with no pointer the light drifts on its own
      const lx = pointer ? pointer.x : box.left + W * (0.5 + 0.42 * Math.sin(t / 3800));
      const ly = pointer ? pointer.y : box.top - 90 + 50 * Math.sin(t / 2700);
      const k = 1 - Math.exp(-dt * 7);
      light.x += (lx - light.x) * k;
      light.y += (ly - light.y) * k;
      gl.scissor(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      slots.forEach((slot, i) => {
        const look = LOOKS[IDS[i]];
        const q = P[i];
        const r = slot.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const on = now.current === IDS[i];
        // near the pointer a planet leans towards it and grows a little
        const dx = pointer ? pointer.x - cx : 0, dy = pointer ? pointer.y - cy : 0;
        const near = pointer ? Math.exp(-(dx * dx + dy * dy) / (2 * 110 * 110)) : 0;
        const e = 1 - Math.exp(-dt * 5.5);
        q.s += ((on ? 0.96 : 0.46 + near * 0.12) - q.s) * e;
        q.dim += ((on || !now.current ? 1 : 0.6 + near * 0.3) - q.dim) * e;
        q.x += (dx * near * 0.09 - q.x) * e;
        q.y += (dy * near * 0.09 + Math.sin(t / 1500 + i * 1.3) * 2.2 - q.y) * e;
        q.v *= Math.exp(-dt * 1.5);
        q.spin -= dt * (look.speed * (on ? 0.42 : 0.2) + q.v);
        const R = (r.height / 2) * q.s;
        const X = cx + q.x - box.left, Y = cy + q.y - box.top;
        const half = R * 1.75;
        if (X + half < 0 || X - half > W) return;
        const Lx = light.x - box.left - X, Ly = -(light.y - box.top - Y), Lz = 150;
        const n = Math.hypot(Lx, Ly, Lz);
        const [sx, sy] = [(X - half) * dpr, (Hh - Y - half) * dpr].map(Math.floor);
        const d = Math.ceil(half * 2 * dpr) + 1;
        gl.scissor(sx, sy, d, d);
        gl.viewport(sx, sy, d, d);
        gl.uniform2f(at, X * dpr, (Hh - Y) * dpr);
        gl.uniform1f(uR, R * dpr);
        gl.uniform1f(uSpin, q.spin);
        gl.uniform1f(uTilt, look.tilt);
        gl.uniform1f(uDim, q.dim);
        gl.uniform1f(uLod, Math.max(0, Math.log2(82 / (R * dpr))));
        gl.uniform1f(uBump, look.bump);
        gl.uniform1f(uRing, look.ring ? 1 : 0);
        gl.uniform3f(uL, Lx / n, Ly / n, Lz / n);
        gl.uniform3fv(uLo, look.lo);
        gl.uniform3fv(uHi, look.hi);
        gl.uniform2f(uTile, i % 2, Math.floor(i / 2));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
      raf = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (seen && loaded && !raf && !dead) {
        last = 0;
        raf = requestAnimationFrame(draw);
      }
    };

    const img = new Image();
    img.onload = () => {
      if (dead) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      loaded = true;
      onReady(true);
      wake();
    };

    const io = new IntersectionObserver(
      ([x]) => {
        seen = x.isIntersecting;
        if (seen && !img.src) img.src = '/images/planets/surface.webp';
        wake();
      },
      { rootMargin: '20% 0px' },
    );
    io.observe(el);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer = { x: e.clientX, y: e.clientY };
      if (!seen) return;
      // a sweep across a planet turns it
      const hit = slots.findIndex((s) => {
        const r = s.getBoundingClientRect();
        return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.height * 0.55;
      });
      if (hit >= 0) P[hit].v = Math.max(-9, Math.min(9, P[hit].v - e.movementX * 0.09));
    };
    const press = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-industry]');
      const i = b ? IDS.indexOf(b.dataset.industry!) : -1;
      if (i >= 0) P[i].v = -7;
    };
    const leave = () => (pointer = null);
    const lost = (e: Event) => {
      e.preventDefault();
      dead = true;
      onReady(false);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    row.addEventListener('click', press);
    el.addEventListener('webglcontextlost', lost);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      row.removeEventListener('click', press);
      el.removeEventListener('webglcontextlost', lost);
    };
  }, [strip, onReady]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute -inset-y-8 inset-x-0 h-[calc(100%+64px)] w-full" />;
}
