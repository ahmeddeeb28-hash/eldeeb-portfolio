import { useEffect, useRef, type RefObject } from 'react';
import type { MotionValue } from 'motion/react';
import { clamp01 } from './scenes';

/* ── Three worlds that line up ───────────────────────
   Drawn for "How I decide what to build". Each world sits in a slot next to
   the words it stands for ([data-world]). As `p` goes from 0 to 1 they drift
   to the middle ([data-meet]) and pass in front of one another, until they
   are one dark disc with the light breaking out around it, like an eclipse.
   The surfaces are the stone textures of the industry planets. They turn
   slowly and take their light from the pointer. */

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D map; uniform vec2 at; uniform float R, spin, tilt, lod, bump, E, T, corona; uniform vec3 L, lo, hi; uniform vec2 tile;
out vec4 o;
float H(vec2 g){vec2 u=vec2(fract(g.x/6.2831853),clamp(.5-g.y/3.1415927,0.,1.));
  u=mix(vec2(.004),vec2(.996),u);return textureLod(map,(tile+u)*vec2(.5,.25),lod).r;}
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float n1(float x,float w){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(mod(i,w)),h1(mod(i+1.,w)),f);}
void main(){
  vec2 p=(gl_FragCoord.xy-at)/R; float r=length(p), aa=1.4/R;
  if(corona>.5){
    // light from behind the disc: a thin bright ring, rays, and one brighter point
    float a=atan(p.y,p.x)/6.2831853+.5, d=max(0.,r-1.);
    float ray=n1(a*14.+T*.05,14.)*.55+n1(a*37.-T*.09,37.)*.3+n1(a*90.+T*.12,90.)*.15;
    float glow=exp(-d*(9.-5.*ray))*(.3+.6*ray)+exp(-d*2.6)*.16;
    float ring=exp(-d*70.)*.9;
    float gem=exp(-length(p-vec2(.72,.694))*11.);
    float fade=smoothstep(2.1,1.35,r);
    float k=(glow+ring)*fade+gem*.9;
    vec3 c=mix(vec3(.95,.58,.22),vec3(1.,.9,.7),clamp(ring+gem+glow*.5,0.,1.));
    k=clamp(k*E,0.,1.); o=vec4(c*k,k); return;
  }
  vec3 c=vec3(0.); float a=0.;
  if(r<1.+aa){
    float z=sqrt(max(0.,1.-r*r)); vec3 N=vec3(p,z); if(r>1.)N=vec3(p/r,0.);
    float ct=cos(tilt),st=sin(tilt); mat3 M=mat3(ct,-st,0.,st,ct,0.,0.,0.,1.);
    vec3 P=M*N; float lat=asin(clamp(P.y,-1.,1.)), lon=atan(P.x,P.z)+spin; vec2 g=vec2(lon,lat);
    float e=.016*exp2(lod*.6), h=H(g), cl=max(.25,cos(lat));
    vec2 d=vec2(H(g+vec2(e/cl,0.))-H(g-vec2(e/cl,0.)),H(g+vec2(0.,e))-H(g-vec2(0.,e)))/(2.*e);
    vec3 X=normalize(vec3(P.z,0.,-P.x)+1e-5), U=cross(P,X);
    vec3 n=normalize(N-transpose(M)*(X*d.x+U*d.y)*bump);
    float day=smoothstep(-.18,.34,dot(N,L)), lam=pow(max(0.,dot(n,L)),.85)*day;
    float f=pow(1.-z,3.);
    c=mix(lo,hi,h)*(lam*1.15+.02)+vec3(.85,.88,.95)*f*day*.35;
    c+=vec3(1.,.72,.38)*f*.16*smoothstep(.2,-.9,p.y);
    c*=pow(1.-E,1.6);                              // lit from behind, the face goes dark
    c+=vec3(1.,.66,.3)*pow(1.-z,7.)*E*.5;
    c+=vec3(.0016,.0013,.001)*E;
    a=1.-smoothstep(1.-aa,1.+aa,r); c=pow(min(max(c,0.),vec3(1.)),vec3(.4545));
  }
  o=vec4(c*a,a);
}`;

const g = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as [number, number, number];
/* tile: which stone in surface.webp */
const WORLDS = [
  { tile: [0, 0], lo: g('#6e665f'), hi: g('#d9d1c7'), bump: 0.03, tilt: 0.35, speed: 0.16 },
  { tile: [0, 1], lo: g('#4c504e'), hi: g('#c6cac6'), bump: 0.1, tilt: -0.2, speed: 0.11 },
  { tile: [1, 1], lo: g('#7a8188'), hi: g('#e6eaee'), bump: 0.07, tilt: 0.25, speed: 0.2 },
];
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

export function AlignCanvas({ stage, p, onReady }: { stage: RefObject<HTMLElement | null>; p: MotionValue<number>; onReady: (ok: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const root = stage.current;
    if (!el || !root) return;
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
    const u = Object.fromEntries(['at', 'R', 'spin', 'tilt', 'lod', 'bump', 'E', 'T', 'corona', 'L', 'lo', 'hi', 'tile'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);

    const slots = [...root.querySelectorAll<HTMLElement>('[data-world]')];
    const meet = root.querySelector<HTMLElement>('[data-meet]')!;
    let W = 0, Hh = 0, dpr = 1, raf = 0, last = 0, seen = false, loaded = false, dead = false, time = 0;
    let pointer: { x: number; y: number } | null = null;
    const light = { x: -0.5, y: 0.6 };
    const size = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = el.clientWidth;
      Hh = el.clientHeight;
      el.width = Math.round(W * dpr);
      el.height = Math.round(Hh * dpr);
    };
    const pass = (x: number, y: number, r: number, reach: number) => {
      const half = r * reach;
      const sx = Math.floor((x - half) * dpr), sy = Math.floor((Hh - y - half) * dpr), d = Math.ceil(half * 2 * dpr) + 1;
      gl.scissor(sx, sy, d, d);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(u.at, x * dpr, (Hh - y) * dpr);
      gl.uniform1f(u.R, r * dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const draw = (t: number) => {
      raf = 0;
      if (!seen || dead) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      time += dt;
      const box = el.getBoundingClientRect();
      const v = p.get();
      const back = smooth((v - 0.66) / 0.26); // how far the light is behind them
      const k = 1 - Math.exp(-dt * 4);
      light.x += ((pointer ? ((pointer.x - box.left) / W - 0.5) * 2.2 : -0.55) - light.x) * k;
      light.y += ((pointer ? (0.5 - (pointer.y - box.top) / Hh) * 2.2 : 0.6) - light.y) * k;
      const n = Math.hypot(light.x, light.y, 0.75);
      gl.scissor(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const m = meet.getBoundingClientRect();
      const mx = m.left + m.width / 2 - box.left, my = m.top + m.height / 2 - box.top, mr = m.width / 2;
      gl.uniform1f(u.T, time);
      gl.uniform1f(u.E, back);
      if (back > 0.002) {
        gl.uniform1f(u.corona, 1);
        pass(mx, my, mr, 2.1);
      }
      gl.uniform1f(u.corona, 0);
      gl.uniform3f(u.L, light.x / n, light.y / n, 0.75 / n);
      slots.forEach((slot, i) => {
        const look = WORLDS[i];
        const r = slot.getBoundingClientRect();
        // the last one leaves last and ends in front
        const go = smooth((v - 0.16 - i * 0.05) / 0.5);
        const sx = r.left + r.width / 2 - box.left, sy = r.top + r.height / 2 - box.top + Math.sin(time * 0.7 + i * 1.9) * 3 * (1 - go);
        const x = sx + (mx - sx) * go, y = sy + (my - sy) * go;
        const R = r.width / 2 + (mr * (0.985 + i * 0.0075) - r.width / 2) * go * go;
        gl.uniform1f(u.spin, i * 1.7 + 0.6 - time * look.speed);
        gl.uniform1f(u.tilt, look.tilt);
        gl.uniform1f(u.lod, Math.max(0, Math.log2(82 / (R * dpr))));
        gl.uniform1f(u.bump, look.bump);
        gl.uniform3fv(u.lo, look.lo);
        gl.uniform3fv(u.hi, look.hi);
        gl.uniform2f(u.tile, look.tile[0], look.tile[1]);
        pass(x, y, R, 1.02);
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
    };
    const leave = () => (pointer = null);
    const lost = (e: Event) => {
      e.preventDefault();
      dead = true;
      onReady(false);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    el.addEventListener('webglcontextlost', lost);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      el.removeEventListener('webglcontextlost', lost);
    };
  }, [stage, p, onReady]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
