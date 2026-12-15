// Hero after the author's drawing: two flat bone-coloured eyes in a dark hollow, a whirl of
// red strokes. Both eyes are silhouettes on planes in 3D,
// so it keeps perspective when the scene is rotated but stays readable in characters.
// Material 4 = directional stroke: the depth channel carries its angle / PI.

export const eyeScene = (HEAD) => HEAD + `
uniform vec2 uGaze[2]; uniform float uOpen; uniform vec4 uText[2];
// keep in sync with EYES in main.js
const vec3 E0=vec3(.75,.35,.6), E1=vec3(-2.45,-1.15,-1.2);
const float S0=1.31, S1=1.35;

float poly(vec2 p, vec2 v[7]){
  float d=dot(p-v[0],p-v[0]), s=1.;
  for(int i=0,j=6;i<7;j=i,i++){ vec2 e=v[j]-v[i], w=p-v[i], b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s*=-1.; }
  return s*sqrt(d);
}
const vec2 BONE=vec2(.97,1.), RED=vec2(.86,2.), VOID=vec2(0.,3.), NONE=vec2(0.);

// periodic noise along the angle, so strokes have no seam
float pn(float x, float y, float per){ float i=floor(x), f=x-i; f=f*f*(3.-2.*f); return mix(hash(vec2(mod(i,per),y)),hash(vec2(mod(i+1.,per),y)),f); }
float strokes(float r, float a, float dens, float per, float seed){
  float l=r*dens, i=floor(l), f=l-i, x=a/(2.*PI)*per+hash(vec2(i,seed))*per+uT*(.1+.22*hash(vec2(i,seed+3.)));
  return pn(x,i+seed*57.,per)*(1.-pow(abs(f*2.-1.),3.)*.55);
}
vec2 whirl(vec2 w){ // x = luminance, y = angle
  w*=rot(-.12); w.x*=.82; w+=vec2(noise(w*.7+3.)-.5,noise(w*.7+9.)-.5)*.7;
  float r=length(w), a=atan(w.y,w.x), in2=a+r*.16;
  float s=strokes(r,in2,3.1,13.,1.)*.65+strokes(r+.13,in2+.06,5.3,21.,2.)*.5;
  float ramp=smoothstep(1.25,4.6,r);
  float L=smoothstep(.62-.36*ramp,1.02-.22*ramp,s)*(.2+.8*ramp);
  return vec2(L,fract((a+.16+PI*.5-.12)/PI));
}

vec2 eye(vec2 p, vec2 v[7], vec2 ic, float ir){
  vec2 q=p*rot(-.12); q.y/=max(uOpen,.04); q=q*rot(.12);
  float d=poly(q,v)-.1; if(d>0.) return d<.2?VOID:NONE;
  vec2 k=p-ic; float r=length(k)/ir, a=atan(k.y,k.x);
  if(r<1.){ if(r>.82) return VOID; return fract(r*1.45+a/(2.*PI)-uT*.16)<.56?vec2(.92,2.):VOID; }
  return BONE;
}
void main(){
  vec2 uv=(gl_FragCoord.xy/uCells*2.-1.)*vec2(uAspect,1.)-uShift;
  vec3 rd=normalize(uF*uFov+uR*uv.x+uU*uv.y); float z=min(rd.z,-.05);
  const vec2 V0[7]=vec2[7](vec2(-.72,.84),vec2(0.,.94),vec2(1.36,.38),vec2(1.12,-.48),vec2(.38,-.94),vec2(-1.2,-.8),vec2(-1.12,0.));
  const vec2 V1[7]=vec2[7](vec2(-.2,.4),vec2(.02,.38),vec2(.27,.1),vec2(.32,-.14),vec2(.13,-.38),vec2(-.28,-.2),vec2(-.4,.06));
  vec2 c=NONE;
  float t1=(E1.z-uRo.z)/z, t0=(E0.z-uRo.z)/z;
  vec2 e1=eye((uRo.xy+rd.xy*t1-E1.xy)/S1,V1,vec2(.1,.04)+uGaze[1]*vec2(.27,.16),.33);
  vec2 e0=eye((uRo.xy+rd.xy*t0-E0.xy)/S0,V0,vec2(.06,.04)+uGaze[0]*vec2(.72,.4),.62);
  if(uAspect>1. && e1.y>0.) c=e1;
  if(e0.y>0.) c=e0; // the near eye covers the far one
  if(c.y>0.){ o=vec4(c.x,c.y/8.,.5,1.); return; }

  float tw=(-2.2-uRo.z)/z; vec2 w=whirl(uRo.xy+rd.xy*tw-vec2(-.35,-.1));
  float L=w.x;
  vec2 f=vec2(gl_FragCoord.x/uCells.x*uAspect,1.-gl_FragCoord.y/uCells.y); // the whirl melts away behind the text
  for(int i=0;i<2;i++){ vec2 q=max(abs(f-uText[i].xy)-uText[i].zw,0.); L*=smoothstep(.0,.16,length(q)+.02*noise(f*30.)); }
  o=L<.05?vec4(0.,0.,1.,1.):vec4(min(L,1.),4./8.,w.y*.98,1.);
}`

// Backdrop of the whole page under the hero. uS = page progress 0..1.
// Molecules thin out while the wave rises; everything blends through glyph density.
export const flowScene = (HEAD) => HEAD + `
void main(){
  vec2 uv=(gl_FragCoord.xy/uCells*2.-1.)*vec2(uAspect,1.);
  vec2 p=vec2(uv.x,-uv.y+uS*5.); // scrolls slower than the page
  // wave: its level climbs from below the screen
  float crest=.16*sin(uv.x*1.7+uT*.35)+.1*sin(uv.x*3.1-uT*.27+1.)+.35*(fbm(vec2(uv.x*1.1+4.,uT*.06))-.5);
  float level=mix(-2.6,.75,smoothstep(.15,1.,uS)), rise=smoothstep(-.1,1.5,level+crest-uv.y);
  float n=fbm(vec2(uv.x*1.5,p.y*2.-uT*.16)+fbm(uv*1.3+vec2(uT*.05,p.y*.4))*1.7);
  float wave=smoothstep(.3,.78,n)*rise;
  // molecules
  vec2 g=p*1.55+vec2(.05*sin(uT*.7+p.y*2.),.05*cos(uT*.6+p.x*2.)); const vec2 s=vec2(1.,1.7320508);
  vec4 hc=floor(vec4(g,g-vec2(.5,1.))/s.xyxy)+.5; vec4 h=vec4(g-hc.xy*s,g-(hc.zw+.5)*s); vec2 u=dot(h.xy,h.xy)<dot(h.zw,h.zw)?h.xy:h.zw;
  vec2 au=abs(u); float e=max(dot(au,s*.5),au.x), aa=atan(u.x,u.y), se=floor(aa/(PI/3.)+.5)*(PI/3.); vec2 v=vec2(sin(se),cos(se))*.57735;
  float d=length(u-v); vec2 id=floor((g-u+v)*4.+.5);
  float where=smoothstep(.26,.56,noise(p*.75+11.))*(1.-smoothstep(.0,.55,rise));
  float m=d<.15?.95-d*2.4:(e>.455?.42:0.), mt=d<.15?(hash(id)>.55?2.:1.):3.;
  m*=where;
  float L=wave, mat=n>.66?1.:2.;
  if(m>L){ L=m; mat=mt; }
  o=L<.05?vec4(0.,0.,.5,1.):vec4(min(L,1.),mat/8.,.5,1.);
}`
