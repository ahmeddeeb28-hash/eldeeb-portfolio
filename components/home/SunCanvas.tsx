import { useEffect, useRef } from 'react';

/* ── The sun at the end of the page ──────────────────
   Drawn, not a picture: a sphere of slowly boiling plasma with granules,
   darker spots, a bright limb that falls off toward the edge, and a corona
   whose streamers stream and pulse, and loops of fire that rise from the
   edge and fall back. It turns, and it brightens toward the pointer. With less motion asked for it is
   drawn once and holds still; if the browser has no WebGL2 nothing is drawn
   and `onReady(false)` lets the page fall back to a plain light. */

const VS = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p; gl_Position = vec4(p, 0., 1.); }`;

const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform float T; uniform vec2 M; uniform float K;
float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 6; i++){ s += a * n(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
/* convection cells: bright in the middle, dark lanes between them, and they churn */
vec3 h3(vec3 p){ return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
float cells(vec3 x, float t){
  vec3 i = floor(x), f = fract(x); float d1 = 8., d2 = 8.;
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++){
    vec3 g = vec3(float(a), float(b), float(c));
    vec3 o = h3(i + g); o = .5 + .42 * sin(t + 6.2831 * o);
    float d = length(g + o - f);
    if (d < d1){ d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return d2 - d1;
}
void main(){
  const float R = .34;
  float r = length(uv);
  vec3 col = vec3(0.); float al = 0.;
  if (r < R){
    vec3 s = vec3(uv / R, sqrt(max(0., 1. - r * r / (R * R))));
    float a = T * .11; float c = cos(a), d = sin(a);
    vec3 q = vec3(c * s.x + d * s.z, s.y, -d * s.x + c * s.z);
    /* the surface boils: the noise is pushed around by a slower noise */
    vec3 w = q * 3.2 + vec3(0., 0., T * .16);
    w += .55 * vec3(fbm(q * 2.1 + T * .11), fbm(q * 2.1 + 7.3 - T * .09), fbm(q * 2.1 + 3.1 + T * .07));
    float g = fbm(w * 2.4);                     /* granules */
    float big = fbm(q * 1.6 + T * .05);        /* large cells */
    float spot = smoothstep(.62, .78, fbm(q * 2.6 + 21.));   /* darker spots */
    float fl = smoothstep(.6, .9, fbm(w * 1.3 + 40.)) * (.6 + .6 * sin(T * 1.3 + g * 9.));
    /* a bright patch that follows the pointer across the face */
    fl += K * .9 * exp(-dot(uv / R - M, uv / R - M) * 5.);       /* bright faculae */
    /* two sizes of cell, the small ones riding on the flow */
    float c1 = cells(w * 2.6, T * .9), c2 = cells(w * 6.5 + 3., T * 1.7);
    float gran = smoothstep(.0, .32, c1) * .65 + smoothstep(.0, .3, c2) * .35;
    /* each region flickers on its own clock */
    float fk = .86 + .14 * sin(T * 2.6 + big * 24.) * sin(T * 1.7 + g * 17.);
    float v = (.22 + .5 * g * (.6 + .7 * big) + .5 * gran) * fk + .5 * fl - .42 * spot;
    /* thin bright threads between the big cells */
    v += .22 * smoothstep(.08, .0, abs(fbm(w * 1.1 + 9.) - .5)) * (.5 + .5 * sin(T * 1.1 + q.y * 8.));
    float limb = pow(s.z, .42);
    v *= .32 + .78 * limb;
    col = mix(vec3(.55, .09, .0), vec3(1., .47, .06), smoothstep(.15, .6, v));
    col = mix(col, vec3(1., .82, .38), smoothstep(.55, .95, v));
    col = mix(col, vec3(1., .97, .86), smoothstep(.95, 1.35, v));
    al = 1.;
  }
  /* the corona: falls off from the limb, torn into streamers that drift */
  float ang = atan(uv.y, uv.x);
  float d = max(0., r - R);
  float st = fbm(vec3(cos(ang) * 2.4, sin(ang) * 2.4, T * .22 + r * 1.5));
  float st2 = fbm(vec3(cos(ang) * 7., sin(ang) * 7., T * .35 - r * 4.));
  /* the corona breathes, streams outward, and leans toward the pointer */
  float beat = 1. + .16 * sin(T * .9) + .08 * sin(T * 2.3 + ang * 3.);
  float lean = 1. + K * .9 * max(0., dot(normalize(uv + 1e-4), normalize(M + 1e-4)));
  /* flares: loops of fire that rise from the limb, hang, and fall back */
  float pr = 0.;
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    float ph = fract(T * (.07 + .017 * fi) + fi * .37);
    float a0 = fi * 1.9 + floor(T * (.07 + .017 * fi) + fi * .37) * 2.4;
    float da = atan(sin(ang - a0), cos(ang - a0));
    float hgt = .11 * sin(ph * 3.1416) * (.7 + .3 * fi / 3.);
    float arc = hgt * (1. - pow(abs(da) / .2, 2.));
    float loop = exp(-pow((d - max(arc, 0.)) / (.016 + .02 * n(vec3(ang * 9., T * .8, fi))), 2.)) * step(abs(da), .2) * sin(ph * 3.1416);
    pr += loop * (.7 + .5 * n(vec3(ang * 30., d * 60., T * 2.)));
  }
  float cor = exp(-d * (7.5 - 4.2 * st) / (beat * lean)) * (.55 + .7 * st2 * st) * beat;
  float halo = exp(-d * 3.2) * .22;
  /* the edge is not a clean circle: a fur of fine jets that flick in and out */
  float fur = n(vec3(ang * 46., T * 1.6, 2.)) * n(vec3(ang * 17., T * .7, 9.));
  float spic = exp(-d / (.006 + .03 * fur)) * (.35 + .9 * fur);
  float rim = smoothstep(R + .012, R - .012, r + (n(vec3(ang * 60., T * 2., 4.)) - .5) * .006);
  float edge = smoothstep(.98, .62, r);      /* never touch the square's edge */
  vec3 cc = mix(vec3(1., .5, .12), vec3(1., .86, .55), cor);
  float ca = (cor * .9 + halo + pr * .95 + spic * .8) * edge * (1. - rim * al);
  cc = mix(cc, vec3(1., .62, .25), clamp(pr, 0., 1.));
  col = col * al + cc * ca;
  al = max(al * rim + (1. - rim) * 0., 0.) ;
  float A = clamp(al + ca, 0., 1.);
  o = vec4(col, A);
}`;

export function SunCanvas({ still, onReady }: { still: boolean; onReady?: (ok: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gl = el.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) {
      onReady?.(false);
      return;
    }
    const sh = (t: number, src: string) => {
      const s = gl.createShader(t)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      onReady?.(false);
      return;
    }
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uT = gl.getUniformLocation(pr, 'T');
    const uM = gl.getUniformLocation(pr, 'M');
    const uK = gl.getUniformLocation(pr, 'K');
    const ptr = { x: 0, y: 0, k: 0, tx: 0, ty: 0, tk: 0 };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let raf = 0, seen = false, last = 0;
    const size = () => {
      const d = Math.min(1.5, devicePixelRatio || 1);
      const w = Math.max(2, Math.round(el.clientWidth * d));
      if (el.width !== w) el.width = el.height = w;
      gl.viewport(0, 0, w, w);
    };
    const draw = (t: number) => {
      raf = 0;
      /* about 30 frames a second is plenty for something this slow */
      if (t - last > 15 || still) {
        ptr.x += (ptr.tx - ptr.x) * 0.08;
        ptr.y += (ptr.ty - ptr.y) * 0.08;
        ptr.k += (ptr.tk - ptr.k) * 0.05;
        gl.uniform2f(uM, ptr.x, ptr.y);
        gl.uniform1f(uK, still ? 0 : ptr.k);
        last = t;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uT, still ? 12 : t / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (seen && !still) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    size();
    onReady?.(true);
    const ro = new ResizeObserver(() => {
      size();
      kick();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) kick();
    });
    io.observe(el);
    /* the pointer, measured from the sun's middle in sun radii */
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const b = el.getBoundingClientRect();
      const half = b.width / 2;
      const x = (e.clientX - b.left - half) / (half * 0.34), y = -(e.clientY - b.top - half) / (half * 0.34);
      const far = Math.hypot(x, y);
      ptr.tx = far > 1 ? x / far : x;
      ptr.ty = far > 1 ? y / far : y;
      ptr.tk = Math.max(0, 1 - Math.max(0, far - 1) / 5);
    };
    if (!still) window.addEventListener('pointermove', move, { passive: true });
    const lost = (e: Event) => {
      e.preventDefault();
      onReady?.(false);
    };
    el.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('pointermove', move);
    };
  }, [still, onReady]);
  return <canvas ref={ref} aria-hidden className="block h-full w-full" />;
}
