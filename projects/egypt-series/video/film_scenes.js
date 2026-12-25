// ===== EP01 scenes: everything drawn in the "illustrated civilization" ink style =====
const L=TIM.lines,TOTAL=TIM.total,LS=id=>L[id-1];
const W=1920,H=1080;
const clampv=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const sm=t=>{t=clampv(t);return t*t*(3-2*t)};
const pop=(t,t0,d=.4)=>clampv((t-t0)/d);
const SERIF='"NotoDevaSerif", FreeSerif, serif', SANS='"NotoDeva", FreeSans, sans-serif';
const P={gold:'#f0c25a',turq:'#58b9a9',red:'#cf4a37',lapis:'#4a78bd',white:'#faf6ee',ink:'#151117',sand:'#e2b66d',sandD:'#c48f4a',sandS:'#9d6b34',nile:'#3f93a6',nile2:'#79c0cc',night:'#1d2748',night2:'#2c3868',green:'#5a9a4c',paper:'#faf6ee'};
const SH='rgba(21,17,23,.28)';
// ---------- generic ink-style primitives ----------
function lum(hex){if(!/^#/.test(hex))return .5;let h=hex.slice(1);if(h.length===3)h=h.split('').map(c=>c+c).join('');const r=parseInt(h.slice(0,2),16),g_=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return (.299*r+.587*g_+.114*b)/255;}
function txt(s,x,y,size,col,al='center',wt=800,font=SANS,outline){g.save();g.font=`${wt} ${size}px ${font}`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';
 const ol=outline!==undefined?outline:(lum(col)>.55);
 if(ol){g.strokeStyle=ink;g.lineWidth=Math.max(4,size*.16);g.strokeText(s,x,y);}
 g.fillStyle=col;g.fillText(s,x,y);g.restore();}
function wob(x,y,w,h,j=3){return [[x+j,y],[x+w-j*.5,y+j*.6],[x+w,y+h-j],[x+j*.4,y+h]];}
function polyPath(pts,r=10){const p=new Path2D();const n=pts.length;for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c2=pts[(i+1)%n];const v1=[a[0]-b[0],a[1]-b[1]],v2=[c2[0]-b[0],c2[1]-b[1]];const l1=Math.hypot(...v1),l2=Math.hypot(...v2);const rr_=Math.min(r,l1/2,l2/2);const p1=[b[0]+v1[0]/l1*rr_,b[1]+v1[1]/l1*rr_],p2=[b[0]+v2[0]/l2*rr_,b[1]+v2[1]/l2*rr_];i?p.lineTo(...p1):p.moveTo(...p1);p.quadraticCurveTo(b[0],b[1],...p2);}p.closePath();return p;}
function card(x,y,w,h,fill=P.paper,a=1,lw=4){g.save();g.globalAlpha*=a;const pts=wob(x,y,w,h,4);g.save();g.translate(7,8);paint(polyPath(pts,14),SH,null);g.restore();paint(polyPath(pts,14),fill,ink,lw);g.restore();}
function tag(s,x,y,size,bg,fg,al='center',a=1){g.save();g.font=`800 ${size}px ${SANS}`;const tw=g.measureText(s).width;const w=tw+size*1.2,h=size*1.62;const x0=al==='center'?x-w/2:al==='left'?x:x-w;const sc=.86+.14*a;g.globalAlpha*=a;g.translate(x0+w/2,y);g.scale(sc,sc);g.translate(-(x0+w/2),-y);
 const pts=wob(x0,y-h/2,w,h,3);g.save();g.translate(5,6);paint(polyPath(pts,12),SH,null);g.restore();paint(polyPath(pts,12),bg,ink,3.4);
 g.font=`800 ${size}px ${SANS}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.fillText(s,x0+w/2,y+size*.04);g.restore();}
function bigNum(s,x,y,size,col,a=1,sub=''){g.save();g.globalAlpha*=a;txt(s,x,y,size,col,'center',900,SERIF);if(sub)txt(sub,x,y+size*.78,size*.34,ink,'center',800,SANS,false);g.restore();}
function inkLine(d,w=3.2,c2=ink){draw(d,null,c2,w);}
function ground(y,fill,amp=14,seed=1,k=.006,w=3.4){const p=new Path2D();p.moveTo(-10,H+10);for(let x=-10;x<=W+10;x+=16)p.lineTo(x,y+Math.sin(x*k+seed)*amp+Math.sin(x*k*2.3+seed*1.7)*amp*.4);p.lineTo(W+10,H+10);p.closePath();paint(p,fill,ink,w);}
function skyFlat(a,b){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W,H);g.save();g.globalAlpha=.10;g.drawImage(paper,0,0,W,H);g.restore();}
function sunDisc(x,y,r,col=sun){g.save();for(let i=0;i<14;i++){const a=i/14*TAU;pen(`M${x+Math.cos(a)*(r+10)} ${y+Math.sin(a)*(r+10)} L${x+Math.cos(a)*(r+34)} ${y+Math.sin(a)*(r+34)}`,ink,3);}oval(x,y,r,r,col,ink,3.4);oval(x-r*.3,y-r*.32,r*.3,r*.2,'#fff6c2aa');g.restore();}
function starsInk(t,n=60,seed=3){const r=createRng(seed);for(let i=0;i<n;i++){const x=r()*W,y=r()*H*.55,k=.2+r()*.32;gleam(x,y,k*(.65+.35*Math.sin(t*2+i)));}}
function moon(x,y,r){oval(x,y,r,r,'#f6efd2',ink,3.2);oval(x+r*.3,y-r*.15,r*.8,r*.8,'#1d2748');oval(x,y,r,r,null,ink,3.2);}
function pyr(cx,by,w,h,o={}){const L_=cx-w/2,R_=cx+w/2,T=by-h,M=cx+w*.08;
 draw(`M${L_} ${by} L${cx} ${T} L${M} ${by}Z`,o.l||P.sand,ink,3.6);draw(`M${cx} ${T} L${R_} ${by} L${M} ${by}Z`,o.r||P.sandD,ink,3.6);
 const n=o.lines||10;for(let i=1;i<n;i++){const y=by-h*i/n,u=i/n;const xl=L_+(cx-L_)*u,xm=M+(cx-M)*u,xr=R_+(cx-R_)*u;pen(`M${xl} ${y} L${xm} ${y}`,o.c||'#6a4623',1.3);pen(`M${xm} ${y} L${xr} ${y}`,o.c||'#5a3a1c',1.3);}
 g.save();g.beginPath();g.moveTo(cx,T);g.lineTo(R_,by);g.lineTo(M,by);g.closePath();g.clip();for(let k=-h;k<w;k+=15){pen(`M${cx+k} ${by} L${cx+k+h*.55} ${T}`,'#5a3a1c55',1.4);}g.restore();
 if(o.shine){g.save();g.globalAlpha=o.shine;flat(`M${cx} ${T+3} L${cx-w*.09} ${T+h*.17} L${cx+w*.05} ${T+h*.17}Z M${L_+w*.12} ${by-h*.24} L${cx-w*.05} ${T+h*.3} L${cx-w*.01} ${by-h*.1}Z`,'#fffaf0');g.restore();}
}
function tower(x,by,h,w=70){const tiers=5;for(let i=0;i<tiers;i++){const y0=by-h*i/tiers,y1=by-h*(i+1)/tiers,w0=w*(1-i*.14),w1=w*(1-(i+1)*.14);draw(`M${x-w0/2} ${y0} L${x-w1/2} ${y1} L${x+w1/2} ${y1} L${x+w0/2} ${y0}Z`,['#b9472f','#c4573a','#cf6a45','#d98255','#e49a68'][i],ink,3);draw(`M${x-w1/2-5} ${y1-5} H${x+w1/2+5} V${y1+3} H${x-w1/2-5}Z`,'#8a3a28',ink,2);}oval(x,by-h-4,w*.17,w*.14,'#e8b488',ink,2.6);}
function nile(y,h,t){draw(`M-10 ${y} H${W+10} V${H+10} H-10Z`,P.nile,ink,3.6);for(let r=0;r<4;r++){let d=`M-10 ${y+h*.2+r*h*.2}`;for(let x=0;x<=W+10;x+=40)d+=` q10 ${(r%2?-6:6)} 20 0 t20 0`;g.save();g.translate(Math.sin(t*1.2+r)*14,0);pen(d,'#d9f0f0',2.4);g.restore();}}
function ufo(x,y,s,t){group(x,y+Math.sin(t*3)*6,s,0,()=>{oval(0,-14,42,34,'#9fd6f0',ink,3);oval(0,0,95,26,'#b5bfcc',ink,3.4);oval(-30,-6,40,8,'#e7ecf3');for(let i=-2;i<=2;i++)oval(i*34,8,6.5,6.5,sun,ink,1.8);});}
function crossX(x,y,s,a=1){if(a<=0)return;g.save();g.globalAlpha*=a;g.lineCap='round';g.strokeStyle=ink;g.lineWidth=26;g.beginPath();g.moveTo(x-s,y-s);g.lineTo(x+s,y+s);g.moveTo(x+s,y-s);g.lineTo(x-s,y+s);g.stroke();g.strokeStyle=P.red;g.lineWidth=17;g.stroke();g.restore();}
function tick(x,y,s,col=P.green){g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=22;g.beginPath();g.moveTo(x-s,y);g.lineTo(x-s*.25,y+s*.75);g.lineTo(x+s,y-s*.7);g.stroke();g.strokeStyle=col;g.lineWidth=13;g.stroke();g.restore();}
function glyph(k,x,y,s){group(x,y,s,0,()=>{if(k==0){oval(0,0,13,8,null,ink,2.4);oval(0,0,4,4,ink);pen('M-13 0 q-6 6 -10 14 M0 8 q0 12 6 16',ink,2.4);}
 else if(k==1){pen('M-10 -14 q-2 14 10 20 M10 -14 q2 14 -10 20',ink,2.6);pen('M0 6 V20',ink,2.6);}
 else if(k==2){pen('M-14 -6 q7 -9 14 0 t14 0 M-14 6 q7 -9 14 0 t14 0',ink,2.6);}
 else if(k==3){pen('M0 -16 V16 M-9 -8 H9 M-6 16 H6',ink,3);}
 else {pen('M-6 16 q-6 -20 6 -30 q10 10 6 30',ink,2.6);}});}
function papyrus(cx,cy,w,h,open=1,reveal=1,glow=0){const ww=w*clampv(open);g.save();g.translate(cx,cy);
 if(glow){oval(0,0,w*.7,h*1.2,'#f3c44133',null);}
 draw(`M${-ww/2} ${-h/2} Q0 ${-h/2-8} ${ww/2} ${-h/2} L${ww/2+4} ${h/2} Q0 ${h/2+8} ${-ww/2-4} ${h/2}Z`,'#efdba2',ink,3.4);
 flat(`M${-ww/2} ${h/2-22} Q0 ${h/2-14} ${ww/2} ${h/2-22} L${ww/2+4} ${h/2} Q0 ${h/2+8} ${-ww/2-4} ${h/2}Z`,'#d9be7e');
 oval(-ww/2,0,15,h/2+8,'#d9be7e',ink,3);oval(ww/2,0,15,h/2+8,'#d9be7e',ink,3);oval(-ww/2,0,6,h/2-6,'#b79a5c',ink,1.6);oval(ww/2,0,6,h/2-6,'#b79a5c',ink,1.6);
 const cols=Math.floor((ww-70)/52),rows=Math.max(1,Math.floor((h-40)/46));const r=createRng(5);
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){if((i*cols+j)/(rows*cols)>reveal)break;glyph(Math.floor(r()*5),-ww/2+55+j*52,-h/2+34+i*46,.9);}
 g.restore();}
function palmInk(x,y,s,t){group(x,y,s,0,()=>{draw('M-7 0 Q-3 -60 -8 -130 L6 -130 Q10 -60 8 0Z','#a56c48',ink,3);for(let i=0;i<7;i++){const a=(i-3)*.5+Math.sin(t*1.5+i)*.03;group(0,-130,1,a,()=>{draw('M0 0 Q40 -30 95 10 Q50 -2 0 10Z','#5a9a4c',ink,3);pen('M0 5 Q45 -12 90 8',ink,1.4);});}});}
function lamp(x,y,s,t){group(x,y,s,0,()=>{draw('M-30 0 Q-34 -28 0 -36 Q34 -28 30 0Z','#c98a46',ink,3);draw('M-12 -36 L-8 -52 L8 -52 L12 -36Z','#a8672f',ink,2.6);const f=1+Math.sin(t*9)*.07;group(0,-70,f,0,()=>{draw('M0 -26 Q16 -4 0 12 Q-16 -4 0 -26Z','#f3a63a',ink,2.4);draw('M0 -12 Q8 0 0 8 Q-8 0 0 -12Z','#fff0a0',null);});});}
function truck(x,y,s){group(x,y,s,0,()=>{draw('M-110 -60 H20 V10 H-110Z','#cf4a37',ink,3.4);draw('M20 -42 H70 L92 -10 V10 H20Z','#e9e1cf',ink,3.4);draw('M30 -34 H62 L78 -12 H30Z','#9fd6f0',ink,2.4);oval(-70,14,20,20,'#222',ink,3);oval(52,14,20,20,'#222',ink,3);oval(-70,14,8,8,'#ccc');oval(52,14,8,8,'#ccc');});}
function hut(x,y,s,fill='#c9985a'){group(x,y,s,0,()=>{draw('M-70 0 V-90 H70 V0Z',fill,ink,3.4);draw('M-78 -90 L-62 -112 H62 L78 -90Z','#a8764a',ink,3);draw('M-14 0 V-52 Q0 -64 14 -52 V0Z','#3a2314',ink,2.6);pen('M-60 -60 H-34 M34 -60 H60',ink,2);});}
function quarry(x,y,s){group(x,y,s,0,()=>{draw('M-200 0 L-150 -120 L-60 -150 L40 -110 L120 -140 L210 0Z','#d9cfb4',ink,3.6);flat('M40 -110 L120 -140 L210 0 L60 0Z','#bfb394');for(let i=0;i<7;i++){const bx=-120+i*44,by=-70+(i%3)*26;draw(`M${bx} ${by} h38 v30 h-38Z`,'#f8f1de',ink,2.6);}draw('M-210 0 H230 V12 H-210Z','#a07a45',ink,3);});}
function loafs(x,y,k){for(let i=0;i<k;i++)oval(x+i*16,y-(i%2)*8,14,9,'#d98d45',ink,2.2);}
function ovenInk(x,y,s,t){group(x,y,s,0,()=>{draw('M-70 0 Q-66 -70 0 -76 Q66 -70 70 0Z','#c98a46',ink,3.4);flat('M-60 -10 Q-56 -52 -10 -64 Q-40 -36 -34 -10Z','#e2a45f');draw('M-22 0 Q-22 -26 0 -30 Q22 -26 22 0Z','#3a1d10',ink,2.6);draw('M-10 0 Q-10 -14 0 -16 Q10 -14 10 0Z','#f3a63a',null);for(let p=0;p<4;p++){const ph=(t*.45+p*.25)%1;g.save();g.globalAlpha=(1-ph)*.85;oval(Math.sin(ph*6+p)*10,-90-ph*110,12+ph*20,12+ph*20,'#f1efe6',ink,2);g.restore();}});}
function peopleRow(n,x,y,gap,k,t){for(let i=0;i<n;i++){oval(x+i*gap,y,13*k,13*k,'#a56c48',ink,2);draw(`M${x+i*gap-12*k} ${y+14*k} h${24*k} v${44*k} h${-24*k}Z`,'#faf6ee',ink,2);}}
// ---------- characters (full body, feet on y) ----------
function legsFor(m){const col=skin;draw('M-72 776 L-66 990 L-24 990 L-18 776Z',col,ink,3.4);draw('M18 776 L24 990 L66 990 L72 776Z',col,ink,3.4);flat('M-40 790 L-36 985 L-24 985 L-20 790Z',shade);flat('M40 790 L44 985 L56 985 L58 790Z',shade);
 draw('M-78 986 L-20 986 L-12 1014 L-88 1014Z','#c9a24a',ink,3);draw('M20 986 L78 986 L88 1014 L12 1014Z','#c9a24a',ink,3);}
function drawChar(x,feetY,k,kind,t,o={}){const m={look:o.look??Math.sin(t*.6)*.6,blink:(t+(o.ph||0))%3.1>1.45&&(t+(o.ph||0))%3.1<1.58,brow:o.brow||0,tilt:Math.sin(t*1.3+(o.ph||0))*.012,speak:o.speak||0,arm:0,purple:false,kind};
 group(x,feetY-1014*k,k,0,()=>{stretch(.85,1,()=>{legsFor(m);chief(m);});});}
// ---------- captions ----------
function sentenceCaps(){const out=[];for(const ln of L){const parts=ln.text.match(/[^।?!]+[।?!]?/g).map(s=>s.trim()).filter(Boolean);const tot=parts.reduce((a,p)=>a+p.length,0);let t0=ln.start;for(const p of parts){const d=(ln.end-ln.start)*p.length/tot;out.push({s:t0,e:t0+d,text:p});t0+=d;}}return out;}
const CAPS=sentenceCaps();
function wrapText(s,maxW,size){g.font=`800 ${size}px ${SANS}`;const words=s.split(' ');const lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(g.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t;}if(cur)lines.push(cur);return lines;}
function drawCaption(t){const cap=CAPS.find(k=>t>=k.s&&t<k.e+.12);if(!cap)return;const a=clampv((t-cap.s)/.16)*clampv((cap.e+.12-t)/.16);const size=48;const ls=wrapText(cap.text,1500,size);const lh=size*1.42;const h=ls.length*lh+34;const y0=H-52-h;
 g.save();g.globalAlpha=a;card(150,y0,1620,h,'#faf6ee',1,4);ls.forEach((l,i)=>{g.font=`800 ${size}px ${SANS}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;g.fillText(l,W/2,y0+17+lh*(i+.5));});g.restore();}
// ---------- SCENES ----------
function sceneTitle(t){skyFlat('#232f58','#4a5a96');starsInk(t,80);ground(H*.80,'#2a3566',16,1);pyr(W*.5,H*.80,620,420,{l:'#4b5a96',r:'#34416f',c:'#1b2448'});ground(H*.90,'#1d2650',12,3);
 const a=pop(t,.2,1);g.save();g.globalAlpha=a;txt('पिरामिड बनाने वाले की डायरी',W/2,H*.30,104,P.white,'center',900,SERIF);tag('भाग 1  ·  मिस्र की सच्ची कहानियाँ',W/2,H*.30+120,46,P.gold,ink,'center',1);g.restore();}
function sceneHook(t){skyFlat('#18224a','#394a86');starsInk(t,70);moon(W*.86,150,62);ground(H*.80,'#2a3566',16,1);pyr(W*.80,H*.80,560,380,{l:'#4b5a96',r:'#34416f',c:'#1b2448'});ground(H*.92,'#1d2650',12,3);
 // warm lamp glow
 g.save();const gr=g.createRadialGradient(560,700,40,560,700,560);gr.addColorStop(0,'rgba(243,196,65,.38)');gr.addColorStop(1,'rgba(243,196,65,0)');g.fillStyle=gr;g.fillRect(0,0,1200,H);g.restore();
 drawChar(480,H+20,.82,'scribe',t,{look:1});
 lamp(930,H*.86,1.2,t);
 const H4=t>=LS(4).start;
 if(!H4&&t>=LS(1).start+1.8)tag('4,500 साल पहले',W*.64,170,54,P.gold,ink,'center',pop(t,LS(1).start+1.8));
 if(!H4&&t>=LS(1).start+4.2)tag('नाम: मेरेर',W*.64,265,50,P.lapis,'#fff','center',pop(t,LS(1).start+4.2));
 if(!H4&&t>=LS(1).start+6.2)tag('काम: पत्थर ढोना',W*.64,360,50,P.turq,ink,'center',pop(t,LS(1).start+6.2));
 if(!H4&&t>=LS(2).start)tag('दुनिया के सबसे पुराने लिखे पन्ने',W*.64,480,48,P.white,ink,'center',pop(t,LS(2).start));
 if(!H4&&t>=LS(3).start){const u=t-LS(3).start;card(W*.52,530,820,330,'#faf6ee',pop(u,0,.4));ufo(W*.60,650,1.0,t);crossX(W*.60,650,70,pop(u,.4,.3));txt('जादू',W*.78,655,76,P.red,'center',900,SERIF);crossX(W*.78,655,70,pop(u,1.0,.3));tag('बस: नावें · नील नदी · समय-सीमा',W*.64,800,44,P.turq,ink,'center',pop(u,2.2));}
 if(H4){const u=t-LS(4).start;g.save();g.globalAlpha=.55*pop(u,0,.6);g.fillStyle=ink;g.fillRect(0,0,W,H);g.restore();txt('पिरामिड किसने बनाया?',W/2,H*.36,118,P.white,'center',900,SERIF);txt('?',W*.82,H*.62,230,P.gold,'center',900,SERIF);}
}
function sceneSize(t){const u=t-LS(5).start;skyFlat('#bfe3e8','#fbe7b4');sunDisc(W*.88,160,64);ground(H*.86,P.sand,16,0);
 const s5=sm(u/1.2);pyr(W*.36,H*.86,lerp(240,860,s5),lerp(150,560,s5),{lines:14});
 if(t>=LS(6).start){const v=t-LS(6).start;const tp=sm((v-.2)/1.2);tower(W*.72,H*.86,Math.max(1,230*tp),76);tower(W*.72,H*.86-230,Math.max(1,230*sm((v-1.4)/1.2)),66);
  g.save();g.setLineDash([14,10]);pen(`M${W*.18} ${H*.86-560} H${W*.78}`,ink,4);g.restore();
  tag('~146 मीटर',W*.36,H*.86-610,58,P.gold,ink,'center',pop(v,.3));tag('2 × क़ुतुब मीनार (72.5 मी)',W*.78,H*.86-500,42,P.red,'#fff','center',pop(v,2.6));}
 const bx=W*.60,by=200;
 if(t>=LS(7).start&&t<LS(8).start){const v=t-LS(7).start;card(W*.50,60,800,300,P.paper,pop(v,0,.4));bigNum('23 लाख',W*.50+400,170,112,P.gold,pop(v,.2),'पत्थर के टुकड़े');tag('हर टुकड़ा: 2.5 – 15 टन',W*.50+400,320,44,P.turq,ink,'center',pop(v,3.2));}
 if(t>=LS(8).start&&t<LS(9).start){const v=t-LS(8).start;card(W*.50,60,800,300,P.paper,pop(v,0,.4));bigNum('60 लाख टन',W*.50+400,170,108,P.red,pop(v,.1),'कुल वज़न');}
 if(t>=LS(9).start){const v=t-LS(9).start;card(W*.50,60,800,300,P.paper,pop(v,0,.4));bigNum('~4,000 साल',W*.50+400,170,104,P.red,pop(v,.1),'दुनिया की सबसे ऊँची इमारत');}
}
function sceneQ(t){skyFlat('#bfe3e8','#fbe7b4');ground(H*.86,P.sand,16,0);pyr(W*.5,H*.86,900,580,{lines:14});const u=t-LS(10).start;
 [['कहाँ से?',W*.20,300],['कैसे?',W*.5,220],['किसने?',W*.80,300]].forEach((q,i)=>{const a=pop(u,.5+i*1.4,.5);if(a>0)tag(q[0],q[1],q[2],84,i==1?P.gold:P.white,ink,'center',a);});}
function sceneStones(t){skyFlat('#f6e3b0','#f0d08a');const cx=W*.5,by=H*.80,w=1100,h=620;ground(by,P.sandD,6,2);
 const coreOn=t>=LS(12).start,casOn=t>=LS(13).start,graOn=t>=LS(15).start;
 draw(`M${cx-w/2} ${by} L${cx} ${by-h} L${cx+w/2} ${by}Z`,coreOn?'#c79a52':'#eadbb0',ink,4);
 if(coreOn){for(let i=1;i<16;i++){const y=by-h*i/16,dx=w/2*(1-i/16);pen(`M${cx-dx} ${y} H${cx+dx}`,'#6a4623',1.3);}}
 if(casOn){const v=sm((t-LS(13).start)/2);g.save();g.globalAlpha=v;draw(`M${cx-w/2} ${by} L${cx} ${by-h} L${cx+w/2} ${by} L${cx+w/2-72} ${by} L${cx} ${by-h+96} L${cx-w/2+72} ${by}Z`,'#fffaf0',ink,3.6);for(let i=0;i<5;i++)gleam(cx-w*.28+i*w*.14,by-h*.28-(i%3)*62,.5+.3*Math.sin(t*4+i));g.restore();}
 if(graOn){const v=sm((t-LS(15).start)/1.2);g.save();g.globalAlpha=v;draw(`M${cx-92} ${by-h*.42} h184 v108 h-184Z`,'#8d7b83',ink,3.4);for(let i=0;i<22;i++)flat(`M${cx-86+(i*37)%172} ${by-h*.42+8+((i*53)%90)} h9 v9 h-9Z`,i%2?'#a08e96':'#74626a');g.restore();}
 if(coreOn)tag('भीतरी हिस्सा: गीज़ा का चूना-पत्थर',50,H*.40,40,P.sandD,ink,'left',pop(t,LS(12).start+.8));
 if(casOn)tag('बाहरी चमक: तुरा का सफ़ेद पत्थर',W-50,H*.26,40,P.white,ink,'right',pop(t,LS(13).start+.6));
 if(graOn)tag('राजा का कक्ष: असवान का ग्रेनाइट',W-50,H*.46,40,'#b2a2aa',ink,'right',pop(t,LS(15).start+.6));
 if(t>=LS(14).start)tag('तुरा  →  नील नदी  →  गीज़ा',W*.5,150,52,P.nile2,ink,'center',pop(t,LS(14).start+.3));
 if(t>=LS(15).start+3.5)tag('~800 किमी दूर',W-50,H*.46+80,38,P.red,'#fff','right',pop(t,LS(15).start+3.5));
 if(t>=LS(16).start){const v=t-LS(16).start;tag('अंदर: 3 ज्ञात कक्ष',W*.28,210,50,P.lapis,'#fff','center',pop(v,.2));tag('प्राचीन नाम: अख़ेत-खुफ़ू',W*.28,300,46,P.gold,ink,'center',pop(v,3));}
}
// schematic map in the same engraved-ink look
function mapInk(ox,oy,sc){group(ox,oy,sc,0,()=>{draw('M-420 -440 H420 V440 H-420Z','#f0dfae',ink,6);draw('M-420 -440 H420 V-370 H-420Z','#9ccbd4',ink,4);
 draw('M420 -130 L250 40 V440 H420Z','#8cc3d0',ink,5);draw('M250 -130 H420 V40 L330 -30Z','#d6b878',ink,4);
 pen('M-60 430 C-90 200 -20 60 -40 -200 L-40 -290',P.nile,16);pen('M-60 430 C-90 200 -20 60 -40 -200 L-40 -290',ink,2);pen('M-40 -290 L-120 -370 M-40 -290 L10 -372',P.nile,8);
 for(let i=0;i<6;i++)glyph(0,-300+i*10,60+i*70,0);});}
function sceneJarf(t){skyFlat('#f3e2b8','#e2c88c');const e=sm((t-LS(18).start)/((LS(19).start+2)-LS(18).start));const sc=lerp(.95,1.2,e),ox=lerp(W*.5,W*.34,e),oy=H*.5;mapInk(ox,oy,sc);
 compass(W*.09,H*.76,92);g.save();g.strokeStyle=ink;g.lineWidth=8;g.strokeRect(24,24,W-48,H-48);g.restore();
 const pj=[ox+185*sc,oy-130*sc],pg=[ox-30*sc,oy-250*sc];
 const dot=(p,col,lab,a,dir='l')=>{if(a<=0)return;g.save();g.globalAlpha=a;oval(p[0],p[1],13,13,col,ink,3.4);txt(lab,p[0]+(dir=='l'?-24:24),p[1],36,ink,dir=='l'?'right':'left',800,SANS,false);g.restore();};
 dot(pg,P.gold,'गीज़ा',pop(t,LS(17).start+1));
 const pa=pop(t,LS(17).start+3.2);g.save();g.globalAlpha=pa;const pulse=.5+.5*Math.sin(t*4);oval(pj[0],pj[1],26+14*pulse,26+14*pulse,null,P.red,5);g.restore();dot(pj,P.red,'वादी अल-जर्फ़',pa);
 tag('लाल सागर',ox+370*sc,oy+260*sc,40,P.nile2,ink,'center',pop(t,LS(17).start+2));tag('सिनाई',ox+345*sc,oy-60*sc,34,P.sandD,ink,'center',pop(t,LS(19).start+.5));
 const px=W*.64;
 if(t>=LS(18).start&&t<LS(23).start){card(px,110,W*.33,230,P.paper,pop(t,LS(18).start,.4));bigNum('सबसे पुराना',px+W*.165,190,76,P.red,pop(t,LS(18).start+.2));txt('ज्ञात बंदरगाह',px+W*.165,275,54,ink,'center',800,SANS,false);}
 if(t>=LS(19).start&&t<LS(20).start){card(px,370,W*.33,200,P.paper,pop(t,LS(19).start,.4));txt('तांबा · फ़िरोज़ा',px+W*.165,445,60,P.turq,'center',900,SANS);txt('सिनाई की खदानें',px+W*.165,520,46,ink,'center',800,SANS,false);}
 if(t>=LS(20).start&&t<LS(21).start){const v=t-LS(20).start;card(px,370,W*.33,260,P.paper,pop(v,0,.4));for(let i=0;i<5;i++){const a=pop(v,.6+i*.35);g.save();g.globalAlpha=a;group(px+90+i*92,455,.9,0,()=>{draw('M0 -34 L26 10 H-26Z','#bdb7aa',ink,3);oval(0,-40,9,9,null,ink,3.5);});g.restore();}txt('~100 पत्थर के लंगर',px+W*.165,570,48,P.red,'center',900,SANS);}
 if(t>=LS(21).start&&t<LS(23).start){const v=t-LS(21).start;card(px,370,W*.33,t<LS(22).start?260:250,P.paper,pop(v,0,.3));
  if(t<LS(22).start){group(px+W*.165,500,1,0,()=>{draw('M-110 40 A110 110 0 0 1 110 40Z','#a28a60',ink,3.4);draw('M-76 40 A76 76 0 0 1 76 40Z','#2a1c10',ink,3);for(let i=0;i<5;i++)draw(`M${-60+i*24} ${40-70*pop(v,1.2)} h16 v${70*pop(v,1.2)} h-16Z`,'#a4743a',ink,2);});txt('गुफ़ाएँ: नावें खोलकर रखी जाती थीं',px+W*.165,415,34,ink,'center',800,SANS,false);}
  else{txt('खुदाई-दल का दावा:',px+W*.165,440,38,ink,'center',800,SANS,false);txt('सबसे पुराना, सबसे पूरा',px+W*.165,505,50,P.red,'center',900,SANS);txt('बंदरगाह-परिसर (1000 साल से पुराना)',px+W*.165,570,32,ink,'center',800,SANS,false);}}
 if(t>=LS(23).start){const v=t-LS(23).start;g.save();g.globalAlpha=.78*pop(v,0,.5);g.fillStyle='#2b2118';g.fillRect(0,0,W,H);g.restore();
  if(t<LS(24).start){drawChar(W*.26,H+30,.8,'scribe',t,{look:1});tag('पियरे तालेत की फ़्रांसीसी टीम',W*.26,150,50,P.lapis,'#fff','center',pop(v,.8));tag('गुफ़ाओं में: पैपाइरस के सैकड़ों टुकड़े',W*.66,400,48,P.gold,ink,'center',pop(v,3.5));papyrus(W*.66,H*.58,540,200,pop(v,1.2,1),1,1);}}
 if(t>=LS(24).start){const v=t-LS(24).start;g.save();g.globalAlpha=pop(v,0,.4)*.8;g.fillStyle='#2b2118';g.fillRect(0,0,W,H);g.restore();
  g.save();g.translate(W*.2,H*.82);for(let i=0;i<7;i++){pen(`M${i*24-70} 0 Q${i*26-72} -190 ${i*30-96} -330`,ink,16);pen(`M${i*24-70} 0 Q${i*26-72} -190 ${i*30-96} -330`,'#5a9a4c',10);oval(i*30-96,-336,26,22,'#6fb85a',ink,3);}g.restore();
  papyrus(W*.64,H*.52,640,240,1,1,1);tag('पैपाइरस = प्राचीन मिस्र का काग़ज़',W*.64,H*.20,50,P.turq,ink,'center',pop(v,.4));
  if(t>=LS(25).start)tag('अब तक मिले सबसे पुराने लिखे पैपाइरस',W*.64,H*.80,48,P.gold,ink,'center',pop(t,LS(25).start+.3));
  if(t>=LS(26).start){const w=t-LS(26).start;card(W*.64-330,H*.27,660,100,P.paper,pop(w,0,.4));txt('खुफ़ू का क्षितिज',W*.64,H*.27+50,66,ink,'center',900,SERIF,false);}
  if(t>=LS(27).start)tag('पिरामिड बनते वक़्त के लोगों के हाथ का लिखा',W*.64,H*.89-20,42,P.red,'#fff','center',pop(t,LS(27).start+.2));}
}
function sceneMerer(t){skyFlat('#f6e3b0','#f0cf8a');ground(H*.84,'#e1b86a',16,0);const u=t-LS(28).start;
 drawChar(W*.26,H+40,.86,'scribe',t,{look:1});
 tag('मेरेर',W*.68,170,100,P.lapis,'#fff','center',pop(u,.2));
 if(t>=LS(29).start){const v=t-LS(29).start;tag('राजा नहीं',W*.58,330,56,P.red,'#fff','center',pop(v,.5));tag('बड़ा पुजारी नहीं',W*.82,330,56,P.red,'#fff','center',pop(v,1.8));tag('मध्यम दर्जे का अधिकारी: निरीक्षक',W*.70,450,52,P.gold,ink,'center',pop(v,3.5));if(v>6)tag('एक नाव  +  एक टोली',W*.70,560,56,P.turq,ink,'center',pop(v,6.2));}
 if(t>=LS(30).start&&t<LS(31).start){const v=t-LS(30).start;card(W*.52,650,W*.44,300,P.paper,pop(v,0,.4));['कहाँ गए','कहाँ रुके','क्या लादा'].forEach((s,i)=>{const a=pop(v,.8+i*1.4);g.save();g.globalAlpha=a;tick(W*.58,716+i*78,24);txt(s,W*.76,716+i*78,54,ink,'center',900,SANS,false);g.restore();});tag('कई महीनों का पूरा ब्योरा',W*.74,960,40,P.gold,ink,'center',pop(v,5.2));}
 if(t>=LS(31).start){const v=t-LS(31).start;g.save();g.globalAlpha=.8*pop(v,0,.4);g.fillStyle='#2b2118';g.fillRect(0,0,W,H);g.restore();tag('खुफ़ू का राज',W*.5,H*.26,60,P.gold,ink,'center',pop(v,.2));
  g.save();g.globalAlpha=pop(v,.3);pen(`M300 ${H*.55} H1620`,P.white,12);const px=lerp(360,1500,sm((v-.8)/2.7));pyr(px,H*.55-6,lerp(120,240,sm((v-.8)/2.7)),lerp(50,150,sm((v-.8)/2.7)),{lines:5});g.restore();
  tag('डायरी: राज के आख़िरी दौर में (संभवतः)',W*.5,H*.74,48,P.turq,ink,'center',pop(v,3.5));}
}
function sceneJourney(t){const night=t>=LS(34).start&&t<LS(35).start;const nk=sm((t-LS(34).start)/1)-sm((t-(LS(35).start-.5))/1.1);
 const mix=(a,b,k)=>{const pa=[parseInt(a.slice(1,3),16),parseInt(a.slice(3,5),16),parseInt(a.slice(5,7),16)],pb=[parseInt(b.slice(1,3),16),parseInt(b.slice(3,5),16),parseInt(b.slice(5,7),16)];return `rgb(${pa.map((v,i)=>Math.round(lerp(v,pb[i],k))).join(',')})`;};
 skyFlat(mix('#bfe3e8','#18224a',nk),mix('#fbe7b4','#394a86',nk));if(nk>.2){g.save();g.globalAlpha=nk;starsInk(t,50);g.restore();}else sunDisc(W*.14,190,60);
 ground(H*.62,mix('#e2b66d','#2a3566',nk),14,0);
 const xT=260,xS=W*.52,xG=1640;quarry(xT,H*.66,1.0);pyr(xG,H*.66,330,240,{l:night?'#4b5a96':P.sand,r:night?'#34416f':P.sandD,lines:8,shine:night?0:.5});hut(xS,H*.66,1.2,night?'#7886c0':'#c9985a');
 if(night){g.save();const lg=g.createRadialGradient(xS,H*.6,10,xS,H*.6,160);lg.addColorStop(0,'rgba(243,196,65,.5)');lg.addColorStop(1,'rgba(243,196,65,0)');g.fillStyle=lg;g.fillRect(xS-200,H*.4,400,400);g.restore();}
 nile(H*.68,H*.32,t);
 tag('तुरा खदान',xT,H*.40,44,P.sandD,ink,'center',pop(t,LS(32).start+1.2));tag('शे-खुफ़ू (रात का पड़ाव)',xS,H*.43,40,P.lapis,'#fff','center',pop(t,LS(34).start));tag('अख़ेत-खुफ़ू (गीज़ा)',xG-30,H*.28,44,P.gold,ink,'center',pop(t,LS(35).start));
 let bx=xT+80,loaded=0;if(t>=LS(32).start+3)bx=lerp(xT+80,xS,sm((t-(LS(32).start+3))/((LS(34).start+2)-(LS(32).start+3))));if(t>=LS(34).start+2)bx=lerp(xS,xG-300,sm((t-(LS(35).start-1))/6));if(t>=LS(35).start+5)bx=lerp(xG-300,xT+240,sm((t-(LS(36).start+1))/5));
 if(t>=LS(32).start+2.4&&t<LS(36).start+1.5)loaded=1;if(t>=LS(32).start)boat(bx,H*.82,.7,t,loaded);
 const u=t-LS(32).start;
 if(t>=LS(32).start&&t<LS(33).start){tag('1  तुरा पहुँचो',W*.5,140,52,P.white,ink,'center',pop(u,.3));if(u>3.4)tag('2  नावों पर पत्थर लादो',W*.5,225,52,P.white,ink,'center',pop(u,3.4));}
 if(t>=LS(33).start&&t<LS(34).start)tag('3  नील और नहरों से गीज़ा की ओर',W*.5,140,52,P.white,ink,'center',pop(t,LS(33).start+.3));
 if(t>=LS(36).start&&t<LS(37).start){tag('पत्थर उतारो  →  ख़ाली नावें वापस',W*.5,140,52,P.white,ink,'center',pop(t,LS(36).start+.3));if(t>=LS(36).start+4)tag('कई महीनों में कई चक्कर',W*.5,225,50,P.gold,ink,'center',pop(t,LS(36).start+4));}
 if(t>=LS(37).start&&t<LS(38).start){const v=t-LS(37).start;tag('तालेत: पत्थर गीज़ा के बंदरगाह पर उतरते थे',W/2,150,50,P.white,ink,'center',pop(v,0));tag('लेहनर: तब यहाँ झीलों और जलमार्गों का जाल',W/2,240,48,P.turq,ink,'center',pop(v,3));}
 if(t>=LS(38).start&&t<LS(39).start){const v=t-LS(38).start;card(280,90,1360,300,P.paper,pop(v,0,.4));txt('आज: ट्रक',W*.30,170,70,ink,'center',900,SANS,false);truck(W*.30,300,1.1);txt('तब: नील नदी = हाइवे',W*.68,170,70,P.red,'center',900,SANS);group(W*.68,335,.38,0,()=>boat(0,0,1,t,1));}
 if(t>=LS(39).start){const v=t-LS(39).start;g.save();g.globalAlpha=.25*pop(v,0,.8);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.restore();drawChar(W*.12,H*.9,.45,'scribe',t,{look:1});tag('कल्पना कीजिए…',W*.5,150,62,P.white,ink,'center',pop(v,.2));if(v>3)tag('सुबह की धुंध · शांत नील · नावों पर सफ़ेद पत्थर',W*.5,245,46,P.turq,ink,'center',pop(v,3));}
 if(t>=LS(40).start){const v=t-LS(40).start;g.save();g.globalAlpha=.55*pop(v,0,.4);g.fillStyle=ink;g.fillRect(0,0,W,H);g.restore();txt('एक नाव में कितना वज़न?',W/2,H*.38,108,P.white,'center',900,SERIF);tag('कमेंट में अपना अंदाज़ा लिखिए',W/2,H*.38+140,56,P.gold,ink,'center',pop(v,1.5));g.save();g.globalAlpha=pop(v,.8);group(W*.5,H*.78,.5,0,()=>boat(0,0,1,t,1));g.restore();}
}
function boat(x,y,s,t,loaded=1,bob=1){group(x,y+Math.sin(t*2)*4*bob,s,Math.sin(t*2.2)*.02,()=>{
 oval(0,26,250,16,'#1b5f7355');
 draw('M-5 -8 V-250 H5 V-8Z','#5a3a22',ink,2.6);draw('M-92 -240 H92 V-228 H-92Z','#7a5230',ink,2.6);
 pen('M-250 -108 L0 -244 L250 -108',ink,1.6);
 draw('M-84 -228 L84 -228 Q98 -170 82 -112 Q0 -96 -82 -112 Q-98 -170 -84 -228Z','#f6ead0',ink,3.2);flat('M-80 -150 H80 V-132 H-80Z','#cf4a37');for(let k=0;k<7;k++)pen(`M${-66+k*22} -226 q4 56 0 112`,'#b9a67a',1.5);
 if(loaded){for(let k=0;k<5;k++){const bx=-122+k*50,by=-34-(k%2)*34;draw(`M${bx} ${by} h46 v38 h-46Z`,'#fbf6e8',ink,2.8);flat(`M${bx+30} ${by} h16 v38 h-16Z`,'#d9ccaa');pen(`M${bx+6} ${by+10} h20`,'#b7a57a',1.5);}}
 draw('M-262 -128 C-256 -86 -226 -38 -150 -14 C-60 10 60 10 150 -14 C226 -38 256 -86 262 -128 C238 -104 214 -88 196 -80 L-196 -80 C-214 -88 -238 -104 -262 -128Z','#c98a46',ink,3.6);
 flat('M-200 -60 C-120 -30 120 -30 200 -60 C150 -18 60 6 0 6 C-60 6 -150 -18 -200 -60Z','#a8672f');
 pen('M-232 -102 Q-120 -60 0 -56 T232 -102','#f0c25a',2.4);for(let k=-210;k<=200;k+=42)pen(`M${k} -78 q4 36 14 62`,'#5a3a1c',2);
 oval(-262,-132,10,10,P.turq,ink,2.6);oval(262,-132,10,10,P.turq,ink,2.6);
 pen('M-230 -88 L-266 8 M-214 -86 L-246 16',ink,6);pen('M-230 -88 L-266 8 M-214 -86 L-246 16','#7a5230',3.2);
});}
function sceneAnkh(t){skyFlat('#f6e3b0','#f0d08a');ground(H*.88,P.sandD,10,1);const u=t-LS(41).start;
 drawChar(W*.80,H+30,.86,'noble',t,{look:-1,brow:-3});
 const nodes=[[W*.36,260,'अंखहाफ़  ·  कुलीन, अधीक्षक',P.gold,ink,LS(41).start+.2],[W*.36,470,'मेरेर  ·  निरीक्षक',P.lapis,'#fff',LS(43).start+.2],[W*.12,700,'नाव-टोली 1',P.turq,ink,LS(43).start+2],[W*.36,700,'नाव-टोली 2',P.turq,ink,LS(43).start+2.6],[W*.60,700,'नाव-टोली 3',P.turq,ink,LS(43).start+3.2]];
 [[0,1],[1,2],[1,3],[1,4]].forEach(([a,b])=>{const n1=nodes[a],n2=nodes[b];const k=pop(t,n2[5]);if(k<=0)return;pen(`M${n1[0]} ${n1[1]+50} L${n1[0]+(n2[0]-n1[0])*k} ${n1[1]+50+(n2[1]-n1[1]-100)*k}`,ink,6);});
 nodes.forEach(n=>{const a=pop(t,n[5],.5);if(a>0)tag(n[2],n[0],n[1],46,n[3],n[4],'center',a);});
 if(t>=LS(42).start)tag('रो-शे-खुफ़ू: गीज़ा के पास का बंदरगाह-इलाक़ा',W*.36,130,42,P.red,'#fff','center',pop(t,LS(42).start+.4));
 if(t>=LS(43).start+5)tag('अफ़रा-तफ़री नहीं: पूरी व्यवस्था + हिसाब-किताब',W*.36,880,44,P.white,ink,'center',pop(t,LS(43).start+5.5));
 if(t>=LS(44).start){const v=t-LS(44).start;g.save();g.globalAlpha=.96*pop(v,0,.4);skyFlat('#2b2118','#3a2c20');g.restore();g.save();g.globalAlpha=pop(v,.2,.4);ground(H*.84,P.sandD,10,2);pyr(W*.5,H*.84,880,520,{lines:12,shine:.4+.6*sm((v-1)/3)});for(let i=0;i<6;i++)gleam(W*.5-300+i*120,H*.84-300-(i%3)*60,.5+.4*Math.sin(t*4+i)*sm((v-1)/3));g.restore();
  tag('ये पत्थर किसलिए?',W*.5,140,64,P.white,ink,'center',pop(v,.2));tag('तालेत का मत: शायद बाहरी चमकदार परत के लिए',W*.5,240,46,P.gold,ink,'center',pop(v,2.8));tag('डायरी ख़ुद ये नहीं कहती',W*.5,H*.92,46,P.red,'#fff','center',pop(v,6.5));}
}
function sceneAlien(t){skyFlat('#18224a','#394a86');starsInk(t,80);ground(H*.90,'#2a3566',12,1);const u=t-LS(45).start;
 ufo(W*.28,380,1.7,t);crossX(W*.28,380,120,pop(u,1.3,.3));tag('एलियन को नावों की क्या ज़रूरत?',W*.28,650,46,P.white,ink,'center',pop(u,.4));
 if(t>=LS(46).start){const v=t-LS(46).start;card(W*.52,190,W*.44,560,P.paper,pop(v,0,.4));[['हर पत्थर का हिसाब',.6],['हर यात्रा की तारीख़',2.2],['हर पड़ाव का नाम',3.8]].forEach(([s,d],i)=>{const a=pop(v,d);g.save();g.globalAlpha=a;tick(W*.565,310+i*130,28);txt(s,W*.76,310+i*130,54,ink,'center',900,SANS,false);g.restore();});tag('ये कहानी इंसानों की है',W*.74,810,56,P.gold,ink,'center',pop(v,5.3));}
}
function sceneWorkers(t){const u=t-LS(47).start;skyFlat('#bfe3e8','#fbe7b4');sunDisc(W*.9,150,58);ground(H*.70,P.sand,12,0);
 for(let i=0;i<5;i++)hut(160+i*210,H*.72,1.0+((i*3)%2)*.15,i%2?'#c9985a':'#d6ab63');
 ovenInk(W*.62,H*.80,1.3,t);ovenInk(W*.74,H*.80,1.0,t);loafs(W*.52,H*.88,6);palmInk(W*.92,H*.82,1.3,t);palmInk(W*.04,H*.86,1.1,t);
 for(let k=0;k<5;k++){const p=((t*.05+k/5)%1);drawChar(80+p*1760,H*.80+((k%2)*26),.26,k%2?'worker':'scribe',t,{ph:k});}
 const dark=(a)=>{g.save();g.globalAlpha=a;g.fillStyle='#2b2118';g.fillRect(0,0,W,H);g.restore();};
 if(t>=LS(47).start&&t<LS(48).start){dark(.55);txt('पिरामिड बनाया किसने?',W/2,H*.38,120,P.white,'center',900,SERIF);}
 if(t>=LS(48).start&&t<LS(49).start){const v=t-LS(48).start;dark(.55);txt('"गुलामों ने… कोड़ों के डर से"',W/2,H*.38,86,P.white,'center',900,SERIF);g.save();g.globalAlpha=pop(v,1.8);tag('सच?',W/2,H*.38+150,90,P.red,'#fff','center',1);g.restore();}
 if(t>=LS(49).start&&t<LS(51).start)tag('गीज़ा के पास: कर्मचारियों का पूरा शहर',W*.5,130,58,P.lapis,'#fff','center',pop(t,LS(49).start+.2));
 if(t>=LS(50).start&&t<LS(51).start){const v=t-LS(50).start;card(40,220,1000,400,P.paper,pop(v,0,.4));[['बड़ी रोटी-भट्टियाँ',.4],['रोटी बनाने के साँचे',2.4],['सूअर की हड्डियाँ → लोग यहीं बसे थे',4.4],['मज़दूरों का अपना क़ब्रिस्तान',7]].forEach(([s,d],i)=>{const a=pop(v,d);g.save();g.globalAlpha=a;oval(84,290+i*88,10,10,P.red,ink,2.4);txt(s,120,290+i*88,46,ink,'left',800,SANS,false);g.restore();});}
 if(t>=LS(51).start&&t<LS(52).start){const v=t-LS(51).start;dark(.9*pop(v,0,.4));bigNum('20 – 30 हज़ार',W/2,H*.28,150,P.gold,pop(v,.3),'कर्मचारी (विद्वानों का अनुमान)');const n=Math.floor(60*sm((v-.6)/2.4));for(let i=0;i<n;i++)peopleRow(1,250+(i%20)*70,640+Math.floor(i/20)*120,0,1,t);}
 if(t>=LS(52).start&&t<LS(53).start){const v=t-LS(52).start;dark(.94);tag('राशन + मेहनताना पाने वाले कर्मचारी',W/2,H*.34,64,P.turq,ink,'center',pop(v,.3));g.save();g.globalAlpha=pop(v,3.5,.3);group(W/2,H*.62,1,-.08,()=>{draw('M-330 -85 H330 V85 H-330Z',null,P.red,16);txt('गुलाम नहीं',0,0,118,P.red,'center',900,SERIF,false);});g.restore();tag('(विद्वानों के अनुसार: बहुत संभव)',W/2,H*.80,40,P.gold,ink,'center',pop(v,5));}
 if(t>=LS(53).start){const v=t-LS(53).start;dark(.94*pop(v,0,.5));txt('एक राजा का सपना',W/2,H*.32,92,'#aab4d0','center',800,SERIF);txt('+',W/2,H*.45,84,P.gold,'center',900,SERIF);txt('हज़ारों आम लोगों की मेहनत',W/2,H*.60,96,P.white,'center',900,SERIF);}
}
function sceneEnd(t){const e=sm((t-LS(55).start)/((LS(56).start+3)-LS(55).start));
 skyFlat(`rgb(${Math.round(lerp(24,255,e))},${Math.round(lerp(34,214,e))},${Math.round(lerp(74,150,e))})`,'#f6c98a');const r=sm((t-LS(55).start)/(LS(57).start-LS(55).start));sunDisc(W*.5,lerp(H*.9,H*.46,r),88);
 ground(H*.82,'#c79a52',14,0);pyr(W*.20,H*.82,520,340,{lines:10});pyr(W*.82,H*.82,420,270,{lines:8});nile(H*.90,H*.10,t);boat(W*.52,H*.94,.5,t,1);
 const u=t-LS(54).start;
 if(t<LS(55).start+.2){g.save();g.globalAlpha=.4;g.fillStyle=ink;g.fillRect(0,0,W,H);g.restore();tag('मेरेर की डायरी हमें क्या सिखाती है?',W/2,H*.3,66,P.white,ink,'center',pop(u,.2));}
 if(t>=LS(55).start){const v=t-LS(55).start;card(W*.12,40,W*.76,210,P.paper,pop(v,0,.4));txt('इतिहास सिर्फ़ राजाओं के नाम नहीं होता',W/2,110,68,ink,'center',900,SERIF,false);if(v>3.2){g.save();g.globalAlpha=pop(v,3.2);txt('वो एक नाविक की डायरी में भी छुपा होता है',W/2,190,60,P.red,'center',900,SERIF,false);g.restore();}}
 if(t>=LS(56).start&&t<LS(57).start){const v=t-LS(56).start;drawChar(W*.30,H+10,.45,'scribe',t,{look:1});drawChar(W*.50,H+10,.45,'noble',t,{ph:1});drawChar(W*.70,H+10,.45,'worker',t,{ph:2});tag('साढ़े चार हज़ार साल पुराना हिसाब, आज का सच',W/2,H*.38,50,P.white,ink,'center',pop(v,.4));}
 if(t>=LS(57).start){const v=t-LS(57).start;g.save();g.globalAlpha=.97*pop(v,0,.5);skyFlat('#2b2118','#3a2c20');g.restore();tag('अगला वीडियो',W/2,H*.24,52,P.gold,ink,'center',pop(v,.4));txt('दुनिया की पहली हड़ताल',W/2,H*.42,122,P.white,'center',900,SERIF);txt('जब राजाओं की क़ब्रें बनाने वाले कारीगरों ने काम रोक दिया',W/2,H*.58,52,'#e3dcc8','center',800,SANS);}
 if(t>=LS(58).start){const v=t-LS(58).start;tag('सब्सक्राइब कीजिए',W/2,H*.68,70,P.red,'#fff','center',pop(v,.4));tag('कौन सा तथ्य सबसे ज़्यादा हैरान कर गया? कमेंट में बताइए',W/2,H*.79,46,P.white,ink,'center',pop(v,1.8));}
}
const SCENES=[[0,LS(1).start,sceneTitle],[LS(1).start,LS(5).start-.2,sceneHook],[LS(5).start-.2,LS(10).start,sceneSize],[LS(10).start,LS(11).start,sceneQ],[LS(11).start,LS(17).start-.2,sceneStones],[LS(17).start-.2,LS(28).start-.2,sceneJarf],[LS(28).start-.2,LS(32).start-.2,sceneMerer],[LS(32).start-.2,LS(41).start-.2,sceneJourney],[LS(41).start-.2,LS(45).start-.2,sceneAnkh],[LS(45).start-.2,LS(47).start-.2,sceneAlien],[LS(47).start-.2,LS(54).start-.2,sceneWorkers],[LS(54).start-.2,TOTAL+1,sceneEnd]];
function drawFrame(t){g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const sc=SCENES.find(s=>t>=s[0]&&t<s[1])||SCENES[SCENES.length-1];const lt=t-sc[0];const z=1+.022*clampv(lt/Math.max(6,sc[1]-sc[0]));g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);sc[2](t);g.restore();
 const near=SCENES.map(s=>s[0]).filter(x=>x>0).reduce((m,x)=>Math.min(m,Math.abs(t-x)),9);if(near<.2&&t>.1){g.save();g.globalAlpha=(1-near/.2)*.35;g.fillStyle='#000';g.fillRect(0,0,W,H);g.restore();}
 if(t<.4){g.save();g.globalAlpha=1-t/.4;g.fillStyle='#000';g.fillRect(0,0,W,H);g.restore();}
 if(t>TOTAL-1.2){g.save();g.globalAlpha=clampv((t-(TOTAL-1.2))/1.0);g.fillStyle='#000';g.fillRect(0,0,W,H);g.restore();}
 g.fillStyle=grain;g.fillRect(0,0,W,H);if(!window.SKIPCAP)drawCaption(t);}
window.DUR=TOTAL;window.seekTo=t=>drawFrame(t);

window.drawThumb=(v)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 if(v==='A'){skyFlat('#9fd6e4','#fbe0a3');sunDisc(W*.92,470,58);ground(H*.80,P.sand,14,1);pyr(W*.72,H*.80,900,620,{lines:14});ground(H*.92,P.sandD,10,3);
  drawChar(W*.22,H+90,1.02,'scribe',0,{look:1});
  txt('4,500 साल पुरानी',W*.60,H*.17,132,P.white,'center',900,SERIF);txt('डायरी',W*.60,H*.36,230,P.gold,'center',900,SERIF);
  tag('पिरामिड बनाने वाले की सच्ची कहानी',W*.60,H*.55,56,P.red,'#fff','center',1);}
 else{skyFlat('#18224a','#394a86');starsInk(2,80);moon(W*.92,330,60);ground(H*.82,'#2a3566',16,1);pyr(W*.5,H*.82,1100,720,{l:'#4b5a96',r:'#34416f',c:'#1b2448',lines:14});ground(H*.93,'#1d2650',12,3);
  txt('पिरामिड किसने बनाया?',W*.5,H*.16,150,P.white,'center',900,SERIF);txt('?',W*.5,H*.56,440,P.gold,'center',900,SERIF);
  tag('गुलामों ने? एलियन ने? सच कुछ और है',W*.5,H*.90,54,P.gold,ink,'center',1);}
 g.fillStyle=grain;g.fillRect(0,0,W,H);};
