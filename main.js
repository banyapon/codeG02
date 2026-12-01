// =====================================================================
//  codeG02 · BONE WYRM — parallax demo (plain Canvas 2D, no libraries)
//  Draw order (back -> front):
//    bg1 far  ->  bg2 mid  ->  bg3 near  ->  enemies / player / bolts
//    ->  fg1 spires  ->  fg2 tendrils
//  Each layer scrolls at its own speed factor: far = slow, foreground = fast.
//  All layer images are 2560x720 and tile seamlessly horizontally.
// =====================================================================
const IMG = "assets/img/";
const LAYERS = [
  // name, file, speed factor (relative to base scroll), drawn in front of player?
  { name: "BG1 far nebula",   file: "bg1_far.webp",      speed: 0.08, front: false, on: true },
  { name: "BG2 bone cathedrals", file: "bg2_mid.webp",   speed: 0.25, front: false, on: true },
  { name: "BG3 rib debris",   file: "bg3_near.webp",     speed: 0.55, front: false, on: true },
  { name: "FG1 spires",       file: "fg1_spires.webp",   speed: 1.30, front: true,  on: true },
  { name: "FG2 tendrils",     file: "fg2_tendrils.webp", speed: 2.00, front: true,  on: true },
];
const SPRITES = { player: "player_dragon.webp", wasp: "enemy_bonewasp.webp", eye: "enemy_eyehorror.webp" };
const BASE_SPEED = 160;           // px / second at speed factor 1.0

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const images = {};

function load(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = IMG + src; });
}

// ---------------- state ----------------
let scroll = 0, speedMul = 1, last = 0;
const keys = {};
const player = { x: 220, y: 300, w: 300, h: 0, vx: 0, vy: 0, t: 0, cooldown: 0 };
const bolts = [];
const enemies = [];
let pointer = null;

function spawnEnemy(kind, delay = 0) {
  const big = kind === "eye";
  enemies.push({ kind, x: W + 200 + delay, y: 120 + Math.random() * (H - 300), w: big ? 170 : 130,
    phase: Math.random() * 6.28, speed: big ? 90 : 150, hp: big ? 6 : 3, flash: 0 });
}

// ---------------- input ----------------
addEventListener("keydown", e => {
  keys[e.code] = true;
  if (document.activeElement === canvas && ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code)) e.preventDefault();
});
addEventListener("keyup", e => { keys[e.code] = false; });
canvas.addEventListener("pointerdown", e => { canvas.focus(); pointer = toCanvas(e); keys.Fire = true; });
canvas.addEventListener("pointermove", e => { if (pointer) pointer = toCanvas(e); });
addEventListener("pointerup", () => { pointer = null; keys.Fire = false; });
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
document.getElementById("speed").addEventListener("input", e => speedMul = +e.target.value);

// layer on/off toggles (handy for explaining parallax in class)
const toggles = document.getElementById("toggles");
LAYERS.forEach(L => {
  const lab = document.createElement("label");
  lab.innerHTML = `<input type="checkbox" checked> ${L.name}`;
  lab.querySelector("input").addEventListener("change", e => L.on = e.target.checked);
  toggles.appendChild(lab);
});

// ---------------- update ----------------
function update(dt) {
  scroll += BASE_SPEED * speedMul * dt;
  player.t += dt;

  // movement: keyboard, or follow the pointer on touch / drag
  const ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  const ay = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
  const SPEED = 420;
  if (pointer) {
    player.vx = (pointer.x - player.w * 0.6 - player.x) * 6;
    player.vy = (pointer.y - player.h * 0.5 - player.y) * 6;
  } else {
    player.vx += (ax * SPEED - player.vx) * Math.min(1, dt * 8);   // smooth accel
    player.vy += (ay * SPEED - player.vy) * Math.min(1, dt * 8);
  }
  player.x = Math.max(0, Math.min(W - player.w, player.x + player.vx * dt));
  player.y = Math.max(-20, Math.min(H - player.h + 20, player.y + player.vy * dt));

  // firing
  player.cooldown -= dt;
  if ((keys.Space || keys.Fire) && player.cooldown <= 0) {
    player.cooldown = 0.18;
    bolts.push({ x: player.x + player.w * 0.95, y: player.y + player.h * 0.55 + bob(), life: 1.6 });
  }
  for (const b of bolts) { b.x += 900 * dt; b.life -= dt; }
  for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].life <= 0 || bolts[i].x > W + 50) bolts.splice(i, 1);

  // enemies drift left in a sine wave; hit by bolts -> flash, die, respawn
  for (const e of enemies) {
    e.x -= (e.speed + BASE_SPEED * 0.3 * speedMul) * dt;
    e.phase += dt * 2;
    e.flash = Math.max(0, e.flash - dt);
    const eh = e.w * e.img.height / e.img.width;
    const ey = e.y + Math.sin(e.phase) * 40;
    for (const b of bolts) {
      if (b.life > 0 && b.x > e.x && b.x < e.x + e.w && b.y > ey && b.y < ey + eh) {
        b.life = 0; e.hp--; e.flash = 0.12;
      }
    }
    if (e.hp <= 0 || e.x < -e.w - 50) {
      e.x = W + 100 + Math.random() * 600; e.y = 100 + Math.random() * (H - 300);
      e.hp = e.kind === "eye" ? 6 : 3;
    }
  }
}

const bob = () => Math.sin(player.t * 2.2) * 10;   // gentle hover bob

// ---------------- draw ----------------
function drawLayer(L) {
  if (!L.on) return;
  const img = images[L.file];
  const scale = H / img.height;                  // fit layer height to canvas
  const w = img.width * scale;
  let x = -((scroll * L.speed) % w);
  for (; x < W; x += w) ctx.drawImage(img, Math.floor(x), 0, Math.ceil(w) + 1, H);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  LAYERS.filter(L => !L.front).forEach(drawLayer);

  for (const e of enemies) {
    const eh = e.w * e.img.height / e.img.width;
    const ey = e.y + Math.sin(e.phase) * 40;
    ctx.save();
    if (e.flash > 0) ctx.globalAlpha = 0.5;
    ctx.drawImage(e.img, e.x, ey, e.w, eh);
    ctx.restore();
  }

  // bolts: glowing blue-gold dragonfire
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const b of bolts) {
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 22);
    g.addColorStop(0, "rgba(255,240,200,1)"); g.addColorStop(0.4, "rgba(90,160,255,.8)"); g.addColorStop(1, "rgba(40,60,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(b.x, b.y, 34, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // player: slight tilt with vertical velocity + bob
  const p = images[SPRITES.player];
  ctx.save();
  ctx.translate(player.x + player.w / 2, player.y + player.h / 2 + bob());
  ctx.rotate(Math.max(-0.18, Math.min(0.18, player.vy / 2200)));
  ctx.shadowColor = "rgba(120,170,255,.75)"; ctx.shadowBlur = 22;   // rim glow so the hero reads on busy art
  ctx.drawImage(p, -player.w / 2, -player.h / 2, player.w, player.h);
  ctx.restore();

  LAYERS.filter(L => L.front).forEach(drawLayer);

  // subtle vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// ---------------- gallery ----------------
const GALLERY = [
  ["keyart.webp", "Key Art", "Main / title art: the blue dragon in gold & silver armour, brown-haired rider, flesh-and-bone gothic space.", false],
  ["player_dragon.webp", "Player Sprite", "Dragon warrior + rider, side view facing right, background removed (transparent).", false],
  ["player_dragon_alt.webp", "Player Sprite (alt pose)", "Alternate wings-up pose, mirrored to face right.", false],
  ["enemy_bonewasp.webp", "Enemy · Bone Wasp", "Skull-headed wasp with skin wings and spine stinger.", false],
  ["enemy_eyehorror.webp", "Enemy · Eye Horror", "Floating eyeball in a ribcage with sinew tentacles.", false],
  ["bg1_far.webp", "BG Layer 1 · Far", "Deep space nebula of veins and sinew, skull moon. Opaque, seamless 2560×720. Speed ×0.08", true],
  ["bg2_mid.webp", "BG Layer 2 · Mid", "Derelict bone cathedrals & skull planets. Transparent, seamless, darkened for depth. Speed ×0.25", true],
  ["bg3_near.webp", "BG Layer 3 · Near", "Drifting ribs, vertebrae and flesh debris. Transparent, seamless. Speed ×0.55", true],
  ["fg1_spires.webp", "FG Layer 1 · Spires", "Thorny vertebra spires and hanging tendrils, in front of the player. Speed ×1.3", true],
  ["fg2_tendrils.webp", "FG Layer 2 · Tendrils", "Blurred flesh/bone silhouettes closest to camera. Speed ×2.0", true],
];
const grid = document.getElementById("grid");
for (const [file, title, desc, wide] of GALLERY) {
  const f = document.createElement("figure");
  if (wide) f.className = "wide";
  f.innerHTML = `<a class="pic" href="${IMG + file}" target="_blank"><img loading="lazy" src="${IMG + file}" alt="${title}"></a>
    <figcaption><b>${title}</b> · <code>assets/img/${file}</code><br>${desc}</figcaption>`;
  grid.appendChild(f);
}

// ---------------- boot ----------------
(async () => {
  const files = [...LAYERS.map(L => L.file), ...Object.values(SPRITES)];
  const loaded = await Promise.all(files.map(load));
  files.forEach((f, i) => images[f] = loaded[i]);
  const p = images[SPRITES.player];
  player.h = player.w * p.height / p.width;
  for (let i = 0; i < 3; i++) spawnEnemy("wasp", i * 450);
  spawnEnemy("eye", 900);
  enemies.forEach(e => e.img = images[SPRITES[e.kind]]);
  document.getElementById("loading").remove();
  requestAnimationFrame(frame);
})();
