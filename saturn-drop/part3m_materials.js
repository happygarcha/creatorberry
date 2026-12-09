// ---------- glow materials (shaders) ----------
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const PV = `uniform float uT; uniform float uWind; uniform float uSz; uniform float uFar; uniform float uK; attribute float aSize; attribute float aAlpha; attribute vec3 aCol; varying vec3 vC; varying float vA;
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float atm = step(-1050.0, yy); float w = atm*(8.0 + 70.0*smoothstep(-1050.0, 0.0, yy)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0;
    float man = step(yy, -1050.0)*step(-1450.0, yy); float cor = step(yy, -1450.0);
    p.z += atm*sin(uT*0.4+yy*0.05)*8.0 + cor*26.0*cos(uT*0.5+yy*0.013+p.x*0.01); p.x += cor*20.0*sin(uT*0.4+yy*0.017+p.z*0.012); p.y += man*22.0*sin(uT*0.6+p.x*0.02+p.z*0.025) + atm*4.0*sin(uT*0.5 + p.x*0.03); }
  vec4 mv = modelViewMatrix*vec4(p,1.0); float d=-mv.z; gl_Position = projectionMatrix*mv; gl_PointSize = clamp(aSize*uSz/max(d,1.0), 1.0, 380.0);
  float nf = uFar>0.5 ? 1.0 : smoothstep(40.0,230.0,d)*(1.0-smoothstep(1800.0,3400.0,d)); vC = aCol; vA = aAlpha*nf*uK; }`;
const PF = `varying vec3 vC; varying float vA; void main(){ vec2 q=gl_PointCoord-0.5; float r2=dot(q,q)*4.0; if(r2>1.0) discard; float a=exp(-r2*3.4)*vA; gl_FragColor=vec4(vC,a); }`;
function pointsMat(wind, far) { return new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uWind: { value: wind }, uSz: { value: 3583 }, uFar: { value: far }, uK: { value: 1 } } }); }
function makePoints(P, C, S, A, wind = 0, far = 0) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(S), 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(A), 1));
  const m = new THREE.Points(g, pointsMat(wind, far)); m.frustumCulled = false; root.add(m); return m;
}
const FV = `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`;
const FF = `uniform vec3 uRim; uniform vec3 uBase; uniform float uPow; uniform float uAmp; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uBase + uRim*f*uAmp, mix(1.0, f, step(0.5, 1.0-uA))*max(uA,0.0) + step(0.5, uA)*0.0); }`;
function fres(rim, base, pw = 2.2, amp = 1.6, a = 1.0, add = false, depth = true) {
  return new THREE.ShaderMaterial({ vertexShader: FV, fragmentShader: `uniform vec3 uRim; uniform vec3 uBase; uniform float uPow; uniform float uAmp; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))), uPow); ${add ? 'gl_FragColor = vec4(uRim*uAmp, f*uA);' : 'gl_FragColor = vec4(uBase + uRim*f*uAmp, 1.0);'} }`,
    transparent: add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !add, depthTest: depth, side: add ? THREE.FrontSide : THREE.FrontSide, uniforms: { uRim: { value: new THREE.Color(...rim) }, uBase: { value: new THREE.Color(...base) }, uPow: { value: pw }, uAmp: { value: amp }, uA: { value: a } } });
}
const PLAN = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; uniform float uR; uniform float uRot; uniform float uDim; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float L = uRot>0.5 ? vP.x/uR*1.1 : asin(n.y); float lon = uRot>0.5 ? vP.z/uR*3.0 : atan(n.z,n.x);
    float tb = vn(vec2(lon*2.6+uT*0.02, L*13.0)) - 0.5; float b = sin(L*27.0 + tb*4.2) * 0.5 + 0.5; float f = vn(vec2(lon*7.0, L*60.0+tb*8.0));
    vec3 c = mix(vec3(0.95,0.86,0.72), vec3(0.62,0.34,0.17), b); c = mix(c, vec3(0.99,0.95,0.88), smoothstep(0.55,0.9,f)*0.45*(1.0-b)); c = mix(c, vec3(0.45,0.22,0.12), smoothstep(0.7,1.0,b)*0.5);
    float dx=(lon-0.9)*cos(-0.32)/0.34, dy=(L+0.32)/0.12; float sp=smoothstep(1.0,0.45,dx*dx+dy*dy); c=mix(c,vec3(0.82,0.24,0.14),sp*0.9);
    vec3 N=normalize(vN); float dif=clamp(dot(N,normalize(vec3(-0.45,0.55,0.75))),0.0,1.0); float rim=pow(1.0-abs(dot(N,normalize(vV))),3.0);
    vec3 col = c*(0.10+1.0*dif)*uDim + vec3(1.0,0.62,0.28)*rim*0.9; gl_FragColor=vec4(col, uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uR: { value: 430 }, uRot: { value: 0 }, uDim: { value: 1 } } });

const SUNM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; uniform float uR; uniform float uRot; uniform float uDim; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); vec2 g = uRot>0.5 ? vP.xz/uR*60.0 : vec2(atan(n.z,n.x)*3.0, asin(n.y)*3.0);
    float gr = vn(g*8.0+uT*0.12)*0.55 + vn(g*21.0-uT*0.17)*0.45; float big = vn(g*1.6+3.0);
    float spot = smoothstep(0.17,0.09, vn(g*2.2+7.0)); float spot2 = smoothstep(0.15,0.08, vn(g*3.1+19.0));
    vec3 c = mix(vec3(1.0,0.42,0.07), vec3(1.0,0.93,0.58), smoothstep(0.25,0.8,gr)); c = mix(c, vec3(1.0,0.62,0.18), smoothstep(0.55,0.8,big)*0.35);
    c *= 1.0 - 0.8*max(spot,spot2);
    float mu = clamp(dot(normalize(vN),normalize(vV)),0.0,1.0); c *= 0.30 + 0.70*pow(mu,0.55);
    gl_FragColor=vec4(c*uDim*1.25, uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 }, uR: { value: 430 }, uRot: { value: 0 }, uDim: { value: 1 } } });


// ---- Saturn: banded gas giant globe + ring disc ----
const SATM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uT; uniform float uA; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); vec2 q=vec2((lon - uT*0.02)*2.0, lat*3.0); q.x += 0.5*vn(q*vec2(1.0,6.0)+uT*0.03);
    float band = 0.5+0.5*sin(lat*26.0 + vn(vec2(lon*2.0,lat*8.0))*2.0); float sh = vn(vec2(q.x*3.0, lat*40.0))*0.35;
    vec3 c = mix(vec3(0.93,0.80,0.52), vec3(0.78,0.60,0.34), band); c = mix(c, vec3(1.0,0.93,0.72), sh); c = mix(c, vec3(0.55,0.42,0.28), smoothstep(0.95,1.4,lat)*0.5);
    float hx = smoothstep(1.2,1.35,lat); c = mix(c, vec3(0.38,0.34,0.30), hx*(0.5+0.5*sin(lon*6.0)*0.5));
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.8,0.3,0.6)); float lit = 0.08 + 0.98*smoothstep(-0.1,0.55,dot(N,L)); float rim=pow(1.0-abs(dot(N,normalize(vV))),3.0);
    vec3 col = c*lit + vec3(1.0,0.85,0.55)*rim*0.7*(0.25+0.75*smoothstep(-0.3,0.4,dot(N,L))); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uT: { value: 0 }, uA: { value: 1 } } });
const RINGM = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform float uA; varying vec3 vP; ${NOISE}
  void main(){ float r=length(vP.xy)/430.0; float t=(r-1.25)/(2.25-1.25); if(t<0.0||t>1.0) discard; float g=smoothstep(0.58,0.60,t)*(1.0-smoothstep(0.63,0.66,t)); float bands=0.55+0.45*sin(t*95.0+vn(vec2(t*40.0,1.0))*4.0); float a=(0.25+0.75*smoothstep(0.0,0.12,t))*bands*(1.0-g)*(1.0-smoothstep(0.93,1.0,t)); vec3 c=mix(vec3(0.62,0.52,0.40), vec3(0.95,0.88,0.72), bands); gl_FragColor=vec4(c, a*uA); }`,
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0.9 } } });
const VENM = SATM;
function genVenusTex(W = 1024) {
  const r = mulberry(31); function layer(F) { const g = new Float32Array(F * F); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { x = x * F; y = y * F; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = (i, j) => g[((j % F + F) % F) * F + ((i % F + F) % F)]; return (a(x0, y0) * (1 - sx) + a(x0 + 1, y0) * sx) * (1 - sy) + (a(x0, y0 + 1) * (1 - sx) + a(x0 + 1, y0 + 1) * sx) * sy; }; }
  const L = [4, 8, 16, 32, 64].map(layer), V = [6, 12].map(layer), D = new Uint8Array(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / W; let h = 0, am = 0.5, sum = 0; for (const l of L) { h += l(u, v) * am; sum += am; am *= 0.55; } h /= sum; const rid = 1 - Math.abs(2 * V[0](u, v) - 1); const cr = Math.abs(V[1](u + 0.37, v + 0.11) - 0.5) < 0.012 ? 1 : 0; const k = (y * W + x) * 4; D[k] = Math.max(0, Math.min(255, (0.65 * h + 0.35 * rid * rid) * 255)); D[k + 1] = cr * 255; D[k + 2] = 0; D[k + 3] = 255; }
  const t = new THREE.DataTexture(D, W, W, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const VTEX = genVenusTex();
const VGR = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying float vZ; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D uTex; uniform float uA; uniform float uPulse; varying vec3 vP; varying float vZ;
  void main(){ vec2 uv=vP.xz/1500.0; vec4 t0=texture2D(uTex,uv); float h1=texture2D(uTex,uv+vec2(0.003,0.002)).r; float slope=(t0.r-h1)*2.2;
    vec3 alb=mix(vec3(0.30,0.12,0.06), vec3(0.80,0.42,0.20), smoothstep(0.3,0.8,t0.r)); vec3 col=alb*(0.95+slope*1.6);
    float f=1.0-exp(-vZ*0.0042); col=mix(col, vec3(0.50,0.28,0.17), f); gl_FragColor=vec4(col,uA); }`,
  transparent: true, uniforms: { uTex: { value: VTEX }, uA: { value: 1 }, uPulse: { value: 0 } } });
