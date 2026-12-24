const g=st.ctx, ink="#151117", gold="#eac483", sun="#f3c441", white="#faf6ee";
const skin="#a56c48", shade="#7b4734", light="#c28a5f", hair="#20191d";
const {sin,cos,PI}=Math;
const ease=(t,a,d)=>smoothstep(a,a+d,t);
const snap=(t,a,d=.29)=>Easing.easeOutBack((t-a)/d,1.12);
const paths=new Map();
function paint(p,fill,line=ink,w=2.4){
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(line && w){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
}
// Cache only the fixed ink drawings. Animated contours use transient paths.
function draw(d,fill,line=ink,w=2.4){
  if(!paths.has(d)) paths.set(d,new Path2D(d));
  paint(paths.get(d),fill,line,w);
}
const flat=(d,c)=>draw(d,c,null);
const pen=(d,c=ink,w=1.3)=>draw(d,null,c,w);
function oval(x,y,a,b,c,line=null,w=1.5,r=0){
  const p=new Path2D(); p.ellipse(x,y,a,b,r,0,TAU);paint(p,c,line,w);
}
function group(x,y,k,r,fn){
  if(k<=0)return;
  g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);fn();g.restore();
}
function stretch(x,y,fn){
  g.save();g.scale(x,y);fn();g.restore();
}
function mirror(fn){g.save();g.scale(-1,1);fn();g.restore()}
function pair(fn){fn();mirror(fn)}
function gleam(x,y,k){
  group(x,y,k,0,()=>flat("M0 -20 Q2 -2 13 0 Q2 2 0 20 Q-2 2 -13 0 Q-2 -2 0 -20",white));
}
function jewel(x,y,s=1){
  group(x,y,s,0,()=>{
    oval(0,0,7,9,gold,ink,1.6);oval(0,0,4,6,"#95232b",ink,1);
    oval(-1.3,-2,1.4,2,white);
  });
}
function earring(x,y,k=1){
  group(x,y,k,0,()=>{
    oval(0,7,6.3,11,null,ink,4.9);oval(0,7,6.3,11,null,gold,2.7);
    oval(0,-2,4,4,gold,ink);oval(0,-3,1.9,1.8,white);
  });
}
// Angled lids and brows are separate cuts, so a glance can precede the head turn.
function eye(x,y,dir,look,blink,brow,lashes=false){
  g.save();g.translate(x,y);g.scale(dir*.87,1);
  group(0,-9-brow,1,brow*.031,()=>{
    flat("M-15 3 Q-15 0 -12 -1 Q0 -5 9 -4 L21 0 Q11 -1 5 0 L-11 4 Z",hair);
    pen("M-9 -4 L3 -6 M-6 4 L2 1","#552929",.8);
  });
  flat("M-16 -3 Q-2 -12 16 -6 L9 3 -13 6Z","#57202444");
  if(!blink){
    draw("M-13 1 Q-4 -5 13 -1 Q2 8 -13 1Z","#f8e9d9",ink,1.15);
    const u=dir*look-1;
    oval(u,0,3.5,3.8,ink);oval(u-1,-1,.88,1,"#fff");
    flat("M-14 1 Q-5 -5 14 -3 L18 -4 L12 -1 Q0 -4 -14 1",ink);
    if(lashes)flat("M-13 1 Q-6 -7 13 -5 L22 -9 L18 -4 L22 -5 L11 0 Q3 -4 -13 1",ink);
  }else pen("M-12 0 Q1 5 15 -2",ink,2.5);
  pen("M-7 7 Q2 9 9 5 M13 4 L17 3 M-10 -5 Q-4 -9 9 -7","#532923",.85);
  g.restore();
}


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

function egyptHead(m){
  draw("M-56 66 Q-66 90 -55 119 L-35 145 L32 142 L59 118 L63 63Z",hair);
  pair(()=>{
    draw("M47 95 Q58 78 66 92 Q71 99 62 110 L58 119 Q51 124 46 116",skin,ink,1.7);
    pen("M54 106 Q64 87 63 98 L57 110 L54 108","#78352a",1.7);
    
  });
  draw("M-51 56 L-6 39 L46 54 L52 86 L47 120 L38 138 Q23 151 14 155 Q1 159 -15 155 L-41 137 L-50 115 L-53 85Z",skin);
  flat("M-51 77 L-50 108 L-38 119 L-36 131 L-19 140 L-11 151 L9 153 L35 135 L45 116 L47 89 L36 116 L19 125 L-16 127 L-35 111 L-40 87 L-20 67 L26 68 L48 93 L46 57 L-40 51Z",shade);
  flat("M-30 79 Q-14 68 9 71 L31 80 L4 78 L-11 83 M-42 103 L-27 106 L-34 109 M17 106 L35 101 L25 109 M-10 144 Q1 140 12 143 L0 146Z",light);
  pen("M-39 108 L-34 114 M-40 113 L-36 118 M32 109 L37 104 M34 111 L38 108 M-10 79 Q0 76 9 78 M-5 74 L4 74 M29 132 L19 143 M33 132 L23 144 M-31 133 L-23 141","#532e25a0",.85);
  eye(-25,94,-1,m.look,m.blink,m.brow);
  eye(20,93,1,m.look,m.blink,-1);
  pen("M-41 92 Q-48 94 -55 100",ink,3.4);pen("M36 91 Q44 93 51 99",ink,3.4);
  pen("M-40 89 Q-25 83 -10 86",ink,2.2);pen("M5 85 Q22 82 37 88",ink,2.2);
  draw("M-6 92 L-14 112 Q-13 116 -8 115 L-4 119 L6 115 Q12 116 8 110",skin,ink,1.45);
  flat("M-7 96 L-10 111 L-5 113 L-4 99",light);
  pen("M-12 114 L-7 113 M1 115 L5 113 M-8 137 Q0 139 8 136 M-31 112 L-27 116 M23 111 L26 108","#562529",1.2);
  if(m.speak) draw("M-15 128 Q2 124 19 126 Q1 148 -15 128Z","#571e24",ink,1.3);
  else pen("M-17 131 Q-1 133 17 128 L19 126",ink,1.8);
  flat("M-52 73 L-42 65 L-47 98 L-50 93 M46 73 L52 72 L49 101 L43 88",hair);
  egyptHeadgear(m);
}

function chiefBody(m){
  draw("M-123 375 L-137 542 L-121 780 L115 780 L133 511 L122 377Z","#ece4d0");
  flat("M-119 385 Q-42 471 101 555 L130 530 L48 784 L-120 784Z","#faf6ee");
  pen("M-114 412 Q-53 507 91 585 M-85 412 Q-26 479 79 528 M-29 410 L78 494 M-90 466 L-128 588",ink,1.7);
  draw("M-32 127 L-35 161 Q-46 173 -113 183 Q-143 188 -157 232 L-146 326 L-123 393 Q4 410 124 390 L160 229 Q151 188 118 182 L49 166 L31 158 L29 128Z",skin,ink,3);
  flat("M-33 148 L-15 169 L23 182 L43 169 L30 154 L28 138 M-110 208 L-87 239 L-82 257 L-33 271 L-4 264 L37 270 L100 254 L123 209 L107 344 L-112 356Z",shade);
  flat("M-132 202 L-110 189 L-44 174 L-82 190 M56 176 L122 188 L139 204 L107 192 M-85 234 L-27 217 L-10 225 L-45 224",light);
  pen("M-94 201 Q-83 214 -19 213 L-6 219 M9 216 L22 211 Q62 213 85 202 M-7 228 L-5 255 M-100 249 Q-56 270 -12 259 M10 259 Q51 269 98 247 M-34 170 L-19 191 M28 171 L16 191","#642e2a");
  draw("M-122 370 Q5 383 124 367 L127 396 Q0 414 -125 399Z","#c9a24a");
  flat("M-121 391 Q-14 405 124 386 L123 395 Q7 412 -122 397Z","#8c8268");
  pen("M-118 379 Q-74 391 20 382 M43 392 Q92 390 117 380 M-95 398 Q-76 422 -37 447 M-76 403 Q-23 481 111 541 M67 405 L119 457 M-98 471 L-111 553","#6a5e48",1.3);
  flat("M-116 405 L-83 459 L-117 569 L-102 463 M-63 415 Q3 476 121 548 Q-13 486 -63 415","#6f664e66");
  egyptCollar(m);
  head(m,egyptHead);
  if(m.purple){
    draw("M-139 189 L-62 166 Q-53 213 37 326 L66 426 L-27 402 Q-123 278 -139 189Z","#614b78",ink,3.4);
    flat("M-137 192 Q-93 298 -40 327 L-118 201 M-112 183 Q-75 299 -8 325 L-69 238 L-44 257 L-93 175 M-76 172 Q-66 213 18 314 L-53 237Z","#342941");
    pen("M-120 190 Q-82 283 -41 302 M-87 179 Q-68 228 -24 278 M-133 195 L-124 225","#9781aa",4);
    pen("M-117 191 Q-88 274 -24 315 M-91 180 Q-71 243 -7 300 M-65 172 L-53 213",ink,1.6);
    drape();
    return;
  }
  // Folded arms. The top forearm crosses over the far wrist.
  draw("M131 195 Q159 207 160 239 L173 316 Q176 338 158 341 L-81 356 L-123 335 L103 294 L107 244",skin);
  flat("M115 238 L144 289 L124 288 L152 300 L103 305Z",shade);
  draw("M-128 193 Q-156 206 -159 246 L-173 316 Q-179 353 -150 354 L86 326 L106 301 L59 289 L-105 293 L-112 234",skin);
  flat("M-147 230 L-161 314 Q-167 346 -143 346 L-22 333 L-93 348 L-146 353 Q-177 354 -170 319 L-158 251Z",shade);
  draw("M23 296 Q77 267 96 275 L117 288 L136 298 Q141 308 127 305 Q126 312 118 312 L107 320 L82 323 L48 317Z",skin,ink,2);
  pen("M88 282 L103 287 L129 305 M84 290 L100 296 L118 312 M81 298 L100 305 L108 319 M86 308 L95 314 M115 290 L120 291",ink,1.1);
  draw("M-102 302 Q-45 301 48 322 L130 330 Q164 343 167 327 L159 346 Q144 358 126 354 L-99 348 L-126 328Z",skin);
  flat("M-82 337 Q114 352 148 346 L162 341 L146 353 L-85 347Z",shade);
  draw("M-91 304 Q-108 289 -126 296 L-142 306 Q-150 316 -139 316 Q-143 323 -135 324 Q-137 331 -129 332 Q-130 341 -119 340 L-90 346 L-73 318",skin,ink,2);
  pen("M-139 316 L-124 305 L-111 305 M-135 324 L-118 313 L-107 314 M-129 332 L-116 322 L-103 322 M-102 329 L-115 331 M-134 284 L-108 295 M100 304 L137 321 M-93 320 L-82 317");
  pair(()=>{
    draw("M108 239 L161 228 L165 248 L106 257Z",gold,ink,1.8);
    pen("M110 253 L163 243 M110 244 L160 234",ink,1.2);
    pen("M119 244 L118 249 M126 243 L125 247 M144 239 L144 244","#815533",1);
  });
  draw("M-83 300 L-66 302 L-77 349 L-94 347Z M43 293 L57 288 L66 322 L50 323Z",gold,ink,1.7);
  pen("M-79 302 L-90 346 M-70 303 L-81 347 M48 292 L56 322",white,2);
  pen("M-141 342 L-134 346 M-137 341 L-130 345 M-133 341 L-127 344 M-94 274 L-83 284 M-89 272 L-78 282 M-84 271 L-73 281 M125 275 L129 283 M130 274 L134 282 M-22 340 L1 343 M-4 340 L14 343","#5e3328ad",.95);
}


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

function head(m,art){
  group(0,151,m.purple?1:.91,m.tilt,()=>{
    stretch(.94,1,()=>group(0,-151,1,0,()=>art(m)));
  });
}

function sheet(n,fn){
  const c=document.createElement("canvas");c.width=c.height=n;
  fn(c.getContext("2d"),n);return c;
}
const grain=g.createPattern(sheet(512,(c,n)=>{
  const pix=c.createImageData(n,n), r=createRng(771);
  for(let i=0;i<pix.data.length;i+=4){
    const v=r()<.5?0:255;
    pix.data[i]=pix.data[i+1]=pix.data[i+2]=v;
    pix.data[i+3]=r()*8;
  }
  c.putImageData(pix,0,0);
}),"repeat");
const paper=sheet(1152,(c,n)=>{
  const img=c.createImageData(n,n),r=createRng(88);
  for(let i=0;i<n*n;i++){
    const u=i%n,v=(i/n)|0;
    const a=224+noise2D(u/93,v/93,93)*8+noise2D(u/32,v/32)*7+noise2D(u/6,v/6,8)*4+9*r()-5;
    img.data.set([a,a,a+1,255],4*i);
  }
  c.putImageData(img,0,0);
  for(let i=0;i<1840;i++){
    const x=r()*n,y=r()*n;
    c.beginPath();c.moveTo(x,y);
    const dir=r()*TAU;
    for(let j=1;j<(i%8)+2;j++)c.lineTo(x+j*4*cos(dir)+r()*5,y+j*4*sin(dir)+r()*5);
    c.strokeStyle=i%3?"#ffffff52":"#2b1a2121";c.lineWidth=.3+r()*.9;c.stroke();
  }
  // A few broken creases with a pale lip, in the paper only.
  for(let i=0;i<52;i++){
    let x=r()*n,y=r()*n,dir=r()*TAU;
    for(let j=0;j<5+i%14;j++){
      const a=x,b=y;
      dir+=r()-.5;x+=6*cos(dir);y+=6*sin(dir);
      if(r()<.22)continue;
      c.beginPath();c.moveTo(a,b);c.lineTo(x,y);
      c.lineWidth=r()*1.1;c.strokeStyle="#362b3340";c.stroke();
      c.save();c.translate(1,1);c.strokeStyle="#ffffffaa";c.stroke();c.restore();
    }
  }
});

function backdrop(pale,drift=0,opacity=1){
  const {W,H}=st;
  if(pale){g.drawImage(paper,0,0,W,H);return}
  g.fillStyle=opacity<.6?"#25242a":"#232727";g.fillRect(0,0,W,H);
  g.save();g.globalAlpha=.032;
  g.drawImage(paper,0,0,W,H);g.restore();
  g.save();
  g.translate(-drift,0);
  g.strokeStyle="rgba(152,172,166,"+(.21*opacity)+")";g.lineWidth=2.3;
  g.beginPath();
  for(let i=-12;i<=12;i++){
    const x=W/2+103*i,y=H/2+103*i,bow=(y-H/2)*.067;
    g.moveTo(x*.975+W*.0125,-10);g.quadraticCurveTo(x*1.026-W*.013,H*.5,x*.975+W*.0125,H+10);
    g.moveTo(-120,y-bow);g.quadraticCurveTo(W*.48,y+bow,W+120,y-bow);
  }
  g.stroke();g.restore();
}
