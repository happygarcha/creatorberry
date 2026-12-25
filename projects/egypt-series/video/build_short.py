import json
lib=open('char_lib.js',encoding='utf-8').read()
scenes=open('film_scenes.js',encoding='utf-8').read()
tm=json.load(open('timings.json',encoding='utf-8'))
# reuse the map-helper block from build_film
bf=open('build_film.py',encoding='utf-8').read()
extra=bf.split("extra=r'''")[1].split("'''")[0]
shortjs=r'''
window.SKIPCAP=true;
const vis=document.getElementById('vis'),V=vis.getContext('2d');const OFF=cv;

function capWrap(s,maxW,size){V.font=`800 ${size}px ${SANS}`;const words=s.split(' ');const lines=[];let cur='';for(const w of words){const t2=cur?cur+' '+w:w;if(V.measureText(t2).width>maxW&&cur){lines.push(cur);cur=w;}else cur=t2;}if(cur)lines.push(cur);return lines;}
window.drawShort=(t,cfg)=>{ // t = absolute time on the long timeline; cfg={title,sub,t0,t1,tail}
 const live=Math.min(t,cfg.t1);drawFrame(live);
 V.setTransform(1,0,0,1,0,0);V.clearRect(0,0,1080,1920);
 V.fillStyle='#f1dfb4';V.fillRect(0,0,1080,1920);V.save();V.globalAlpha=.35;V.drawImage(paper,0,0,1080,1920);V.restore();
 // art window (contain)
 const aw=1080,ah=607,ay=600;V.save();V.shadowColor='rgba(21,17,23,.45)';V.shadowBlur=24;V.shadowOffsetY=10;V.fillStyle='#000';V.fillRect(0,ay,aw,ah);V.restore();V.drawImage(OFF,0,ay,aw,ah);V.strokeStyle='#151117';V.lineWidth=8;V.strokeRect(0,ay,aw,ah);
 // top hook
 const lines=capWrap(cfg.title,940,92);V.textAlign='center';V.textBaseline='middle';V.lineJoin='round';
 lines.forEach((l,i)=>{V.font=`900 92px ${SERIF}`;V.strokeStyle='#151117';V.lineWidth=16;V.strokeText(l,540,190+i*118);V.fillStyle=i==lines.length-1?'#cf4a37':'#faf6ee';V.fillText(l,540,190+i*118);});
 // sentence captions (big)
 const cap=CAPS.find(k=>t>=k.s&&t<k.e+.12);
 if(cap&&t<=cfg.t1+.2){const ls=capWrap(cap.text,860,56);const lh=82,h=ls.length*lh+44,y0=1340;V.save();V.fillStyle='rgba(21,17,23,.3)';V.fillRect(70+8,y0+9,940,h);V.fillStyle='#faf6ee';V.fillRect(70,y0,940,h);V.strokeStyle='#151117';V.lineWidth=5;V.strokeRect(70,y0,940,h);V.fillStyle='#151117';V.font=`800 56px ${SANS}`;ls.forEach((l,i)=>V.fillText(l,540,y0+22+lh*(i+.5)));V.restore();}
 // CTA in the tail
 if(t>cfg.t1+.1){const a=Math.min(1,(t-cfg.t1-.1)/.4);V.save();V.globalAlpha=a;V.fillStyle='#faf6ee';V.fillRect(70,1340,940,250);V.strokeStyle='#151117';V.lineWidth=6;V.strokeRect(70,1340,940,250);V.fillStyle='#cf4a37';V.font=`900 62px ${SANS}`;V.fillText('पूरा वीडियो चैनल पर देखिए',540,1425);V.fillStyle='#151117';V.font=`800 44px ${SANS}`;V.fillText('४,५०० साल पुरानी डायरी',540,1510);V.restore();}
 V.fillStyle='#cf4a37';V.fillRect(250,1690,580,110);V.strokeStyle='#151117';V.lineWidth=6;V.strokeRect(250,1690,580,110);V.fillStyle='#faf6ee';V.font=`900 50px ${SANS}`;V.fillText('सब्सक्राइब कीजिए',540,1746);
 if(t<cfg.t0+.2){V.save();V.globalAlpha=1-(t-cfg.t0)/.2;V.fillStyle='#000';V.fillRect(0,0,1080,1920);V.restore();}
};
'''
html='''<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>EP01 short</title>
<style>@font-face{font-family:"NotoDeva";src:url("fonts/NotoSansDevanagari.ttf");font-weight:100 900;}@font-face{font-family:"NotoDevaSerif";src:url("fonts/NotoSerifDevanagari.ttf");font-weight:100 900;}html,body{margin:0;background:#000}canvas{display:block}</style></head><body>
<canvas id="vis" width="1080" height="1920"></canvas><canvas id="cv" width="1920" height="1080" style="display:none"></canvas>
<script type="module">
import { createRng, noise2D, smoothstep, Easing, TAU } from "./lib/motion.js";
const cv=document.getElementById('cv');
const st={ctx:cv.getContext('2d'),W:1920,H:1080,isPortrait:false};
const TIM=%s;
%s
%s
%s
%s
Promise.all([document.fonts.load('800 40px "NotoDeva"'),document.fonts.load('900 40px "NotoDevaSerif"')]).then(()=>{window.READY=true;});
</script></body></html>''' % (json.dumps(tm,ensure_ascii=False),lib,extra,scenes,shortjs)
open('short.html','w',encoding='utf-8').write(html)
print('short.html',len(html))
