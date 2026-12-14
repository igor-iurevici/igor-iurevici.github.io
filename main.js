// Background: a slowly rotating wireframe torus on a 2D canvas.
// Dependency-free replacement for the previous three.js scene.
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

const R = 10, r = 4;          // torus radii
const SEG_U = 64, SEG_V = 12; // wireframe resolution
const OPACITY = 0.02;         // bump toward 0.05 for a more visible effect
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

let width = 0, height = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (reduceMotion.matches) draw(0);
}

function draw(t) {
  const ax = t * 0.03, ay = t * 0.05;
  const cx = Math.cos(ax), sx = Math.sin(ax);
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const drift = Math.sin(t * 0.05) * width * 0.08;
  const unit = Math.min(width, height) / 24;
  const f = 30, dist = 42;

  // Project the torus grid once per frame.
  const pts = [];
  for (let i = 0; i <= SEG_U; i++) {
    const u = (i / SEG_U) * Math.PI * 2;
    const row = [];
    for (let j = 0; j <= SEG_V; j++) {
      const v = (j / SEG_V) * Math.PI * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u);
      const y = (R + r * Math.cos(v)) * Math.sin(u);
      const z = r * Math.sin(v);
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      const x2 = x * cy + z1 * sy;
      const z2 = -x * sy + z1 * cy;
      const s = (f / (dist + z2)) * unit;
      row.push([width / 2 + drift + x2 * s, height / 2 + y1 * s]);
    }
    pts.push(row);
  }

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = `rgba(17, 17, 17, ${OPACITY})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= SEG_U; i++) {
    ctx.moveTo(pts[i][0][0], pts[i][0][1]);
    for (let j = 1; j <= SEG_V; j++) ctx.lineTo(pts[i][j][0], pts[i][j][1]);
  }
  for (let j = 0; j <= SEG_V; j++) {
    ctx.moveTo(pts[0][j][0], pts[0][j][1]);
    for (let i = 1; i <= SEG_U; i++) ctx.lineTo(pts[i][j][0], pts[i][j][1]);
  }
  ctx.stroke();
}

let raf = 0;
function frame(now) {
  draw(now / 1000);
  raf = requestAnimationFrame(frame);
}
function start() {
  if (!reduceMotion.matches && !raf) raf = requestAnimationFrame(frame);
}
function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
}

window.addEventListener("resize", resize);
reduceMotion.addEventListener("change", () => { stop(); draw(0); start(); });
document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
resize();
draw(0);
start();

// Lightbox: the native <dialog> provides Escape-to-close, focus trapping
// and focus return for free.
const lightbox = document.getElementById("lightbox");
const lightboxImg = lightbox.querySelector("img");

document.addEventListener("click", (event) => {
  const button = event.target.closest(".image-button");
  if (button) {
    const img = button.querySelector("img");
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.showModal();
    return;
  }
  if (event.target === lightbox || event.target.closest(".lightbox-close")) {
    lightbox.close();
  }
});
