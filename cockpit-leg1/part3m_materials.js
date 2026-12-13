// ---------- glow materials (shaders) ----------
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const PV = `uniform float uT; uniform float uWind; uniform float uSz; uniform float uFar; uniform float uK; attribute float aSize; attribute float aAlpha; attribute vec3 aCol; varying vec3 vC; varying float vA;
void main(){ vec3 p = position; if (uWind>0.5){ float yy=p.y; float atm = step(-1100.0, yy); float w = atm*(8.0 + 70.0*smoothstep(-1100.0, 0.0, yy)); p.x = mod(p.x + uT*w + 280.0, 560.0) - 280.0;
    float man = step(yy, -1100.0)*step(-2400.0, yy); float cor = step(yy, -2400.0);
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
const PVS = `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const FBM = `float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(7.1,3.3); a*=0.5; } return s; }`;
const EARM = new THREE.ShaderMaterial({ vertexShader: PVS,
  fragmentShader: `uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE} ${FBM}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); float f=fbm(vec2(lon*2.2+3.0, lat*2.6)); float land=smoothstep(0.50,0.54,f);
    vec3 oc=mix(vec3(0.02,0.09,0.30), vec3(0.05,0.24,0.58), vn(vec2(lon*9.0,lat*9.0))); vec3 lc=mix(vec3(0.10,0.30,0.10), vec3(0.50,0.40,0.22), fbm(vec2(lon*5.0,lat*5.0+2.0))); vec3 c=mix(oc,lc,land);
    c=mix(c, vec3(0.92,0.96,1.0), smoothstep(1.15,1.3,abs(lat)));
    float cl=smoothstep(0.52,0.78, fbm(vec2(lon*4.5+uT*0.012, lat*8.0+1.0))); c=mix(c, vec3(0.95,0.97,1.0), cl*0.85);
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.65,0.45,0.62)); float d=dot(N,L); float lit=0.04+1.0*smoothstep(-0.12,0.5,d);
    float city=step(0.80, vn(vec2(lon*40.0,lat*40.0)))*land*(1.0-smoothstep(-0.1,0.15,d)); float rim=pow(1.0-abs(dot(N,normalize(vV))),2.6);
    vec3 col=c*lit+vec3(1.0,0.8,0.4)*city*0.9+vec3(0.25,0.55,1.0)*rim*(0.35+0.9*smoothstep(-0.4,0.4,d)); gl_FragColor=vec4(col,1.0); }`,
  uniforms: { uT: { value: 0 } } });
const MOONM = new THREE.ShaderMaterial({ vertexShader: PVS,
  fragmentShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE} ${FBM}
  void main(){ vec3 n=normalize(vP); float lon=atan(n.z,n.x), lat=asin(n.y); float f=fbm(vec2(lon*3.0,lat*3.0)); float mar=smoothstep(0.52,0.6,fbm(vec2(lon*1.6+9.0,lat*1.7)));
    float cr=smoothstep(0.80,0.95,vn(vec2(lon*22.0,lat*22.0)))*0.35+smoothstep(0.85,0.97,vn(vec2(lon*55.0,lat*55.0)))*0.25;
    vec3 c=mix(vec3(0.62,0.61,0.60), vec3(0.30,0.30,0.32), mar*0.8)*(0.8+0.4*f)-cr*0.35;
    vec3 N=normalize(vN); vec3 L=normalize(vec3(-0.65,0.45,0.62)); float lit=0.03+1.05*smoothstep(-0.08,0.5,dot(N,L)); float rim=pow(1.0-abs(dot(N,normalize(vV))),3.0);
    gl_FragColor=vec4(c*lit+vec3(0.7,0.75,0.85)*rim*0.25*smoothstep(-0.3,0.4,dot(N,L)),1.0); }`,
  uniforms: {} });
