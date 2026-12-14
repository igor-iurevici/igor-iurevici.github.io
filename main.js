import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

// Scene (same look as the original: wireframe mesh + point cloud).
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

let renderer;
try {
  renderer = new THREE.WebGLRenderer();
} catch {
  // No WebGL available: skip the decorative background.
}

if (renderer) {
  renderer.setClearColor(0xffffff, 1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.body.appendChild(renderer.domElement);

  // Geometry
  const geometry = new THREE.TorusGeometry(10, 4, 16, 100);
  const materialMesh = new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true, transparent: true, opacity: 0.02 });
  const materialPoints = new THREE.PointsMaterial({ size: 0.05, color: 0x111111, transparent: true, opacity: 0.02 });
  const torusPoints = new THREE.Points(geometry, materialPoints);
  const torusMesh = new THREE.Mesh(geometry, materialMesh);
  scene.add(torusPoints);
  scene.add(torusMesh);

  camera.position.set(5, 10, 10);

  let toRight = true;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function animate() {
    requestAnimationFrame(animate);

    if (!reduceMotion.matches) {
      torusMesh.rotation.x += 0.0005;
      torusMesh.rotation.y += 0.0005;
      torusPoints.rotation.x += 0.0005;
      torusPoints.rotation.y += 0.0005;

      // Bounce between x = -10 and x = 10. The old code compared both
      // bounds against +10, so the torus drifted away forever.
      if (torusPoints.position.x >= 10) toRight = false;
      if (torusPoints.position.x <= -10) toRight = true;
      const dx = toRight ? 0.001 : -0.001;
      torusMesh.position.x += dx;
      torusPoints.position.x += dx;
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// Lightbox: the native <dialog> provides Escape-to-close, focus trapping
// and focus return for free.
const lightbox = document.getElementById("lightbox");
const lightboxImg = lightbox.querySelector("img");

document.querySelectorAll(".image-button").forEach((button) => {
  button.addEventListener("click", () => {
    const img = button.querySelector("img");
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.showModal();
  });
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target.closest(".lightbox-close")) {
    lightbox.close();
  }
});
