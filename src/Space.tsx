import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture, AdaptiveDpr } from "@react-three/drei";
import { Vector2, RepeatWrapping, type ShaderMaterial } from "three";
import { Suspense, useMemo, useRef, Component, type ReactNode } from "react";

import { motion, nav } from "./state";
const small = innerWidth < 760;
const files = ["daymap", "nightmap", "clouds"].map(
  (s) => "./earth_" + s + (small ? "-sm" : "") + ".webp",
);
const maps = [
  "",
  "moon.webp",
  "mars.webp",
  "europa.jpg",
  "saturn.webp",
  "saturn.webp",
  "jupiter.webp",
  "mercury.webp",
  "venus_atmosphere.webp",
  "uranus.webp",
  "neptune.webp",
];
const fragmentShader = `
varying vec2 uv0;
uniform vec2 size,turn;
uniform float t,travel,zoom,body,atlas;
uniform sampler2D day,night,clouds,planet,rings;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float stars(vec2 p,float s){
 vec2 q=p/s; vec2 c=floor(q);float h=hash(c);
 float d=length((fract(q)-.15-.7*vec2(hash(c+3.),hash(c+9.)))*s);
 return step(.72,h)*exp(-d*d/(.24+h*h*.43))*pow(h,7.)*(.76+.22*sin(t*h+50.*h));
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float ar=size.x/size.y;
 vec2 v=uv0*size;
 vec2 st=(uv0-.5)*size/(1.+travel*.32)+size*.5;
 vec3 col=vec3(.012,.019,.028)+vec3(.82,.89,1.)*(stars(st+t*.34,13.)*.59+stars(st-t*.77,27.)*.98+stars(st+t*1.2,57.));
 bool mobile=ar<.92;
 float radius=mobile?.73:min(1.65,ar*.60+.22);
 vec2 center=mobile?vec2(min(1.36*ar,ar+.17),-.21):vec2(ar*1.102+max(0.,1.48-ar)*.21,.87-radius);
 center=mix(center,vec2(ar*.53,.5),travel);
 radius=mix(radius,.18,travel);
 if(body>.5){
   center=vec2(ar*(.65-.26*travel),.53-.1*travel);
   radius=min(ar,1.)*(body==4.?.21:.36)*(.35+travel*1.5);
 }
 if(atlas>.5){center=vec2(ar*.5,.5);radius=min(ar,1.)*(body==4.?.226:.387)*zoom;}
 vec2 p=(uv0*vec2(ar,1.)-center)/radius;
 float d=length(p);
 vec2 sun=normalize(vec2(mobile?-.33:-.56,.83));
 float hot=length(p-sun);
 float exposure=max(0.,dot(normalize(p),sun));
 vec3 air=vec3(.14,.49,1.);
 if(body==1.)air=vec3(.12);
 if(body==2.)air=vec3(.64,.23,.1);
 if(body==3.)air=vec3(.32,.57,.75);
 if(body>=4.)air=vec3(.72,.44,.18);
 float rim=exp(-abs(d-1.)*118.);
 if(body==7.)air=vec3(0.);if(body>=9.)air=vec3(.14,.45,.7);
 if(d>1.)col+=air*(rim*.78+.13*exp(-(d-1.)*17.))*exposure*exposure;
 if(d<=1.){
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
 vec3 m=n;
 m.xy=rot(body==4.?-.28:-.45)*m.xy;
 float tilt=clamp(.2815+turn.y,-1.42,1.42);
 m.yz=rot(body==4.?-tilt:.06+turn.y)*m.yz;
 vec2 u=vec2(.596+atan(m.x,m.z)/6.28318+turn.x-t*.0015, .5+asin(clamp(m.y,-1.,1.))/3.14159);
 float l=dot(n,normalize(vec3(sun,atlas>.5||body>.5?.36:-1.33)));
 float light=smoothstep(-.14,.66,l);
 if(body==0.){
 vec3 land=texture2D(day,u).rgb;
 float c=texture2D(clouds,u+vec2(.012+t*.00037,0.)).r;
 vec3 city=texture2D(night,u).rgb;
 vec3 base=mix(land*vec3(.52,.70,1.04),vec3(.89,.93,1.),c);
 col=base*(light*1.12+.038)+vec3(.006,.012,.024);
 col+=vec3(1.,.61,.25)*pow(city.r,1.48)*2.35*(1.-smoothstep(-.35,.15,l))*(1.-c*.65);
 col+=vec3(.04,.12,.23)*light*(1.-n.z);
 }else{
 vec3 base=texture2D(planet,u).rgb;
 if(body==3.)base*=vec3(.82,1.,1.14);
 if(body==5.)base=mix(vec3(.95,.60,.19),vec3(.73,.36,.08),smoothstep(-1.,1.,m.y))*(.78+.22*base.r);
 col=base*(.043+1.22*pow(max(0.,l),.62));
 }
 col+=air*(.64*exp(-n.z*6.)+.38*rim)*exposure+vec3(.79,.88,1.)*exp(-n.z*19.)*exposure;
 }
 if(body==4.){
 vec2 r=rot(-.28)*p;
 float elevation=sin(clamp(.2815+turn.y,-1.42,1.42));
 r.y/=sign(elevation)*max(.001,abs(elevation))+.000001;
 float k=length(r);
 if(k>1.12&&k<2.31&&(d>1.||r.y<0.)){
 vec4 a=texture2D(rings,vec2((k-1.12)/1.19,.5));col=mix(col,a.rgb*(.72-.23*r.x),a.a);
 }}
 if(body==0.&&atlas<.5){
 float glow=.014/(hot+.039)+.39*exp(-hot*15.)+2.6*exp(-hot*88.);
 col+=vec3(1.,.77,.51)*glow*(.26+.74*smoothstep(.94,1.,d))*(1.-travel);
 col+=vec3(1.,.7,.46)*.25*exp(-abs(p.y-sun.y)*450.-hot*6.)*(1.-travel);
 }
 gl_FragColor=vec4(col+(hash(v)-.5)*.012,1.);
}`;
function Render({
  id,
  atlas,
  ready,
}: {
  id: number;
  atlas: boolean;
  ready: () => void;
}) {
  const [day, night, clouds, rings, ...planets] = useTexture([
    ...files,
    "./ring.webp",
    ...maps.slice(1).map((file) => "./" + file),
  ]);
  const planet = id ? planets[id - 1] : day;
  const first = useRef(true);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => {
    for (const tex of [day, night, clouds, ...planets])
      tex.wrapS = RepeatWrapping;
    const data = {
      day,
      night,
      clouds,
      planet,
      rings,
      size: new Vector2(),
      turn: new Vector2(),
      t: 0,
      travel: 0,
      zoom: 1,
      body: id,
      atlas: +atlas,
    };
    return Object.fromEntries(
      Object.entries(data).map(([k, value]) => [k, { value }]),
    ) as { [K in keyof typeof data]: { value: (typeof data)[K] } };
  }, [id, atlas, planet, day, night, clouds, rings]);
  useFrame(({ size, performance }, dt) => {
    // Fiber merges shader uniforms when switching textures. Update the live material.
    const uniforms = material.current!.uniforms;
    if (first.current) {
      first.current = false;
      requestAnimationFrame(ready);
    }
    uniforms.size.value.set(size.width, size.height);
    if (motion) uniforms.t.value += Math.min(dt, 0.05);
    uniforms.turn.value.set(nav.x, nav.y);
    const p = nav.progress;
    const target = p < 1 ? 0 : Math.min(5, Math.floor(p) + 1);
    uniforms.travel.value = atlas || !motion ? 0 : p < 1 ? p : p % 1;
    if (!atlas) {
      uniforms.body.value = target;
      uniforms.planet.value = target ? planets[target - 1] : day;
    }
    uniforms.zoom.value = atlas ? nav.zoom : 1;
    if (dt > 0.045 && dt < 0.2) performance.regress();
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader="varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}"
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const supported = !!document.createElement("canvas").getContext("webgl2");
export default function Space({
  id = 0,
  atlas = false,
  ready = () => {},
  paused = false,
}) {
  return supported ? (
    <Safe>
      <Canvas
        frameloop={paused ? "demand" : "always"}
        dpr={[1, small ? 1.25 : 1.6]}
        performance={{ min: 0.72 }}
        gl={{ antialias: false, alpha: false }}
      >
        <AdaptiveDpr />
        <Suspense fallback={null}>
          <Render id={id} atlas={atlas} ready={ready} />
        </Suspense>
      </Canvas>
    </Safe>
  ) : null;
}
