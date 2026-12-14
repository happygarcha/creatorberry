// Zapzapper Day 2: "What If You Fell Into Every Planet?" -- procedural 3D renderer, plain C++17, no libraries.
// Usage: planets W H FPS scenes.txt [t_start t_end] > raw_rgb24 ; pipe into ffmpeg.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <vector>
#include <string>
#include <thread>
#include <algorithm>
using namespace std;
typedef float F;
struct V{F x,y,z;V(F a=0,F b=0,F c=0):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V operator*(V a,F s){return V(a.x*s,a.y*s,a.z*s);}
static inline V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline F len(V a){return sqrtf(dot(a,a));}
static inline V nrm(V a){return a*(1.f/len(a));}
static inline F clampf(F x,F a=0,F b=1){return x<a?a:(x>b?b:x);}
static inline F sstep(F a,F b,F x){F t=clampf((x-a)/(b-a));return t*t*(3-2*t);}
static inline V mixv(V a,V b,F t){return a*(1-t)+b*t;}
static inline F mixf(F a,F b,F t){return a*(1-t)+b*t;}
static inline F h3(int x,int y,int z){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xFFFFFF)/16777216.f;}
static F vn(F x,F y,F z){F fx=floorf(x),fy=floorf(y),fz=floorf(z);int X=(int)fx,Y=(int)fy,Z=(int)fz;F u=x-fx,v=y-fy,w=z-fz;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 F a=mixf(mixf(h3(X,Y,Z),h3(X+1,Y,Z),u),mixf(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u),v);
 F b=mixf(mixf(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),mixf(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u),v);return mixf(a,b,w);}
static F fbm(V p,int o){F a=.5f,s=0;for(int i=0;i<o;i++){s+=a*vn(p.x,p.y,p.z);p=V(p.x*2.03f+17.1f,p.y*2.03f+5.7f,p.z*2.03f+31.3f);a*=.5f;}return s;}
// crater field (3D cells): returns height change
static F craters(V p,F scale,F seed){V q=p*scale;int X=(int)floorf(q.x),Y=(int)floorf(q.y),Z=(int)floorf(q.z);F hgt=0;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){int a=X+i,b=Y+j,c=Z+k;F r=h3(a+(int)seed,b,c+71);if(r>0.55f)continue;
  V ce(a+h3(a,b+3,c+(int)seed),b+h3(a+9,b,c+5),c+h3(a+4,b+8,c));F R=.25f+.3f*h3(a,b,c+33);F d=len(q-ce)/R;
  if(d<1.f)hgt-=(1.f-d*d)*.8f; else if(d<1.25f)hgt+=(1.f-(d-1.f)/.25f)*.25f;}
 return hgt;}
// --- camera/scene helpers
static V rotY(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
static F MWK=1.f;
static V stars(V d,F bright){V c;F m=0;for(int s=0;s<2;s++){F sc=s?170.f:70.f;V q=d*sc;int X=(int)floorf(q.x),Y=(int)floorf(q.y),Z=(int)floorf(q.z);F r=h3(X+s*5,Y,Z);
  if(r>0.985f){V ce(X+.5f,Y+.5f,Z+.5f);F dd=len(q-ce-V(h3(X,Y+1,Z)-.5f,h3(X,Y,Z+1)-.5f,h3(X+1,Y,Z)-.5f)*.6f);F b=expf(-dd*dd*90.f)*(0.3f+(r-.985f)*40.f);m+=b;
   c=c+V(1.f,.9f+.1f*h3(X,Y+2,Z),.8f+.2f*h3(X+3,Y,Z))*b;}}
 F mw=fbm(d*3.f+V(4,2,1),4);F band=expf(-powf(d.y*2.2f+0.3f*sinf(d.x*2.f),2.f)*3.f);c=c+V(.35f,.38f,.5f)*(band*mw*mw*.9f*MWK);return c*bright;}
struct Pal{V c[6];};
static V ramp(const V*c,int n,F t){t=clampf(t)*(n-1);int i=(int)t;if(i>=n-1)return c[n-1];return mixv(c[i],c[i+1],t-i);}
enum K{EARTH,SUN,MERCURY,VENUS,MARS,JUPITER,SATURN,URANUS,NEPTUNE,LINEUP,MOON,PLUTO};
struct Seg{int k;double t0,t1;};
static vector<Seg> segs;
static int kindOf(const string&s){const char*n[]={"earth","sun","mercury","venus","mars","jupiter","saturn","uranus","neptune","lineup"};for(int i=0;i<10;i++)if(s==n[i])return i;return 0;}
// surface albedo + simple emissive; p unit-sphere point (already rotated), returns albedo
static V albedo(int k,V p,F t,F *spec,F *emis){*spec=0;*emis=0;
 switch(k){
 case EARTH:{F h=fbm(p*2.6f+V(3,1,2),6);F land=sstep(.5f,.52f,h);V ocean=mixv(V(.02f,.09f,.3f),V(.05f,.25f,.5f),fbm(p*8.f,3));
  F lat=fabsf(p.y);V ground=mixv(V(.12f,.3f,.08f),V(.5f,.4f,.22f),sstep(.52f,.66f,h)+fbm(p*9.f,3)*.3f);ground=mixv(ground,V(.9f,.92f,.95f),sstep(.78f,.9f,lat));
  V c=mixv(ocean,ground,land);*spec=(1-land)*.6f;F cl=fbm(p*3.6f+V(t*.01f,0,0),6);cl=sstep(.5f,.72f,cl);c=mixv(c,V(.95f,.95f,.97f),cl*.9f);*spec*=(1-cl);return c;}
 case MERCURY:{F h=fbm(p*5.f,8);F cr=craters(p,9.f,3.f)+craters(p,22.f,8.f)*.6f+craters(p,60.f,2.f)*.4f+craters(p,170.f,6.f)*.3f+craters(p,520.f,4.f)*.2f;F g=.17f+.2f*h+cr*.09f;g=clampf(g,.05f,.9f);return V(g*1.02f,g*.97f,g*.92f);}
 case MARS:{F h=fbm(p*4.f,8);F cr=craters(p,12.f,5.f)*.5f+craters(p,40.f,1.f)*.35f+craters(p,160.f,2.f)*.3f+craters(p,500.f,9.f)*.2f;V c=mixv(V(.55f,.22f,.1f),V(.78f,.45f,.25f),h);c=c*(1+cr*.25f);F d=fbm(p*14.f,4);c=c*(.8f+.4f*d);F cap=sstep(.86f,.93f,fabsf(p.y));return mixv(c,V(.9f,.9f,.92f),cap);}
 case MOON:{F h=fbm(p*4.f,8);F mar=sstep(.5f,.6f,fbm(p*1.7f+V(5,2,1),4));F cr=craters(p,14.f,3.f)*.6f+craters(p,50.f,8.f)*.4f+craters(p,200.f,5.f)*.3f;F g=.36f+.2f*h+cr*.06f;g*=1.f-.45f*mar;g=clampf(g,.06f,.95f);return V(g,g*.985f,g*.95f);}
 case PLUTO:{F h=fbm(p*4.f,7);F cr=craters(p,30.f,2.f)*.3f;V c=mixv(V(.62f,.45f,.35f),V(.85f,.75f,.65f),h);F lon=atan2f(p.z,p.x);F dd=((lon-1.2f)*(lon-1.2f))/(.5f*.5f)+((p.y-.1f)*(p.y-.1f))/(.35f*.35f);F heart=expf(-dd*.9f);c=mixv(c,V(.95f,.92f,.88f),heart*.9f);F dk=sstep(.25f,.0f,fabsf(p.y+.1f))*sstep(.3f,.6f,fbm(p*3.f+V(2,2,2),4));c=mixv(c,V(.32f,.14f,.1f),dk*.8f);return c*(1.f+cr*.15f);}
 case VENUS:{F w=fbm(V(p.x*2.f,p.y*5.f,p.z*2.f)+V(t*.01f,0,0),6);F s=fbm(p*7.f+V(w*2.f,0,t*.02f),5);V a(.85f,.66f,.32f),b(.92f,.78f,.5f),c(.62f,.4f,.18f);return mixv(mixv(a,b,w),c,sstep(.55f,.8f,s)*.6f);}
 case JUPITER:{F lat=p.y;F w=fbm(V(p.x*2.5f,p.y*3.f,p.z*2.5f)+V(0,0,t*.004f),6);F bd=sinf((lat+w*.18f)*17.f)*.5f+.5f;F fine=fbm(V(p.x*3.f,p.y*30.f,p.z*3.f),5);
  V pal[5]={V(.93f,.85f,.7f),V(.78f,.55f,.35f),V(.55f,.34f,.22f),V(.95f,.9f,.8f),V(.7f,.45f,.3f)};V c=ramp(pal,5,bd*.8f+fine*.4f);
  // great red spot
  F lon=atan2f(p.z,p.x);F dl=lon-(-0.8f+t*.003f);F dla=(lat+.33f);F e=(dl*dl)/(.12f*.12f)+(dla*dla)/(.07f*.07f);F sp=expf(-e*.8f);
  F sw=fbm(V(lon*6.f,lat*12.f,t*.02f),4);c=mixv(c,mixv(V(.7f,.22f,.12f),V(.9f,.55f,.35f),sw),clampf(sp*1.3f));return c;}
 case SATURN:{F lat=p.y;F w=fbm(V(p.x*2.f,p.y*4.f,p.z*2.f),5);F bd=sinf((lat+w*.08f)*22.f)*.5f+.5f;F fine=fbm(V(p.x*2.f,p.y*40.f,p.z*2.f),4);
  V pal[4]={V(.93f,.82f,.58f),V(.82f,.68f,.45f),V(.95f,.88f,.7f),V(.7f,.58f,.38f)};return ramp(pal,4,bd*.7f+fine*.3f);}
 case URANUS:{F lat=p.y;F bd=sinf(lat*7.f+fbm(p*3.f,3)*.5f)*.5f+.5f;V a(.6f,.86f,.9f),b(.5f,.8f,.88f);return mixv(a,b,bd*.8f+fbm(p*6.f,3)*.2f);}
 case NEPTUNE:{F lat=p.y;F w=fbm(V(p.x*3.f,p.y*8.f,p.z*3.f),5);V c=mixv(V(.1f,.24f,.75f),V(.18f,.4f,.92f),sinf((lat+w*.1f)*9.f)*.5f+.5f);
  F lon=atan2f(p.z,p.x);F dl=lon-(.6f+t*.002f);F dla=lat+.3f;F sp=expf(-((dl*dl)/(.2f*.2f)+(dla*dla)/(.1f*.1f)));c=mixv(c,V(.03f,.07f,.3f),sp);
  F st=fbm(V(p.x*3.f,p.y*28.f,p.z*3.f)+V(t*.01f,0,0),5);F cir=sstep(.62f,.78f,st)*expf(-powf((lat+.5f)*3.f,2.f)*.3f)+sp*sstep(.5f,.7f,st)*.8f;c=mixv(c,V(.85f,.92f,1.f),cir*.8f);return c;}
 }return V(.5f,.5f,.5f);}
struct Look{V atm;F atmK;F rim;F nightK;}; // atmosphere colour, halo falloff
static Look look(int k){switch(k){case EARTH:return {V(.25f,.5f,1.f),14.f,1.f,0};case VENUS:return {V(1.f,.8f,.45f),9.f,1.f,0};case MARS:return {V(.95f,.55f,.35f),24.f,.5f,0};
 case JUPITER:return {V(.95f,.8f,.6f),20.f,.4f,0};case SATURN:return {V(.95f,.85f,.6f),20.f,.4f,0};case URANUS:return {V(.55f,.9f,.95f),14.f,.9f,0};case NEPTUNE:return {V(.2f,.4f,1.f),14.f,1.f,0};default:return {V(.1f,.1f,.1f),40.f,.0f,0};}}
static const F PI=3.14159265f;
// interior (inside atmosphere) shading for gas/ice worlds, rho 0..1 depth
static V interior(int k,V dirCam,F rho,F t,F u){ // dirCam: ray in camera space, z = forward (down)
 V top,mid,deep;
 switch(k){case VENUS:top=V(.85f,.7f,.35f);mid=V(.7f,.38f,.12f);deep=V(.35f,.1f,.03f);break;
  case JUPITER:top=V(.75f,.6f,.45f);mid=V(.45f,.25f,.12f);deep=V(.2f,.06f,.03f);break;
  case SATURN:top=V(.75f,.65f,.45f);mid=V(.5f,.38f,.22f);deep=V(.2f,.11f,.06f);break;
  case URANUS:top=V(.45f,.75f,.8f);mid=V(.15f,.45f,.55f);deep=V(.02f,.1f,.22f);break;
  default:top=V(.2f,.35f,.8f);mid=V(.05f,.12f,.45f);deep=V(.005f,.015f,.09f);}
 V base=rho<.5f?mixv(top,mid,rho*2.f):mixv(mid,deep,(rho-.5f)*2.f);
 F fz=fmaxf(dirCam.z,.15f);V c=base*(0.75f+0.25f*clampf(-dirCam.y*1.5f+.5f));
 // zooming cloud sheets
 F speed=.18f+.6f*rho; 
 for(int i=0;i<7;i++){F z=fmodf(i/7.f+t*speed*.5f,1.f);F sc=.15f+z*3.5f; // z small = far, big = near
  F al=sstep(0.f,.25f,z)*(1.f-sstep(.8f,1.f,z));F ux=dirCam.x/fz,uy=dirCam.y/fz;
  F n=fbm(V(ux*(4.f/sc)+i*7.3f,uy*(4.f/sc)*(k==JUPITER||k==SATURN?2.2f:1.f)+i*2.1f,t*.05f+i),5);
  F m=sstep(.4f,.7f,n)*al*(.55f+.35f*(1.f-rho));V cc=mixv(base*1.6f+V(.05f,.05f,.05f),base*.4f,.5f*(i%2)+.25f);
  c=mixv(c,cc,clampf(m));}
 // lightning at depth in Jupiter/Saturn/Neptune
 if(k==JUPITER||k==NEPTUNE||k==SATURN){F fl=sstep(.97f,1.f,sinf(t*3.7f)*sinf(t*1.3f+1.7f))*rho;F gl=expf(-powf(dirCam.x*1.5f-.3f*sinf(t),2.f)*3.f-powf(dirCam.y*1.5f+.2f,2.f)*3.f);c=c+V(1.f,.9f,.75f)*(fl*gl*.8f);}
 return c*(1.f-.25f*rho*rho);}
static V sunPlasma(V p,F t,F *e){F g=fbm(p*14.f+V(0,t*.15f,0),5);F g2=fbm(p*40.f+V(t*.2f,0,0),3);F spots=sstep(.78f,.9f,fbm(p*3.f+V(1,2,3),4));F v=.6f+.7f*g+.25f*g2;v*=1.f-.65f*spots;*e=v;
 return mixv(V(1.2f,.38f,.05f),V(1.3f,.95f,.55f),clampf(v-.35f));}
static V tonemap(V c){auto f=[](F x){x=fmaxf(x,0.f);x=x*(2.51f*x+.03f)/(x*(2.43f*x+.59f)+.14f);return powf(clampf(x),1.f/2.2f);};return V(f(c.x),f(c.y),f(c.z));}
// ---- per-scene state
struct Cam{V pos;V fwd,right,up;F fov;F d;F rho;F u;int k;F t;V L;};
static V skyGlowCol;
static V shadeSphere(int k,const Cam&C,V ro,V rd,F t,bool *hit,F *tt,V center,F R,F spin){
 V oc=ro-center;F b=dot(oc,rd);F c=dot(oc,oc)-R*R;F disc=b*b-c;*hit=false;
 if(disc<0)return V();F th=-b-sqrtf(disc);if(th<0)return V();*hit=true;*tt=th;V pw=oc+rd*th;V n=pw*(1.f/R);V pr=rotY(n,spin);
 F sp,em;V al=albedo(k,pr,t,&sp,&em);V Lh=C.L;F nl=dot(n,Lh);F diff=clampf(nl*.92f+.08f);
 F wrap=k==VENUS||k==JUPITER||k==SATURN||k==URANUS||k==NEPTUNE?.25f:0.f;diff=clampf((nl+wrap)/(1.f+wrap));
 V col=al*diff*1.0f;
 // emboss for rocky
 if(k==MERCURY||k==MARS||k==MOON||k==PLUTO){F e2;F s2;V p2=nrm(pr+rotY(Lh,spin)*0.0035f);V al2=albedo(k,p2,t,&s2,&e2);F dd=(al2.x-al.x);col=col*clampf(1.f+dd*6.f,.5f,1.7f);}
 Look lk=look(k);V vv=rd*-1.f;F fr=powf(1.f-clampf(dot(n,vv)),3.f);col=col+lk.atm*(fr*lk.rim*clampf(nl*.9f+.35f)*1.3f);
 if(sp>0){V hh=nrm(Lh+vv);col=col+V(1,1,1)*(powf(clampf(dot(n,hh)),90.f)*sp*.9f*clampf(nl*4.f));}
 return col;}
static V render(const Cam&C,V rd,F x01,F y01){
 int k=C.k;F t=C.t;V ro=C.pos;V col;
 if(k==SUN){
  V oc=ro;F b=dot(oc,rd);F c=dot(oc,oc)-1.f;F disc=b*b-c;
  F dsun=C.d;
  if(dsun>1.0f){ // outside
   V bg=stars(rd,.8f);
   F miss=sqrtf(fmaxf(dot(oc,oc)-b*b,0.f)); // closest approach distance of ray to centre
   F ang=miss; 
   if(disc>0&&-b-sqrtf(disc)>0){F th=-b-sqrtf(disc);V pw=oc+rd*th;F mu=clampf(dot(pw,rd*-1.f));F e;V pl=sunPlasma(rotY(pw,t*.02f),t,&e);F limb=.35f+.65f*sqrtf(mu);col=pl*limb*.75f;
    col=col+V(1,.5f,.15f)*(powf(1.f-mu,4.f)*.3f);}
   else{F h=fmaxf(miss-1.f,0.f);F g=expf(-h*(2.4f+1.2f/fmaxf(dsun*.1f,1.f)))*.8f;F g2=expf(-h*.6f)*.2f;
    // coronal streamers
    V pp=nrm(oc+rd*(-b));F ang2=atan2f(pp.y,pp.x);F str=.55f+.9f*fbm(V(ang2*3.f,h*2.f,t*.05f),4);
    col=bg*(1.f-clampf(g*2.f))+V(1.2f,.7f,.35f)*(g*str)+V(1.,.55f,.25f)*g2;}
   // lens glow when far
   F cd=dot(rd,C.fwd);F rr=acosf(clampf(cd));F glow=expf(-rr*rr*(1.f/(.0025f*fmaxf(1.f,dsun*.05f))))*.5f;col=col+V(1,.85f,.55f)*glow*(dsun>3.f?1.f:0.f);
  }else{ // inside the Sun: bright roiling plasma
   F rho=C.rho;F e;V dirp=rd; V q=V(rd.x*3.f,rd.y*3.f,t*.2f);F g=fbm(q,6);F g2=fbm(q*2.7f+V(5,5,t*.35f),4);F v=.5f+.9f*g+.4f*g2;
   // zoom layers
   V c0=mixv(V(1.2f,.45f,.08f),V(1.5f,1.1f,.65f),clampf(v-.3f+rho*.35f));
   for(int i=0;i<5;i++){F z=fmodf(i/5.f+t*.15f,1.f);F fz=fmaxf(rd.z,.2f);F n=fbm(V(rd.x/fz*(1.f+4.f*z),rd.y/fz*(1.f+4.f*z),t*.1f+i*3.f),5);F al=sstep(0.f,.3f,z)*(1.f-sstep(.75f,1.f,z));
     c0=mixv(c0,V(1.6f,1.2f,.7f),clampf(sstep(.5f,.8f,n)*al*.7f));}
   col=c0*(.7f+rho*.45f);}
  return col;}
 if(k==LINEUP){return V();}
 // planets
 V center(0,0,0);F R=1.f;F spin=t*(k==JUPITER?.35f:k==SATURN?.3f:k==MERCURY?.05f:k==VENUS?-.03f:.12f);
 Look lk=look(k);F d=C.d;
 if(d>1.0f){
  bool hit=false;F th;V sc=shadeSphere(k,C,ro,rd,t,&hit,&th,center,R,spin);
  F rings=0;V ringC;F ringT=1e9f;
  if(k==SATURN||k==URANUS){V rn=k==SATURN?nrm(V(.28f,.93f,.2f)):nrm(V(.97f,.18f,.1f));F den=dot(rd,rn);if(fabsf(den)>1e-4f){F tr=-dot(ro,rn)/den;if(tr>0){V hp=ro+rd*tr;F rr=len(hp);
    F r0=k==SATURN?1.25f:1.7f,r1=k==SATURN?2.35f:2.0f;if(rr>r0&&rr<r1){F q=(rr-r0)/(r1-r0);
     if(k==SATURN){F band=.5f+.5f*sinf(q*60.f+fbm(V(q*30.f,0,0),3)*4.f);F gap=sstep(.6f,.62f,q)*(1.f-sstep(.66f,.68f,q));F a=(.35f+.55f*band)*(1.f-gap*.95f)*sstep(0.f,.05f,q)*(1.f-sstep(.95f,1.f,q));
      F rn1=fbm(V(rr*40.f,atan2f(hp.z,hp.x)*3.f,0),3);ringC=V(.85f,.75f,.58f)*(0.8f+rn1*.5f)*clampf(dot(rn,C.L)*.6f+.7f)*1.4f;rings=a;}
     else{rings=.35f*sstep(.4f,.5f,fabsf(q-.5f)*-1.f+.7f)*(sinf(q*30.f)>0.6f?1.f:.2f);ringC=V(.7f,.8f,.85f);}
     ringT=tr;}}}}
  F rrays=0;
  V out;
  V bgc=stars(rd,.9f);
  if(hit){ // planet in front of or behind ring
   out=sc;if(rings>0&&ringT<th)out=mixv(out,ringC,clampf(rings));
   // ring shadow-ish: skip
  } else {
   F b=dot(ro,rd);F miss=sqrtf(fmaxf(dot(ro,ro)-b*b,0.f));F h=fmaxf(miss-1.f,0.f);V n=nrm(ro+rd*(-b));
   F glow=expf(-h*lk.atmK)*clampf(dot(nrm(ro+rd*-b),C.L)*.9f+.4f);out=bgc*(1.f-clampf(glow))+lk.atm*(glow*lk.rim*.9f);
   if(rings>0)out=mixv(out,ringC,clampf(rings));}
  // approach "atmosphere entry" blend: handled by interior below
  col=out;
  if(d<1.12f&&(k==VENUS||k==JUPITER||k==SATURN||k==URANUS||k==NEPTUNE)){}
  return col;
 }
 // inside / below surface level
 if(k==VENUS||k==JUPITER||k==SATURN||k==URANUS||k==NEPTUNE){
  V dc(dot(rd,C.right),dot(rd,C.up),dot(rd,C.fwd));return interior(k,dc,C.rho,t,C.u);}
 return V(.5f,.5f,.5f);}
static double fall(double x){ // time fraction (0..1) for radial free fall at relative radius x=r/r0 (1 at start, 0 at centre)
 x=clampf((F)x,0.f,1.f);return (acos(sqrt(x))+sqrt(x*(1-x)))/(PI/2);}
static double invfall(double f){double lo=0,hi=1;for(int i=0;i<50;i++){double m=(lo+hi)/2;if(fall(m)>f)lo=m;else hi=m;}return (lo+hi)/2;}
int main(int argc,char**argv){
 int W=atoi(argv[1]),H=atoi(argv[2]);int FPS=atoi(argv[3]);FILE*f=fopen(argv[4],"r");char nm[64];double a,b;while(fscanf(f,"%63s %lf %lf",nm,&a,&b)==3)segs.push_back({kindOf(nm),a,b});fclose(f);
 double T0=argc>5?atof(argv[5]):0,T1=argc>6?atof(argv[6]):segs.back().t1;double step=argc>7?atof(argv[7]):1.0/FPS;
 vector<unsigned char> img((size_t)W*H*3);int nth=max(1u,thread::hardware_concurrency());
 for(double tt=T0;tt<T1-1e-9;tt+=step){
  const Seg*S=&segs[0];for(auto&s:segs)if(tt>=s.t0-1e-9&&tt<s.t1)S=&s;
  F u=(F)((tt-S->t0)/(S->t1-S->t0));Cam C;C.k=S->k;C.t=(F)tt;C.u=u;F aspect=(F)W/H;
  int k=S->k;F az=.55f+.12f*u+(k==EARTH?.25f*(F)tt/19.5f:0.f);F el=.3f;
  V cdir=nrm(V(sinf(az)*cosf(el),sinf(el),cosf(az)*cosf(el)));
  F D0=4.2f;F uC=.64f;F d,rho=0;
  if(k==EARTH){d=3.2f-.25f*(F)(tt/19.5);}
  else if(k==SUN){F D0s=9.f;F tf=u/.78f;if(tf<1.f){F x=(F)invfall(tf);d=1.f+(D0s-1.f)*x;if(d<1.02f)d=1.02f;}else d=.999f;rho=clampf((u-.78f)/.22f);if(u>.78f&&d>1.f)d=.999f;
     if(u<=.78f)d=fmaxf(d,1.0001f);}
  else if(k==MERCURY||k==MARS){F s=clampf(u/.93f);d=1.f+(D0-1.f)*powf(1.f-s,2.6f);d=fmaxf(d,1.0002f);if(u>.93f)d=1.0002f;rho=0;}
  else {F s=clampf(u/uC);d=1.f+(D0-1.f)*(1.f-powf(s,1.7f));if(u>=uC){d=.999f;rho=clampf((u-uC)/(1.f-uC));}else d=fmaxf(d,1.0002f);}
  if(k==SATURN&&u<uC){C.L=nrm(V(.6f,.4f,.7f));}
  C.d=d;C.rho=rho;
  C.pos=cdir*d;if(d<1.f&&k!=SUN)C.pos=cdir*1.0f;C.fwd=nrm(C.pos*-1.f);
  if(d<=1.0f){C.fwd=nrm(cdir*-1.f);}
  F roll=.08f*sinf((F)tt*.2f)+(k==SUN||k==MERCURY?0:0);V upw(0,1,0);if(fabsf(dot(C.fwd,upw))>.98f)upw=V(1,0,0);
  C.right=nrm(cross(C.fwd,upw));C.up=cross(C.right,C.fwd);
  V r2=C.right*cosf(roll)+C.up*sinf(roll);V u2=C.up*cosf(roll)-C.right*sinf(roll);C.right=r2;C.up=u2;
  C.fov=k==SUN?.9f:.85f;F tf=tanf(C.fov*.5f);
  C.L=nrm(cdir*.75f+C.right*(-.55f)+C.up*.35f);
  // lineup handled separately
  auto row=[&](int y0,int y1){for(int y=y0;y<y1;y++)for(int x=0;x<W;x++){
    F sx=((x+.5f)/W*2.f-1.f)*aspect*tf,sy=(1.f-(y+.5f)/H*2.f)*tf;V rd=nrm(C.fwd+C.right*sx+C.up*sy);V col;
    if(k==LINEUP){ // 8 planets in a row, relative sizes exaggerated for visibility
     col=stars(rd,.9f);F best=1e9f;int kk[8]={MERCURY,VENUS,EARTH,MARS,JUPITER,SATURN,URANUS,NEPTUNE};F rad[8]={.28f,.5f,.52f,.36f,1.35f,1.15f,.75f,.72f};F xs[8]={-6.2f,-5.2f,-4.0f,-2.9f,-.9f,1.7f,3.7f,5.4f};
     F sec=(F)(tt-S->t0);V ro(0,0,-11.5f+sec*.1f);V rdl=nrm(V(sx*1.f,sy*1.f,1.f));V L=nrm(V(-.6f,.4f,-.7f));
     for(int i=0;i<8;i++){V ce(xs[i],0,0);V oc=ro-ce;F bb=dot(oc,rdl);F cc=dot(oc,oc)-rad[i]*rad[i];F ds=bb*bb-cc;
       if(ds>0){F th=-bb-sqrtf(ds);if(th>0&&th<best){best=th;V pw=oc+rdl*th;V n=pw*(1.f/rad[i]);V pr=rotY(n,sec*.15f);F sp,em;V al=albedo(kk[i],pr,sec*8.f,&sp,&em);
         F nl=dot(n,L);F df=clampf((nl+.2f)/1.2f);V cl=al*df*1.0f;Look lk=look(kk[i]);F fr=powf(1.f-clampf(dot(n,rdl*-1.f)),3.f);cl=cl+lk.atm*(fr*lk.rim*clampf(nl+.4f));
         if(kk[i]==SATURN){}col=cl;}}
       else{F mm=sqrtf(fmaxf(dot(oc,oc)-bb*bb,0.f));F h=fmaxf(mm-rad[i],0.f);Look lk=look(kk[i]);if(bb<0){F g=expf(-h*lk.atmK*2.f)*.5f;col=col+lk.atm*g*lk.rim;}}}
     // Saturn ring
     {V ce(xs[5],0,0);V rn=nrm(V(.28f,.93f,.2f));V oc=ro-ce;F den=dot(rdl,rn);if(fabsf(den)>1e-4f){F tr=-dot(oc,rn)/den;if(tr>0&&tr<best){V hp=oc+rdl*tr;F rr=len(hp);if(rr>1.45f&&rr<2.6f){F q=(rr-1.45f)/1.15f;F band=.5f+.5f*sinf(q*60.f);F a=(.35f+.55f*band)*sstep(0.f,.05f,q)*(1.f-sstep(.95f,1.f,q))*(1.f-sstep(.6f,.62f,q)*(1.f-sstep(.66f,.68f,q))*.95f);col=mixv(col,V(.85f,.75f,.58f)*1.1f,clampf(a));}}}}
    }else col=render(C,rd,x/(F)W,y/(F)H);
    // post: vignette + grain + fades
    F vx=(x+.5f)/W*2.f-1.f,vy=(y+.5f)/H*2.f-1.f;F vg=1.f-.28f*(vx*vx*.6f+vy*vy);col=col*vg;
    col=tonemap(col);F gr=(h3(x,y,(int)(tt*30))-.5f)*.025f;col=col+V(gr,gr,gr);
    unsigned char*px=&img[((size_t)y*W+x)*3];px[0]=(unsigned char)(clampf(col.x)*255.f+.5f);px[1]=(unsigned char)(clampf(col.y)*255.f+.5f);px[2]=(unsigned char)(clampf(col.z)*255.f+.5f);}};
  vector<thread> th;for(int i=0;i<nth;i++)th.emplace_back(row,H*i/nth,H*(i+1)/nth);for(auto&t:th)t.join();
  // scene fades (dip) at the joins; flash on impact handled via fade colour
  double ts=tt-S->t0,te=S->t1-tt;F fade=1.f;F flash=0;
  if(ts<.35&&S->t0>0)fade=(F)(ts/.35);
  if(te<.35){if(k==MERCURY||k==MARS||k==SUN){flash=(F)(1.0-te/.35);}else fade=(F)(te/.35);}
  if(fade<1.f||flash>0){for(size_t i=0;i<img.size();i++){F v=img[i]*fade;v=v+(255.f-v)*flash;img[i]=(unsigned char)clampf(v/255.f)*0+(unsigned char)(clampf(v,0.f,255.f));}}
  fwrite(img.data(),1,img.size(),stdout);fflush(stdout);
 }
 return 0;}
