const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const images = [...document.querySelectorAll("#tray img")];
const thumbs = [...document.querySelectorAll("#tray button")];
const slider = document.getElementById("speed");
const speedOut = document.getElementById("speedOut");
const playBtn = document.getElementById("play");
const titleEl = document.getElementById("title");
const countEl = document.getElementById("count");

let index = 0;
let timer = null; // id returned by setInterval
let playing = true;
let fadeFrom = null,
  fadeStart = 0;
const FADE_MS = 300;

// Draw an image to fill the canvas (cover fit)
function cover(img, alpha) {
  const cw = canvas.width,
    ch = canvas.height;
  const iw = img.naturalWidth || 1280,
    ih = img.naturalHeight || 720;
  const s = Math.max(cw / iw, ch / ih);
  const w = iw * s,
    h = ih * s;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  ctx.globalAlpha = 1;
}

// Short crossfade between images
function paint(now) {
  const t = fadeFrom === null ? 1 : Math.min(1, (now - fadeStart) / FADE_MS);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (fadeFrom !== null && t < 1) cover(images[fadeFrom], 1);
  cover(images[index], t);
  if (t < 1) requestAnimationFrame(paint);
  else fadeFrom = null;
}

function show(i) {
  const n = images.length;
  fadeFrom = index;
  index = ((i % n) + n) % n; // wraps both ways, so the loop is infinite
  fadeStart = performance.now();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) fadeFrom = null;
  requestAnimationFrame(paint);
  titleEl.textContent = images[index].alt;
  countEl.textContent = index + 1 + " / " + n;
  thumbs.forEach((b, k) => b.classList.toggle("on", k === index));
}

function next() {
  show(index + 1);
}
function prev() {
  show(index - 1);
}

function start() {
  clearInterval(timer); // never stack two timers
  timer = setInterval(next, Number(slider.value));
}
function stop() {
  clearInterval(timer);
  timer = null;
}

function setPlaying(p) {
  playing = p;
  playBtn.textContent = p ? "Pause" : "Play";
  playBtn.setAttribute("aria-pressed", String(p));
  p ? start() : stop();
}

function showSpeed() {
  speedOut.textContent =
    (slider.value / 1000).toFixed(2).replace(/0$/, "") + " s";
}

// Slider: clear the old interval and start a new one at the new speed
slider.addEventListener("input", () => {
  showSpeed();
  if (playing) start();
});

playBtn.addEventListener("click", () => setPlaying(!playing));
document.getElementById("next").addEventListener("click", () => {
  next();
  if (playing) start();
});
document.getElementById("prev").addEventListener("click", () => {
  prev();
  if (playing) start();
});
thumbs.forEach((b) =>
  b.addEventListener("click", () => {
    show(Number(b.dataset.i));
    if (playing) start();
  }),
);
document.addEventListener("keydown", (e) => {
  if (e.target === slider) return;
  if (e.key === "ArrowRight") {
    next();
    if (playing) start();
  }
  if (e.key === "ArrowLeft") {
    prev();
    if (playing) start();
  }
});

// Wait for every <img> to load, then begin the loop
Promise.all(images.map((img) => img.decode().catch(() => {}))).then(() => {
  fadeFrom = null;
  index = 0;
  show(0);
  fadeFrom = null;
  showSpeed();
  setPlaying(true);
});
