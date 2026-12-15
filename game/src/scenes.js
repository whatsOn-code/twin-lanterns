// Twin Lanterns — hand-drawn canvas scenes.
// Every level is painted twice from the same code; the twin (variant 1)
// applies exactly seven small changes, listed in LEVELS[i].diffs with the
// centre a player must click. Nothing is loaded from the network.
export const W = 560, H = 400;

export const LEVELS = [
  { name: "Harbor Dawn", sub: "Fishing boats, first light", diffs: [
    { x: 472, y: 62, r: 34, label: "the sun changed colour" },
    { x: 128, y: 56, r: 36, label: "a cloud drifted away" },
    { x: 86, y: 196, r: 30, label: "the lighthouse stripe" },
    { x: 332, y: 258, r: 34, label: "the big sail" },
    { x: 252, y: 92, r: 28, label: "a missing gull" },
    { x: 196, y: 240, r: 26, label: "a lit window" },
    { x: 452, y: 232, r: 28, label: "the little flag" } ] },
  { name: "Night Market", sub: "Lanterns, stalls and one cat", diffs: [
    { x: 488, y: 54, r: 32, label: "the moon" },
    { x: 150, y: 98, r: 30, label: "a lantern's colour" },
    { x: 282, y: 146, r: 30, label: "the stall sign" },
    { x: 98, y: 332, r: 30, label: "the market cat" },
    { x: 424, y: 322, r: 32, label: "the fruit crate" },
    { x: 176, y: 192, r: 34, label: "the awning stripes" },
    { x: 362, y: 82, r: 28, label: "a bunting flag" } ] },
  { name: "Observatory Hill", sub: "A telescope above the pines", diffs: [
    { x: 402, y: 148, r: 36, label: "the telescope" },
    { x: 98, y: 70, r: 34, label: "the ringed planet" },
    { x: 122, y: 252, r: 34, label: "apples on the tree" },
    { x: 288, y: 302, r: 28, label: "the observatory door" },
    { x: 472, y: 238, r: 28, label: "the owl" },
    { x: 208, y: 356, r: 30, label: "the path flowers" },
    { x: 332, y: 212, r: 26, label: "the round window" } ] },
];

const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function rr(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 22], [24, -8, 28], [52, 0, 20], [26, 8, 24]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); c.fill();
  }
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4; c.lineCap = "round"; c.beginPath();
  c.moveTo(x - 12 * s, y); c.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 8 * s, x + 12 * s, y); c.stroke();
}
function stars(c, seed, n, ymax) {
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const x = s % W; s = (s * 1103515245 + 12345) % 2147483648;
    const y = s % ymax; circ(c, x, y, 1.4, "rgba(255,244,200,.85)");
  }
}
function house(c, x, y, w, h, wall, roof, lit) {
  rect(c, x, y, w, h, wall); tri(c, x - 6, y, x + w / 2, y - 30, x + w + 6, y, roof);
  rect(c, x + w / 2 - 9, y + h - 34, 18, 34, "#5b3a29");
  rect(c, x + 10, y + 16, 16, 18, lit ? "#ffd76a" : "#33566b");
  rect(c, x + w - 26, y + 16, 16, 18, "#33566b");
}
function boat(c, x, y, s, sail, hull, flag) {
  tri(c, x, y - 78 * s, x, y - 8 * s, x + 46 * s, y - 8 * s, sail);
  tri(c, x - 4 * s, y - 66 * s, x - 4 * s, y - 8 * s, x - 34 * s, y - 8 * s, "#fff4e0");
  rect(c, x - 2 * s, y - 84 * s, 4 * s, 80 * s, "#6b4429");
  if (flag) tri(c, x + 2 * s, y - 84 * s, x + 24 * s, y - 76 * s, x + 2 * s, y - 68 * s, flag);
  c.fillStyle = hull; c.beginPath();
  c.moveTo(x - 44 * s, y); c.lineTo(x + 52 * s, y); c.lineTo(x + 36 * s, y + 20 * s);
  c.lineTo(x - 28 * s, y + 20 * s); c.closePath(); c.fill();
}
function lantern(c, x, y, r, col) {
  c.strokeStyle = "rgba(40,30,20,.7)"; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x, y - r - 14); c.lineTo(x, y - r); c.stroke();
  circ(c, x, y, r, col); circ(c, x, y, r * 0.55, "rgba(255,255,230,.55)");
  rect(c, x - 5, y - r - 4, 10, 5, "#7a4a21"); rect(c, x - 5, y + r - 1, 10, 5, "#7a4a21");
}
function tree(c, x, y, s, leaf, fruit) {
  rect(c, x - 6 * s, y, 12 * s, 52 * s, "#5b3a29");
  for (const [dx, dy, r] of [[0, -34, 40], [-30, -8, 30], [30, -8, 30], [0, -4, 34]])
    circ(c, x + dx * s, y + dy * s, r * s, leaf);
  if (fruit) for (const [dx, dy] of [[-22, -30], [14, -46], [26, -12], [-6, -14], [-34, -6]])
    circ(c, x + dx * s, y + dy * s, 5.5 * s, "#e23b3b");
}

function harbor(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#8ec9e8"); sky.addColorStop(0.65, "#f7d9a8"); sky.addColorStop(1, "#f9bd8a");
  rect(c, 0, 0, W, 300, sky);
  // sun (diff 0)
  circ(c, 472, 62, 30, v ? "#ff7a59" : "#ffd94d");
  circ(c, 472, 62, 40, v ? "rgba(255,122,89,.25)" : "rgba(255,217,77,.28)");
  if (!v) cloud(c, 104, 52, 0.9, "rgba(255,255,255,.92)");       // diff 1
  cloud(c, 300, 40, 0.7, "rgba(255,255,255,.8)");
  cloud(c, 408, 116, 0.55, "rgba(255,255,255,.75)");
  bird(c, 210, 84, 1, "#33566b"); if (!v) bird(c, 252, 92, 0.85, "#33566b"); // diff 4
  bird(c, 292, 74, 0.7, "#33566b");
  tri(c, 0, 300, 150, 176, 300, 300, "#7d9bb3"); tri(c, 180, 300, 330, 196, 470, 300, "#93aec2");
  // lighthouse (diff 2)
  rect(c, 70, 168, 32, 118, "#f6f1e7");
  rect(c, 70, 188, 32, 18, v ? "#2a9d8f" : "#d64545");
  rect(c, 70, 228, 32, 18, v ? "#2a9d8f" : "#d64545");
  rect(c, 64, 150, 44, 18, "#33566b"); circ(c, 86, 159, 7, "#ffd76a");
  tri(c, 62, 150, 86, 128, 110, 150, "#d64545");
  house(c, 158, 222, 76, 64, "#f3e2c7", "#b5542f", v);            // diff 5 window
  house(c, 246, 236, 62, 50, "#dcebf2", "#33566b", false);
  rect(c, 0, 286, W, 114, "#2e7fa8");
  c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 302 + i * 11, off = Math.sin(t / 700 + i) * 8;
    c.beginPath(); c.moveTo(20 + off + (i % 3) * 60, y); c.lineTo(110 + off + (i % 3) * 60, y); c.stroke();
    c.beginPath(); c.moveTo(330 + off, y); c.lineTo(430 + off, y); c.stroke();
  }
  boat(c, 330, 292, 1, v ? "#2a9d8f" : "#e4572e", "#7a4a21", "#ffd94d"); // diff 3
  boat(c, 452, 282, 0.72, "#fff4e0", "#33566b", v ? null : "#d64545");   // diff 6
  boat(c, 128, 330, 0.6, "#f6f1e7", "#8a5a33", "#2a9d8f");
  for (const [x, y] of [[36, 344], [508, 352], [268, 362]]) { rr(c, x, y, 34, 26, 4, "#a9743f"); rect(c, x, y + 10, 34, 4, "#7a4a21"); }
  lantern(c, 44, 306, 10, "#ffb703"); lantern(c, 524, 300, 10, "#ffb703");
}

function market(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1d2440"); sky.addColorStop(0.7, "#3a2c50"); sky.addColorStop(1, "#54395e");
  rect(c, 0, 0, W, H, sky); stars(c, 4242, 70, 190);
  circ(c, 488, 54, 26, "#f6ead2");                                 // diff 0
  if (v) circ(c, 500, 46, 22, "#232a47");
  // bunting (diff 6)
  c.strokeStyle = "rgba(255,230,180,.6)"; c.lineWidth = 2; c.beginPath();
  c.moveTo(20, 66); c.quadraticCurveTo(280, 122, 540, 60); c.stroke();
  const cols = ["#e4572e", "#ffb703", "#2a9d8f", "#ef6f9c", "#4cc9f0"];
  for (let i = 0; i < 11; i++) {
    const x = 44 + i * 47, y = 74 + Math.sin(i / 10 * Math.PI) * 26;
    tri(c, x, y, x + 20, y + 2, x + 10, y + 24, (v && i === 7) ? "#ffffff" : cols[i % 5]);
  }
  lantern(c, 84, 128, 15, "#e4572e");
  lantern(c, 150, 98, 16, v ? "#4cc9f0" : "#ffb703");              // diff 1
  lantern(c, 226, 122, 14, "#ef6f9c"); lantern(c, 452, 116, 15, "#ffb703");
  lantern(c, 516, 150, 13, "#2a9d8f");
  rect(c, 0, 330, W, 70, "#2c2138");
  // left stall (diff 5 awning)
  rect(c, 112, 216, 128, 118, "#6b4429");
  for (let i = 0; i < 6; i++) rect(c, 104 + i * 24, 182, 24, 36, (i % 2 === 0) === !v ? "#d64545" : "#f6f1e7");
  rect(c, 126, 268, 100, 14, "#8a5a33");
  for (let i = 0; i < 5; i++) circ(c, 140 + i * 20, 262, 8, cols[i % 5]);
  // centre sign (diff 2)
  rr(c, 240, 122, 84, 48, 8, "#f3e2c7"); rect(c, 276, 170, 8, 60, "#5b3a29");
  c.fillStyle = "#b5542f"; c.font = "bold 26px Georgia,serif"; c.textAlign = "center";
  c.fillText(v ? "★" : "☾", 282, 156);
  // right stall
  rect(c, 356, 224, 132, 110, "#5b3a5e");
  for (let i = 0; i < 6; i++) rect(c, 348 + i * 24, 190, 24, 36, i % 2 ? "#2a9d8f" : "#f6f1e7");
  rect(c, 370, 276, 104, 14, "#8a5a33");
  for (let i = 0; i < 5; i++) { rr(c, 378 + i * 20, 250, 14, 24, 4, cols[(i + 2) % 5]); }
  // fruit crate (diff 4)
  rr(c, 396, 306, 58, 34, 4, "#a9743f");
  for (let i = 0; i < 4; i++) circ(c, 408 + i * 14, 308, 8, v ? "#8ac926" : "#ff8500");
  rr(c, 150, 312, 52, 30, 4, "#a9743f");
  for (let i = 0; i < 4; i++) circ(c, 162 + i * 12, 314, 7, "#e23b3b");
  if (!v) { // cat (diff 3)
    circ(c, 98, 336, 16, "#f2a65a"); circ(c, 98, 316, 11, "#f2a65a");
    tri(c, 89, 308, 92, 296, 97, 307, "#f2a65a"); tri(c, 100, 307, 106, 296, 108, 309, "#f2a65a");
    circ(c, 94, 315, 1.8, "#222"); circ(c, 102, 315, 1.8, "#222");
    c.strokeStyle = "#f2a65a"; c.lineWidth = 5; c.beginPath();
    c.moveTo(112, 344); c.quadraticCurveTo(132, 338, 128, 318 + Math.sin(t / 500) * 3); c.stroke();
  }
  lantern(c, 36, 252, 12, "#ffb703"); lantern(c, 528, 262, 12, "#ef6f9c");
}

function observatory(c, v, t) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#141c38"); sky.addColorStop(0.75, "#2c3a63"); sky.addColorStop(1, "#3d5a73");
  rect(c, 0, 0, W, H, sky); stars(c, 777, 90, 260);
  // ringed planet (diff 1)
  circ(c, 98, 70, 24, "#e8b4d8");
  c.strokeStyle = v ? "#4cc9f0" : "#ffd76a"; c.lineWidth = 6; c.beginPath();
  c.ellipse(98, 70, 44, 13, -0.35, 0, TAU); c.stroke();
  circ(c, 470, 58, 17, "#f6ead2"); circ(c, 478, 52, 14, "#1a2342");
  tri(c, 0, 400, 190, 238, 380, 400, "#274b3f"); tri(c, 260, 400, 450, 252, W, 400, "#1f4036");
  rect(c, 0, 356, W, 44, "#17352c");
  // observatory dome + tower
  rect(c, 238, 238, 118, 118, "#e8e0d0");
  c.fillStyle = "#8d99ae"; c.beginPath(); c.arc(297, 240, 66, Math.PI, 0); c.fill();
  rect(c, 228, 234, 138, 12, "#5b6b82");
  // telescope (diff 0): barrel colour + tilt
  c.save(); c.translate(368, 196); c.rotate(v ? -0.28 : -0.62);
  rr(c, 0, -13, 86, 26, 12, v ? "#e4572e" : "#c9a227");
  rect(c, 78, -16, 14, 32, "#33566b"); c.restore();
  circ(c, 368, 196, 10, "#5b6b82");
  // round window (diff 6)
  circ(c, 332, 212, 15, v ? "#33566b" : "#ffd76a");
  c.strokeStyle = "#5b6b82"; c.lineWidth = 4; c.beginPath(); c.arc(332, 212, 15, 0, TAU); c.stroke();
  rect(c, 262, 262, 26, 34, "#ffd76a");
  // door (diff 3)
  rr(c, 272, 274, 34, 62, 14, v ? "#2a9d8f" : "#b5542f"); circ(c, 298, 306, 3.4, "#ffd94d");
  tree(c, 122, 286, 1.05, "#2e6b4f", !v);                          // diff 2 apples
  tree(c, 452, 300, 0.9, "#265c44", false);
  tree(c, 64, 322, 0.7, "#2e6b4f", false);
  if (!v) { // owl (diff 4)
    circ(c, 472, 240, 15, "#a9743f"); circ(c, 472, 222, 11, "#c08a4e");
    circ(c, 467, 221, 4.6, "#fff"); circ(c, 477, 221, 4.6, "#fff");
    circ(c, 467, 221, 2, "#222"); circ(c, 477, 221, 2, "#222");
    tri(c, 469, 227, 475, 227, 472, 232, "#ffb703");
  }
  // path + flowers (diff 5)
  c.fillStyle = "#c9b18c"; c.beginPath();
  c.moveTo(276, 400); c.lineTo(288, 336); c.lineTo(306, 336); c.lineTo(330, 400); c.closePath(); c.fill();
  for (const [x, y] of [[196, 356], [220, 368], [180, 372], [232, 350], [206, 384]])
    circ(c, x, y, 6, v ? "#4cc9f0" : "#ef6f9c");
  for (const [x, y] of [[392, 366], [428, 380], [118, 382]]) circ(c, x, y, 5, "#ffd76a");
  lantern(c, 356, 330, 11, "#ffb703"); lantern(c, 238, 330, 11, "#ffb703");
}

const PAINTERS = [harbor, market, observatory];
export function drawScene(ctx, level, variant, t = 0) {
  ctx.clearRect(0, 0, W, H);
  PAINTERS[level](ctx, variant, t);
}
