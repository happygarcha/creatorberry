// ---------- Renderer (dark glowing 3D) ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(PX, PY, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x02030a, 1);
const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
