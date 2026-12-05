// ---------- glow materials (shaders) ----------
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const PV = `uniform float uT; uniform float uWind; uniform float uSz; uniform float uFar; uniform float uK; attribute float aSize; attribute float aAlpha; attribute vec3 aCol; varying vec3 vC; varying float vA;
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float cz = (yy < -2000.0 || yy > -150.0) ? 0.0 : 1.0; float w = cz*(22.0*sin(yy*0.031+1.3)+9.0*sin(yy*0.11)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0; float sw = (yy < -600.0 && yy > -2000.0) ? 1.0 : 0.0;
    p.z += sin(uT*0.4+yy*0.05)*8.0*cz + sw*30.0*cos(uT*0.9+yy*0.017+p.x*0.01); p.x += sw*24.0*sin(uT*0.7+yy*0.021+p.z*0.012); p.y += (yy < -150.0 && yy > -600.0) ? 22.0*sin(uT*0.6+p.x*0.02+p.z*0.025) : sin(uT*0.5 + p.x*0.03)*5.0*cz; }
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

// ---- Mercury: procedural crater height map (generated once), lit with a raking sun ----
function genMercTex(W = 1024) {
  const H = new Float32Array(W * W), A = new Float32Array(W * W), r = mulberry(77), cr = [];
  for (let i = 0; i < 14; i++) cr.push([r(), r(), 70 + r() * 90]); for (let i = 0; i < 80; i++) cr.push([r(), r(), 20 + r() * 40]); for (let i = 0; i < 700; i++) cr.push([r(), r(), 3.5 + r() * 14]);
  for (const [cx, cy, R] of cr) { const px = Math.floor(cx * W), py = Math.floor(cy * W), ext = Math.ceil(R * 2.6), sc = Math.min(1, 0.3 + R / 60);
    for (let dy = -ext; dy <= ext; dy++) for (let dx = -ext; dx <= ext; dx++) { const d = Math.hypot(dx, dy) / R; if (d > 2.6) continue; const k = (((py + dy) % W + W) % W) * W + (((px + dx) % W + W) % W); let h = 0; if (d < 1) h = -(1 - d * d) * 0.9 * sc; h += Math.exp(-Math.pow((d - 1.05) * 4.0, 2)) * 0.45 * sc; H[k] += h; if (d > 1) A[k] += Math.exp(-(d - 1) * 1.6) * 0.5 * Math.min(1, R / 50); } }
  const D = new Uint8Array(W * W * 4); for (let k = 0; k < W * W; k++) { D[k * 4] = Math.max(0, Math.min(255, 128 + (H[k] + (r() - 0.5) * 0.06) * 120)); D[k * 4 + 1] = Math.max(0, Math.min(255, A[k] * 255)); D[k * 4 + 2] = 0; D[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, W, W, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const MERC_TEX = genMercTex();
const MERC = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D uTex; uniform float uA; uniform float uRot; uniform float uDay; uniform float uSl; uniform vec2 uLd; uniform float uDim; varying vec3 vP; varying vec3 vN; varying vec3 vV;
  void main(){ vec3 n=normalize(vP); vec2 uv; vec2 ld; float lit;
    if (uRot>0.5){ uv = vP.xz/2000.0; ld = uLd; lit = uDay; }
    else { uv = vec2(atan(n.z,n.x)/6.2832+0.5, asin(n.y)/3.1416+0.5)*vec2(2.0,1.0)*1.6; ld = vec2(-0.7,0.7); vec3 L = normalize(vec3(-1.0,0.35,0.55)); lit = smoothstep(-0.05,0.35,dot(normalize(vN),L)); }
    vec4 t0 = texture2D(uTex, uv); float h1 = texture2D(uTex, uv + ld*0.0035).r; float slope = (t0.r - h1)*uSl;
    vec3 alb = mix(vec3(0.30,0.28,0.27), vec3(0.66,0.62,0.57), clamp(t0.g*1.7 + (t0.r-0.5)*0.35, 0.0, 1.0));
    float shade = clamp(0.62 + slope, 0.0, 1.7); float mu = clamp(dot(normalize(vN),normalize(vV)),0.0,1.0);
    vec3 col = alb*(0.012 + lit*(0.30+shade*0.85))*uDim; if (uRot<0.5) col += vec3(1.0,0.75,0.45)*pow(1.0-mu,3.0)*0.35*lit;
    gl_FragColor=vec4(col, uA); }`,
  transparent: true, uniforms: { uTex: { value: MERC_TEX }, uA: { value: 1 }, uRot: { value: 0 }, uDay: { value: 1 }, uSl: { value: 3.0 }, uLd: { value: new THREE.Vector2(0, -1) }, uDim: { value: 1 } } });
