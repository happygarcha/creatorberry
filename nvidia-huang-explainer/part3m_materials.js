// ---------- Material: one shader, two modes (0 = greyscale tone, 1 = normal + linear depth) ----------
const U = { uMode: { value: 0 } };
const CTL = { uBuilt: { value: 1e5 } };      // tunnel lining / bore exist only where world x < uBuilt (the boring machine's progress)
const VS = `
#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vWN; varying vec2 vUv; varying float vVZ; varying vec3 vWP;
void main(){
  vec4 mvPosition = modelViewMatrix * vec4(position,1.);
  vN = normalize(normalMatrix*normal);
  vWN = normalize(mat3(modelMatrix)*normal);
  vUv = uv; vVZ = -mvPosition.z; vWP = (modelMatrix*vec4(position,1.)).xyz;
  gl_Position = projectionMatrix*mvPosition;
  #include <clipping_planes_vertex>
}`;
const FS = `
#include <clipping_planes_pars_fragment>
uniform float uMode; uniform vec3 uColor; uniform float uKind; uniform float uBuilt;
varying vec3 vN; varying vec3 vWN; varying vec2 vUv; varying float vVZ; varying vec3 vWP;
float hatch(float period){ float h = mod(gl_FragCoord.x + gl_FragCoord.y, period); return smoothstep(0.6, 1.6, h) * (1. - smoothstep(2.6, 3.6, h)); }
void main(){
  #include <clipping_planes_fragment>
  if(uMode>0.5){
    vec3 n = normalize(vN); if(!gl_FrontFacing) n = vec3(0.,0.,1.);
    gl_FragColor = vec4(n, vVZ); return;
  }
  if(uKind>11.5){ vec3 c = mix(vec3(.97,.90,.88), uColor, hatch(9.)*.9); gl_FragColor = vec4(c,1.); return; }
  if(uKind>9.5){                                                // 10 = water: accent hatching on a pale tint, on every face
    vec3 c = mix(vec3(.88,.94,1.), uColor, hatch(9.)*.9); gl_FragColor = vec4(c,1.); return;
  }
  if(uKind>8.5){                                                // 9 = bore: the empty inside of the tunnel, plain light
    gl_FragColor = vec4(uColor*(gl_FrontFacing ? .97 : 1.), 1.); return;
  }
  bool lit = (uKind>6.5 && uKind<7.5);
  if(!gl_FrontFacing){                                          // section faces: hatching
    vec3 c = lit ? uColor : mix(vec3(.90), vec3(.34), hatch(10.));
    gl_FragColor = vec4(c,1.); return;
  }
  vec3 n = normalize(vWN);
  vec3 L = normalize(vec3(-.35,1.,.55));
  float d = max(dot(n,L),0.);
  float tone = .82 + .18*d + .03*n.y;
  vec3 col = uColor;
  if(uKind>3.5 && uKind<4.5){ col = mix(vec3(.88), vec3(.56), hatch(10.)); tone = 1.; }
  if(lit) tone = .94 + .06*d;
  gl_FragColor = vec4(col*min(tone,1.0), 1.);
}`;
function mat(hex, kind = 0) {
  return new THREE.ShaderMaterial({ uniforms: { uMode: U.uMode, uBuilt: CTL.uBuilt, uColor: { value: new THREE.Color(hex) }, uKind: { value: kind } },
    vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, clipping: true });
}
const RED_GL = 0xc43c32;
const M = {
  ground: mat(0xf2f2ee), plastic: mat(0xe6e6e2, 4), white: mat(0xfbfbf9), metal: mat(0xededea), metal2: mat(0xdcdcd8), dark: mat(0x555553), mid: mat(0x9a9a97),
  silicon: mat(ACC_GL, 10), blue: mat(ACC_GL, 7), red: mat(RED_GL, 7), redHatch: mat(RED_GL, 12), yellow: mat(0xe8e6de),
};

const scene = new THREE.Scene();
const root = new THREE.Group(); scene.add(root);
