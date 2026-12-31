import { useEffect, useRef } from 'react';

/* ── The sun at the end of the page ──────────────────
   Drawn, not a picture: a sphere of slowly boiling plasma with granules,
   darker spots, a bright limb that falls off toward the edge, and a corona
   whose streamers breathe. It turns slowly. With less motion asked for it is
   drawn once and holds still; if the browser has no WebGL2 nothing is drawn
   and `onReady(false)` lets the page fall back to a plain light. */

const VS = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p; gl_Position = vec4(p, 0., 1.); }`;

const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform float T;
float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 6; i++){ s += a * n(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
void main(){
  const float R = .34;
  float r = length(uv);
  vec3 col = vec3(0.); float al = 0.;
  if (r < R){
    vec3 s = vec3(uv / R, sqrt(max(0., 1. - r * r / (R * R))));
    float a = T * .035; float c = cos(a), d = sin(a);
    vec3 q = vec3(c * s.x + d * s.z, s.y, -d * s.x + c * s.z);
    /* the surface boils: the noise is pushed around by a slower noise */
    vec3 w = q * 3.2 + vec3(0., 0., T * .05);
    w += .55 * vec3(fbm(q * 2.1 + T * .03), fbm(q * 2.1 + 7.3 - T * .025), fbm(q * 2.1 + 3.1));
    float g = fbm(w * 2.4);                     /* granules */
    float big = fbm(q * 1.6 + T * .012);        /* large cells */
    float spot = smoothstep(.62, .78, fbm(q * 2.6 + 21.));   /* darker spots */
    float fl = smoothstep(.6, .9, fbm(w * 1.3 + 40.));       /* bright faculae */
    float v = .42 + .75 * g * (.6 + .7 * big) + .5 * fl - .42 * spot;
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
  float st = fbm(vec3(cos(ang) * 2.4, sin(ang) * 2.4, T * .05 + r * 1.5));
  float st2 = fbm(vec3(cos(ang) * 7., sin(ang) * 7., T * .08 - r * 3.));
  float cor = exp(-d * (7.5 - 4.2 * st)) * (.55 + .7 * st2 * st);
  float halo = exp(-d * 3.2) * .22;
  float rim = smoothstep(R + .012, R - .012, r);
  float edge = smoothstep(.98, .62, r);      /* never touch the square's edge */
  vec3 cc = mix(vec3(1., .5, .12), vec3(1., .86, .55), cor);
  float ca = (cor * .9 + halo) * edge * (1. - rim * al);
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
      if (t - last > 30 || still) {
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
    };
  }, [still, onReady]);
  return <canvas ref={ref} aria-hidden className="block h-full w-full" />;
}
