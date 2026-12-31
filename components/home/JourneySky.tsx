import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'motion/react';

/* ── From the ground to the moon ─────────────────────
   The film behind Talks and workshops. One continuous shot, driven by the
   scroll: first light over the hills, up through the clouds, the edge of
   the atmosphere, Earth falling away, the moon coming up, and Earth seen
   from the moon. Drawn by one small shader, so there is no video to load.

   It draws only when the scroll moves it, and only while on screen. It is
   kept dark enough for white text all the way. Without WebGL the section's
   own background colour shows instead. */

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uT; // 0 on the ground, 5 on the moon

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hash2(vec2 p){float n=hash(p);return vec2(n,hash(p+n+7.1));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
// a value at each of the six stops
float key(float a,float b,float c,float d,float e,float f){
  float t=clamp(uT,0.,5.);
  float v=mix(a,b,smoothstep(0.,1.,t));v=mix(v,c,smoothstep(1.,2.,t));v=mix(v,d,smoothstep(2.,3.,t));
  v=mix(v,e,smoothstep(3.,4.,t));return mix(v,f,smoothstep(4.,5.,t));}

float stars(vec2 p,float n,float cut){
  vec2 g=p*n,i=floor(g);vec2 h=hash2(i);
  float d=length(fract(g)-.2-.6*h);
  return smoothstep(.09,.0,d)*step(cut,hash(i+3.7))*(.35+.65*h.x);}

// craters: a dark bowl with its far wall lit
float craters(vec2 p,vec2 light){
  float s=0.;float amp=.5;
  for(int k=0;k<4;k++){
    vec2 i=floor(p),f=fract(p);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 o=vec2(float(x),float(y));vec2 h=hash2(i+o);
      vec2 d=f-o-h;float r=.14+.26*h.x*h.y;float l=length(d)/r;
      if(l<1.5)s+=amp*(dot(d/(length(d)+.001),-light)*smoothstep(0.,.9,l)*smoothstep(1.5,.95,l)-.25*smoothstep(1.,.2,l));
    }
    p=p*2.1+5.3;amp*=.62;
  }
  return s;}

void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float wide=min(1.,uRes.x/uRes.y/1.6);
  float px=1.5/uRes.y;
  float air=key(1.,.8,.12,0.,0.,0.);          // how much atmosphere is around us

  // ── where Earth is: the top of its disc, and its radius
  vec2 eTop=vec2(key(0.,0.,0.,.3,.5,.4)*wide,key(-.27,-.2,-.13,-.02,.43,.4));
  float eR=exp(key(3.7,2.2,.75,-.55,-2.5,-2.15));
  vec2 eC=eTop-vec2(0.,eR);
  float eD=length(p-eC)-eR;

  // ── sky
  vec3 warm=mix(vec3(.62,.27,.10),vec3(.55,.30,.12),clamp(uT,0.,1.));
  float h=max(eD,0.);
  vec3 col=vec3(.004,.005,.010);
  float st=stars(p+vec2(0.,uT*.03),38.,.86)+.7*stars(p*1.3+4.+vec2(0.,uT*.015),70.,.88);
  col+=st*vec3(.85,.9,1.)*(1.-smoothstep(0.,.9,air)*.85)*smoothstep(.0,.05,h+.03);
  // a faint river of stars once we leave
  float river=fbm(vec2(p.x*1.4+p.y*1.9,p.y*2.6-p.x*2.2)*2.+uT*.12);
  col+=(1.-air)*vec3(.10,.09,.16)*pow(river,3.)*exp(-pow((p.y+p.x*.7-.12)*2.6,2.))*1.4;
  vec3 zen=vec3(.012,.040,.115);
  col+=air*(zen*(1.1-.5*clamp(p.y+.5,0.,1.))+vec3(.04,.13,.30)*exp(-h*3.4)*.62+warm*exp(-h*9.)*.62);
  // the thin blue line of the atmosphere
  float thin=1.-smoothstep(.7,1.,air);
  float lineW=mix(.022,.05,clamp(eR/2.,0.,1.));
  float lit=smoothstep(-.9,.7,dot(normalize(p-eC),normalize(vec2(-.6,.8))));
  if(eD>0.)col+=thin*vec3(.16,.42,.95)*exp(-eD/lineW)*lit*.75;

  // ── Earth
  float inE=smoothstep(px,-px,eD);
  if(inE>0.){
    vec3 ground=vec3(0.);
    // close: hills, then a floor of clouds
    if(uT<2.2){
      float dep=1./max(.012,eTop.y-p.y+.03);
      vec2 g=vec2(p.x*dep*.55,dep*.75+uT*2.2);
      float c=fbm(g*1.3);float c2=fbm(g*1.3+vec2(-.25,.22));
      float body=smoothstep(.34,.72,c);
      float side=clamp((c-c2)*3.+.45,0.,1.);
      vec3 cloud=mix(vec3(.022,.045,.12),mix(vec3(.13,.15,.27),vec3(.46,.33,.29),side),body);
      cloud=mix(cloud,warm*.8,exp(-(eTop.y-p.y)*16.)*.6);
      cloud*=mix(1.,.45,smoothstep(.05,.45,eTop.y-p.y));
      ground=cloud;
    }
    // far: the globe
    if(uT>1.2){
      vec2 q=(p-eC)/eR;float z=sqrt(max(0.,1.-dot(q,q)));
      vec3 n=vec3(q,z);
      vec2 m=vec2(atan(n.x,n.z+.35),n.y*1.25)*1.9+vec2(uT*.10+1.7,.6);
      float land=smoothstep(.50,.56,fbm(m*1.6));
      float cl=smoothstep(.48,.80,fbm(m*2.6+fbm(m*2.)*1.2+9.));
      float day=smoothstep(-.10,.55,dot(n,normalize(vec3(-.55,.72,.12))));
      vec3 surf=mix(vec3(.015,.075,.20),vec3(.085,.12,.065),land);
      surf=mix(surf,vec3(.50,.55,.62),cl*.8);
      vec3 globe=surf*day*.9;
      float city=land*(1.-cl)*step(.80,noise(m*85.))*smoothstep(.45,.62,fbm(m*7.));
      globe+=vec3(1.,.62,.26)*city*(1.-day)*.55;
      globe+=vec3(.12,.34,.80)*pow(1.-z,3.)*(.15+lit)*.55;
      ground=mix(ground,globe,smoothstep(1.2,2.1,uT));
    }
    col=mix(col,ground,inE);
  }

  // the hills we start from, dropping away
  if(uT<1.1){
    float drop=uT*uT*.75+uT*.15;
    for(int k=0;k<3;k++){
      float f=float(k);
      float y=-.215-f*.075-drop*(1.+f*.5)+(fbm(vec2(p.x*(1.5+f*.5)+f*9.,f*3.))-.5)*(.26-f*.03);
      vec3 c=mix(vec3(.050,.062,.125),vec3(.006,.009,.022),f/2.);
      col=mix(col,c+warm*.05*(1.-f*.5),smoothstep(px,-px,p.y-y));
    }
  }

  // ── the moon
  if(uT>2.9){
    vec2 mTop=vec2(key(0.,0.,0.,-.25,-.12,0.)*wide,key(-1.,-1.,-1.,-.62,-.12,-.25));
    float mR=exp(key(0.,0.,0.,-.5,.15,2.3));
    vec2 mC=mTop-vec2(0.,mR);float mD=length(p-mC)-mR;
    // a rough skyline once we are down
    mD-=smoothstep(4.2,5.,uT)*(fbm(vec2(p.x*3.2,4.))-.5)*.075;
    float inM=smoothstep(px,-px,mD);
    if(inM>0.){
      vec2 q=(p-mC)/mR;float z=sqrt(max(0.,1.-dot(q,q)));
      vec2 far=q*(1.+.35*(1.-z))*3.2+2.;
      float dep=1./max(.02,-mD+.05);
      vec2 near=vec2(p.x*dep*.55,dep*.8);
      float land=smoothstep(4.25,4.95,uT);
      vec2 L=normalize(vec2(-.75,.55));
      float a=.40+craters(far,L)*.55+(fbm(far*1.7)-.5)*.42;
      float b=.34+craters(near*1.2,vec2(-.9,.3))*.55+(fbm(near*2.4)-.5)*.32;
      float day=smoothstep(-.05,.8,dot(vec3(q,z),normalize(vec3(-.6,.72,.22))));
      vec3 mo=vec3(.62,.61,.60)*max(0.,mix(a*day*1.15,b*.75,land));
      mo*=mix(1.,.30,smoothstep(.0,.42,-mD));
      col=mix(col,mo,inM);
    }
  }

  // hold the frame dark at the edges, and kill banding
  col*=1.-.35*smoothstep(.35,1.1,length(p*vec2(.8,1.1)));
  col+=(hash(gl_FragCoord.xy+uT)-.5)/170.;
  gl_FragColor=vec4(col,1.);
}`;

export function JourneySky({ progress, stops }: { progress: MotionValue<number>; stops: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!cv || !gl) return;
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(pr, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(pr, 'uRes');
    const uT = gl.getUniformLocation(pr, 'uT');

    let raf = 0;
    let on = false;
    let shown = -1;
    // a slower graphics chip gets a smaller picture, never a slower scroll
    let detail = 1;
    let last = 0;
    let slow = 0;
    const goal = () => Math.max(0, Math.min(5, ((progress.get() * stops - 0.5) / (stops - 1)) * 5));
    let rest = 0;
    let sharp = false;
    const draw = (now: number) => {
      raf = 0;
      const took = now - last;
      last = now;
      if (took < 200) slow = Math.max(0, slow + (took > 26 ? 1 : -1));
      if (slow > 6 && detail > 0.4) {
        slow = 0;
        detail *= 0.7;
        fit();
      }
      if (!on || gl.isContextLost()) return;
      const to = goal();
      if (sharp && to !== shown) {
        sharp = false;
        fit();
      }
      // ease towards the scroll, so the camera glides rather than steps
      shown = shown < 0 || Math.abs(to - shown) < 0.002 ? to : shown + (to - shown) * 0.16;
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uT, shown);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (shown !== to) raf = requestAnimationFrame(draw);
      else if (detail < 1 && !sharp) {
        // standing still, there is time for one full picture
        rest = window.setTimeout(() => {
          sharp = true;
          fit();
          ask();
        }, 160);
      }
    };
    const ask = () => {
      clearTimeout(rest);
      if (on && !raf) raf = requestAnimationFrame(draw);
    };
    const fit = () => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5, 1500 / Math.max(1, cv.clientWidth)) * (sharp ? 1 : detail);
      cv.width = Math.round(cv.clientWidth * r);
      cv.height = Math.round(cv.clientHeight * r);
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const size = () => {
      fit();
      ask();
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      ask();
    });
    io.observe(cv);
    const off = progress.on('change', ask);
    size();
    setReady(true);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rest);
      off();
      ro.disconnect();
      io.disconnect();
      gl.deleteProgram(pr);
    };
  }, [progress, stops]);

  return <canvas ref={ref} aria-hidden data-journey className={`block h-full w-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} />;
}
