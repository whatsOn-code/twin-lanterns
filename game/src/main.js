// Twin Lanterns — game logic: clicking, scoring, hints, timer, keyboard.
import { LEVELS, W, H, drawScene } from "./scenes.js";

const $ = (id) => document.getElementById(id);
const panels = [$("left"), $("right")];
const ctxs = panels.map((p) => p.getContext("2d"));

const state = {
  level: 0, found: new Set(), mistakes: 0, hints: 3, score: 0,
  seconds: 0, playing: true, streak: 0, cursor: { x: W / 2, y: H / 2, panel: 0 },
  flash: null, hintAt: null, startedAt: Date.now(),
};

let audio = null;
function tone(freq, dur = 0.14, type = "sine", gain = 0.06) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a blocker */ }
}
const chime = () => { tone(880); setTimeout(() => tone(1318, 0.2), 90); };
const buzz = () => tone(160, 0.22, "square", 0.035);
const fanfare = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3), i * 130));

function remaining() { return LEVELS[state.level].diffs.length - state.found.size; }
function fmt(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }

function hud() {
  $("levelName").textContent = `Level ${state.level + 1} · ${LEVELS[state.level].name}`;
  $("levelSub").textContent = LEVELS[state.level].sub;
  $("found").textContent = `${state.found.size} / ${LEVELS[state.level].diffs.length} found`;
  $("remain").textContent = `${remaining()} still hiding`;
  $("time").textContent = fmt(state.seconds);
  $("score").textContent = `${state.score} pts`;
  $("mistakes").textContent = `${state.mistakes} misses`;
  $("hintBtn").textContent = `Hint (${state.hints})`;
  $("hintBtn").disabled = state.hints === 0 || !state.playing;
  $("dots").innerHTML = LEVELS[state.level].diffs
    .map((_, i) => `<span class="dot${state.found.has(i) ? " on" : ""}"></span>`).join("");
  document.querySelectorAll(".lvl").forEach((b, i) =>
    b.classList.toggle("active", i === state.level));
}
function say(msg) { $("msg").textContent = msg; }

function startLevel(i, keepScore = true) {
  state.level = i; state.found = new Set(); state.mistakes = 0; state.hints = 3;
  state.seconds = 0; state.playing = true; state.streak = 0;
  state.flash = null; state.hintAt = null;
  if (!keepScore) state.score = 0;
  $("overlay").classList.remove("show");
  say(`Seven differences hide in the twin picture. Click either panel — ${remaining()} to find.`);
  hud();
}

function winLevel() {
  state.playing = false;
  const bonus = Math.max(0, 300 - state.seconds * 2) + state.hints * 25;
  state.score += bonus; fanfare();
  const last = state.level === LEVELS.length - 1;
  $("winTitle").textContent = last ? "All three scenes solved!" : `${LEVELS[state.level].name} solved!`;
  $("winText").textContent =
    `Time ${fmt(state.seconds)} · ${state.mistakes} misses · time bonus +${bonus} pts · total ${state.score} pts.`;
  $("nextBtn").textContent = last ? "Play again from Harbor Dawn" : "Next scene →";
  $("overlay").classList.add("show"); hud();
}

function guess(x, y) {
  if (!state.playing) return;
  const diffs = LEVELS[state.level].diffs;
  const hit = diffs.findIndex((d, i) =>
    !state.found.has(i) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit >= 0) {
    state.found.add(hit); state.streak++;
    const pts = 100 + (state.streak - 1) * 20;
    state.score += pts; state.flash = { x: diffs[hit].x, y: diffs[hit].y, ok: true, at: performance.now() };
    chime();
    say(`Found it — ${diffs[hit].label}! +${pts} pts. ${remaining()} still hiding.`);
    if (remaining() === 0) winLevel();
  } else {
    state.mistakes++; state.streak = 0; state.seconds += 5;
    state.score = Math.max(0, state.score - 25);
    state.flash = { x, y, ok: false, at: performance.now() };
    buzz(); say("Not there — a miss costs 5 seconds and 25 pts. Keep looking…");
  }
  hud();
}

function panelPoint(ev, canvas) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
panels.forEach((canvas, i) => {
  canvas.addEventListener("click", (ev) => {
    const p = panelPoint(ev, canvas);
    state.cursor = { ...p, panel: i }; guess(p.x, p.y);
  });
  canvas.addEventListener("mousemove", (ev) => {
    state.cursor = { ...panelPoint(ev, canvas), panel: i };
  });
});

$("hintBtn").addEventListener("click", () => {
  if (!state.playing || state.hints === 0) return;
  const left = LEVELS[state.level].diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  const i = left[Math.floor(Math.random() * left.length)];
  state.hints--; state.score = Math.max(0, state.score - 40);
  state.hintAt = { ...LEVELS[state.level].diffs[i], until: performance.now() + 1600 };
  tone(660, 0.18); say("A lantern glows near one difference… (−40 pts)"); hud();
});
$("restartBtn").addEventListener("click", () => startLevel(state.level));
$("nextBtn").addEventListener("click", () =>
  startLevel((state.level + 1) % LEVELS.length, state.level !== LEVELS.length - 1));
document.querySelectorAll(".lvl").forEach((b, i) =>
  b.addEventListener("click", () => startLevel(i)));

window.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 24 : 10, cur = state.cursor;
  if (ev.key === "ArrowLeft") cur.x = Math.max(0, cur.x - step);
  else if (ev.key === "ArrowRight") cur.x = Math.min(W, cur.x + step);
  else if (ev.key === "ArrowUp") cur.y = Math.max(0, cur.y - step);
  else if (ev.key === "ArrowDown") cur.y = Math.min(H, cur.y + step);
  else if (ev.key === "Tab") { cur.panel = 1 - cur.panel; }
  else if (ev.key === "Enter" || ev.key === " ") { guess(cur.x, cur.y); }
  else if (ev.key.toLowerCase() === "h") { $("hintBtn").click(); return; }
  else if (ev.key.toLowerCase() === "r") { startLevel(state.level); return; }
  else return;
  ev.preventDefault();
});

setInterval(() => { if (state.playing) { state.seconds++; $("time").textContent = fmt(state.seconds); } }, 1000);

function markers(c, t) {
  for (const i of state.found) {
    const d = LEVELS[state.level].diffs[i];
    c.strokeStyle = "#22c55e"; c.lineWidth = 4;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#22c55e"; c.beginPath();
    c.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff"; c.font = "bold 13px system-ui"; c.textAlign = "center";
    c.fillText("✓", d.x + d.r * 0.72, d.y - d.r * 0.72 + 4.5);
  }
  if (state.hintAt && t < state.hintAt.until) {
    const p = 1 + Math.sin(t / 90) * 0.18;
    c.strokeStyle = "#ffb703"; c.lineWidth = 4; c.setLineDash([8, 6]);
    c.beginPath(); c.arc(state.hintAt.x, state.hintAt.y, 44 * p, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
  }
  if (state.flash && t - state.flash.at < 450) {
    c.strokeStyle = state.flash.ok ? "#22c55e" : "#ef4444"; c.lineWidth = 3;
    c.beginPath(); c.arc(state.flash.x, state.flash.y, 18 + (t - state.flash.at) / 12, 0, Math.PI * 2); c.stroke();
  }
}
function frame(t) {
  ctxs.forEach((c, i) => {
    drawScene(c, state.level, i, t); markers(c, t);
    if (state.cursor.panel === i && state.playing) {
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2;
      const { x, y } = state.cursor;
      c.beginPath();
      c.moveTo(x - 14, y); c.lineTo(x - 5, y); c.moveTo(x + 5, y); c.lineTo(x + 14, y);
      c.moveTo(x, y - 14); c.lineTo(x, y - 5); c.moveTo(x, y + 5); c.lineTo(x, y + 14);
      c.stroke();
    }
  });
  requestAnimationFrame(frame);
}

// Screenshot presets (?shot=1..4): a mid-game board for the entry photos —
// several markers placed, several differences still hiding, counter live.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  const presets = { 1: [0, [0, 3, 5], 84, 360], 2: [1, [1, 2, 4, 6], 132, 470],
                    3: [2, [0, 2, 6], 96, 380], 4: [0, [0, 1, 2, 3, 4, 5], 171, 720] };
  const [lvl, found, secs, score] = presets[shot] || presets[1];
  startLevel(lvl, false);
  found.forEach((i) => state.found.add(i));
  state.seconds = secs; state.score = score; state.mistakes = 1;
  state.cursor = { x: 9999, y: 9999, panel: 0 };
  say(`${found.length} found, ${remaining()} still hiding — can you spot the rest?`);
  document.title = `Twin Lanterns — ${remaining()} still hiding`;
  hud();
} else {
  startLevel(0, false);
}
requestAnimationFrame(frame);
