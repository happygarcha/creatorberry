import json
lib=open('char_lib.js',encoding='utf-8').read()
scenes=open('film_scenes.js',encoding='utf-8').read()
tm=json.load(open('timings.json',encoding='utf-8'))
extra=r'''
// map helpers (from ancient-civ-mapboard)
const path=(d,...a)=>{const p=new Path2D(d);paint(p,...a);return p};
const line=(d,color=ink,w=1)=>path(d,null,color,w);
function wash(x,y,X,Y,...cols){const gr=g.createLinearGradient(x,y,X,Y);cols.forEach((c2,i)=>gr.addColorStop(i/(cols.length-1),c2));return gr;}
function place(x,y,sx,sy,fn){g.save();g.translate(x,y);g.scale(sx,sy);fn();g.restore();}
function glaze(x,y,rx,ry,color){place(x,y,rx,ry,()=>{const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,color);gr.addColorStop(1,color.slice(0,7)+'00');oval(0,0,1,1,gr);});}
const red='#B12419',paper_='#FCF8EE';
function compass(x,y,r){place(x,y,r/100,r/100,()=>{glaze(5,8,94,94,'#42210D91');oval(0,0,70,70,wash(-50,-52,50,52,'#915823','#FFECAD','#CB8F3F','#FFF4C6'),ink,2);oval(0,0,60,60,'#F9E8C0',ink,1.5);for(let i=0;i<48;i++){g.rotate(TAU/48);line('M0 62 V69',ink,i%3===0?2:1);}for(let i=0;i<8;i++){const length=i%2?68:105;path(`M0 0L-13 -12L0 ${-length}L13 -12Z`,paper_,ink,2);path(`M0 0L0 ${-length}L13 -12Z`,i===0?red:ink);g.rotate(TAU/8);}oval(0,0,12,12,wash(-9,-8,8,7,'#FFF6C6','#D8872A','#7E4015'),ink,2.5);oval(0,0,6,6,ink);});}
'''
html='''<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>EP01</title>
<style>@font-face{font-family:"NotoDeva";src:url("fonts/NotoSansDevanagari.ttf");font-weight:100 900;}@font-face{font-family:"NotoDevaSerif";src:url("fonts/NotoSerifDevanagari.ttf");font-weight:100 900;}html,body{margin:0;background:#000}canvas{display:block}</style></head><body>
<canvas id="cv" width="1920" height="1080"></canvas>
<script type="module">
import { createRng, noise2D, smoothstep, Easing, TAU } from "./lib/motion.js";
const cv=document.getElementById('cv');
const st={ctx:cv.getContext('2d'),W:1920,H:1080,isPortrait:false};
const TIM=%s;
%s
%s
%s
Promise.all([document.fonts.load('800 40px "NotoDeva"'),document.fonts.load('900 40px "NotoDevaSerif"')]).then(()=>{window.READY=true;drawFrame(0);});
</script></body></html>''' % (json.dumps(tm,ensure_ascii=False),lib,extra,scenes)
open('film.html','w',encoding='utf-8').write(html)
print('film.html',len(html))
