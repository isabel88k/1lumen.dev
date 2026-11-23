import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createMacbookScreen } from "./macbookScreen";

const TURN = Math.PI * 2;
const MODEL_URL = "/models/macbook.glb";
// The emissive display primitive in the supplied GLB, distinct from the bezel and lid.
const DISPLAY_MESH = "abgVijaHVNRUvcc";
const DESKTOP = "(min-width: 768px)";
const clamp = THREE.MathUtils.clamp;

function disposeScene(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const bitmaps = new Set();

  root.traverse((node) => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) {
      for (const material of [node.material].flat()) materials.add(material);
    }
  });

  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value);
    }
    material.dispose();
  }
  for (const texture of textures) {
    if (typeof texture.image?.close === "function") bitmaps.add(texture.image);
    texture.dispose();
  }
  for (const bitmap of bitmaps) bitmap.close();
  for (const geometry of geometries) geometry.dispose();
  root.clear();
}

function makeContactShadow() {
  const brush = document.createElement("canvas");
  brush.width = brush.height = 128;
  const ctx = brush.getContext("2d");
  const falloff = ctx.createRadialGradient(64, 64, 2, 64, 64, 63);
  falloff.addColorStop(0, "rgba(28, 37, 46, 0.29)");
  falloff.addColorStop(0.48, "rgba(28, 37, 46, 0.16)");
  falloff.addColorStop(1, "rgba(28, 37, 46, 0)");
  ctx.fillStyle = falloff;
  ctx.fillRect(0, 0, 128, 128);

  const pivot = new THREE.Group();
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.85, 3.35),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(brush),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  plane.material.map.colorSpace = THREE.SRGBColorSpace;
  plane.rotation.x = -Math.PI / 2;
  plane.position.z = 0.34;
  pivot.add(plane);
  return pivot;
}

export function mountMacbook(stage, hero, { motion, onReady, onError, onSpinEnd }) {
  const desktop = window.matchMedia(DESKTOP);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const { signal } = controller;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: desktop.matches,
    powerPreference: desktop.matches ? "default" : "low-power",
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0xffffff, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "block h-full w-full";
  stage.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  camera.position.set(0, 2.0, 7.5);
  camera.lookAt(0, -0.05, 0);

  const key = new THREE.DirectionalLight(0xfffaf4, 1.65);
  key.position.set(-3, 5, 4);
  const rim = new THREE.DirectionalLight(0xc9daea, 1.45);
  rim.position.set(3, 2, -4);
  const pivot = new THREE.Group();
  pivot.rotation.order = "YXZ";
  scene.add(key, rim, pivot);

  let environment;
  let shadow;
  let displayMaterial;
  let screen;
  let logo;
  let mobile;
  let frameId;
  let lastRender = 0;
  let elapsed = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let visible = false;
  let ready = false;
  let running = false;
  let disposed = false;

  let lastMode = motion.mode;
  let spin = null;
  let drag = null;
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let mouseX = 0;
  let mouseY = 0;
  let offsetX = 0;
  let offsetY = 0;
  let freeView = "logo";
  let view = "logo";

  const wordmark = new Image();
  wordmark.onload = () => { logo = wordmark; };

  function resize() {
    if (disposed) return;
    const nextMobile = !desktop.matches;
    if (displayMaterial && (!screen || mobile !== nextMobile)) {
      screen?.texture.dispose();
      screen = createMacbookScreen(nextMobile);
      screen.draw(view, logo);
      displayMaterial.map = screen.texture;
      displayMaterial.needsUpdate = true;
    }
    mobile = nextMobile;

    const nextWidth = stage.clientWidth;
    const nextHeight = stage.clientHeight;
    const nextDpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height && nextDpr === dpr)) return;
    width = nextWidth;
    height = nextHeight;
    if (dpr !== nextDpr) {
      dpr = nextDpr;
      renderer.setPixelRatio(dpr);
    }
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const span = Math.max(3.48, 5.25 / aspect);
    camera.top = span / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frameId);
    lastRender = 0;
  }

  function syncVisibility() {
    const shouldRun = !disposed && displayMaterial && visible && !document.hidden;
    if (shouldRun && !running) {
      running = true;
      frameId = requestAnimationFrame(render);
    } else if (!shouldRun && running) stop();
  }

  function resetPointer() {
    const previous = drag;
    drag = null;
    if (previous && canvas.hasPointerCapture(previous.id)) canvas.releasePointerCapture(previous.id);
    mouseX = mouseY = 0;
  }

  function setRotation(dt) {
    if (lastMode !== motion.mode) {
      if (spin) onSpinEnd();
      lastMode = motion.mode;
      resetPointer();
      spin = null;
      yaw = pitch = targetYaw = targetPitch = 0;
    }

    if (motion.mode === "scroll") {
      yaw = -motion.progress * TURN;
      pitch = reducedMotion.matches ? 0 : Math.sin(motion.progress * TURN) * 0.038;
      view = motion.progress < 0.5 ? "logo" : "dashboard";
      return;
    }

    const blend = 1 - Math.exp(-dt * 15);
    if (spin) {
      spin.time += dt;
      if (spin.time < spin.align) {
        const alignProgress = spin.time / spin.align;
        yaw = THREE.MathUtils.lerp(spin.from, spin.front, alignProgress * (2 - alignProgress));
      } else {
        const progress = clamp((spin.time - spin.align) / 0.95, 0, 1);
        yaw = spin.front - (0.5 - Math.cos(progress * Math.PI) / 2) * TURN;
        if (progress >= 0.5) freeView = spin.nextView;
        if (progress === 1) {
          yaw = targetYaw = 0;
          spin = null;
          onSpinEnd();
        }
      }
    } else yaw = THREE.MathUtils.lerp(yaw, targetYaw, blend);
    pitch = THREE.MathUtils.lerp(pitch, targetPitch, blend);
    view = freeView;
  }

  function render(now) {
    if (!running) return;
    frameId = requestAnimationFrame(render);
    const delta = lastRender ? now - lastRender : 1000 / 60;
    if (lastRender && mobile && delta < 1000 / 30 - 1) return;
    const dt = Math.min(delta / 1000, 0.05);
    lastRender = now;
    elapsed += dt;
    try {
      setRotation(dt);
      const animate = !reducedMotion.matches;
      const hover = animate ? Math.sin(elapsed * 1.45) : 0;
      const parallax = animate && motion.mode === "scroll";
      offsetX = THREE.MathUtils.lerp(offsetX, parallax ? mouseX : 0, Math.min(1, dt * 7));
      offsetY = THREE.MathUtils.lerp(offsetY, parallax ? mouseY : 0, Math.min(1, dt * 7));
      pivot.position.y = hover * 0.065;
      pivot.rotation.set(pitch - offsetY * 0.085, yaw + offsetX * 0.09, hover * (mobile ? 0.034 : 0.017));
      shadow.rotation.y = yaw;
      shadow.scale.setScalar(1 + hover * 0.035);
      shadow.children[0].material.opacity = 0.88 - hover * 0.12;
      screen.draw(view, logo);
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onReady();
      }
    } catch {
      fallback();
    }
  }

  function pointerDown(event) {
    if (!ready || motion.mode !== "free" || spin || drag || event.button !== 0) return;
    stage.focus({ preventScroll: true });
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, delta: 0, time: event.timeStamp };
    canvas.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    if (drag?.id === event.pointerId && motion.mode === "free") {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      targetYaw += dx * 0.011;
      targetPitch = clamp(targetPitch + dy * 0.006, -0.34, 0.34);
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.delta = dx;
      drag.time = event.timeStamp;
      return;
    }
    if (motion.mode !== "scroll" || event.pointerType !== "mouse" || mobile) return;
    const rect = canvas.getBoundingClientRect();
    mouseX = clamp(2 * ((event.clientX - rect.left) / rect.width) - 1, -1, 1);
    mouseY = clamp(2 * ((event.clientY - rect.top) / rect.height) - 1, -1, 1);
  }

  function pointerEnd(event) {
    if (drag?.id !== event.pointerId) return;
    if (event.type === "pointerup" && event.timeStamp - drag.time < 70) {
      targetYaw += clamp(drag.delta * 0.03, -0.35, 0.35);
    }
    resetPointer();
  }

  function onKey(event) {
    if (!ready || motion.mode !== "free" || spin) return;
    switch (event.key) {
      case "ArrowLeft": targetYaw -= 0.24; break;
      case "ArrowRight": targetYaw += 0.24; break;
      case "ArrowUp": targetPitch = clamp(targetPitch - 0.1, -0.34, 0.34); break;
      case "ArrowDown": targetPitch = clamp(targetPitch + 0.1, -0.34, 0.34); break;
      default: return;
    }
    event.preventDefault();
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVisibility();
  });
  const sizes = new ResizeObserver(resize);

  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    controller.abort();
    intersection.disconnect();
    sizes.disconnect();
    wordmark.onload = null;
    wordmark.removeAttribute("src");
    logo = undefined;
    scene.environment = null;
    environment?.dispose();
    disposeScene(scene);
    screen = null;
    displayMaterial = null;
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  function fallback() {
    if (disposed) return;
    dispose();
    onError();
  }

  window.addEventListener("resize", resize, { signal });
  desktop.addEventListener("change", resize, { signal });
  document.addEventListener("visibilitychange", syncVisibility, { signal });
  canvas.addEventListener("webglcontextlost", fallback, { signal });
  canvas.addEventListener("pointerdown", pointerDown, { signal });
  canvas.addEventListener("pointermove", pointerMove, { signal });
  canvas.addEventListener("pointerleave", () => { mouseX = mouseY = 0; }, { signal });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(event, pointerEnd, { signal });
  }
  stage.addEventListener("keydown", onKey, { signal });
  intersection.observe(hero);
  sizes.observe(stage);
  resize();

  async function load() {
    // Fetch separately so leaving the variant can abort the large download.
    const response = await fetch(MODEL_URL, { signal });
    if (!response.ok) throw new Error("MacBook model unavailable");
    const data = await response.arrayBuffer();
    if (disposed) return;
    const { scene: model } = await new GLTFLoader().parseAsync(data, "/models/");
    if (disposed) {
      disposeScene(model);
      return;
    }

    pivot.add(model);
    const display = model.getObjectByName(DISPLAY_MESH);
    if (!display?.isMesh || !display.geometry.getAttribute("uv")) throw new Error("Missing MacBook display");

    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const scale = 3.55 / size.x;
    model.scale.multiplyScalar(scale);
    model.position.addScaledVector(center, -scale);
    display.material.dispose();
    displayMaterial = new THREE.MeshBasicMaterial({ toneMapped: false });
    display.material = displayMaterial;

    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    try {
      environment = pmrem.fromScene(room, 0.04);
      scene.environment = environment.texture;
      scene.environmentIntensity = 0.9;
    } finally {
      pmrem.dispose();
      room.dispose();
    }

    shadow = makeContactShadow();
    shadow.position.y = -size.y * scale / 2 - 0.10;
    scene.add(shadow);
    wordmark.src = "/lumen-wordmark-light.png";
    resize();
    syncVisibility();
  }

  void load().catch(fallback);

  return {
    dispose,
    spin() {
      if (!ready || disposed || spin || motion.mode !== "free") return false;
      const front = Math.round(yaw / TURN) * TURN;
      spin = {
        from: yaw,
        front,
        time: 0,
        align: Math.abs(front - yaw) > 0.02 ? 0.24 : 0,
        nextView: freeView === "logo" ? "dashboard" : "logo",
      };
      resetPointer();
      targetPitch = 0;
      return true;
    },
  };
}
