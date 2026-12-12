"use strict";

const target = Date.parse(document.querySelector("#target").dateTime);
const digits = [...document.querySelectorAll("[data-unit]")];
const clock = document.querySelector("#clock");
const localTime = document.querySelector("#local-time");
const notice = document.querySelector("#notice");
const tashkentClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});
let tickTimeout;
let expired = false;

function updateTime() {
  clearTimeout(tickTimeout);
  const now = Date.now();
  const left = Math.max(0, Math.ceil((target - now) / 1000));
  const values = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  digits.forEach((digit, i) => {
    const value = String(values[i]).padStart(2, "0");
    if (digit.textContent !== value) digit.textContent = value;
  });
  clock.setAttribute("aria-label", values.map((v, i) => v + " " + digits[i].dataset.unit).join(", "));
  localTime.textContent = tashkentClock.format(now);
  if (expired !== (left === 0)) {
    expired = left === 0;
    document.querySelector("#kicker").textContent = expired ? "The countdown has ended" : "Time remaining";
    notice.textContent = expired ? "The countdown to the first exam has ended." : "";
  }
  if (!document.hidden) tickTimeout = setTimeout(updateTime, 1000 - (Date.now() % 1000) + 5);
}

updateTime();
document.addEventListener("visibilitychange", updateTime);
window.addEventListener("pageshow", updateTime);

const feed = document.querySelector("#feed");
const canvas = document.querySelector("#blood");
const ink = canvas.getContext("2d");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let stains = [];
let frame = 0;
let lastDrop = 0;
let area;
let pointer;

function sizeCanvas() {
  area = feed.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(area.width * ratio);
  canvas.height = Math.round(area.height * ratio);
  ink.setTransform(ratio, 0, 0, ratio, 0, 0);
  stains = [];
}
sizeCanvas();
new ResizeObserver(sizeCanvas).observe(feed);

function addDrop(x, y, radius, trail) {
  const lifespan = trail ? 1150 : 7200;
  stains.push({
    x, y, radius, trail, start: performance.now(), lifespan,
    length: trail ? radius * 2 : radius * (3 + Math.random() * 9),
    color: Math.random() > .65 ? "#aa2e34" : "#761920"
  });
}

function draw(now) {
  frame = 0;
  if (pointer) {
    feed.style.setProperty("--px", pointer.x + "px");
    feed.style.setProperty("--py", pointer.y + "px");
    pointer = null;
  }
  ink.clearRect(0, 0, area.width, area.height);
  stains = stains.filter(drop => now - drop.start < drop.lifespan);
  for (const drop of stains) {
    const age = Math.max(0, (now - drop.start) / drop.lifespan);
    const run = drop.length * Math.min(1, age * 2.3);
    ink.globalAlpha = Math.min(1, (1 - age) * 2.8) * (drop.trail ? .75 : .95);
    ink.fillStyle = drop.color;
    ink.strokeStyle = drop.color;
    ink.lineWidth = drop.radius * .68;
    ink.lineCap = "round";
    ink.beginPath();
    ink.moveTo(drop.x, drop.y);
    ink.lineTo(drop.x, drop.y + run);
    ink.stroke();
    ink.beginPath();
    ink.ellipse(drop.x, drop.y + run, drop.radius * .77, drop.radius, -.13, 0, 2 * Math.PI);
    ink.fill();
  }
  ink.globalAlpha = 1;
  if (stains.length) frame = requestAnimationFrame(draw);
}

function queueDraw() {
  if (!frame) frame = requestAnimationFrame(draw);
}

feed.addEventListener("pointermove", event => {
  if (event.pointerType === "touch" || motion.matches) return;
  const box = feed.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  pointer = { x, y };
  feed.style.setProperty("--light", "1");
  const now = performance.now();
  if (now - lastDrop > 48) {
    lastDrop = now;
    addDrop(x, y, 1 + Math.random() * 1.6, true);
  }
  queueDraw();
});
feed.addEventListener("pointerleave", () => feed.style.setProperty("--light", "0"));
feed.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  const box = feed.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  if (motion.matches) {
    ink.fillStyle = "#8d2128";
    ink.beginPath();
    ink.ellipse(x, y, 4, 6, .2, 0, 2 * Math.PI);
    ink.fill();
    return;
  }
  addDrop(x, y, 4 + Math.random() * 3, false);
  for (let i = 0; i < 14; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spread = Math.random() ** 1.5 * 39;
    addDrop(x + Math.cos(angle) * spread, y + Math.sin(angle) * spread * .78, .6 + Math.random() * 2.7, false);
  }
  if (stains.length > 280) stains.splice(0, stains.length - 280);
  queueDraw();
});
motion.addEventListener("change", () => {
  stains = [];
  pointer = null;
  feed.style.setProperty("--light", "0");
  queueDraw();
});

const sound = document.querySelector("#audio");
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let ambience;

function updateSoundControl(on) {
  sound.setAttribute("aria-pressed", String(on));
  sound.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  sound.querySelector("use").setAttribute("href", on ? "#i-sound" : "#i-muted");
}

sound.hidden = !AudioEngine;
sound.addEventListener("click", async () => {
  sound.disabled = true;
  try {
    if (ambience) {
      await ambience.close();
      ambience = null;
    } else {
      ambience = new AudioEngine();
      await ambience.resume();
      const master = ambience.createGain();
      master.gain.setValueAtTime(0, ambience.currentTime);
      master.gain.linearRampToValueAtTime(.038, ambience.currentTime + .9);
      master.connect(ambience.destination);
      for (const hz of [55, 55.7, 82.4]) {
        const tone = ambience.createOscillator();
        tone.type = "sine";
        tone.frequency.value = hz;
        tone.connect(master);
        tone.start();
      }
    }
    updateSoundControl(Boolean(ambience));
  } catch {
    if (ambience && ambience.state !== "closed") await ambience.close().catch(() => {});
    ambience = null;
    updateSoundControl(false);
    notice.textContent = "Ambient audio is unavailable in this browser.";
  } finally {
    sound.disabled = false;
  }
});

const fullscreen = document.querySelector("#fullscreen");
fullscreen.hidden = !document.fullscreenEnabled;
function updateFullScreenControl() {
  const active = Boolean(document.fullscreenElement);
  const label = active ? "Exit full screen" : "Enter full screen";
  fullscreen.setAttribute("aria-label", label);
  fullscreen.title = label;
  fullscreen.querySelector("use").setAttribute("href", active ? "#i-collapse" : "#i-expand");
}
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notice.textContent = "Full screen is unavailable in this browser.";
  }
});
document.addEventListener("fullscreenchange", updateFullScreenControl);
