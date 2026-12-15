// Pass 1 renders one ray per character cell: R = luminance, G = material, B = depth.
// Pass 2 turns cells into glyphs. Materials: 1 text, 2 accent, 3 dim.

import { eyeScene, flowScene } from './eye.js'

export const VERT = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1., 0., 1.); }`

const HEAD = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uCells; uniform float uAspect, uT, uS;
uniform vec3 uRo, uR, uU, uF; uniform float uFov; uniform vec2 uShift; uniform float uFog;
uniform vec4 uObj[4];
#define PI 3.14159265
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
`

const SDF = `
float box(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float rbox(vec3 p, vec3 b, float r){ return box(p,b-r)-r; }
float cyl(vec3 p, float r, float h){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float tor(vec3 p, float R, float r){ return length(vec2(length(p.xz)-R,p.y))-r; }
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 q=p-a, d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }
float frame(vec3 p, vec3 b, float e){ p=abs(p)-b; vec3 q=abs(p+e)-e;
  return min(min(length(max(vec3(p.x,q.y,q.z),0.))+min(max(p.x,max(q.y,q.z)),0.),
                 length(max(vec3(q.x,p.y,q.z),0.))+min(max(q.x,max(p.y,q.z)),0.)),
                 length(max(vec3(q.x,q.y,p.z),0.))+min(max(q.x,max(q.y,p.z)),0.)); }
void add(inout vec2 r, float d, float m){ if(d<r.x) r=vec2(d,m); }
// ribose: O4 C1 C2 C3 C4 ring, then C5 O5 O1 O2 O3
const vec3 A[10] = vec3[10](
  vec3(0.,.12,1.), vec3(.95,-.05,.31), vec3(.59,.12,-.81), vec3(-.59,-.15,-.81), vec3(-.95,.05,.31),
  vec3(-1.75,.6,.62), vec3(-1.55,1.45,1.1), vec3(1.75,.55,.6), vec3(1.0,-.75,-1.35), vec3(-1.0,-.95,-1.3));
const ivec2 B[10] = ivec2[10](ivec2(0,1),ivec2(1,2),ivec2(2,3),ivec2(3,4),ivec2(4,0),
  ivec2(4,5),ivec2(5,6),ivec2(1,7),ivec2(2,8),ivec2(3,9));
vec2 ribose(vec3 p){
  float b=length(p)-2.5; if(b>.6) return vec2(b,1.);
  vec2 r=vec2(1e3,1.);
  for(int i=0;i<10;i++){ bool ox = i==0||i>5; add(r, length(p-A[i])-(ox?.38:.31), ox?2.:1.); }
  for(int i=0;i<10;i++) add(r, cap(p,A[B[i].x],A[B[i].y],.1), 3.);
  return r;
}
`

const MARCH = `
void main(){
  vec2 uv=(gl_FragCoord.xy/uCells*2.-1.)*vec2(uAspect,1.)-uShift;
  vec3 rd=normalize(uF*uFov+uR*uv.x+uU*uv.y), p; float t=0.; vec2 h; bool hit=false;
  for(int i=0;i<90;i++){ p=uRo+rd*t; h=map(p); if(h.x<.004*(1.+t*.15)){hit=true;break;} t+=h.x*.9; if(t>30.) break; }
  if(!hit){ o=vec4(0.,0.,1.,1.); return; }
  vec2 e=vec2(1,-1)*.003;
  vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
  float ao=clamp(map(p+n*.25).x/.25,0.,1.);
  vec2 s=shade(p,n,rd,h.y,ao);
  s.x+=uFog*.75*max(dot(n,-rd),0.);
  s.x*=mix(1.,exp(-max(t-5.2,0.)*1.3),uFog);
  if(s.x<.03+.06*uFog){ o=vec4(0.,0.,1.,1.); return; }
  o=vec4(clamp(s.x,.05,1.), s.y/8., clamp(t/30.,0.,1.), 1.);
}`

const DESK = HEAD + SDF + `
vec2 map(vec3 p){
  vec2 r=vec2(1e3,0.);
  add(r, box(p-vec3(0,-.08,0),vec3(3.3,.08,1.35)), 3.);
  vec3 q=vec3(abs(p.x)-3.05,p.y+1.2,abs(p.z)-1.1); add(r, box(q,vec3(.08,1.1,.08)), 3.);
  add(r, box(p-vec3(2.35,-.6,.1),vec3(.6,.42,1.05)), 3.);
  // CRT
  add(r, rbox(p-vec3(-.1,.1,-.2),vec3(.62,.1,.5),.04), 3.);
  add(r, rbox(p-vec3(-.1,1.15,0.),vec3(1.25,.95,.22),.08), 1.);
  add(r, rbox(p-vec3(-.1,1.12,-.55),vec3(.92,.7,.5),.12), 3.);
  add(r, box(p-vec3(-.1,1.2,.215),vec3(1.04,.74,.02)), 5.);
  // keyboard, mouse + cable
  q=p-vec3(-.1,.07,.86); q.yz*=rot(.07); add(r, rbox(q,vec3(1.,.05,.3),.03), 6.);
  q=p-vec3(1.25,.07,.92); add(r, (length(q/vec3(.15,.1,.22))-1.)*.1, 1.);
  add(r, cap(p,vec3(1.25,.04,.7),vec3(1.1,.04,-.1),.025), 3.);
  // tower
  add(r, rbox(p-vec3(2.2,.95,-.2),vec3(.42,.95,.75),.04), 7.);
  // mug
  q=p-vec3(-1.65,.22,.72); float m=max(cyl(q,.2,.22),-cyl(q-vec3(0,.08,0),.15,.22));
  vec3 k=q-vec3(-.22,0,0); add(r, min(m, tor(k.xzy,.12,.035)), 2.);
  // lamp
  add(r, cyl(p-vec3(-2.6,.04,-.3),.36,.05), 1.);
  add(r, cap(p,vec3(-2.6,.05,-.3),vec3(-2.95,1.5,-.5),.045), 1.);
  add(r, cap(p,vec3(-2.95,1.5,-.5),vec3(-2.05,2.35,.05),.045), 1.);
  q=p-vec3(-1.98,2.2,.1); q.xy*=rot(-.45); float cr=.14+clamp(.2-q.y,0.,.45)*.75;
  add(r, max(length(q.xz)-cr, abs(q.y)-.25)*.75, 2.);
  // molecule standing on the desk
  // shelf with books, trolleybus, cube, rook, tooth
  add(r, box(p-vec3(1.1,2.72,-.6),vec3(2.1,.05,.42)), 3.);
  add(r, box(vec3(abs(p.x-1.1)-1.7,p.y-2.5,p.z+.75),vec3(.04,.2,.22)), 3.);
  if(p.y>2.4){
    for(int i=0;i<6;i++){ float f=float(i), hh=.3+.16*hash(vec2(f,3.)); add(r, box(p-vec3(-.82+f*.15,2.77+hh,-.62),vec3(.06,hh,.26)), mod(f,3.)<.5?2.:(mod(f,2.)<.5?1.:3.)); }
    q=p-vec3(.72,3.06,-.5); add(r, rbox(q,vec3(.6,.21,.2),.05), 8.);
    add(r, cyl(vec3(abs(q.x)-.36,q.z,q.y+.21),.08,.22), 3.);
    add(r, cap(q,vec3(.1,.2,.05),vec3(-.5,.52,.05),.018), 3.);
    q=p-vec3(1.87,3.2,-.5); q.xz*=rot(uT*.6); add(r, frame(q,vec3(.32),.035), 2.); add(r, length(q)-.17, 1.);
    q=p-vec3(2.75,2.77,-.5); float yy=q.y;
    float rr=.2-.1*smoothstep(0.,.3,yy)+.08*smoothstep(.45,.5,yy); float rk=max(length(q.xz)-rr,abs(yy-.32)-.32)*.7;
    rk=max(rk,-box(q-vec3(0,.64,0),vec3(.05,.07,.4))); add(r, rk, 1.);
  }
  // megalodon tooth on a stand
  q=p-vec3(2.15,.5,.95); q.xz*=rot(.35); add(r, cyl(q+vec3(0,.46,0),.2,.04), 3.);
  add(r, max(max(abs(q.x)*.9-.34*(1.-smoothstep(-.4,.42,q.y))-.01, abs(q.y)-.42), abs(q.z)-.07)*.7, 2.);
  return r;
}
vec2 shade(vec3 p, vec3 n, vec3 rd, float m, float ao){
  vec3 lp=vec3(-1.9,2.0,.3), l=lp-p; float d2=dot(l,l); l/=sqrt(d2);
  float key=max(dot(n,l),0.)*2.6/(1.+d2*.55);
  float fill=max(dot(n,normalize(vec3(.6,.7,.8))),0.)*.42;
  float scr=max(dot(n,normalize(vec3(-.1,1.2,.5)-p)),0.)*.5/(1.+dot(p-vec3(-.1,1.2,.5),p-vec3(-.1,1.2,.5)));
  float L=(key+fill+scr+.07)*(.45+.55*ao);
  if(m==5.){ // screen: live molecule
    vec2 s=(p.xy-vec2(-.1,1.2))/.74; vec3 a=vec3(s*2.5,4.), d=vec3(0,0,-1);
    mat2 ry=rot(uT*.5), rx=rot(.5); float t=0.; vec2 h=vec2(1.); vec3 q;
    for(int i=0;i<36;i++){ q=a+d*t; q.yz*=rx; q.xz*=ry; h=ribose(q); if(h.x<.02||t>8.) break; t+=h.x; }
    if(h.x<.02){ vec3 c=abs(s.x)<9.?vec3(0):vec3(0); float f=clamp(1.15-t*.14,.25,1.); return vec2(f+.15, h.y==3.?1.:h.y); }
    float g=step(.93,fract(s.y*3.2+.02))*.0; return vec2(.1+g, 3.);
  }
  if(m==6.){ vec2 k=fract((p.xz-vec2(-.1,.86))*vec2(7.,8.)); L*=(k.x<.22||k.y<.25)?.35:1.25; return vec2(L+.08,1.); }
  if(m==7.){ if(n.z>.7){ float y=p.y; if(abs(y-1.62)<.07||abs(y-1.38)<.07) return vec2(.75,1.);
      if(length(p.xy-vec2(2.42,.95))<.07) return vec2(.6+.4*step(.5,fract(uT*1.3)),2.); if(y<.6&&fract(y*9.)<.5) L*=.4; } return vec2(L,3.); }
  if(m==8.){ float y=p.y-3.06, x=p.x-.72; if(n.z>.6&&y>.0&&y<.15&&fract(x*4.2)>.22) return vec2(.95,1.); return vec2(L+.2,2.); }
  return vec2(m==2.?L*1.2+.16:L, m);
}
` + MARCH

const ORRERY = HEAD + SDF + `
float sc(int i){ return uObj[i].w; }
vec2 gadget(vec3 p, int i){
  vec3 q=p-uObj[i].xyz; float s=uObj[i].w; q/=s;
  float b=length(q)-1.15; if(b>.3) return vec2(b*s,1.);
  q.xz*=rot(uT*.35+float(i)*1.3); vec2 r=vec2(1e3,1.);
  if(i==0){ add(r,rbox(q,vec3(.85,.6,.07),.03),4.); add(r,rbox(q-vec3(.35,-.25,.2),vec3(.5,.35,.05),.02),5.); }
  else if(i==1){ q.xy*=rot(.5); add(r,frame(q,vec3(.6),.06),1.); add(r,length(q)-.36,2.); for(int k=0;k<1;k++) add(r,tor(q,.5,.04),3.); }
  else if(i==2){ vec3 a=vec3(abs(q.x),q.yz); add(r,rbox(q,vec3(.62,.3,.14),.12),1.); add(r,cap(a,vec3(.55,-.05,0),vec3(.82,-.6,.05),.17),1.);
    add(r,min(box(q-vec3(-.42,.08,.16),vec3(.16,.05,.05)),box(q-vec3(-.42,.08,.16),vec3(.05,.16,.05))),2.);
    add(r,length(vec3(abs(q.x-.42)-.1,q.y-.08,q.z-.16))-.07,2.); add(r,cyl(vec3(a.x-.2,q.z-.2,q.y+.12),.1,.08),3.); }
  else { for(int x=0;x<3;x++) for(int y=0;y<3;y++){ vec3 c=vec3(float(x)-1.,(float(y)-1.)*.85,0.)*.72; add(r,length(q-c)-.15,x==1?2.:1.);
      if(x<2) for(int k=0;k<3;k++) add(r,cap(q,c,vec3(float(x),(float(k)-1.)*.85,0.)*.72,.025),3.); } }
  return vec2(r.x*s,r.y);
}
vec2 map(vec3 p){
  vec3 q=p; q.xz*=rot(uT*.25); q.yz*=rot(.35);
  vec2 r=ribose(q*1.3); r.x/=1.3;
  for(int i=0;i<4;i++){ vec2 g=gadget(p,i); if(g.x<r.x) r=g; }
  q=p; q.yz*=rot(.32); q.xy*=rot(.12); add(r,tor(q,4.1,.075),3.);
    q=p; q.xz*=rot(.5); q.yz*=rot(1.45); add(r,tor(q,2.35,.06),1.);
  // base: column and two meshing gears
  if(p.y<-1.9){
    add(r,cyl(p-vec3(0,-3.3,0),.16,.75),3.); add(r,cyl(p-vec3(0,-4.35,0),1.9,.08),3.);
    q=p-vec3(0,-3.85,0); float a=atan(q.z,q.x)+uT*.25; add(r,cyl(q,1.2+.1*clamp(cos(a*18.)*3.,-1.,1.),.14)*.7,1.);
    q=p-vec3(1.98,-3.85,.5); a=atan(q.z,q.x)-uT*.45; add(r,cyl(q,.7+.1*clamp(cos(a*10.)*3.,-1.,1.),.14)*.7,2.);
    add(r,tor(p-vec3(0,-2.6,0),.5,.08),1.);
  }
  return r;
}
vec2 shade(vec3 p, vec3 n, vec3 rd, float m, float ao){
  float L=max(dot(n,normalize(vec3(-.5,.75,.6))),0.)*.85+.1+.35*pow(1.-max(dot(n,-rd),0.),3.);
  L*=.5+.5*ao;
  if(m>=4.){ vec3 q=(p-uObj[0].xyz)/uObj[0].w; q.xz*=rot(uT*.35);
    if(m==5.){ q-=vec3(.35,-.25,.2); return q.y>.2?vec2(.95,2.):vec2(L*.8+.1,1.); }
    if(q.y>.42) return vec2(.95,2.); if(abs(q.z)>.05&&fract(q.y*6.)<.45&&q.x<.1+.5*hash(vec2(floor(q.y*6.),1.))&&q.x>-.72) return vec2(.85,1.); return vec2(L*.35+.08,3.); }
  return vec2(L,m);
}
` + MARCH

// 2D world, y grows downwards, one viewport = 2 units
const DEPTH = HEAD + `
float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
float ridge(float x, float s){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*(1.-abs(noise(vec2(x,s))*2.-1.)); x*=2.1; a*=.5; } return v; }
float lin(float x, float s){ float i=floor(x); return mix(hash(vec2(i,s)),hash(vec2(i+1.,s)),x-i); }
float peak(float x, float s){ float v=0.,a=.55; for(int i=0;i<5;i++){ v+=a*lin(x,s+float(i)); x=x*2.17+.3; a*=.44; } return v; }
float slope(float x, float s, float k, float y){ float n=(noise(vec2(y*9.,x*2.5+s))-.5)*k*1.5; return peak(x+n+.03,s)-peak(x+n-.03,s); }
float shark(vec2 p){
  p.y+=sin(p.x*3.-uT*2.5)*.03*smoothstep(.2,-.6,p.x);
  float b=abs(p.y)-.13*pow(max(1.-p.x*p.x/.34,0.),.8); b=max(b,abs(p.x)-.58);
  float f=max(max(p.y-.0,-.27-p.y), abs(p.x-.02+(p.y+.1)*.55)-(.12+(p.y+.1)*.55));
  float g=max(max(-p.y,p.y-.22), abs(p.x-.1+p.y*.6)-(.1-p.y*.4));
  float t=max(abs(p.x+.62+abs(p.y)*.35)-.06, abs(p.y+.04)-.23);
  return min(min(b,f),min(g,t));
}
vec3 world(vec2 p){ // lum, mat, depth
  float A=uAspect, x=p.x, y=p.y;
  const float G=1.66;
  if(y<G){
    vec3 c=vec3(0.,3.,1.);
    vec2 id=floor(p*vec2(60.,34.)); float st=hash(id); if(st>.985) c=vec3(.2+.5*abs(sin(uT+st*900.)),1.,1.);
    vec2 m=p-vec2(A*.62,.4); float d=length(m);
    if(d<.25){ float z=sqrt(.0625-d*d)*4.; c=vec3(.25+.7*clamp(dot(vec3(m*4.,z),vec3(-.5,-.5,.7)),0.,1.)-.35*step(.6,noise(m*14.+3.)),2.,.95); }
    float rise=.1+.42*smoothstep(-A,A*.5,x);
    float h1=1.5-rise-peak(x*1.9+4.,2.)*.95;
    if(y>h1){ float k=y-h1, d=slope(x*1.9+4.,2.,k,y); bool lit=d<0.; float line=.2+.16*noise(vec2(x*16.,2.));
      c=k<line?vec3(lit?.88:.3,1.,.8):vec3((lit?.34:.1)+.1*noise(p*vec2(30.,16.)),3.,.8); }
    float h2=1.62-.45*rise-peak(x*2.6+9.,5.)*.62;
    if(y>h2){ float k=y-h2, d=slope(x*2.6+9.,5.,k,y); c=vec3((d<0.?.42:.1)+.08*noise(p*30.),3.,.6); }
    // radio tower on the hill
    vec2 t=p-vec2(-A*.12,0.); float top=.62, bot=1.42;
    if(t.y>top&&t.y<bot){ float w=.008+.07*pow((t.y-top)/(bot-top),1.6); float br=abs(abs(fract((t.y-top)*9.)-.5)*2.-.5);
      if(abs(abs(t.x)-w)<.011||(abs(t.x)<w&&abs(fract((t.y-top)*11.)-.5)<.12)) c=vec3(.8,1.,.5);
      if(abs(t.y-.86)<.035&&abs(t.x)<.065) c=vec3(1.,1.,.5); }
    float tr=length(t-vec2(0.,top)); if(tr<.028) c=vec3(.4+.6*step(.5,fract(uT*.8)),2.,.5);
    float wv=abs(fract(tr*5.-uT*.5)-.5); if(tr>.06&&tr<.55&&wv<.09&&abs(t.x)>abs(t.y-top)*1.2) c=vec3(.75-tr*1.1,2.,.5);
    // city
    for(int k=0;k<2;k++){ float f=float(k), w=k==0?.11:.15; float X=x+f*.37; float i=floor(X/w), u=fract(X/w);
      float hh=(k==0?.16:.07)+hash(vec2(i,f+1.))*(k==0?.26:.17); float tp=G-.03-hh;
      if(y>tp&&u>.06&&u<.94){ vec2 ww=vec2(u*(k==0?3.:4.),(y-tp)*15.); vec2 wi=floor(ww), wf=fract(ww);
        float on=step(.6,hash(wi+i*7.3+f*31.)); bool win=wf.x>.25&&wf.y>.35&&y-tp>.03;
        c=win&&on>.5?vec3(.85,hash(wi+i)>.8?2.:1.,.4-f*.1):vec3(.06+.17*f,3.,.4-f*.1); } }
    // trolleybus and wires
    if(abs(y-(G-.2))<.008) c=vec3(.35,3.,.15);
    float bx=mod(uT*.16,2.*A+1.)-A-.5; vec2 b=p-vec2(bx,G-.075);
    if(abs(b.x)<.2&&abs(b.y)<.058){ c=vec3(.75,2.,.1); if(b.y<.0&&b.y>-.04&&fract(b.x*12.)>.25) c=vec3(1.,1.,.1); if(b.y>.035&&abs(abs(b.x)-.12)<.03) c=vec3(.0,3.,.1); }
    if(seg(b,vec2(.02,-.06),vec2(-.14,-.125))<.009) c=vec3(.7,1.,.1);
    return c;
  }
  float k=y-G; if(k<.035) return vec3(.9,1.,.2);
  // strata
  float warp=fbm(vec2(x*1.2,y*.8))*.6; float band=(y+warp)*3.; float bi=floor(band);
  float tx=noise(vec2(x*(10.+mod(bi,3.)*12.),y*30.));
  vec3 c=vec3(.06+.2*tx*(.4+hash(vec2(bi,2.)))+.12*step(.94,fract(band)),3.,.8);
  if(hash(floor(p*vec2(22.,14.)))>.985) c=vec3(.6,1.,.75);
  // ammonite fossils
  for(int i=0;i<3;i++){ vec2 q=p-vec2((float(i)-1.)*A*.78,2.35+.5*hash(vec2(float(i),8.))); float r=length(q), a=atan(q.y,q.x);
    if(r<.2){ float s=fract(log(r+.01)*1.6-a/(2.*PI)); c=vec3(s<.22?.2:.55+.35*step(.5,fract(a*4.)),s<.22?3.:1.,.6); } }
  // metro
  float ty=y-4.6; if(abs(ty)<.5){ c=vec3(0.,3.,1.); if(abs(ty)>.45) c=vec3(.7,1.,.5);
    float q=fract(x*1.6); if(q<.07&&abs(ty)<.45) c=vec3(.45-.25*ty,3.,.7); if(ty<-.28&&ty>-.36&&q>.4&&q<.66) c=vec3(1.,1.,.6);
    float tx2=mod(uT*.55,2.*A+5.)-A-3.; vec2 b=vec2(x-tx2,ty-.17); float ca=fract(b.x/.95);
    if(abs(b.x)<1.9&&abs(b.y)<.19&&ca>.025){ c=vec3(.5,2.,.3); if(b.y<.02&&b.y>-.13&&fract(b.x*5.2)>.25) c=vec3(1.,1.,.3); if(b.y>.13) c=vec3(.25,3.,.3); }
    if(ty>.37&&ty<.43) c=vec3(fract(x*9.)<.4?.7:.25,3.,.4); }
  // cave
  vec2 q=p-vec2(0.,6.7); float cv=length(q/vec2(A*1.02,.92))-1.+.22*(fbm(p*3.)-.5)+.12*(fbm(vec2(x*9.,1.))-.5)*step(q.y,0.);
  if(cv<0.){ c=vec3(0.,3.,1.); if(cv>-.035) c=vec3(.8,1.,.5);
    float wl=-.12+.02*sin(x*7.+uT*1.4); if(q.y>wl){ float w=noise(vec2(x*5.-uT*.3,q.y*22.)); c=vec3(w>.62?.3:.06,3.,.9); if(q.y<wl+.03) c=vec3(.7,1.,.6); }
    vec2 s=q-vec2(sin(uT*.13)*A*.62,.28+.05*sin(uT*.5)); float dir=cos(uT*.13)>0.?1.:-1.; s.x*=dir; float sh=shark(s);
    if(sh<0.){ c=vec3(s.y<.02?.5+.3*noise(s*30.):.95,1.,.3); if(length(s-vec2(.43,-.025))<.02) c=vec3(1.,2.,.1); if(s.x>.16&&s.x<.28&&abs(s.y)<.07&&fract(s.x*26.)<.4) c=vec3(.1,3.,.3); }
    // jaw hanging in the entrance
    vec2 j=q-vec2(A*.66,-.36); float r=length(j*vec2(1.,.85)), a=atan(j.y,j.x); float tooth=abs(fract(a*4.)-.5)*2.;
    if(r>.27&&r<.35) c=vec3(.75,1.,.2); if(r<=.27&&r>.27-.12*(1.-tooth)) c=vec3(1.,2.,.2); }
  // crystals
  if(y>7.9&&y<10.2){ float f=smoothstep(7.9,8.5,y)*smoothstep(10.2,9.6,y); vec2 g=p*vec2(2.4,1.7), gi=floor(g); float d1=9.,d2=9.; vec2 bi2;
    for(int i=-1;i<2;i++) for(int l=-1;l<2;l++){ vec2 n=gi+vec2(i,l); vec2 o2=n+.15+.7*vec2(hash(n),hash(n+5.)); float d=abs(g.x-o2.x)*1.2+abs(g.y-o2.y)*.75; if(d<d1){d2=d1;d1=d;bi2=n;} else if(d<d2) d2=d; }
    float face=hash(bi2); if(face<f*.95){ float L=.15+.6*fract(face*7.)*(.6+.4*step(0.,g.x-bi2.x-.15-.7*hash(bi2))); if(d2-d1<.07) L=.95; L+=.35*step(.97,fract(face*3.+uT*.12+g.x*.1)); c=vec3(L,fract(face*13.)>.72?2.:1.,.3+.4*face); } }
  // molecular lattice
  if(y>10.2){ float f=smoothstep(10.2,10.9,y); vec2 g=p*2.1+vec2(.06*sin(uT+y*3.),.06*cos(uT*.8+x*3.)); const vec2 s=vec2(1.,1.7320508);
    vec4 hc=floor(vec4(g,g-vec2(.5,1.))/s.xyxy)+.5; vec4 h=vec4(g-hc.xy*s,g-(hc.zw+.5)*s); vec2 u=dot(h.xy,h.xy)<dot(h.zw,h.zw)?h.xy:h.zw;
    vec2 au=abs(u); float e=max(dot(au,s*.5),au.x); vec3 m=vec3(.03,3.,1.); if(e>.44) m=vec3(.45,3.,.6);
    float aa=atan(u.x,u.y), se=floor(aa/(PI/3.)+.5)*(PI/3.); vec2 v=vec2(sin(se),cos(se))*.57735; float d=length(u-v);
    vec2 wv=floor((g-u+v)*4.+.5); if(d<.17) m=vec3(.95-d*3.,hash(wv)>.6?2.:1.,.3); if(hash(floor(p*9.))<f*1.1) c=m; }
  // core
  if(y>12.4){ float f=smoothstep(12.4,13.1,y+.2*fbm(vec2(x*3.,uT*.2))); float n=fbm(vec2(x*2.2,y*3.-uT*.35)+fbm(p*2.+uT*.1)*1.6); c=mix(c,vec3(smoothstep(.25,.75,n),n>.62?1.:2.,.4),step(.4,f)); }
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy/uCells*2.-1.)*vec2(uAspect,1.);
  vec3 c=world(vec2(uv.x, uS+1.-uv.y));
  o=vec4(clamp(c.x,0.,1.), c.y/8., c.z, 1.);
}`

export const SCENES = { eye: eyeScene(HEAD), flow: flowScene(HEAD), desk: DESK, depth: DEPTH, orrery: ORRERY }

export const GLYPH = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uBuf, uBuf2, uAtlas; uniform float uUnder; uniform ivec2 uCell; uniform vec2 uCells; uniform vec3 uBg, uCol[4]; uniform vec3 uMouse; uniform float uEdge, uDim, uT, uScatter;
float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
out vec4 o;
#define RAMP 10
vec4 at(ivec2 c){ return texelFetch(uBuf, clamp(c, ivec2(0), ivec2(uCells)-1), 0); }
void main(){
  ivec2 f=ivec2(gl_FragCoord.xy), c=f/uCell, l=f-c*uCell; vec2 home=vec2(c);
  bool gone=false;
  if(uScatter>.001){ // glyphs break loose one by one, drift sideways and fall
    float h=hs(home), k=clamp(uScatter*1.7-h*.7,0.,1.); k*=k;
    c+=ivec2((hs(home+7.)-.5)*k*uCells.x*.5, k*uCells.y*(.25+.6*hs(home+3.)));
    gone=hs(home+11.)<k*1.02||c.y>=int(uCells.y)||c.x<0||c.x>=int(uCells.x);
  }
  vec4 b=at(c);
  if(gone) b=uUnder>.5?texelFetch(uBuf2,ivec2(home),0):vec4(0.,0.,1.,1.); // the next scene shows through the holes
  float L=b.r; int m=int(b.g*8.+.5);
  vec2 md=(home+.5-uMouse.xy)*vec2(1.,float(uCell.y)/float(uCell.x)); float ms=exp(-dot(md,md)*float(uCell.x*uCell.x)/(uCells.x*float(uCell.x)*3.))*uMouse.z; 
  int g=int(clamp(L,0.,.999)*float(RAMP));
  if(L>.04&&g==0) g=1;
  float x1=at(c+ivec2(1,0)).b-at(c-ivec2(1,0)).b, y1=at(c+ivec2(0,1)).b-at(c-ivec2(0,1)).b;
  vec2 e=vec2(x1,y1); bool near=b.b<=max(max(at(c+ivec2(1,0)).b,at(c-ivec2(1,0)).b),max(at(c+ivec2(0,1)).b,at(c-ivec2(0,1)).b))-uEdge;
  if(m==4){ // stroke: the glyph follows the pen direction
    m=2; if(L<.74){ float a=b.b*3.14159265; a=atan(sin(a)*.8,cos(a)); g=RAMP+int(floor((a+1.5707963)/.7853982+.5))%4; L=.2+L*.95; } else g=4+int(hs(home)*5.);
  } else if(near&&L<.62&&!gone&&uScatter<.35){ float a=atan(e.y*.55,e.x); a=mod(a+3.14159265,3.14159265); int k=int(floor(a/.7853982+.5))%4; g=RAMP+k; L=max(L,.6); }
  if(ms>.35&&g>0&&g<RAMP) g=int(mod(float(g)+floor(uT*12.)+float(c.x*3+c.y),9.))+1;
  float a=texelFetch(uAtlas, ivec2(g*uCell.x+l.x, uCell.y-1-l.y), 0).r;
  vec3 col=m==0?uBg:uCol[clamp(m,1,3)];
  float k=a*(.38+.62*L)*uDim; k=mix(k,a,ms*.7);
  o=vec4(mix(uBg,col,k),1.);
}`
