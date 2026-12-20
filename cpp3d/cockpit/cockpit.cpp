// Zapzapper cockpit film: a procedural spaceship cockpit (pure C++17 software renderer).
// Screens show route / target data, the big front window shows each destination in turn.
// Build: g++ -O3 -march=native -std=c++17 -pthread -o cockpit cockpit.cpp
// Run:   ./cockpit W H FPS stops.txt atlas.raw [t0 t1 step] > raw rgb24
#define main planets_main
#include "../day2/planets.cpp"
#undef main
#include <cstring>

struct Stop{string id,kind,name,legDist,legTime,totDist,totTime,lightTime;double t0,t1,legM,totM,legS,totS;int idx;int mode=0;string lab[5];double tsec=0,tempK=0;};
static vector<Stop> ST;
static unsigned char ATL[448*336];
static const double AU_=1.495978707e11,LY_=9.4607304725808e15;

// ---------- number formatting (port of route.py) ----------
static string commas(double v,int dec){char b[64];snprintf(b,64,"%.*f",dec,v);string s=b,ip=s,fp;size_t p=s.find('.');if(p!=string::npos){ip=s.substr(0,p);fp=s.substr(p);}
 string o;int n=ip.size();for(int i=0;i<n;i++){o+=ip[i];if((n-i-1)%3==0&&i<n-1)o+=',';}return o+fp;}
static string fmtTime(double s){const double D=86400.,Y=D*365.25;
 if(s<120)return commas(s,1)+" SECONDS";if(s<7200)return commas(s/60,0)+" MINUTES";if(s<2*D)return commas(s/3600,1)+" HOURS";
 if(s<Y)return commas(s/D,0)+" DAYS";if(s<10*Y)return commas(s/D,0)+" DAYS ("+commas(s/Y,1)+" YEARS)";
 double y=s/Y;if(y<1e6)return commas(y,0)+" YEARS";if(y<9.5e8)return commas(y/1e6,0)+" MILLION YEARS";if(y<1e12)return commas(y/1e9,1)+" BILLION YEARS";if(y<1e15)return commas(y/1e12,1)+" TRILLION YEARS";return commas(y/1e15,1)+" QUADRILLION YEARS";}
static string fmtSci(double v,const char*unit){int e=(int)floor(log10(v));double m=v/pow(10.,e);char b[48];snprintf(b,48,"%.1fE%+d %s",m,e,unit);return b;}
static string fmtClock(double s){return s<1?fmtSci(s,"SECONDS"):fmtTime(s);}
static string fmtKelvin(double k){char b[32];if(k<10){snprintf(b,32,"%.2f K",k);return b;}if(k<1e5)return commas(k,0)+" K";return fmtSci(k,"K");}
static string fmtDist(double m){
 if(m<1e11)return commas(m/1000,0)+" KM";if(m<1e14)return commas(m/AU_,2)+" AU";if(m<1.5e15){if(m<2.9e13)return commas(m/AU_,0)+" AU";char b[32];snprintf(b,32," AU (%.3f LY)",m/LY_);return commas(m/AU_,0)+b;}
 double ly=m/LY_;if(ly<1e6)return ly<100?commas(ly,1)+" LIGHT YEARS":commas(ly,0)+" LIGHT YEARS";if(ly<9.5e8)return commas(ly/1e6,1)+" MILLION LIGHT YEARS";if(ly<1e12)return commas(ly/1e9,1)+" BILLION LIGHT YEARS";return commas(ly/1e12,2)+" TRILLION LIGHT YEARS";}

// ---------- text via atlas ----------
static F atl(int c,F fx,F fy){int ch=c-32;if(ch<0||ch>=96)return 0;int cx=ch%16,cy=ch/16;fx=clampf(fx,0,.999f);fy=clampf(fy,0,.999f);
 F px=cx*28+fx*28-.5f,py=cy*56+fy*56-.5f;int x0=(int)floorf(px),y0=(int)floorf(py);F u=px-x0,v=py-y0;
 auto g=[&](int x,int y){x=max(cx*28,min(cx*28+27,x));y=max(cy*56,min(cy*56+55,y));return ATL[y*448+x]/255.f;};
 return mixf(mixf(g(x0,y0),g(x0+1,y0),u),mixf(g(x0,y0+1),g(x0+1,y0+1),u),v);}
static F textCov(const char*s,int lim,F x,F yt,F h,F px,F py,F pw,int al){
 if(py>yt||py<yt-h)return 0;int L=strlen(s);F cw=h*.5f,w=L*cw;F x0=al==0?x:(al==1?x-w*.5f:x-w);if(px<x0||px>=x0+w)return 0;
 int i=(int)((px-x0)/cw);if(i>=L||i>=lim)return 0;char ch=s[i];if(ch==' ')return 0;F fx=(px-x0)/cw-i,fy=(yt-py)/h;F dx=pw/cw*.5f,dy=pw/h*.5f;
 return (atl(ch,fx-dx,fy-dy)+atl(ch,fx+dx,fy-dy)+atl(ch,fx-dx,fy+dy)+atl(ch,fx+dx,fy+dy))*.25f;}

// ---------- per-frame data ----------
struct FD{int cur,prev;double tl,dur;F u,t;string name,legD,legT,totD,totT,light,elapsed,dist,eta,speed,speedKm,rangeS,idxS,tgt;F spd;
 int mode=0;vector<string> labs;string tstr,kstr,stat;vector<string> route;F scroll;F scaleFill;F p;V amb;bool sphere;F warp,flash;};
static int sphereK(const string&id){const char*n[]={"earth","moon","venus","mercury","sun","mars","jupiter","saturn","uranus","neptune","pluto"};int k[]={EARTH,MOON,VENUS,MERCURY,SUN,MARS,JUPITER,SATURN,URANUS,NEPTUNE,PLUTO};
 for(int i=0;i<11;i++)if(id==n[i])return k[i];return -1;}
static F radKm(int k){switch(k){case EARTH:return 6371;case MOON:return 1737;case VENUS:return 6052;case MERCURY:return 2440;case SUN:return 696340;case MARS:return 3390;case JUPITER:return 69911;case SATURN:return 58232;case URANUS:return 25362;case NEPTUNE:return 24622;case PLUTO:return 1188;}return 1;}

// ---------- outside scenes ----------
static V denseStars(V rd,F sc,F thr,F gain){V q=rd*sc;int X=(int)floorf(q.x),Y=(int)floorf(q.y),Z=(int)floorf(q.z);F r=h3(X,Y,Z);if(r<thr)return V();
 V ce(X+.5f,Y+.5f,Z+.5f);F dd=len(q-ce-V(h3(X,Y+1,Z)-.5f,h3(X,Y,Z+1)-.5f,h3(X+1,Y,Z)-.5f)*.6f);F b=expf(-dd*dd*80.f)*(.3f+(r-thr)/(1.f-thr)*1.5f)*gain;
 F tcol=h3(X+5,Y,Z+9);return mixv(V(1.f,.75f,.55f),V(.75f,.85f,1.f),tcol)*b;}
// galaxy-field layers: zooming smudges; centre weight pulls density
static V galaxyField(V rd,F t,F dens,F zs,F centreW,int flavor){F a=rd.x/rd.z,b=rd.y/rd.z;V col;
 for(int l=0;l<6;l++){F zf=fmodf(l/6.f+t*zs,1.f);F al=sinf(zf*PI);al*=al;F s=10.f+110.f*powf(1.f-zf,1.5f);
  F px=a*s+l*7.3f,py=b*s+l*3.1f;int X=(int)floorf(px),Y=(int)floorf(py);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){int cx=X+i,cy=Y+j;F r=h3(cx,cy,l*13+1);
   F wx=(cx+.5f-l*7.3f)/s,wy=(cy+.5f-l*3.1f)/s;F cen=expf(-(wx*wx+wy*wy)*centreW);F pr=dens*(.25f+cen);if(r>pr)continue;
   F gx=cx+.2f+.6f*h3(cx,cy,l*13+2),gy=cy+.2f+.6f*h3(cx,cy,l*13+3);F qx=px-gx,qy=py-gy;F ang=h3(cx,cy,l*13+4)*PI;F ca=cosf(ang),sa=sinf(ang);
   F rx=qx*ca+qy*sa,ry=-qx*sa+qy*ca;F sz=.10f+.20f*h3(cx,cy,l*13+5);F fl=.35f+.6f*h3(cx,cy,l*13+6);F e=expf(-(rx*rx/(sz*sz)+ry*ry/(sz*sz*fl*fl)));
   F ty=h3(cx,cy,l*13+7);V gc=flavor==1?(ty<.5f?V(1.f,.7f,.45f):V(.55f,.7f,1.f)):(ty<.65f?V(1.f,.8f,.55f):V(.6f,.75f,1.f));
   col=col+gc*(e*al*(.5f+h3(cx,cy,l*13+8)*1.6f));}}
 return col;}
static F ridge(V p,int o){F v=fbm(p,o);return 1.f-fabsf(2.f*v-1.f);}


static V cmbCol(V q,F t){V p=q*2.2f+V(t*.004f,0,t*.003f);F v=fbm(p,6)*.6f+fbm(p*3.f+V(7,3,1),4)*.4f;V pal[6]={V(.01f,.02f,.35f),V(.05f,.35f,.85f),V(.5f,.85f,.9f),V(1.f,.95f,.7f),V(1.f,.5f,.2f),V(.6f,.08f,.05f)};return ramp(pal,6,sstep(.15f,.85f,v));}
// lattice of bubble universes (3D DDA). multi=0: identical bubbles, ours in gold; multi=1: foam of different universes
static V bubbleField(V rd,F t,F u,int multi){
 F sp=multi?2.3f:3.4f;V ro=multi?V(t*.35f,.3f*sinf(t*.3f),t*.55f-6.f):V(0,0,-(5.5f+10.f*sstep(0.f,1.f,u)));
 V p=ro*(1.f/sp)+V(.5f,.5f,.5f);int ix=(int)floorf(p.x),iy=(int)floorf(p.y),iz=(int)floorf(p.z);
 int sx=rd.x>0?1:-1,sy=rd.y>0?1:-1,sz=rd.z>0?1:-1;
 F tdx=fabsf(1.f/(fabsf(rd.x)>1e-5f?rd.x:1e-5f)),tdy=fabsf(1.f/(fabsf(rd.y)>1e-5f?rd.y:1e-5f)),tdz=fabsf(1.f/(fabsf(rd.z)>1e-5f?rd.z:1e-5f));
 F tmx=((sx>0?ix+1:ix)-p.x)/(fabsf(rd.x)>1e-5f?rd.x:1e-5f),tmy=((sy>0?iy+1:iy)-p.y)/(fabsf(rd.y)>1e-5f?rd.y:1e-5f),tmz=((sz>0?iz+1:iz)-p.z)/(fabsf(rd.z)>1e-5f?rd.z:1e-5f);
 V bg=V(.004f,.006f,.02f)+stars(rd,.35f)*.5f;V col=bg;F fogk=multi?.035f:.05f;
 for(int it=0;it<16;it++){
  F hh=h3(ix,iy,iz);V ce=V((F)ix,(F)iy,(F)iz)*sp;F r=multi?sp*(.28f+.2f*h3(ix+7,iy,iz)):sp*.27f;if(multi)ce=ce+V(h3(ix,iy+3,iz)-.5f,h3(ix,iy,iz+3)-.5f,h3(ix+5,iy,iz)-.5f)*sp*.3f;
  V oc=ro-ce;F b=dot(oc,rd);F dd=b*b-(dot(oc,oc)-r*r);
  if(dd>0){F th=-b-sqrtf(dd);if(th>0){V n=(oc+rd*th)*(1.f/r);F sw=fbm(n*(multi?3.2f:2.4f)+V(hh*40.f,t*.03f,hh*9.f),5);F fr=powf(1.f-clampf(dot(n,rd*-1.f)),2.f);
    bool ours=!multi&&ix==0&&iy==0&&iz==0;V cc;
    if(ours){V pal[4]={V(.6f,.35f,.08f),V(1.4f,.95f,.3f),V(1.6f,1.3f,.8f),V(1.f,.6f,.2f)};cc=ramp(pal,4,sw)*1.1f+V(1.6f,1.2f,.5f)*fr*.9f;}
    else if(multi){F hue=h3(ix+1,iy+2,iz+3);V pa=mixv(V(.15f,.5f,1.2f),V(1.3f,.3f,.8f),hue),pb=mixv(V(.3f,1.2f,.6f),V(1.4f,.8f,.2f),h3(ix,iy,iz+9));cc=mixv(pa,pb,sw)*.75f+mixv(pa,pb,.5f)*fr*.9f;}
    else{cc=cmbCol(n*1.5f+V(hh*5.f,0,0),t)*.55f+V(.4f,.6f,1.f)*fr*.45f;}
    F fog=1.f-expf(-th*fogk);return mixv(cc,bg,fog*.85f);}}
  else if(!multi){F ms=sqrtf(fmaxf(dot(oc,oc)-b*b,0.f));bool ours=ix==0&&iy==0&&iz==0;if(ours)col=col+V(1.4f,1.f,.4f)*(expf(-powf((ms-r)/.12f,2.f))*.55f);}
  if(tmx<tmy&&tmx<tmz){ix+=sx;tmx+=tdx;}else if(tmy<tmz){iy+=sy;tmy+=tdy;}else{iz+=sz;tmz+=tdz;}}
 return col;}
static V outsideScene(const Stop&S,F tl,F t,V rd,F *rangeKm){
 F dur=(F)(S.t1-S.t0);F u=clampf(tl/dur);const string&id=S.id;int sk=sphereK(id);*rangeKm=-1;
 if(sk>=0){Cam C;C.k=sk;C.t=t;C.u=u;C.rho=0;C.L=nrm(V(-.75f,.35f,-.5f));
  F dEnd=3.5f,dStart=11.f;if(sk==SUN){dEnd=5.2f;dStart=40.f;}if(sk==SATURN){dEnd=5.6f;dStart=15.f;}if(sk==URANUS){dEnd=4.3f;dStart=12.f;}if(sk==JUPITER){dEnd=3.8f;dStart=13.f;}if(sk==EARTH){dEnd=3.4f;}
  F x=clampf((tl-1.2f)/(fminf(dur,19.f)-1.2f));F d=dEnd+(dStart-dEnd)*powf(1.f-x,2.2f);d-= (tl>19.f)?.02f*(tl-19.f):0;
  if(sk==EARTH){d=3.3f+.2f*sinf(tl*.2f);F lv=clampf((tl-(dur-9.f))/9.f);d+=lv*lv*10.f;}
  F az=-.55f+.95f*u,el=(sk==SATURN||sk==URANUS?.55f:.16f)+.07f*sinf(tl*.15f);C.d=d;C.pos=V(sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el))*d;C.fwd=nrm(C.pos*-1.f);
  C.right=nrm(cross(V(0,1,0),C.fwd));C.up=cross(C.fwd,C.right);C.fov=.85f;*rangeKm=(d-1.f)*radKm(sk);C.L=nrm(V(-.6f,.3f,-.7f));
  V rdw=C.right*rd.x+C.up*rd.y+C.fwd*rd.z;
  V col=render(C,rdw,0,0);
  struct Mn{F orb,r,sp,ph;V tint;int k;};Mn mn[4];int nm=0;
  if(sk==EARTH){mn[nm++]={3.4f,.27f,.18f,1.2f,V(1,1,1),MOON};}
  if(sk==MARS){mn[nm++]={1.9f,.07f,1.1f,.5f,V(.7f,.6f,.5f),MERCURY};mn[nm++]={2.6f,.05f,.6f,2.4f,V(.7f,.6f,.5f),MERCURY};}
  if(sk==JUPITER){mn[nm++]={2.0f,.12f,.5f,.3f,V(1.2f,1.f,.5f),MOON};mn[nm++]={2.6f,.11f,.35f,2.f,V(.9f,.9f,1.f),MOON};mn[nm++]={3.4f,.17f,.22f,4.f,V(.8f,.75f,.7f),MOON};mn[nm++]={4.4f,.16f,.13f,5.5f,V(.7f,.65f,.6f),MOON};}
  if(sk==SATURN){mn[nm++]={3.6f,.15f,.16f,.9f,V(1.1f,.8f,.5f),MOON};mn[nm++]={4.4f,.07f,.1f,3.f,V(.95f,.95f,1.f),MOON};}
  if(sk==URANUS){mn[nm++]={2.6f,.07f,.3f,.2f,V(.8f,.85f,.9f),MOON};mn[nm++]={3.3f,.08f,.2f,2.f,V(.7f,.7f,.75f),MOON};}
  if(sk==NEPTUNE){mn[nm++]={2.7f,.1f,.25f,1.f,V(1.f,.9f,.9f),MOON};}
  if(sk==PLUTO){mn[nm++]={2.0f,.45f,.15f,.4f,V(.7f,.6f,.55f),MOON};}
  if(nm){F bp=dot(C.pos,rdw);F dp=bp*bp-(dot(C.pos,C.pos)-1.f);F tp=1e9f;if(dp>0&&-bp-sqrtf(dp)>0)tp=-bp-sqrtf(dp);
   for(int i=0;i<nm;i++){F th=mn[i].ph+mn[i].sp*t;V ce(mn[i].orb*cosf(th),mn[i].orb*.18f*sinf(th*.7f+i),mn[i].orb*sinf(th));bool hit;F tt;
    V mc=shadeSphere(mn[i].k,C,C.pos,rdw,t,&hit,&tt,ce,mn[i].r,t*.2f);if(hit&&tt<tp)col=mc*mn[i].tint;}}
  return col;}

 F a=rd.x/rd.z,b=rd.y/rd.z;F r2=a*a+b*b;
 if(id=="oort"){V col=stars(rd,.6f)*.7f;
  for(int l=0;l<6;l++){F zf=fmodf(l/6.f+t*.045f,1.f);F al=sinf(zf*PI);F s=6.f+60.f*powf(1.f-zf,1.4f);F px=a*s+l*5.7f,py=b*s+l*2.9f;int X=(int)floorf(px),Y=(int)floorf(py);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){int cx=X+i,cy=Y+j;F r=h3(cx,cy,l*11+1);if(r>.13f)continue;F gx=cx+.25f+.5f*h3(cx,cy,l*11+2),gy=cy+.25f+.5f*h3(cx,cy,l*11+3);
    F dx=px-gx,dy=py-gy;F rad=.08f+.28f*h3(cx,cy,l*11+4);F q2=(dx*dx+dy*dy)/(rad*rad);if(q2>1.f)continue;V n(dx/rad,dy/rad,sqrtf(1.f-q2));
    F tx=fbm(V(dx*9.f+cx,dy*9.f+cy,l),3);F lit=clampf(dot(n,nrm(V(-.6f,.5f,.6f)))*.9f+.15f);V ic=mixv(V(.55f,.7f,.85f),V(.95f,.97f,1.f),tx);
    col=mixv(col,ic*lit*.8f,al*clampf((1.f-q2)*6.f));}}
  col=col+V(1.f,.85f,.55f)*(expf(-((a+.55f)*(a+.55f)+(b-.15f)*(b-.15f))*400.f)*1.4f);return col;}
 if(id=="proxima"){F d=7.f+(26.f-7.f)*powf(1.f-clampf((tl-1.2f)/15.f),2.f);V ro(0,0,-d);V col=stars(rd,.9f);
  F bb=dot(ro,rd);F cc=dot(ro,ro)-1.f;F ds=bb*bb-cc;F tS=1e9f;
  F ang=2.5f+.03f*t;V pc(2.3f*cosf(ang),.3f,-1.4f*fabsf(sinf(ang))-.4f);F pr=.2f;V oc=ro-pc;F b2=dot(oc,rd);F c2=dot(oc,oc)-pr*pr;F d2=b2*b2-c2;F tP=1e9f;
  if(d2>0&&-b2-sqrtf(d2)>0)tP=-b2-sqrtf(d2);
  if(ds>0&&-bb-sqrtf(ds)>0){tS=-bb-sqrtf(ds);}
  F miss=sqrtf(fmaxf(dot(ro,ro)-bb*bb,0.f));F h=fmaxf(miss-1.f,0.f);
  if(tS<1e8f&&tS<tP){V pw=ro+rd*tS;F mu=clampf(dot(pw,rd*-1.f));F e;V pl=sunPlasma(rotY(pw,t*.015f),t,&e);col=V(1.f,.22f,.07f)*pl.x*(.35f+.65f*sqrtf(mu))*.9f+V(.9f,.1f,.05f)*powf(1.f-mu,3.f)*.4f;}
  else if(tP<1e8f){V pw=oc+rd*tP;V n=pw*(1.f/pr);V L=nrm(V(0,0,0)-pc);F sp,em;V al=albedo(MARS,rotY(n,t*.2f),t,&sp,&em);F df=clampf(dot(n,L)*.9f+.06f);col=al*V(1.f,.45f,.3f)*df*1.4f+V(.7f,.15f,.08f)*powf(1.f-clampf(dot(n,rd*-1.f)),3.f)*df;}
  else col=col*(1.f-clampf(expf(-h*1.6f)))+V(1.f,.2f,.06f)*(expf(-h*1.9f)*.85f)+V(.9f,.15f,.05f)*(expf(-h*.5f)*.1f);
  return col;}
 if(id=="bubble"||S.kind=="bubble"){V col=stars(rd,.85f);F sunx=-.62f,suny=.12f;F ds=sqrtf((a-sunx)*(a-sunx)+(b-suny)*(b-suny));
  col=col+V(1.f,.8f,.5f)*(expf(-ds*ds*900.f)*2.5f+expf(-ds*ds*12.f)*.22f);
  for(int i=0;i<4;i++){F w=b-(.05f+.16f*i-.3f)-.13f*sinf(a*2.3f+t*.25f+i*1.7f)-.22f*(fbm(V(a*1.4f+i*3.f,t*.05f,i),3)-.5f);
   F in=expf(-w*w*(30.f+i*10.f));V cc=i<2?V(.15f,.55f,1.f):V(.6f,.25f,.9f);col=col+cc*(in*(.25f+.5f*fbm(V(a*8.f,b*8.f+i,t*.1f),3)));}
  F side=sstep(-.2f,.5f,a);col=col+V(.05f,.02f,.12f)*side*.6f;return col;}
 if(id=="milkyway"||S.kind=="galaxy"){F sc=1.f;V col;F zo=clampf((tl-1.f)/10.f);
  col=denseStars(rd,60.f,.8f,.8f)+denseStars(rd,150.f,.85f,.9f)+denseStars(rd,380.f,.9f,1.f)+denseStars(rd,900.f,.93f,1.3f);
  F band=expf(-b*b*5.f);F n1=fbm(V(a*3.f,b*7.f,1.f),5);F core=expf(-r2*(9.f+10.f*(1.f-zo)))*(1.f+.5f*zo);
  col=col*(.5f+band*1.4f)+V(1.f,.78f,.5f)*(core*.7f)+V(1.f,.8f,.55f)*(band*n1*n1*.035f);
  F dust=sstep(.45f,.7f,fbm(V(a*4.f+2.f,b*10.f,7.f),5))*expf(-(b-.02f)*(b-.02f)*30.f);col=col*(1.f-.8f*dust);
  F bh=sstep(.55f,.8f,u);if(bh>0){F r=sqrtf(r2);F rs=.075f;F ring=expf(-powf((r-rs*1.25f)/(.014f),2.f))*(.8f+.6f*cosf(atan2f(b,a)+.5f));F halo=expf(-powf((r-rs*1.25f)/.05f,2.f))*.25f;
   col=col*(1.f-bh*sstep(rs*1.05f,rs*1.4f,r)*0.f);if(r<rs*1.05f)col=col*(1.f-bh);col=col+V(1.6f,.8f,.3f)*(ring+halo)*bh;}
  return col;}
 if(id=="andromeda"){F D=13.f-8.f*powf(clampf((tl-1.2f)/14.f),.7f);V ro(0,0,-D);V n=nrm(V(.35f,.85f,-.4f));V e1=nrm(cross(n,V(0,0,1)));V e2=cross(n,e1);
  V col=stars(rd,.8f)*.8f;F den=dot(rd,n);if(fabsf(den)>1e-3f){F tt=-dot(ro,n)/den;if(tt>0){V hp=ro+rd*tt;F x1=dot(hp,e1),y1=dot(hp,e2);F r=sqrtf(x1*x1+y1*y1);F th=atan2f(y1,x1);
    F R=1.9f;if(r<R*1.3f){F arm=.5f+.5f*cosf(2.f*(th-2.6f*logf(r+.08f))+t*.0f);arm=powf(arm,1.6f);F nz=fbm(V(x1*3.f,y1*3.f,2.f),4);
     F disc=expf(-r*1.35f)*(.55f+arm*.9f+nz*.4f);F core=expf(-r*r*7.f)*2.2f;F fall=1.f-sstep(R*.85f,R*1.3f,r);
     V cc=mixv(V(.75f,.85f,1.f),V(1.f,.8f,.55f),expf(-r*1.7f));V c2=cc*disc*fall+V(1.f,.85f,.6f)*core;
     F dust=sstep(.5f,.72f,fbm(V(x1*5.f,y1*5.f,9.f)+V(th,0,0)*0.f,4))*sstep(.2f,.6f,r)*(1.f-sstep(1.2f,1.7f,r));c2=c2*(1.f-.55f*dust*arm);
     F hii=sstep(.82f,.9f,fbm(V(x1*14.f,y1*14.f,3.f),3))*arm*sstep(.5f,1.f,r);c2=c2+V(1.f,.45f,.65f)*hii*.7f;col=col*(1.f-clampf(fall*disc*.8f))+c2;}}}
  F bbq=dot(ro,rd);F ms=sqrtf(fmaxf(dot(ro,ro)-bbq*bbq,0.f));col=col+V(.9f,.8f,.7f)*(expf(-ms*ms*.9f)*.08f);
  F cx=a+.78f*(D*.0f+1.f)*.0f;(void)cx;return col;}
 if(id=="virgo"||S.kind=="cluster"){V col=denseStars(rd,90.f,.8f,.5f);col=col+galaxyField(rd,t,.22f,.05f,2.2f,0)*.7f;col=col+V(1.f,.8f,.55f)*(expf(-r2*5.f)*.12f);return col;}
 if(id=="attractor"||S.kind=="cluster2"){V col=denseStars(rd,90.f,.8f,.4f);col=col+galaxyField(rd,t,.28f,.09f,4.f,1)*.8f;
  F ang=atan2f(b,a);F rr=sqrtf(r2);F st=powf(.5f+.5f*sinf(ang*26.f+fbm(V(ang*3.f,t*.1f,0),2)*6.f),12.f)*(1.f-sstep(0.f,.9f,rr))*sstep(.04f,.2f,rr);col=col+V(.6f,.4f,1.f)*st*.35f;
  F gl=expf(-r2*7.f);col=col+V(.95f,.45f,.8f)*gl*.28f+V(1.f,.8f,.7f)*expf(-r2*80.f)*.5f;
  F dust=sstep(.45f,.7f,fbm(V(a*2.5f,b*9.f,7.f),5))*expf(-(b+.38f)*(b+.38f)*10.f);col=col*(1.f-.85f*dust);col=col+denseStars(rd,500.f,.75f,1.f)*expf(-(b+.38f)*(b+.38f)*10.f)*2.f;return col;}
 if(id=="web"||S.kind=="web"){V col(.004f,.006f,.018f);
  for(int l=0;l<4;l++){F zf=fmodf(l/4.f+t*.02f,1.f);F al=sinf(zf*PI);F s=1.2f*expf(zf*1.9f);V p(a*s+l*5.3f,b*s+l*1.7f,l*3.3f+t*.01f);F r=ridge(p,5);F fil=powf(r,16.f)*.55f+powf(r,50.f)*1.2f;
   F nd=sstep(.5f,.75f,fbm(p*3.f+V(9,9,9),4));V fc=mixv(V(.45f,.35f,1.f),V(1.f,.75f,.45f),nd);col=col+fc*(fil*al*(.35f+nd*1.1f));
   col=col+denseStars(V(p.x,p.y,1.f)*.4f,60.f,.88f,2.5f)*al*powf(r,6.f);}
  col=col+V(.05f,.03f,.12f)*expf(-r2*1.5f);return col;}
  if(id=="unseen"){V col=stars(rd,.3f)*.35f+galaxyField(rd,t,.10f,.025f,1.f,0)*V(.6f,.8f,1.2f)*.55f;
  F cy0=-2.6f-1.2f*u;F dd=sqrtf(a*a+(b-cy0)*(b-cy0))-2.1f;
  if(dd<0){V hz=cmbCol(V(a,b,1.f)*.8f,t)*.30f;col=col*(1.f-sstep(0.f,-.25f,dd)*.8f)+hz*sstep(0.f,-.25f,dd);}
  col=col+V(1.f,.75f,.4f)*expf(-dd*dd*60.f)*.7f+V(1.f,.6f,.3f)*expf(-fmaxf(dd,0.f)*3.f)*.12f*(b<0?1.f:0.f);return col;}
 if(id=="wider")return bubbleField(rd,t,u,0);
 if(id=="multiverse")return bubbleField(rd,t,u,1);
 if(id=="dawn"){V col(.003f,.005f,.018f);F fil=powf(ridge(V(a*2.2f+3.f,b*2.2f,t*.02f),5),9.f);col=col+V(.10f,.14f,.5f)*fil*.5f+V(.05f,.07f,.22f)*fbm(V(a*1.5f,b*1.5f,2.f),4)*.25f;
  F th=.955f-.07f*u;col=col+denseStars(rd,60.f,th,1.8f)*V(.7f,.85f,1.3f)+denseStars(rd,130.f,th+.02f,1.6f)*V(.7f,.85f,1.3f)+denseStars(rd,300.f,th+.03f,1.4f)*V(.8f,.9f,1.3f);
  F gl=sstep(.2f,.9f,u);col=col+V(.4f,.6f,1.4f)*(expf(-r2*14.f)*.18f*gl);return col;}
 if(id=="firstlight"){F cl=sstep(.3f,.8f,u+.25f*(fbm(V(a*2.f,b*2.f,5.f),3)-.5f));F v=fbm(V(a*3.f,b*3.f,t*.12f),5);V pc=mixv(V(1.2f,.45f,.12f),V(1.7f,1.25f,.8f),v)*.85f;
  V cm=cmbCol(rd,t)*.5f;V col=mixv(pc,cm,cl);return col+V(1.f,.6f,.3f)*(expf(-r2*3.f)*.12f*(1.f-cl));}
 if(id=="nucleo"){V col=V(.06f,.012f,.006f)+V(1.2f,.35f,.1f)*powf(fbm(V(a*2.5f,b*2.5f,t*.2f),5),2.2f)*.55f;
  for(int l=0;l<3;l++){F s=12.f+9.f*l;F px=a*s+t*(.35f+l*.3f),py=b*s-t*(.2f+l*.15f);int X=(int)floorf(px),Y=(int)floorf(py);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){int cx=X+i,cy=Y+j;F h=h3(cx,cy,l*17+1);F ph=h*(2.f*PI);F gx=cx+.5f+.3f*sinf(t*(1.f+h)+ph),gy=cy+.5f+.3f*cosf(t*(1.3f+h)+ph*2.f);
    F dx=px-gx,dy=py-gy;F d2=dx*dx+dy*dy;bool pn=h3(cx,cy,l*17+2)<.55f;V dc=pn?V(1.6f,.8f,.25f):V(.6f,.8f,1.6f);F rr=pn?.10f:.08f;col=col+dc*(expf(-d2/(rr*rr))*(.8f+.5f*h));
    if(h>.88f){F fm=fmodf(t*.45f+h*5.f,1.f);F fl=expf(-fm*7.f);col=col+V(1.8f,1.6f,1.2f)*(expf(-d2*(6.f))*fl*1.2f);}}}
  return col;}
 if(id=="inflation"){V col(.012f,.0f,.035f);F ang=atan2f(b,a);
  for(int l=0;l<5;l++){F zf=fmodf(l/5.f+t*.28f,1.f);F al=sinf(zf*PI);al*=al;F s=1.2f*expf(zf*4.6f);F px=a*s,py=b*s;F r=ridge(V(px,py,l*3.f+t*.05f),4);F pat=powf(r,6.f)*.8f;
   F gl=fabsf(fmodf(px*1.5f+100.f,1.f)-.5f)<.02f||fabsf(fmodf(py*1.5f+100.f,1.f)-.5f)<.02f?.35f:0.f;V cc=mixv(V(.4f,.2f,1.4f),V(1.4f,1.2f,1.7f),zf);col=col+cc*((pat+gl)*al);}
  F st=powf(.5f+.5f*sinf(ang*30.f+fbm(V(ang*2.f,t*.1f,0),2)*5.f),14.f)*sstep(.03f,.2f,sqrtf(r2))*(1.f-sstep(0.f,1.f,sqrtf(r2)));col=col+V(.6f,.7f,1.6f)*st*.35f;
  return col+V(.7f,.5f,1.5f)*expf(-r2*6.f)*.18f;}
 if(id=="beginning"){F r=sqrtf(r2);F e=sstep(0.f,1.f,u);F core=expf(-r2*(70.f-58.f*e));V col=V(1.8f,1.5f,1.1f)*core*(1.2f+1.5f*e)+V(1.f,.75f,.4f)*expf(-r*(6.f-3.f*e))*.45f*u;
  F ang=atan2f(b,a);col=col+V(1.f,.8f,.5f)*(powf(.5f+.5f*sinf(ang*20.f+t*.6f),10.f)*expf(-r*2.5f)*.3f*u);col=col+stars(rd,.3f)*(.3f*(1.f-u));return col*(1.f-.5f*sstep(.9f,1.f,u));}
 if(id=="edge"||id=="outro"||S.kind=="cmb"||S.kind=="outro"){F f=id=="outro"?1.f:sstep(.05f,.6f,u*1.4f);V st=stars(rd,.5f)*(1.f-f);F sp=a*.0f;(void)sp;
  V q=rd*2.2f+V(t*.004f,0,t*.003f);F v=fbm(q,6)*.6f+fbm(q*3.f+V(7,3,1),4)*.4f;
  V pal[6]={V(.01f,.02f,.35f),V(.05f,.35f,.85f),V(.5f,.85f,.9f),V(1.f,.95f,.7f),V(1.f,.5f,.2f),V(.6f,.08f,.05f)};V cm=ramp(pal,6,sstep(.15f,.85f,v));
  F dim=id=="outro"?(1.f-.55f*sstep(0.f,.7f,u)):1.f;return st+cm*(.4f*f*dim);}
 return V(.02f,.02f,.04f);}

static V dustSpecks(V rd,F t){F a=rd.x/rd.z,b=rd.y/rd.z;F r=sqrtf(a*a+b*b);F ang=atan2f(b,a);V col;
 for(int l=0;l<2;l++){int N=140+l*110;F bf=(ang+PI)/(2.f*PI)*N;int bi=(int)floorf(bf);F fr=bf-bi;F h=h3(bi,l+11,5);F ph=fmodf(h*7.f+t*(.07f+.05f*l)*(1.f+h),1.f);F rs=.02f+ph*ph*1.9f;
  F w=expf(-powf((fr-.5f)*5.f,2.f));F rad=expf(-powf((r-rs)/(.003f+.012f*rs),2.f));col=col+V(.7f,.8f,1.f)*(w*rad*sinf(ph*PI)*(.5f+h)*.3f);}
 return col;}
// ---------- warp streaks overlay ----------
static V warpStreaks(V rd,F t,F tl,F *flash){F w=sstep(0.f,.7f,tl)*(1.f-sstep(1.6f,3.3f,tl));*flash=0;if(w<=0.001f)return V();
 F a=rd.x/rd.z,b=rd.y/rd.z;F r=sqrtf(a*a+b*b);F ang=atan2f(b,a);V col;
 for(int l=0;l<3;l++){int N=170+l*90;F bf=(ang+PI)/(2.f*PI)*N;int bi=(int)floorf(bf);F fr=bf-bi;F h=h3(bi,l,7);F ph=fmodf(h+t*(.9f+l*.5f)*(.6f+h),1.f);F rs=ph*ph*1.6f+.04f;F L=(.15f+.9f*w)*(.3f+rs);
  F ang_w=expf(-powf((fr-.5f)*(2.f+r*0.f),2.f)*28.f);F along=sstep(rs-L,rs,r)*(1.f-sstep(rs,rs+.01f,r));col=col+V(.7f,.85f,1.f)*(ang_w*along*(.6f+h)*1.2f);}
 *flash=sstep(.35f,1.1f,tl)*(1.f-sstep(1.1f,2.2f,tl))*.25f;return col*w*1.0f;}

// ---------- cockpit ----------
static const F TF=.85f;
static F ledBlink(F t,int i,F rate){return h3(i,(int)(t*rate+i),3)>.5f?1.f:.15f;}
struct ScrBox{F x0,x1,yt,yb;};
static const ScrBox SL={-1.45f,-.52f,-.30f,-.84f},SC={-.45f,.45f,-.30f,-.84f},SR={.52f,1.45f,-.30f,-.84f};

static void line(V&c,const char*s,int lim,F x,F yt,F h,V col,F px,F py,F pw,int al){F cv=textCov(s,lim,x,yt,h,px,py,pw,al);if(cv>0)c=c+col*cv;}
static V screenFx(F px,F py,int ypix,F t){return V();}

static V drawLeft(const FD&D,F px,F py,F pw,F t){const ScrBox&B=SL;V c(.01f,.035f,.05f);
 V cy(.25f,.95f,1.1f),am(1.5f,1.0f,.3f),dim(.12f,.4f,.5f);
 line(c,"ROUTE LOG",99,B.x0+.03f,B.yt-.012f,.032f,cy,px,py,pw,0);line(c,"17 KM/S",99,B.x1-.03f,B.yt-.012f,.032f,dim*1.6f,px,py,pw,2);
 if(fabsf(py-(B.yt-.052f))<.0012f)c=c+cy*.5f;
 F ry0=B.yt-.07f,pitch=.062f;F S=D.scroll;
 for(int i=(int)floorf(S)-2;i<=(int)floorf(S)+4;i++){if(i<0||i>=(int)D.route.size())continue;F yt=ry0-(i-S+2.f)*pitch;if(yt>B.yt-.06f||yt-.04f<B.yb+.10f)continue;
  bool cur=(i==D.cur);bool past=i<D.cur;F fadeA=1.f;V col=cur?am:(past?dim:cy*.75f);char b[80];snprintf(b,80,"%02d %s",i+1,D.route[i].c_str());
  if(cur){F hl=(py<yt+.006f&&py>yt-.042f&&px>B.x0+.02f&&px<B.x1-.02f)?1.f:0.f;c=c+V(.35f,.2f,.02f)*hl*.55f;}
  F hh=.034f;F mw=(B.x1-B.x0-.14f)/(strlen(b)*.5f);hh=fminf(hh,mw);line(c,b,99,B.x0+.085f,yt,hh,col*fadeA,px,py,pw,0);
  F dx=px-(B.x0+.04f),dy=py-(yt-.017f);F dd=dx*dx+dy*dy;c=c+(cur?am:col)*(expf(-dd*9000.f)*1.2f);}
 F lx=B.x0+.04f;if(fabsf(px-lx)<.0012f&&py<B.yt-.06f&&py>B.yb+.06f)c=c+dim*.9f;
 // scale bar
 F by=B.yb+.032f;line(c,"DEPTH OF TRAVEL",99,B.x0+.03f,by+.05f,.024f,dim*1.5f,px,py,pw,0);
 if(py<by&&py>by-.016f&&px>B.x0+.03f&&px<B.x1-.03f){F f=(px-(B.x0+.03f))/(B.x1-B.x0-.06f);c=c+(f<D.scaleFill?cy*.9f:dim*.35f);}
 return c;}

static V drawCenter(const FD&D,F px,F py,F pw,F t){const ScrBox&B=SC;V c(.012f,.04f,.05f);V cy(.25f,.95f,1.1f),am(1.6f,1.05f,.3f),dim(.12f,.4f,.5f),wh(1.2f,1.2f,1.2f);
 F cx=(B.x0+B.x1)*.5f;F tl=(F)D.tl;
 line(c,D.mode==1?"TIME TARGET":(D.cur==0?"STARTING POINT":"NAV TARGET"),99,B.x0+.03f,B.yt-.012f,.028f,dim*1.7f,px,py,pw,0);line(c,D.idxS.c_str(),99,B.x1-.03f,B.yt-.012f,.028f,dim*1.7f,px,py,pw,2);
 F nh=fminf(.07f,(B.x1-B.x0-.06f)/(D.name.size()*.5f));int lim=(int)(fmaxf(tl-.4f,0.f)*38.f);
 line(c,D.name.c_str(),lim,cx,B.yt-.052f,nh,am,px,py,pw,1);
 if(fabsf(py-(B.yt-.142f))<.0012f&&px>B.x0+.02f&&px<B.x1-.02f)c=c+cy*.6f;
 const char*labd[5]={"LEG DISTANCE","LEG TIME AT 17 KM/S","TOTAL FROM EARTH","TOTAL TIME","LIGHT TAKES"};const char*lab[5];for(int k=0;k<5;k++)lab[k]=D.mode==1?D.labs[k].c_str():labd[k];const string*val[5]={&D.legD,&D.legT,&D.totD,&D.totT,&D.light};
 for(int k=0;k<5;k++){F yt=B.yt-.158f-k*.066f;F t0=2.3f+k*.75f;int lm=(int)(fmaxf(tl-t0,0.f)*34.f);if(lm<=0)continue;
  line(c,lab[k],lm,B.x0+.03f,yt-.012f,.024f,cy*.9f,px,py,pw,0);
  F lw=strlen(lab[k])*.012f+.05f;F vh=fminf(.04f,(B.x1-B.x0-.06f-lw)/(val[k]->size()*.5f));
  line(c,val[k]->c_str(),lm,B.x1-.03f,yt,vh,k==2||k==3?wh:cy*1.2f,px,py,pw,2);
  if(fabsf(py-(yt-.049f))<.0007f&&px>B.x0+.03f&&px<B.x1-.03f)c=c+dim*.6f;}
 return c;}

static V drawRight(const FD&D,F px,F py,F pw,F t){const ScrBox&B=SR;V c(.01f,.035f,.05f);V cy(.25f,.95f,1.1f),am(1.6f,1.05f,.3f),dim(.12f,.4f,.5f),gr(.3f,1.3f,.5f);
 line(c,"SHIP STATUS",99,B.x0+.03f,B.yt-.012f,.032f,cy,px,py,pw,0);line(c,"ONLINE",99,B.x1-.03f,B.yt-.012f,.028f,gr*ledBlink(t,3,2.f),px,py,pw,2);
 if(fabsf(py-(B.yt-.052f))<.0012f&&px>B.x0+.02f&&px<B.x1-.02f)c=c+cy*.5f;
 line(c,D.mode==1?"CLOCK":"SPEED",99,B.x0+.03f,B.yt-.066f,.024f,dim*1.6f,px,py,pw,0);line(c,D.mode==1?"REWINDING":D.speed.c_str(),99,B.x0+.03f,B.yt-.09f,D.mode==1?.06f:.075f,am,px,py,pw,0);line(c,D.mode==1?"TIME RUNS BACKWARDS":D.speedKm.c_str(),99,B.x1-.03f,B.yt-.1f,D.mode==1?.022f:.03f,cy,px,py,pw,2);
 const char*lab[3]={"ELAPSED","DISTANCE","ARRIVAL IN"};const string*val[3]={&D.elapsed,&D.dist,&D.eta};if(D.mode==1){lab[0]="TIME SINCE BANG";lab[1]="TEMPERATURE";lab[2]="STATUS";val[0]=&D.tstr;val[1]=&D.kstr;val[2]=&D.stat;}
 for(int k=0;k<3;k++){F yt=B.yt-.19f-k*.07f;line(c,lab[k],99,B.x0+.03f,yt-.01f,.024f,dim*1.6f,px,py,pw,0);F lw=strlen(lab[k])*.012f+.05f;F vh=fminf(.036f,(B.x1-B.x0-.06f-lw)/(val[k]->size()*.5f));
  line(c,val[k]->c_str(),99,B.x1-.03f,yt,vh,k==2?am:cy*1.2f,px,py,pw,2);}
 const char*gl[3]={"PWR","SHD","NAV"};for(int k=0;k<3;k++){F yy=B.yt-.41f-k*.036f;line(c,gl[k],99,B.x0+.03f,yy+.012f,.022f,dim*1.7f,px,py,pw,0);
  if(py<yy+.003f&&py>yy-.01f&&px>B.x0+.1f&&px<B.x1-.03f){F f=(px-(B.x0+.1f))/(B.x1-B.x0-.13f);F lv=.72f+.2f*sinf(t*(.7f+k*.4f)+k*2.f)+.05f*h3((int)(t*8),k,1);c=c+(f<lv?cy*.9f:dim*.3f);}}
 (void)0;return c;}

struct Cp{V col;bool window;};
static V cockpit(const FD&D,F X,F Y,F pw,F t,int ypix,int xpix,bool*window){*window=false;V col;
 if(Y<-.2f){ // console
  V base=mixv(V(.012f,.014f,.02f),V(.03f,.034f,.045f),clampf((Y+.85f)/.65f));F pan=sinf(X*40.f)*sinf(Y*40.f);base=base*(1.f+.15f*(pan>.98f?1.f:0.f));
  base=base+D.amb*.05f*clampf(1.f-(-Y-.2f)*2.f);col=base;
  if(Y>-.22f)col=V(.55f,.7f,.9f)*(.5f+.4f*ledBlink(t,1,.4f))*.7f+D.amb*.3f; // light lip
  // LED row
  if(Y<-.235f&&Y>-.29f){F gx=fmodf(X+3.f,.055f);int gi=(int)floorf((X+3.f)/.055f);F dx=gx-.0275f,dy=Y+.2625f;F d2=dx*dx+dy*dy;if(d2<.0095f*.0095f){int cc=h3(gi,1,1)*3;V lc=cc==0?V(.2f,1.2f,.4f):cc==1?V(1.4f,.9f,.2f):V(.3f,.9f,1.4f);col=lc*(.25f+1.4f*ledBlink(t,gi,.6f+h3(gi,2,2)));}}
  const ScrBox*B[3]={&SL,&SC,&SR};
  for(int i=0;i<3;i++){const ScrBox&b=*B[i];F bz=.012f;
   if(X>b.x0-bz&&X<b.x1+bz&&Y<b.yt+bz&&Y>b.yb-bz){
    if(X>b.x0&&X<b.x1&&Y<b.yt&&Y>b.yb){V sc=i==0?drawLeft(D,X,Y,pw,t):i==1?drawCenter(D,X,Y,pw,t):drawRight(D,X,Y,pw,t);
     F scan=.9f+.1f*sinf(ypix*3.14159f);F fl=.97f+.03f*sinf(t*37.f+i);sc=sc*(scan*fl*1.25f);
     F ex=fminf(X-b.x0,b.x1-X),ey=fminf(b.yt-Y,Y-b.yb);F ed=fminf(ex,ey);sc=sc*(.75f+.25f*sstep(0.f,.04f,ed));col=sc;}
    else col=V(.004f,.005f,.008f)+V(.2f,.55f,.7f)*.07f*(fabsf(X-(b.x0+b.x1)*.5f)<(b.x1-b.x0)*.5f+bz*.5f?1.f:0.f);}
   F glow=expf(-powf(fmaxf(fmaxf(b.x0-X,X-b.x1),fmaxf(fmaxf(Y-b.yt,b.yb-Y),0.f)),2.f)*900.f);col=col+V(.01f,.05f,.07f)*glow*.8f;}
  return col;}
 // open canopy window with slim frame
 F ax=fabsf(X);F xin=1.30f-.17f*Y;F ytop=.74f-.05f*X*X;
 if(ax<xin&&Y<ytop){*window=true;F dbd=fminf(xin-ax,ytop-Y);return V(.2f,.55f,.8f)*expf(-dbd*90.f)*.25f;}
 F sdx=ax-xin;
 if(Y>=ytop&&ax<xin+.3f){F dy=Y-ytop;V cc=mixv(V(.05f,.055f,.07f),V(.02f,.022f,.03f),clampf(dy*6.f));if(dy<.012f)cc=cc+V(.35f,.65f,.9f)*.8f;
  F gx=fmodf(X+4.f,.07f),gy=fmodf(Y+4.f,.05f);int gi=(int)floorf((X+4.f)/.07f);
  if(dy>.03f){F dx2=gx-.035f,dy2=gy-.025f;if(dx2*dx2+dy2*dy2<.0001f)cc=cc+V(.9f,.5f,.2f)*(.1f+.45f*ledBlink(t,gi,.5f));}
  return cc+D.amb*.1f;}
 if(sdx<.07f){F q=sdx/.07f;V cc=mixv(V(.09f,.1f,.12f),V(.03f,.032f,.04f),q);if(q<.08f)cc=cc+V(.4f,.7f,1.f)*.6f;F seam=fabsf(fmodf(Y+9.f,.22f)-.11f)<.004f?.5f:1.f;return cc*seam+D.amb*.1f;}
 {F u=ax-xin-.07f;V cc=mixv(V(.03f,.034f,.044f),V(.012f,.014f,.02f),clampf(u*3.f));F seam=fabsf(fmodf(u*8.f+Y*1.5f+20.f,1.f)-.5f)<.02f?.5f:1.f;
  F strip=expf(-powf((Y-.25f-u*.4f)*20.f,2.f));return cc*seam+D.amb*.05f+V(.35f,.7f,1.f)*strip*(.4f+.4f*sinf(u*10.f-t*2.f))*.5f;}}

int main(int argc,char**argv){
 MWK=.22f;int W=atoi(argv[1]),H=atoi(argv[2]);int FPS=atoi(argv[3]);
 {FILE*f=fopen(argv[4],"r");char line[2048];while(fgets(line,2048,f)){string s=line;while(!s.empty()&&(s.back()=='\n'||s.back()=='\r'))s.pop_back();vector<string> p;size_t a=0;while(true){size_t b=s.find('|',a);if(b==string::npos){p.push_back(s.substr(a));break;}p.push_back(s.substr(a,b-a));a=b+1;}
   if(p.size()<15)continue;Stop S;S.id=p[0];S.kind=p[1];S.t0=atof(p[2].c_str());S.t1=atof(p[3].c_str());S.name=p[4];S.legDist=p[5];S.legTime=p[6];S.totDist=p[7];S.totTime=p[8];S.lightTime=p[9];S.legM=atof(p[10].c_str());S.totM=atof(p[11].c_str());S.legS=atof(p[12].c_str());S.totS=atof(p[13].c_str());S.idx=atoi(p[14].c_str());if(p.size()>=23){S.mode=atoi(p[15].c_str());for(int k=0;k<5;k++)S.lab[k]=p[16+k];S.tsec=atof(p[21].c_str());S.tempK=atof(p[22].c_str());}ST.push_back(S);}fclose(f);}
 {FILE*f=fopen(argv[5],"rb");if(!f||fread(ATL,1,448*336,f)!=448*336){fprintf(stderr,"atlas?\n");return 1;}fclose(f);}
 double T0=argc>6?atof(argv[6]):0,T1=argc>7?atof(argv[7]):ST.back().t1;double step=argc>8?atof(argv[8]):1.0/FPS;
 vector<unsigned char> img((size_t)W*H*3);int nth=max(1u,thread::hardware_concurrency());F aspect=(F)W/H;const F pwX=2.f*TF*aspect/W;
 vector<string> route;for(auto&s:ST)route.push_back(s.name);int NS=ST.size();double maxM=ST.back().totM;
 for(double tt=T0;tt<T1-1e-9;tt+=step){
  int ci=0;for(int i=0;i<NS;i++)if(tt>=ST[i].t0-1e-9&&tt<ST[i].t1)ci=i;if(tt>=ST[NS-1].t1)ci=NS-1;const Stop&S=ST[ci];int pi=ci>0?ci-1:0;
  FD D;D.cur=ci;D.prev=pi;D.tl=tt-S.t0;D.dur=S.t1-S.t0;D.u=(F)(D.tl/D.dur);D.t=(F)tt;D.route=route;
  F sw=sstep(0.f,1.8f,(F)D.tl);D.scroll=ci>0?pi+(ci-pi)*sw:0.f;
  D.name=S.name;D.legD=S.legDist;D.legT=S.legTime;D.totD=S.totDist;D.totT=S.totTime;D.light=S.lightTime;
  char b[64];snprintf(b,64,"%02d/%02d",ci+1,NS);D.idxS=b;
  F x=clampf((F)(D.tl/(D.dur-1.2)));F p=ci==0?0.f:1.f-powf(1.f-x,3.f);D.p=p;double prevM=ci>0?ST[pi].totM:S.totM,prevS=ci>0?ST[pi].totS:S.totS;
  double m=prevM+(S.totM-prevM)*p,sec=prevS+(S.totS-prevS)*p;D.elapsed=fmtTime(sec);D.dist=fmtDist(m);
  D.eta=ci==0?string(S.totM==0?"STANDBY":"CRUISING"):(p>.999f?string("ARRIVED"):fmtTime((S.totS-sec)));
  F ig=(ci==0&&S.totM==0)?sstep((F)(S.t1-S.t0-6.),(F)(S.t1-S.t0),(F)D.tl):1.f;snprintf(b,64,"%.0f KM/S",17.f*ig);D.speed=b;snprintf(b,64,"%s KM/H",commas(61200.*ig,0).c_str());D.speedKm=b;
  D.scaleFill=clampf(log10f((F)fmax(m,1e6)/1e6f)/log10f((F)(maxM/1e6)));
  D.sphere=sphereK(S.id)>=0;D.mode=S.mode;for(int k=0;k<5;k++)D.labs.push_back(S.lab[k]);
  if(S.id=="multiverse"){D.dist=D.elapsed=D.eta="UNKNOWN";}
  if(S.mode==1){bool pm=ci>0&&ST[pi].mode==1;double pT=pm?ST[pi].tsec:4.35e17,pK=pm?ST[pi].tempK:2.725;double lt=pow(10.,log10(pT)+(log10(S.tsec)-log10(pT))*p),lk=pow(10.,log10(pK)+(log10(S.tempK)-log10(pK))*p);
   bool unk=S.id=="beginning"&&p>.97;D.tstr=unk?string("UNKNOWN"):fmtClock(lt);D.kstr=unk?string("UNKNOWN"):fmtKelvin(lk);D.stat=p>.999f?"ARRIVED":"REWINDING";}
  // outside geometry for the window
  F pitch=.265f;F cp=cosf(pitch),sp=sinf(pitch);F sway=.012f*sinf((F)tt*.27f),swy=.008f*sinf((F)tt*.19f+1.f);
  auto outRay=[&](F X,F Y){V r=nrm(V(X,Y,1.f));F y2=r.y*cp-r.z*sp,z2=r.y*sp+r.z*cp;return nrm(V(r.x+sway,y2+swy,z2));};
  bool usePrev=ci>0&&D.tl<1.25;
  auto outCol=[&](V q,F*rk,F*fl)->V{V c;F rg;
   if(usePrev)c=outsideScene(ST[pi],(F)(ST[pi].t1-ST[pi].t0+D.tl),(F)tt,q,&rg);else c=outsideScene(S,(F)D.tl,(F)tt,q,&rg);
   *fl=0;V ws;if(ci>0){ws=warpStreaks(q,(F)tt,(F)D.tl,fl);}
   F cut=clampf(ws.x*.6f+ws.y*.6f+ws.z*.6f);c=c*(1.f-.9f*cut)+ws+dustSpecks(q,(F)tt)*(1.f-cut);*rk=rg;return c;};
  // ambient light from the window colour + range readout
  {F xs[5]={-.5f,0.f,.5f,0.f,.3f},ys[5]={.1f,.2f,.1f,0.f,.4f};V a;F rk=-1,fl;for(int i=0;i<5;i++){F r2;F f2;V c=outCol(outRay(xs[i],ys[i]),&r2,&f2);a=a+c*.2f;if(i==1)rk=r2;}
   D.amb=a*V(1,1,1);D.rangeS=rk>0?"RANGE  "+fmtDist(rk*1000.0):string();D.tgt="TARGET LOCK  "+S.name;}
  F rk0=-1;
  auto row=[&](int y0,int y1){for(int y=y0;y<y1;y++)for(int xq=0;xq<W;xq++){
    F X=((xq+.5f)/W*2.f-1.f)*aspect*TF,Y=(1.f-(y+.5f)/H*2.f)*TF;bool win;V col=cockpit(D,X,Y,pwX,(F)tt,y,xq,&win);
    if(win){F rk,fl;V q=outRay(X,Y);V c=outCol(q,&rk,&fl);
     // HUD
     F cvv=0;F ccx=0,ccy=tanf(pitch);F rr=sqrtf(X*X+(Y-ccy)*(Y-ccy));if(D.sphere||true){cvv+=expf(-powf((rr-.30f)*260.f,2.f))*.0f;}
     {F bx0=-1.12f,bx1=1.12f,by0=-.12f,by1=.66f,L=.08f,th=.004f;auto cn=[&](F cx,F cy,F sx2,F sy2){F dx=(X-cx)*sx2,dy=(Y-cy)*sy2;if(dx>-th&&dx<L&&dy>-th&&dy<th)cvv+=1.f;if(dy>-th&&dy<L&&dx>-th&&dx<th)cvv+=1.f;};
      cn(bx0,by1,1,-1);cn(bx1,by1,-1,-1);cn(bx0,by0,1,1);cn(bx1,by0,-1,1);}
     {F dxr=fabsf(X-ccx),dyr=fabsf(Y-ccy);if(D.sphere&&D.tl>2.5){if(fabsf(rr-.045f)<.002f)cvv+=.7f;if((dxr<.0015f&&dyr>.06f&&dyr<.09f)||(dyr<.0015f&&dxr>.06f&&dxr<.09f))cvv+=.7f;}}
     V hud(.3f,1.f,1.1f);col=col+c+hud*(cvv*.6f);
     F tc=0;tc+=textCov(D.tgt.c_str(),(int)(fmaxf((F)D.tl-.3f,0.f)*40.f),-1.08f,.625f,.04f,X,Y,pwX,0);
     if(!D.rangeS.empty())tc+=textCov(D.rangeS.c_str(),999,-1.08f,.575f,.032f,X,Y,pwX,0);
     col=col+V(.3f,1.f,1.1f)*(tc*.9f);
     if(fl>0)col=col+V(.6f,.8f,1.f)*fl;
     // glass: faint diagonal sheen
     F sh=sstep(.0f,.02f,.5f-fabsf(X*.6f+Y-.25f-.0f*X))*0.f;col=col+V(.5f,.6f,.8f)*sh*.02f;}
    F vx=(xq+.5f)/W*2.f-1.f,vy=(y+.5f)/H*2.f-1.f;F vg=1.f-.3f*(vx*vx*.6f+vy*vy);col=col*vg;
    col=tonemap(col);F gr=(h3(xq,y,(int)(tt*30))-.5f)*.022f;col=col+V(gr,gr,gr);
    F fi=clampf((F)tt/.9f);col=col*fi;
    unsigned char*px=&img[((size_t)y*W+xq)*3];px[0]=(unsigned char)(clampf(col.x)*255.f+.5f);px[1]=(unsigned char)(clampf(col.y)*255.f+.5f);px[2]=(unsigned char)(clampf(col.z)*255.f+.5f);}};
  (void)rk0;
  vector<thread> th;for(int i=0;i<nth;i++)th.emplace_back(row,H*i/nth,H*(i+1)/nth);for(auto&t:th)t.join();
  fwrite(img.data(),1,img.size(),stdout);fflush(stdout);
 }
 return 0;}
