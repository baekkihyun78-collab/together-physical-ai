// 모든 3D 화면이 함께 쓰는 무대: 렌더러, 조명, 바닥, 화면에 보일 때만 도는 루프
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createStage(el, { eye, look, fov = 40, bg = 0x1b2847, grid = true, orbit = true, near = 5, far = 13 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: bg === null });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  if (bg !== null) {
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, near, far);
  }
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.01, 60);
  camera.position.set(...eye);
  camera.lookAt(...look);
  let controls = null;
  if (orbit) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...look);
    controls.enableDamping = true;
    controls.enableZoom = false; // 페이지 스크롤을 가로채지 않도록
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.update();
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x5a6da0, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(2, 4, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
  scene.add(sun, sun.target);
  let gridObj = null;
  if (grid) {
    gridObj = new THREE.GridHelper(24, 48, 0x4d6199, 0x2c3c66);
    scene.add(gridObj);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  let onResize = null;
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onResize?.(w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  let raf = 0, visible = true, last = 0, tick = () => {};
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    if (!visible) return;
    tick(dt);
    controls?.update();
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(el);
  return {
    THREE, renderer, scene, camera, controls, grid: gridObj, sun, el,
    start(fn, resizeFn) { tick = fn; onResize = resizeFn; resize(); raf = requestAnimationFrame(loop); },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls?.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export const COLORS = { white: 0xf3f6ff, steel: 0x3a4a74, coral: 0xff8562, sky: 0x7cc8ff, yellow: 0xffd24a, mint: 0x7fe0b4 };
export const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.48, ...extra });
const UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
// 길이 1짜리 원기둥 메시를 두 점 사이에 맞춥니다.
export function between(mesh, a, b, r) {
  A.set(...a); B.set(...b); D.subVectors(B, A);
  const len = D.length();
  mesh.visible = len > 1e-4;
  if (!mesh.visible) return;
  mesh.position.addVectors(A, B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, D.multiplyScalar(1 / len));
  mesh.scale.set(r, len, r);
}
