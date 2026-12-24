import re
src=open('/home/user/doorlessai/explainer-video/styles/illustrated-civilization-story/demo/index.html',encoding='utf-8').read()
def between(a,b):
    i=src.index(a); j=src.index(b,i); return src[i:j]
helpers=between('const g=st.ctx','function turban(')          # paint/draw/oval/group/eye/jewel...
helpers=helpers.replace('const g=st.ctx','const g=st.ctx')
chiefHead=between('function chiefHead(m){','function chief(m){')
chiefBody=between('function chief(m){','function head(m,art){')
headFn=between('function head(m,art){','// New silhouette on the punch line')
sheetfn=between('function sheet(n,fn){','function backdrop(')
backdrop=between('function backdrop(','const type=')

# ---- Egyptian head: remove earring, moustache, turban; add kohl + wig/cap ----
h=chiefHead
assert 'earring(57,118,.76);' in h
h=h.replace('earring(57,118,.76);','')
mo_start=h.index('  flat("M-4 120 C9 111 28 128')
mo_end=h.index('  flat("M-52 73 L-42 65')
h=h[:mo_start]+h[mo_end:]
# kohl eyeliner after eyes
h=h.replace('  eye(20,93,1,m.look,m.blink,-1);','  eye(20,93,1,m.look,m.blink,-1);\n  pen("M-41 92 Q-48 94 -55 100",ink,3.4);pen("M36 91 Q44 93 51 99",ink,3.4);\n  pen("M-40 89 Q-25 83 -10 86",ink,2.2);pen("M5 85 Q22 82 37 88",ink,2.2);')
k=h.index("  // The chief's headcloth")
h=h[:k]+'  egyptHeadgear(m);\n}\n'
h=h.replace('function chiefHead(m){','function egyptHead(m){')
gear=r'''
function egyptHeadgear(m){
  if(m.kind==="worker"){
    draw("M-58 78 Q-68 28 -32 10 Q6 -4 44 12 Q74 34 60 80 L52 60 Q4 36 -50 64Z","#1c1518",ink,3);
    flat("M-40 26 Q-6 8 34 22 Q4 20 -40 40Z","#4b3a44");
    pen("M-30 30 Q4 16 40 30 M-46 48 Q-8 28 48 46","#6a5560",1.1);
    // linen headband
    draw("M-60 72 Q2 40 62 70 L58 84 Q2 54 -57 86Z","#f3ecda",ink,2);
    return;
  }
  const noble=m.kind==="noble";
  draw("M-64 96 Q-82 42 -44 12 Q4 -12 50 12 Q86 42 68 98 L64 158 L40 158 L42 104 Q42 74 36 62 L-40 60 Q-46 80 -46 104 L-48 158 L-68 158Z","#17121a",ink,3.2);
  flat("M-48 30 Q-4 2 44 28 Q0 20 -44 46Z","#4a3b49");
  flat("M-62 100 Q-72 64 -58 40 Q-66 80 -56 130Z","#3a2d39");
  pen("M-44 24 Q0 0 46 24 M-60 58 Q-64 104 -58 148 M62 58 Q66 104 60 148 M-52 80 L-52 140 M52 80 L52 140 M-40 70 Q0 44 38 68","#6b5868",1.2);
  // fringe over the brow
  draw("M-44 62 Q-2 34 40 60 L38 76 Q-2 52 -42 78Z","#17121a",ink,2);
  if(noble){
    draw("M-54 58 Q0 30 56 56 L54 66 Q0 42 -52 68Z",gold,ink,1.8);
    jewel(2,46,.62);
  }
}
'''
# ---- Egyptian body ----
b=chiefBody
# kilt colours
for a_,b_ in [('"#a83232"','"#ece4d0"'),('"#ce493a"','"#faf6ee"'),('"#b93f38"','"#c9a24a"'),('"#7f2d2c"','"#8c8268"'),('"#78292878"','"#6f664e66"'),('"#55272b"','"#6a5e48"')]:
    assert a_ in b,a_
    b=b.replace(a_,b_)
# remove necklace block (if(!m.purple){...}else{...} up to head(m,chiefHead);)
i=b.index('  if(!m.purple){')
j=b.index('  head(m,chiefHead);')
b=b[:i]+'  egyptCollar(m);\n'+b[j:]
b=b.replace('head(m,chiefHead);','head(m,egyptHead);')
# drop the purple drape branch (m.purple always false)
b=b.replace('function chief(m){','function chiefBody(m){')
# remove arm bangles for worker handled by m.kind later
extras=r'''
function egyptCollar(m){
  if(m.kind==="worker")return;
  if(m.kind==="scribe"){
    pen("M-50 170 Q-8 212 -2 214 Q12 210 45 166","#412222",4.8);
    pen("M-50 170 Q-8 212 -2 214 Q12 210 45 166","#2bb3a6",2.8);
    jewel(-2,220,.72);return;
  }
  // broad usekh collar: gold crescent with turquoise / red / lapis bands and bead fringe
  draw("M-94 176 Q-4 336 98 178 L66 166 Q-2 262 -62 166Z","#e6bd5a",ink,2.6);
  const cols=["#2bb3a6","#c8442c","#1f4fa3"];
  for(let s=1;s<=3;s++){
    const u=s/4,x0=-62+(-94+62)*u,y0=166+10*u,cx=-2+(-4+2)*u,cy=262+(336-262)*u,x1=66+(98-66)*u,y1=166+12*u;
    pen(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`,cols[s-1],6.5);
    pen(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`,ink,.9);
  }
  for(let i=0;i<=14;i++){
    const t=i/14,x=(1-t)*(1-t)*-94+2*(1-t)*t*-4+t*t*98,y=(1-t)*(1-t)*176+2*(1-t)*t*336+t*t*178;
    oval(x,y+4,3.4,6.5,i%2?"#c8442c":"#2bb3a6",ink,1.2);
  }
  jewel(2,300,.7);
}
function scrollProp(){
  draw("M-100 292 L112 262 L122 320 L-90 350Z","#efdba2",ink,2.6);
  oval(-95,321,16,31,"#d9be7e",ink,2.4,-.2);oval(117,291,16,31,"#d9be7e",ink,2.4,-.2);
  pen("M-62 304 L-18 298 M-62 320 L-8 312 M22 290 L74 283 M22 306 L84 298 M-40 334 L40 322","#6b4a2a",3.2);
  pen("M-70 296 L-70 340 M96 270 L96 312","#6b4a2a",1.4);
}
function loaf(){
  oval(-10,310,70,34,"#c98a46",ink,2.6,-.12);oval(-14,300,56,22,"#dba45f",null);
  pen("M-48 306 L-34 296 M-22 303 L-8 293 M4 300 L18 292","#8a5a2b",3);
}
function chief(m){
  chiefBody(m);
  if(m.kind==="scribe")scrollProp();
  if(m.kind==="worker")loaf();
}
'''
# ---- stub + scene ----
CHAR_JS=helpers+'\n'+gear+'\n'+h+'\n'+b+'\n'+extras+'\n'+headFn+'\n'+sheetfn+'\n'+backdrop.split('function finish')[0]
open('char_lib.js','w',encoding='utf-8').write(CHAR_JS)
html=r'''<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>Egypt characters</title>
<style>@font-face{font-family:"NotoDeva";src:url("fonts/NotoSansDevanagari.ttf");font-weight:100 900;}html,body{margin:0;background:#000}canvas{display:block}</style></head><body>
<canvas id="cv" width="1920" height="1080"></canvas>
<script type="module">
import { createRng, noise2D, smoothstep, Easing, TAU } from "./lib/motion.js";
const cv=document.getElementById('cv');
const st={ctx:cv.getContext('2d'),W:1920,H:1080,isPortrait:false};
'''+helpers+'\n'+gear+'\n'+h+'\n'+b+'\n'+extras+'\n'+headFn+'\n'+sheetfn+'\n'+backdrop.split('function finish')[0]+r'''
function finishPaper(){const {W,H}=st;const edge=g.createRadialGradient(W*.43,H*.43,140,W/2,H*.5,Math.hypot(W,H)*.52);edge.addColorStop(0,"#fff3d008");edge.addColorStop(.59,"#22102100");edge.addColorStop(1,"#332b391d");g.fillStyle=edge;g.fillRect(0,0,W,H);}
function frame(x,y,k,art,m){group(x,y,k,0,()=>stretch(.85,1,()=>art(m)));}
function label(s,x,y,size,col){g.font=`800 ${size}px "NotoDeva", sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillStyle=col;g.fillText(s,x,y);}
function drawSheet(t){
  g.clearRect(0,0,1920,1080);
  backdrop(true);
  const m={look:0,blink:false,brow:0,tilt:0,speak:0,arm:0,purple:false};
  frame(330,60,1.0,chief,{...m,kind:"scribe",look:1});
  frame(960,60,1.0,chief,{...m,kind:"noble",look:-1,brow:-3});
  frame(1590,60,1.0,chief,{...m,kind:"worker",look:1});
  finishPaper();
  g.fillStyle="#faf6eecc";g.fillRect(0,920,1920,160);
  label("मेरेर · निरीक्षक",330,985,54,"#2b1d12");label("अंखहाफ़ · कुलीन, अधीक्षक",960,985,54,"#2b1d12");label("कर्मचारी",1590,985,54,"#2b1d12");
  g.fillStyle=grain;g.fillRect(0,0,1920,1080);
}
document.fonts.load('800 40px "NotoDeva"').then(()=>{drawSheet(0);window.READY=true;});
</script></body></html>'''
open('chars.html','w',encoding='utf-8').write(html)
print('built',len(html))
