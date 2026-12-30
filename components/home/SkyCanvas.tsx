import { useEffect, useRef } from 'react';
import type { MotionValue } from 'motion/react';

/* ── The sky behind the opening ──────────────────────
   Daylight that turns to dusk and then to the site's own black as you
   scroll. Drawn by one small shader: no video, no images. It renders at
   under half size (clouds are soft anyway), at most 30 times a second,
   and stops when it is off screen or the tab is hidden. The CSS gradient
   underneath is the same sky, so the page looks right before the shader
   starts and on machines without WebGL. */

const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform float n; uniform float s;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,o=0.;for(int i=0;i<5;i++){o+=a*v(p);p=p*2.03+vec2(17.,9.);a*=.5;}return o;}
void main(){
  vec2 u=gl_FragCoord.xy/r; float asp=r.x/r.y; vec2 p=vec2(u.x*asp,u.y);
  vec3 top=vec3(.075,.29,.50), mid=vec3(.125,.39,.60), low=vec3(.50,.74,.88);
  vec3 c=u.y>.42?mix(mid,top,(u.y-.42)/.58):mix(low,mid,smoothstep(0.,.42,u.y));
  float dusk=smoothstep(.08,.45,n)*(1.-smoothstep(.5,.92,n));
  c=mix(c,mix(vec3(.80,.42,.28),vec3(.10,.10,.26),smoothstep(0.,.5,u.y)),dusk*.85);
  float wide=step(1.,asp);
  // clouds stay low, and climb only on the side without text
  float reach=mix(.26,.30+.42*smoothstep(.5,.95,u.x),wide);
  float keep=1.-smoothstep(reach*.35,reach,u.y);
  vec2 q=vec2(p.x*1.5+t*.018,(u.y+s*.35)*2.7);
  float d=fbm(q+fbm(q*1.4+t*.02)*.55);
  float cl=smoothstep(.40,.80,d+keep*.30-.12)*keep;
  float lit=clamp((d-fbm(q+vec2(.12,-.22)))*2.2+.55,0.,1.);
  vec3 cc=mix(vec3(.60,.76,.88),vec3(.97,.98,1.),lit);
  cc=mix(cc,mix(vec3(.30,.16,.24),vec3(.98,.62,.42),lit),dusk);
  c=mix(c,cc,cl*.92);
  c*=1.-smoothstep(.45,1.,n);
  vec2 g=floor(gl_FragCoord.xy); float st=h(g*.731);
  float tw=.6+.4*sin(t*1.4+st*400.);
  c+=vec3(.85,.9,1.)*step(.9991,st)*tw*smoothstep(.5,.9,n)*(.35+.65*h(g+3.1));
  gl_FragColor=vec4(c+(h(gl_FragCoord.xy+t)-.5)/200.,1.);
}`;
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

export const SKY_CSS = 'linear-gradient(to bottom, #134A80 0%, #206399 58%, #80BDE0 100%)';

export function SkyCanvas({ night, progress }: { night: MotionValue<number>; progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!canvas || !gl) return;
    const shader = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = { r: gl.getUniformLocation(prog, 'r'), t: gl.getUniformLocation(prog, 't'), n: gl.getUniformLocation(prog, 'n'), s: gl.getUniformLocation(prog, 's') };

    const size = () => {
      canvas.width = Math.max(1, Math.round(Math.min(canvas.clientWidth, 1920) * 0.45));
      canvas.height = Math.max(1, Math.round((canvas.width * canvas.clientHeight) / Math.max(1, canvas.clientWidth)));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    let raf = 0;
    let last = 0;
    let seen = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 32) return;
      last = now;
      // an open case study hides the home page without moving it
      if (canvas.checkVisibility?.({ visibilityProperty: true }) === false) return;
      gl.uniform2f(u.r, canvas.width, canvas.height);
      gl.uniform1f(u.t, (now / 1000) % 1000);
      gl.uniform1f(u.n, night.get());
      gl.uniform1f(u.s, progress.get());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.opacity = '1';
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (seen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      run();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', run);
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      canvas.style.opacity = '0';
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', run);
      canvas.removeEventListener('webglcontextlost', lost);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, [night, progress]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full transition-opacity duration-700" style={{ opacity: 0 }} />;
}
