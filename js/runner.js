import { drawAvatarAnimated, AVATAR_COLORS } from "./avatar.js";
import { drawRunnerTrail, shouldEmitTrail } from "./trails.js";
import { t } from "./i18n.js";
import { extendCourse42SurfaceEvents } from "./campaignGenerate.js";
import { getCourseById } from "./campaign.js";
import {
  playJumpSound,
  playPickupSound,
  playDeathSound,
  playPitFallSound,
  playPortalSound,
  playCampaignVictorySound,
  playFireworkBurstSound,
  playShieldBreakSound,
  playDragonHitSound,
  playDragonDefeatScreamSound,
} from "./sounds.js";

function strokeTowerRect(ctx, x, y, w, h, lineWidth) {
  ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(x, y, w, h);
}

/** Assombrit une couleur hex (#rrggbb) — factor < 1 = plus foncé */
function darkenHex(hex, factor) {
  const h = (hex ?? "#888888").replace("#", "");
  if (h.length !== 6) return hex ?? "#444444";
  const r = Math.round(parseInt(h.slice(0, 2), 16) * factor);
  const g = Math.round(parseInt(h.slice(2, 4), 16) * factor);
  const b = Math.round(parseInt(h.slice(4, 6), 16) * factor);
  return `rgb(${r},${g},${b})`;
}

function tileOverlapsPit(tileX, tileW, pits) {
  const right = tileX + tileW;
  return pits.some((pit) => right > pit.x && tileX < pit.x + pit.w);
}

function drawGroundWithPits(ctx, w, h, groundY, ground, groundLine, decor, pits, decorScroll) {
  const sorted = [...pits].sort((a, b) => a.x - b.x);
  let cursor = 0;

  ctx.fillStyle = ground;
  for (const pit of sorted) {
    const pitLeft = Math.max(0, pit.x);
    if (pitLeft > cursor) {
      ctx.fillRect(cursor, groundY, pitLeft - cursor, h - groundY);
    }
    cursor = Math.max(cursor, pit.x + pit.w);
  }
  if (cursor < w) {
    ctx.fillRect(cursor, groundY, w - cursor, h - groundY);
  }

  ctx.strokeStyle = groundLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  cursor = 0;
  for (const pit of sorted) {
    const pitLeft = Math.max(0, pit.x);
    if (pitLeft > cursor + 1) {
      ctx.moveTo(cursor, groundY);
      ctx.lineTo(pitLeft, groundY);
    }
    cursor = Math.max(cursor, pit.x + pit.w);
  }
  if (cursor < w) {
    ctx.moveTo(cursor, groundY);
    ctx.lineTo(w, groundY);
  }
  ctx.stroke();

  ctx.fillStyle = decor;
  for (let i = -1; i < w / 40 + 2; i++) {
    const tx = i * 40 - decorScroll;
    if (!tileOverlapsPit(tx, 12, pits)) {
      ctx.fillRect(tx, groundY + 8, 12, 4);
    }
  }
}

/** Aligne sur demi-pixel logique pour des bords nets. */
function snapCrisp(v) {
  return Math.round(v * 2) / 2;
}

/** Tour simple (même forme pour toutes les tailles). */
function drawTower(ctx, x, y, w, h, fill, fillLight) {
  const bx = Math.round(x) + 1;
  const by = Math.round(y) + 1;
  const bw = Math.round(w) - 2;
  const bh = Math.round(h) - 2;
  const lw = 1;

  ctx.fillStyle = fill;
  ctx.fillRect(bx, by, bw, bh);
  strokeTowerRect(ctx, bx, by, bw, bh, lw);

  const capH = Math.max(4, Math.round(bh * 0.22));
  ctx.fillStyle = fillLight;
  ctx.fillRect(bx, by, bw, capH);
  strokeTowerRect(ctx, bx, by, bw, capH, lw);
}

function drawWatermarkStar(ctx, cx, cy, outerR, alpha, color) {
  ctx.save();
  ctx.strokeStyle = color ?? "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = Math.max(1, outerR * 0.22);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
  }
  ctx.stroke();
  ctx.restore();
}

const WATERMARK_BUILDINGS = [
  { w: 22, h: 46 },
  { w: 16, h: 84 },
  { w: 28, h: 36 },
  { w: 20, h: 98 },
  { w: 24, h: 52 },
  { w: 18, h: 68 },
  { w: 32, h: 42 },
  { w: 14, h: 58 },
  { w: 26, h: 88 },
  { w: 20, h: 44 },
];

const WATERMARK_BUILDINGS_TILE_W = WATERMARK_BUILDINGS.reduce((sum, b) => sum + b.w, 0);

function drawWatermarkBuilding(ctx, x, groundY, building, theme, buildingIndex) {
  const { w, h } = building;
  const y = groundY - h - 6;
  const fill = theme.watermarkColor ?? "rgba(38, 48, 68, 0.2)";

  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  const padX = 2;
  const padTop = 4;
  const padBottom = 3;
  const gap = 2;
  const cols = w >= 28 ? 3 : w >= 18 ? 2 : 1;
  const innerW = w - padX * 2;
  const winW = Math.max(2, (innerW - gap * (cols - 1)) / cols);
  const winH = Math.max(3, Math.min(winW * 1.15, 8));

  for (let wy = y + padTop; wy + winH <= y + h - padBottom; wy += winH + gap) {
    for (let col = 0; col < cols; col++) {
      const wx = x + padX + col * (winW + gap);
      const row = Math.floor((wy - y - padTop) / (winH + gap));
      const lit = (buildingIndex * 3 + row + col) % 5 === 0;
      ctx.fillStyle = lit
        ? "rgba(255, 220, 120, 0.32)"
        : "rgba(255, 255, 255, 0.1)";
      ctx.fillRect(Math.floor(wx), Math.floor(wy), Math.floor(winW), Math.floor(winH));
    }
  }
}

const WATERMARK_TREES = [
  { x: 14, h: 22, variant: "cone" },
  { x: 54, h: 86, variant: "pine" },
  { x: 112, h: 28, variant: "round" },
  { x: 158, h: 102, variant: "tiered" },
  { x: 228, h: 24, variant: "wide" },
  { x: 278, h: 74, variant: "cone" },
];

const WATERMARK_DENSE_FOREST_TREES = [
  { x: 6, h: 108, variant: "pine" },
  { x: 34, h: 72, variant: "cone" },
  { x: 58, h: 124, variant: "tiered" },
  { x: 88, h: 58, variant: "round" },
  { x: 112, h: 96, variant: "pine" },
  { x: 142, h: 68, variant: "wide" },
  { x: 168, h: 118, variant: "tiered" },
  { x: 198, h: 82, variant: "cone" },
  { x: 224, h: 104, variant: "pine" },
  { x: 252, h: 64, variant: "round" },
  { x: 276, h: 112, variant: "tiered" },
  { x: 304, h: 76, variant: "pine" },
];

function drawWatermarkTree(ctx, x, groundY, tree, theme) {
  const ty = groundY - 4;
  const th = tree.h;
  const foliageColor = theme.watermarkColor ?? "rgba(28, 78, 48, 0.22)";
  const trunkColor = "rgba(70, 48, 32, 0.22)";

  ctx.fillStyle = trunkColor;

  if (tree.variant === "round") {
    const trunkW = 5;
    const trunkH = Math.max(12, th * 0.28);
    ctx.fillRect(x + 8, ty - trunkH, trunkW, trunkH);
    ctx.fillStyle = foliageColor;
    ctx.beginPath();
    ctx.ellipse(x + 10, ty - trunkH - th * 0.38, th * 0.38, th * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (tree.variant === "wide") {
    ctx.fillRect(x + 10, ty - 14, 4, 14);
    ctx.fillStyle = foliageColor;
    ctx.beginPath();
    ctx.moveTo(x + 12, ty - th);
    ctx.lineTo(x + 12 + th * 0.55, ty - 10);
    ctx.lineTo(x + 12 - th * 0.45, ty - 10);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (tree.variant === "pine") {
    const trunkH = Math.min(34, 8 + th * 0.34);
    ctx.fillRect(x + 10, ty - trunkH, 4, trunkH);
    ctx.fillStyle = foliageColor;
    const tiers = th > 70 ? 4 : th > 48 ? 3 : 2;
    for (let t = 0; t < tiers; t++) {
      const tierY = ty - 8 - t * (th * 0.2);
      const spread = 8 + t * 5;
      ctx.beginPath();
      ctx.moveTo(x + 12, tierY - th * 0.22);
      ctx.lineTo(x + 12 + spread, tierY);
      ctx.lineTo(x + 12 - spread + 2, tierY);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (tree.variant === "tiered") {
    const trunkH = Math.min(36, 10 + th * 0.22);
    ctx.fillRect(x + 9, ty - trunkH, 6, trunkH);
    ctx.fillStyle = foliageColor;
    ctx.beginPath();
    ctx.moveTo(x + 12, ty - th);
    ctx.lineTo(x + 30, ty - th * 0.52);
    ctx.lineTo(x - 6, ty - th * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 12, ty - th * 0.58);
    ctx.lineTo(x + 24, ty - 14);
    ctx.lineTo(x + 2, ty - 14);
    ctx.closePath();
    ctx.fill();
    return;
  }

  // cone (default)
  const trunkH = Math.min(28, 8 + th * 0.2);
  ctx.fillRect(x + 9, ty - trunkH, 5, trunkH);
  ctx.fillStyle = foliageColor;
  ctx.beginPath();
  ctx.moveTo(x + 11, ty - th);
  ctx.lineTo(x + 24, ty - trunkH - 2);
  ctx.lineTo(x - 2, ty - trunkH - 2);
  ctx.closePath();
  ctx.fill();
}

const WATERMARK_STARS = [
  { x: 10, y: 0.04, r: 1.2 },
  { x: 28, y: 0.11, r: 2.0 },
  { x: 48, y: 0.06, r: 3.6, cross: true },
  { x: 66, y: 0.18, r: 1.5 },
  { x: 84, y: 0.09, r: 2.4 },
  { x: 102, y: 0.03, r: 1.8 },
  { x: 120, y: 0.15, r: 2.8 },
  { x: 138, y: 0.07, r: 4.0, cross: true },
  { x: 156, y: 0.22, r: 1.3 },
  { x: 174, y: 0.12, r: 2.2 },
  { x: 192, y: 0.05, r: 3.0 },
  { x: 210, y: 0.19, r: 1.7 },
  { x: 228, y: 0.10, r: 2.6 },
  { x: 246, y: 0.25, r: 1.4 },
  { x: 264, y: 0.04, r: 3.2, cross: true },
  { x: 282, y: 0.14, r: 2.1 },
  { x: 300, y: 0.08, r: 1.9 },
  { x: 318, y: 0.21, r: 2.5 },
  { x: 336, y: 0.11, r: 3.8, cross: true },
  { x: 354, y: 0.03, r: 1.6 },
  { x: 372, y: 0.17, r: 2.9 },
  { x: 390, y: 0.09, r: 1.2 },
  { x: 408, y: 0.24, r: 3.3, cross: true },
  { x: 426, y: 0.13, r: 2.3 },
  { x: 444, y: 0.06, r: 1.8 },
  { x: 462, y: 0.20, r: 2.7 },
  { x: 480, y: 0.10, r: 3.5, cross: true },
  { x: 498, y: 0.26, r: 1.5 },
  { x: 516, y: 0.15, r: 2.0 },
  { x: 534, y: 0.07, r: 2.8 },
  { x: 552, y: 0.23, r: 1.3 },
  { x: 22, y: 0.32, r: 1.6 },
  { x: 58, y: 0.38, r: 2.2 },
  { x: 96, y: 0.44, r: 1.4 },
  { x: 132, y: 0.35, r: 2.6 },
  { x: 168, y: 0.48, r: 3.1, cross: true },
  { x: 204, y: 0.40, r: 1.7 },
  { x: 240, y: 0.52, r: 2.0 },
  { x: 276, y: 0.36, r: 1.2 },
  { x: 312, y: 0.46, r: 2.4 },
  { x: 348, y: 0.55, r: 1.5 },
  { x: 384, y: 0.41, r: 2.8 },
  { x: 420, y: 0.50, r: 1.9 },
  { x: 456, y: 0.58, r: 2.2 },
  { x: 492, y: 0.43, r: 3.4, cross: true },
  { x: 528, y: 0.53, r: 1.3 },
  { x: 564, y: 0.37, r: 2.5 },
  { x: 600, y: 0.60, r: 1.8 },
  { x: 636, y: 0.47, r: 2.1 },
  { x: 672, y: 0.56, r: 1.4 },
  { x: 708, y: 0.42, r: 3.0, cross: true },
  { x: 744, y: 0.54, r: 1.6 },
  { x: 780, y: 0.49, r: 2.3 },
  { x: 40, y: 0.64, r: 1.5 },
  { x: 110, y: 0.68, r: 2.0 },
  { x: 180, y: 0.72, r: 1.3 },
  { x: 250, y: 0.66, r: 2.6 },
  { x: 320, y: 0.70, r: 1.8 },
  { x: 390, y: 0.74, r: 2.2 },
  { x: 460, y: 0.67, r: 3.2, cross: true },
  { x: 530, y: 0.71, r: 1.4 },
  { x: 600, y: 0.76, r: 2.4 },
  { x: 670, y: 0.69, r: 1.7 },
  { x: 740, y: 0.73, r: 2.0 },
  { x: 800, y: 0.65, r: 1.2 },
];

const WATERMARK_PYRAMIDS = [
  { x: 36, w: 110, h: 82 },
  { x: 140, w: 76, h: 58 },
  { x: 232, w: 128, h: 94 },
  { x: 362, w: 84, h: 62 },
];

const WATERMARK_BOATS = [
  { x: 44, w: 38, h: 11, mast: 15, sail: 11, layer: "far" },
  { x: 188, w: 44, h: 12, mast: 17, sail: 13, layer: "mid" },
  { x: 314, w: 58, h: 15, mast: 22, sail: 18, layer: "front" },
];

function drawWatermarkPyramid(ctx, x, groundY, p, theme) {
  const fill = theme.watermarkColor ?? "rgba(214, 170, 88, 0.45)";
  const y = groundY - p.h - 6;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x + p.w / 2, y);
  ctx.lineTo(x + p.w, groundY - 6);
  ctx.lineTo(x, groundY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(132, 92, 32, 0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + p.w / 2, y);
  ctx.lineTo(x + p.w * 0.72, groundY - 6);
  ctx.moveTo(x + p.w * 0.3, groundY - 6);
  ctx.lineTo(x + p.w * 0.5, y + p.h * 0.42);
  ctx.stroke();
}

function drawWatermarkBoat(ctx, x, waterLineY, boat, theme) {
  const fill = theme.watermarkColor ?? "rgba(180, 230, 255, 0.45)";
  const yOffset = boat.layer === "far" ? -10 : boat.layer === "mid" ? -6 : -2;
  const hullY = waterLineY + yOffset - boat.h;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, hullY);
  ctx.lineTo(x + boat.w, hullY);
  ctx.lineTo(x + boat.w - 8, waterLineY);
  ctx.lineTo(x + 8, waterLineY);
  ctx.closePath();
  ctx.fill();

  const mastX = x + boat.w * 0.48;
  ctx.strokeStyle = "rgba(28, 50, 72, 0.38)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mastX, hullY);
  ctx.lineTo(mastX, hullY - boat.mast);
  ctx.stroke();

  ctx.fillStyle = "rgba(220, 245, 255, 0.5)";
  ctx.beginPath();
  ctx.moveTo(mastX, hullY - boat.mast + 2);
  ctx.lineTo(mastX + boat.sail, hullY - boat.mast + boat.sail * 0.45);
  ctx.lineTo(mastX, hullY - boat.mast + boat.sail * 0.9);
  ctx.closePath();
  ctx.fill();
}

const WATERMARK_STALACTITES = [
  { x: 24, w: 22, h: 54 },
  { x: 72, w: 16, h: 38 },
  { x: 118, w: 28, h: 72 },
  { x: 176, w: 18, h: 44 },
  { x: 228, w: 24, h: 62 },
  { x: 286, w: 14, h: 34 },
  { x: 332, w: 26, h: 68 },
  { x: 392, w: 20, h: 48 },
];

function drawWatermarkStalactite(ctx, x, ceilingY, stal, theme) {
  const fill = theme.watermarkColor ?? "rgba(120, 100, 82, 0.82)";
  const tipY = ceilingY + stal.h;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, ceilingY);
  ctx.lineTo(x + stal.w, ceilingY);
  ctx.lineTo(x + stal.w * 0.5, tipY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(40, 32, 24, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + stal.w * 0.5, ceilingY + 4);
  ctx.lineTo(x + stal.w * 0.5, tipY - 2);
  ctx.stroke();
}

function drawFallingStalactite(ctx, st, theme) {
  const fill = theme?.decor ?? "#6a5848";
  const dark = theme?.groundLine ?? "#3a2818";
  const tipY = st.y + st.h;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(st.x, st.y);
  ctx.lineTo(st.x + st.w, st.y);
  ctx.lineTo(st.x + st.w * 0.5, tipY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(st.x + st.w * 0.5, st.y + 3);
  ctx.lineTo(st.x + st.w * 0.5, tipY - 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawGroundStalactite(ctx, x, y, w, h, theme) {
  const fill = theme?.decor ?? "#6a5848";
  const dark = theme?.groundLine ?? "#3a2818";
  const light = theme?.obstacleHexLight ?? "#6a5840";
  const baseY = y + h;
  const tipY = y + Math.max(4, h * 0.12);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x - 1, baseY);
  ctx.lineTo(x + w + 1, baseY);
  ctx.lineTo(x + w * 0.52, tipY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = light;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.18, baseY);
  ctx.lineTo(x + w * 0.42, baseY - h * 0.35);
  ctx.lineTo(x + w * 0.34, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x + w, baseY);
  ctx.stroke();
}

function drawWatermarkCloudscapePuff(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  const puff = (ox, oy, r) => {
    ctx.beginPath();
    ctx.arc(x + ox * scale, y + oy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  };
  puff(0, 0, 18);
  puff(-22, 4, 14);
  puff(20, 6, 15);
  puff(8, 10, 12);
  ctx.restore();
}

function drawWatermarkSnowMountain(ctx, x, groundY, mount, theme) {
  const baseY = groundY - 6;
  const peakX = x + mount.w * 0.5;
  const peakY = baseY - mount.h;
  const rock = theme.watermarkColor ?? "rgba(220, 236, 248, 0.92)";

  const bodyGrad = ctx.createLinearGradient(peakX, peakY, peakX, baseY);
  bodyGrad.addColorStop(0, "#dce8f4");
  bodyGrad.addColorStop(0.42, "#9ab4cc");
  bodyGrad.addColorStop(0.78, "#6a849c");
  bodyGrad.addColorStop(1, "#4a6078");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(x + mount.w, baseY);
  ctx.lineTo(x, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(52, 72, 96, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(x + mount.w * 0.7, baseY);
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(x + mount.w * 0.24, baseY);
  ctx.stroke();

  const snowH = mount.h * (mount.main ? 0.42 : 0.34);
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(peakX + mount.w * 0.22, peakY + snowH * 0.55);
  ctx.lineTo(peakX - mount.w * 0.2, peakY + snowH * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(peakX + mount.w * 0.16, peakY + snowH * 0.38);
  ctx.lineTo(peakX - mount.w * 0.14, peakY + snowH * 0.36);
  ctx.closePath();
  ctx.fill();
}

function drawWatermarkVolcano(ctx, x, groundY, volc, theme, animPhase) {
  const baseY = groundY - 6;
  const peakX = x + volc.w * 0.5;
  const peakY = baseY - volc.h;

  const bodyGrad = ctx.createLinearGradient(peakX, peakY, peakX, baseY);
  bodyGrad.addColorStop(0, "#3a1008");
  bodyGrad.addColorStop(0.55, "#6a2818");
  bodyGrad.addColorStop(1, "#4a1810");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(x + volc.w, baseY);
  ctx.lineTo(x, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(30, 8, 4, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(x + volc.w * 0.72, baseY);
  ctx.moveTo(peakX, peakY);
  ctx.lineTo(x + volc.w * 0.28, baseY);
  ctx.stroke();

  if (!volc.erupt) return;

  const plumeH = volc.h * 1.05 + Math.sin(animPhase * 3.2) * 14;
  const grad = ctx.createLinearGradient(peakX, peakY, peakX, peakY - plumeH);
  grad.addColorStop(0, "rgba(255, 220, 90, 0.98)");
  grad.addColorStop(0.22, "rgba(255, 120, 28, 0.88)");
  grad.addColorStop(0.52, "rgba(255, 60, 12, 0.55)");
  grad.addColorStop(0.78, "rgba(180, 28, 8, 0.22)");
  grad.addColorStop(1, "rgba(60, 8, 4, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(peakX, peakY);
  ctx.quadraticCurveTo(
    peakX - volc.w * 0.26,
    peakY - plumeH * 0.5,
    peakX - volc.w * 0.42,
    peakY - plumeH
  );
  ctx.quadraticCurveTo(
    peakX - volc.w * 0.08,
    peakY - plumeH * 0.76,
    peakX,
    peakY - plumeH
  );
  ctx.quadraticCurveTo(
    peakX + volc.w * 0.08,
    peakY - plumeH * 0.76,
    peakX + volc.w * 0.42,
    peakY - plumeH
  );
  ctx.quadraticCurveTo(
    peakX + volc.w * 0.26,
    peakY - plumeH * 0.5,
    peakX,
    peakY
  );
  ctx.fill();

  ctx.fillStyle = "rgba(255, 240, 120, 0.9)";
  for (let i = 0; i < 9; i += 1) {
    const t = animPhase * 2.6 + i * 1.05;
    const sx = peakX + Math.sin(t) * volc.w * 0.24;
    const sy =
      peakY - plumeH * (0.22 + (i % 4) * 0.14) - Math.abs(Math.cos(t * 1.4)) * 16;
    ctx.globalAlpha = 0.45 + (Math.sin(t * 2.2) + 1) * 0.32;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWatermarkFarmHill(ctx, x, groundY, hill, theme) {
  const baseY = groundY - 4;
  const crestY = baseY - hill.h;
  const bodyGrad = ctx.createLinearGradient(x + hill.w * 0.5, crestY, x + hill.w * 0.5, baseY);
  bodyGrad.addColorStop(0, "#7ab858");
  bodyGrad.addColorStop(0.55, "#5a9840");
  bodyGrad.addColorStop(1, "#4a7830");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + hill.w * 0.28, crestY - hill.h * 0.08, x + hill.w * 0.5, crestY);
  ctx.quadraticCurveTo(x + hill.w * 0.78, crestY - hill.h * 0.05, x + hill.w, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawWatermarkFarmBarn(ctx, x, groundY, barn) {
  const baseY = groundY - 5;
  const h = barn.h;
  const w = barn.w;
  ctx.fillStyle = "#a83828";
  ctx.fillRect(x, baseY - h + 12, w, h - 12);
  ctx.fillStyle = "#8c2c20";
  ctx.beginPath();
  ctx.moveTo(x - 4, baseY - h + 12);
  ctx.lineTo(x + w * 0.5, baseY - h - 6);
  ctx.lineTo(x + w + 4, baseY - h + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f0e8d0";
  ctx.fillRect(x + w * 0.38, baseY - h * 0.42, w * 0.24, h * 0.28);
  ctx.fillStyle = "#c8b898";
  ctx.fillRect(x + w * 0.12, baseY - 10, w * 0.2, 10);
}

function drawWatermarkFarmSilo(ctx, x, groundY, silo) {
  const baseY = groundY - 5;
  const h = silo.h;
  const w = silo.w;
  ctx.fillStyle = "#d8d0c0";
  ctx.fillRect(x, baseY - h, w, h);
  ctx.fillStyle = "#b8b0a0";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, baseY - h, w * 0.55, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a03028";
  ctx.beginPath();
  ctx.moveTo(x - 2, baseY - h);
  ctx.lineTo(x + w * 0.5, baseY - h - 10);
  ctx.lineTo(x + w + 2, baseY - h);
  ctx.closePath();
  ctx.fill();
}

const WATERMARK_CASTLE_PARTS = [
  { type: "tower", w: 36, h: 112 },
  { type: "wall", w: 72, h: 68 },
  { type: "gate", w: 44, h: 84 },
  { type: "wall", w: 58, h: 62 },
  { type: "tower", w: 32, h: 98 },
  { type: "keep", w: 54, h: 124 },
  { type: "wall", w: 66, h: 70 },
  { type: "tower", w: 38, h: 108 },
];

const WATERMARK_CASTLE_TILE_W = WATERMARK_CASTLE_PARTS.reduce((sum, p) => sum + p.w, 0);

function drawCastleBattlements(ctx, x, y, w, count) {
  const toothW = w / (count * 2);
  for (let i = 0; i < count; i += 1) {
    ctx.fillRect(x + i * toothW * 2, y, toothW, toothW * 1.1);
  }
}

function drawWatermarkMedievalCastlePart(ctx, x, groundY, part, theme) {
  const fill = theme.watermarkColor ?? "rgba(68, 62, 78, 0.58)";
  const fillDark = "rgba(48, 44, 56, 0.72)";
  const baseY = groundY - 6;
  const y = baseY - part.h;

  ctx.fillStyle = fill;
  if (part.type === "tower") {
    ctx.fillRect(x + 4, y + 14, part.w - 8, part.h - 14);
    ctx.fillRect(x, y, part.w, 18);
    drawCastleBattlements(ctx, x, y - 6, part.w, 4);
    ctx.fillStyle = "rgba(255, 210, 120, 0.22)";
    ctx.fillRect(x + part.w * 0.28, y + 34, 8, 10);
    ctx.fillRect(x + part.w * 0.58, y + 52, 8, 10);
  } else if (part.type === "keep") {
    ctx.fillRect(x + 2, y + 10, part.w - 4, part.h - 10);
    ctx.fillRect(x - 4, y, part.w + 8, 16);
    drawCastleBattlements(ctx, x - 4, y - 8, part.w + 8, 5);
    ctx.fillStyle = fillDark;
    ctx.fillRect(x + part.w * 0.38, y + 28, 14, 18);
  } else if (part.type === "gate") {
    ctx.fillRect(x, y + 12, part.w, part.h - 12);
    drawCastleBattlements(ctx, x, y + 4, part.w, 3);
    ctx.fillStyle = fillDark;
    ctx.beginPath();
    ctx.moveTo(x + part.w * 0.22, baseY);
    ctx.lineTo(x + part.w * 0.22, y + 30);
    ctx.arc(x + part.w * 0.5, y + 30, part.w * 0.28, Math.PI, 0);
    ctx.lineTo(x + part.w * 0.78, baseY);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x, y + 8, part.w, part.h - 8);
    drawCastleBattlements(ctx, x, y, part.w, 4);
    ctx.fillStyle = "rgba(255, 210, 120, 0.18)";
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(x + 10 + i * 18, y + 24, 7, 9);
    }
  }
}

const WATERMARK_FARM_HILLS = [
  { x: 0, w: 200, h: 58 },
  { x: 168, w: 240, h: 82 },
  { x: 360, w: 180, h: 52 },
  { x: 500, w: 220, h: 74 },
];

const WATERMARK_FARM_BUILDINGS = [
  { x: 248, type: "barn", w: 58, h: 44 },
  { x: 420, type: "silo", w: 20, h: 50 },
  { x: 92, type: "silo", w: 16, h: 38 },
];

const WATERMARK_UFOS = [
  { x: 70, y: 0.2, scale: 1, phase: 0.12 },
  { x: 260, y: 0.33, scale: 0.76, phase: 1.35 },
  { x: 470, y: 0.13, scale: 0.9, phase: 2.5 },
  { x: 640, y: 0.38, scale: 0.64, phase: 0.82 },
  { x: 820, y: 0.24, scale: 0.82, phase: 1.95 },
];

const WATERMARK_CACTI = [
  { x: 18, h: 102, variant: "tall" },
  { x: 98, h: 36, variant: "small" },
  { x: 158, h: 118, variant: "tall" },
  { x: 252, h: 40, variant: "small" },
  { x: 312, h: 92, variant: "tall" },
  { x: 398, h: 34, variant: "small" },
  { x: 452, h: 108, variant: "tall" },
];

function drawWatermarkCactus(ctx, x, groundY, cactus, theme) {
  const gy = groundY - 4;
  const fill = theme.watermarkColor ?? "rgba(68, 112, 52, 0.26)";
  const shade = "rgba(52, 88, 42, 0.22)";

  if (cactus.variant === "small") {
    const r = Math.max(10, cactus.h * 0.46);
    const cx = x + r;
    const cy = gy - r;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.92, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = shade;
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55);
      ctx.lineTo(cx + Math.cos(a) * (r + 3), cy + Math.sin(a) * (r + 3));
      ctx.stroke();
    }
    return;
  }

  const w = Math.max(10, cactus.h * 0.2);
  const h = cactus.h;
  const trunkX = x;
  const trunkTop = gy - h;
  ctx.fillStyle = fill;
  ctx.fillRect(trunkX, trunkTop + w * 0.45, w, h - w * 0.45);
  ctx.beginPath();
  ctx.arc(trunkX + w / 2, trunkTop + w * 0.45, w / 2, Math.PI, 0);
  ctx.fill();

  if (h > 68) {
    const armY = gy - h * 0.58;
    ctx.fillRect(trunkX + w, armY - w * 0.45, w * 1.15, w * 0.5);
    ctx.fillRect(trunkX + w + w * 0.6, armY - h * 0.2, w * 0.55, h * 0.2);
  }
}

function drawWatermarkUfo(ctx, x, y, scale, theme, scrollOffset, phase) {
  const bodyColor = theme.watermarkColor ?? "rgba(130, 210, 255, 0.62)";
  const w = 46 * scale;
  const h = 15 * scale;
  const bob = Math.sin(scrollOffset * 0.007 + phase * Math.PI * 2) * (7 * scale);
  const sway = Math.sin(scrollOffset * 0.0035 + phase * 1.7) * (12 * scale);
  const cx = x + sway;
  const cy = y + bob;
  const rimY = cy + h * 0.62;

  ctx.save();
  ctx.fillStyle = "rgba(90, 255, 190, 0.14)";
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.22, rimY);
  ctx.lineTo(cx + w * 0.5, rimY + h * 2.4);
  ctx.lineTo(cx + w * 0.78, rimY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.5, rimY, w * 0.48, h * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(196, 228, 255, 0.48)";
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.5, rimY - h * 0.08, w * 0.2, h * 0.52, 0, Math.PI, 0);
  ctx.fill();

  const lights = 5;
  for (let i = 0; i < lights; i += 1) {
    const lx = cx + w * (0.18 + (i / (lights - 1)) * 0.64);
    const pulse = 0.55 + Math.sin(scrollOffset * 0.02 + phase * 3 + i) * 0.25;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 220, 90, 0.9)" : "rgba(255, 110, 130, 0.82)";
    ctx.beginPath();
    ctx.arc(lx, rimY + h * 0.08, Math.max(1.4, 2.4 * scale), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBossUfo(ctx, pose, opacity) {
  const { cx, rimY, w, h } = pose;

  ctx.save();
  ctx.globalAlpha = opacity;

  ctx.fillStyle = "#5a88b0";
  ctx.beginPath();
  ctx.ellipse(cx, rimY, w * 0.48, h * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2a4868";
  ctx.beginPath();
  ctx.ellipse(cx, rimY + h * 0.12, w * 0.38, h * 0.22, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = "#c8e8f8";
  ctx.beginPath();
  ctx.ellipse(cx, rimY - h * 0.08, w * 0.2, h * 0.52, 0, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.04, rimY - h * 0.22, w * 0.07, h * 0.18, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBossBoulder(ctx, centerX, groundY, rollPhase, opacity) {
  const r = 48;
  const cx = snapCrisp(centerX);
  const cy = snapCrisp(groundY - r);

  ctx.save();
  ctx.globalAlpha = opacity ?? 1;

  ctx.fillStyle = "rgba(28, 16, 10, 0.3)";
  ctx.beginPath();
  ctx.ellipse(cx, groundY - 2, r * 0.92, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#3d2818";
  ctx.strokeStyle = "rgba(18, 10, 6, 0.6)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rollPhase);
  ctx.fillStyle = "#5c3c28";
  ctx.beginPath();
  ctx.arc(-r * 0.2, -r * 0.15, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2a1a10";
  ctx.beginPath();
  ctx.arc(r * 0.18, r * 0.22, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(100, 68, 44, 0.45)";
  ctx.beginPath();
  ctx.arc(-r * 0.05, r * 0.08, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawBossLaserBeam(ctx, laser) {
  const x = snapCrisp(laser.x);
  const y = snapCrisp(laser.y);
  const endX = snapCrisp(laser.x + laser.w);
  const midY = y + laser.h * 0.5;
  const glow = laser.h <= 9 ? 8 : 11;
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.shadowColor = "rgba(255, 60, 90, 0.85)";
  ctx.shadowBlur = glow;
  ctx.fillStyle = "rgba(255, 40, 64, 0.88)";
  ctx.fillRect(x, y, laser.w, laser.h);
  ctx.shadowBlur = glow * 0.45;
  ctx.fillStyle = "rgba(255, 240, 160, 0.95)";
  ctx.fillRect(x, y + laser.h * 0.32, laser.w, Math.max(1.5, laser.h * 0.28));
  ctx.shadowBlur = glow * 0.7;
  ctx.fillStyle = "rgba(255, 120, 140, 0.95)";
  ctx.beginPath();
  ctx.arc(endX, snapCrisp(midY), Math.max(2, laser.h * 0.42), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 250, 200, 0.85)";
  ctx.lineWidth = laser.h <= 9 ? 1.5 : 2;
  ctx.beginPath();
  ctx.moveTo(endX, snapCrisp(midY));
  ctx.lineTo(x, snapCrisp(midY));
  ctx.stroke();
  ctx.restore();
}

const DRAGON_SPRITE_CLOSED_SRC = "assets/dragon-closed.png";
const DRAGON_SPRITE_OPEN_SRC = "assets/dragon-open.png";

const dragonSpriteCache = {
  closed: null,
  open: null,
  promise: null,
};

function loadRunnerImageChromaKey(src, threshold = 24) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(img);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i] <= threshold && d[i + 1] <= threshold && d[i + 2] <= threshold) {
            d[i + 3] = 0;
          }
        }
        ctx.putImageData(imageData, 0, 0);
        const out = new Image();
        out.decoding = "async";
        out.onload = () => resolve(out);
        out.onerror = () => resolve(img);
        out.src = canvas.toDataURL("image/png");
      } catch {
        resolve(img);
      }
    };
    img.onerror = reject;
    img.src = src;
  });
}

function loadRunnerImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function ensureDragonSprites() {
  if (!dragonSpriteCache.promise) {
    dragonSpriteCache.promise = Promise.all([
      loadRunnerImage(DRAGON_SPRITE_CLOSED_SRC).then((img) => {
        dragonSpriteCache.closed = img;
      }),
      loadRunnerImage(DRAGON_SPRITE_OPEN_SRC).then((img) => {
        dragonSpriteCache.open = img;
      }),
    ]).catch(() => {});
  }
  return dragonSpriteCache.promise;
}

function drawDragonBossSprite(ctx, w, groundY, headOffset, mouthOpen, opacity = 1) {
  const img = mouthOpen ? dragonSpriteCache.open : dragonSpriteCache.closed;
  const fallback = { headX: w - 96, headY: groundY - 188 };

  if (!img?.complete || !img.naturalWidth) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = mouthOpen ? "#8a2020" : "#5a1818";
    const fw = 248;
    const fh = 196;
    const fx = w - fw - headOffset + 22;
    const fy = groundY - fh + 42;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.restore();
    return { headX: fx + fw * 0.28, headY: fy + fh * 0.24 };
  }

  const targetH = groundY * 0.92;
  const naturalH = img.naturalHeight || 1;
  const naturalW = img.naturalWidth || 1;
  const scale = targetH / naturalH;
  if (!Number.isFinite(scale) || scale <= 0) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = mouthOpen ? "#8a2020" : "#5a1818";
    const fw = 248;
    const fh = 196;
    const fx = w - fw - headOffset + 22;
    const fy = groundY - fh + 42;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.restore();
    return { headX: fx + fw * 0.28, headY: fy + fh * 0.24 };
  }
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;
  const x = w - drawW + 142 - headOffset;
  const y = groundY - drawH + 98;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();

  return { headX: x + drawW * 0.3, headY: y + drawH * 0.2 };
}

function drawPreludeFlameSweep(ctx, leading, trailing, trackW, groundY, height, phase) {
  const gy = groundY;
  const left = Math.max(0, leading);
  const right = Math.min(trackW, trailing);
  const width = right - left;
  if (width <= 2) return;

  const top = gy - height;
  const pulse = 1 + Math.sin(phase * 1.4) * 0.06;
  const h = height * pulse;

  ctx.save();
  const sweepGrad = ctx.createLinearGradient(left, top, right, gy);
  sweepGrad.addColorStop(0, "rgba(255, 248, 180, 0.96)");
  sweepGrad.addColorStop(0.25, "rgba(255, 140, 36, 0.92)");
  sweepGrad.addColorStop(0.6, "rgba(255, 62, 14, 0.88)");
  sweepGrad.addColorStop(1, "rgba(180, 28, 8, 0.42)");
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(left, top, width, h);

  const groundGlow = ctx.createLinearGradient(left, gy - 24, right, gy);
  groundGlow.addColorStop(0, "rgba(255, 180, 60, 0.55)");
  groundGlow.addColorStop(1, "rgba(255, 60, 12, 0)");
  ctx.fillStyle = groundGlow;
  ctx.fillRect(left, gy - 26, width, 28);

  const step = 28;
  for (let fx = left + 14; fx < right - 10; fx += step) {
    const tongueH = h * (0.58 + Math.sin(phase * 1.6 + fx * 0.07) * 0.22);
    const fxGrad = ctx.createLinearGradient(fx, gy - tongueH, fx, gy);
    fxGrad.addColorStop(0, "rgba(255, 252, 210, 0.85)");
    fxGrad.addColorStop(0.5, "rgba(255, 110, 28, 0.7)");
    fxGrad.addColorStop(1, "rgba(255, 40, 8, 0)");
    ctx.fillStyle = fxGrad;
    ctx.beginPath();
    ctx.moveTo(fx - 11, gy);
    ctx.quadraticCurveTo(fx - 4, gy - tongueH, fx, gy - tongueH * 0.93);
    ctx.quadraticCurveTo(fx + 4, gy - tongueH, fx + 11, gy);
    ctx.fill();
  }

  if (leading < trackW) {
    const frontGrad = ctx.createLinearGradient(left - 6, top, left + 22, gy);
    frontGrad.addColorStop(0, "rgba(255, 255, 230, 0.95)");
    frontGrad.addColorStop(1, "rgba(255, 120, 28, 0)");
    ctx.fillStyle = frontGrad;
    ctx.fillRect(left - 8, top, 26, h);
  }

  ctx.restore();
}

function drawDragonHpBar(ctx, x, y, hp, maxHp, w = 148) {
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const h = 11;
  ctx.save();
  ctx.fillStyle = "rgba(12, 8, 8, 0.72)";
  ctx.fillRect(x - w / 2, y, w, h);
  const grad = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y);
  grad.addColorStop(0, "#8a2020");
  grad.addColorStop(0.5, "#e84828");
  grad.addColorStop(1, "#ff8844");
  ctx.fillStyle = grad;
  ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * ratio, h - 2);
  ctx.strokeStyle = "rgba(255, 220, 160, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - w / 2, y, w, h);
  ctx.fillStyle = "#ffe8c0";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${Math.max(0, hp)}/${maxHp}`, x, y + h / 2 + 0.5);
  ctx.restore();
}

function drawBossShieldProp(ctx, prop, phase) {
  if (!prop?.active) return;
  const bob = prop.descending ? 0 : Math.sin(phase * 3.2) * 3;
  const x = prop.x;
  const y = prop.y + bob;
  const pulse = 1 + Math.sin(phase * 4.5) * 0.05;

  ctx.save();
  if (prop.descending) {
    ctx.globalAlpha = 0.88;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 42);
    glow.addColorStop(0, "rgba(160, 210, 255, 0.45)");
    glow.addColorStop(1, "rgba(120, 180, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(120, 160, 220, 0.35)";
  ctx.beginPath();
  ctx.arc(x, y, 26 * pulse, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(x - 18, y - 22, x + 18, y + 20);
  grad.addColorStop(0, "#b8d8f8");
  grad.addColorStop(0.5, "#7eb8e8");
  grad.addColorStop(1, "#4a88c8");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x, y - 20 * pulse);
  ctx.lineTo(x + 17 * pulse, y - 8 * pulse);
  ctx.quadraticCurveTo(x + 17 * pulse, y + 14 * pulse, x, y + 20 * pulse);
  ctx.quadraticCurveTo(x - 17 * pulse, y + 14 * pulse, x - 17 * pulse, y - 8 * pulse);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 16 * pulse);
  ctx.lineTo(x, y + 14 * pulse);
  ctx.stroke();

  ctx.fillStyle = "rgba(210, 218, 228, 0.95)";
  ctx.fillRect(x - 2, y - 14 * pulse, 4, 20 * pulse);
  ctx.restore();
}

function drawRunPlayerShield(ctx, player, phase, breakSec = 0) {
  const cx = player.x + player.w + 10;
  const cy = player.y + player.h * 0.46 + Math.sin(phase * 4) * 1.5;
  const pulse = 1 + Math.sin(phase * 5) * 0.04;
  const breaking = breakSec > 0;
  const breakT = breaking ? 1 - breakSec / 0.42 : 0;

  ctx.save();
  if (breaking) {
    ctx.globalAlpha = Math.max(0, breakT);
  }

  ctx.fillStyle = "rgba(120, 160, 220, 0.28)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 26 * pulse, 30 * pulse, 0, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(cx - 18, cy - 20, cx + 18, cy + 20);
  grad.addColorStop(0, "#9ec8f0");
  grad.addColorStop(0.5, "#6a98d0");
  grad.addColorStop(1, "#4a78b8");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 22 * pulse);
  ctx.lineTo(cx + 18 * pulse, cy - 8 * pulse);
  ctx.quadraticCurveTo(cx + 18 * pulse, cy + 14 * pulse, cx, cy + 20 * pulse);
  ctx.quadraticCurveTo(cx - 18 * pulse, cy + 14 * pulse, cx - 18 * pulse, cy - 8 * pulse);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(26, 20, 16, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 16 * pulse);
  ctx.lineTo(cx, cy + 14 * pulse);
  ctx.stroke();

  ctx.fillStyle = "rgba(220, 232, 248, 0.92)";
  ctx.fillRect(cx - 2.5, cy - 14 * pulse, 5, 20 * pulse);

  if (breaking && breakT < 0.75) {
    ctx.strokeStyle = "rgba(255, 220, 120, 0.85)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + phase * 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 28 * (1 - breakT), cy + Math.sin(a) * 22 * (1 - breakT));
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawBackgroundWatermark(ctx, w, groundY, theme, scrollOffset, animTime = 0) {
  const type = theme?.watermark;
  if (!type) return;

  ctx.save();

  if (type === "buildings") {
    const tileW = WATERMARK_BUILDINGS_TILE_W;
    const parallax = scrollOffset * 0.08;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile++) {
      const baseX = tile * tileW - offset;
      let bx = baseX;
      for (let i = 0; i < WATERMARK_BUILDINGS.length; i++) {
        const building = WATERMARK_BUILDINGS[i];
        if (bx + building.w >= -4 && bx <= w + 4) {
          drawWatermarkBuilding(ctx, bx, groundY, building, theme, i);
        }
        bx += building.w;
      }
    }
  } else if (type === "trees") {
    const tileW = 340;
    const parallax = scrollOffset * 0.1;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile++) {
      const baseX = tile * tileW - offset;
      for (const tree of WATERMARK_TREES) {
        const x = baseX + tree.x;
        if (x < -40 || x > w + 40) continue;
        drawWatermarkTree(ctx, x, groundY, tree, theme);
      }
    }
  } else if (type === "dense_forest") {
    const tileW = 320;
    const parallax = scrollOffset * 0.12;
    const offset = ((parallax % tileW) + tileW) % tileW;
    ctx.globalAlpha = 0.92;
    for (let tile = -1; tile * tileW < w + tileW; tile++) {
      const baseX = tile * tileW - offset;
      for (const tree of WATERMARK_DENSE_FOREST_TREES) {
        const x = baseX + tree.x;
        if (x < -50 || x > w + 50) continue;
        drawWatermarkTree(ctx, x, groundY, tree, theme);
      }
    }
    ctx.globalAlpha = 1;
  } else if (type === "stars") {
    const tileW = 820;
    const parallax = scrollOffset * 0.04;
    const offset = ((parallax % tileW) + tileW) % tileW;
    const starColor = theme.watermarkColor ?? "rgba(255, 255, 255, 0.55)";
    const skyTop = 8;
    const skyBottom = Math.max(skyTop + 60, groundY - 14);
    const skyH = skyBottom - skyTop;
    ctx.fillStyle = starColor;
    for (let tile = -1; tile * tileW < w + tileW; tile++) {
      const baseX = tile * tileW - offset;
      for (const star of WATERMARK_STARS) {
        const sx = baseX + star.x;
        if (sx < -16 || sx > w + 16) continue;
        const sy = skyTop + star.y * skyH;
        ctx.globalAlpha = star.r < 1.6 ? 0.36 : star.r < 2.5 ? 0.48 : 0.6;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fill();
        if (star.cross) {
          drawWatermarkStar(ctx, sx, sy, star.r * 2.4, 0.4, starColor);
        }
      }
    }
    ctx.globalAlpha = 1;
  } else if (type === "pyramids") {
    const tileW = 470;
    const parallax = scrollOffset * 0.07;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile++) {
      const baseX = tile * tileW - offset;
      for (const pyramid of WATERMARK_PYRAMIDS) {
        const px = baseX + pyramid.x;
        if (px < -160 || px > w + 160) continue;
        drawWatermarkPyramid(ctx, px, groundY, pyramid, theme);
      }
    }
  } else if (type === "boats") {
    const tileW = 460;
    const parallax = scrollOffset * 0.09;
    const offset = ((parallax % tileW) + tileW) % tileW;
    const waterLineY = groundY - 40;
    for (let tile = -1; tile * tileW < w + tileW; tile++) {
      const baseX = tile * tileW - offset;
      for (const boat of WATERMARK_BOATS) {
        const bx = baseX + boat.x;
        if (bx < -100 || bx > w + 100) continue;
        drawWatermarkBoat(ctx, bx, waterLineY, boat, theme);
      }
    }
  } else if (type === "farm_hills") {
    const tileW = 560;
    const parallax = scrollOffset * 0.06;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      for (const hill of WATERMARK_FARM_HILLS) {
        const hx = baseX + hill.x;
        if (hx + hill.w < -60 || hx > w + 60) continue;
        drawWatermarkFarmHill(ctx, hx, groundY, hill, theme);
      }
      for (const building of WATERMARK_FARM_BUILDINGS) {
        const bx = baseX + building.x;
        if (bx < -80 || bx > w + 80) continue;
        if (building.type === "barn") {
          drawWatermarkFarmBarn(ctx, bx, groundY, building);
        } else {
          drawWatermarkFarmSilo(ctx, bx, groundY, building);
        }
      }
    }
  } else if (type === "ufo") {
    const tileW = 940;
    const parallax = scrollOffset * 0.052;
    const offset = ((parallax % tileW) + tileW) % tileW;
    const starColor = "rgba(255, 255, 255, 0.38)";
    const skyTop = 8;
    const skyBottom = Math.max(skyTop + 60, groundY - 14);
    const skyH = skyBottom - skyTop;
    ctx.fillStyle = starColor;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset * 0.3;
      for (const star of WATERMARK_STARS) {
        const sx = baseX + star.x;
        if (sx < -16 || sx > w + 16) continue;
        const sy = skyTop + star.y * skyH;
        ctx.globalAlpha = star.r < 1.6 ? 0.22 : star.r < 2.5 ? 0.32 : 0.42;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      for (const ufo of WATERMARK_UFOS) {
        const ux = baseX + ufo.x;
        if (ux < -120 || ux > w + 120) continue;
        drawWatermarkUfo(
          ctx,
          ux,
          skyTop + ufo.y * skyH,
          ufo.scale,
          theme,
          scrollOffset,
          ufo.phase
        );
      }
    }
  } else if (type === "cacti") {
    const tileW = 520;
    const parallax = scrollOffset * 0.09;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      for (const cactus of WATERMARK_CACTI) {
        const cx = baseX + cactus.x;
        if (cx < -80 || cx > w + 80) continue;
        drawWatermarkCactus(ctx, cx, groundY, cactus, theme);
      }
    }
  } else if (type === "volcano") {
    const animPhase = animTime;
    drawWatermarkVolcano(
      ctx,
      16,
      groundY,
      { w: 128, h: 78, erupt: false },
      theme,
      animPhase
    );
    drawWatermarkVolcano(
      ctx,
      w * 0.52 - 170,
      groundY,
      { w: 340, h: 200, erupt: true },
      theme,
      animPhase
    );
  } else if (type === "snow_mountain") {
    const tileW = 520;
    const parallax = scrollOffset * 0.055;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      drawWatermarkSnowMountain(
        ctx,
        baseX + 10,
        groundY,
        { w: 132, h: 82, main: false },
        theme
      );
      drawWatermarkSnowMountain(
        ctx,
        baseX + 108,
        groundY,
        { w: 280, h: 168, main: true },
        theme
      );
      drawWatermarkSnowMountain(
        ctx,
        baseX + 340,
        groundY,
        { w: 168, h: 102, main: false },
        theme
      );
    }
  } else if (type === "cloudscape") {
    const tileW = 460;
    const parallax = scrollOffset * 0.035;
    const offset = ((parallax % tileW) + tileW) % tileW;
    const skyTop = 24;
    const skyBottom = Math.max(skyTop + 80, groundY - 48);
    const placements = [
      { x: 40, y: 0.18, scale: 0.9, alpha: 0.42 },
      { x: 180, y: 0.34, scale: 1.15, alpha: 0.5 },
      { x: 320, y: 0.14, scale: 0.78, alpha: 0.36 },
      { x: 420, y: 0.42, scale: 1.02, alpha: 0.46 },
    ];
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      for (const cloud of placements) {
        const cx = baseX + cloud.x;
        if (cx < -120 || cx > w + 120) continue;
        const cy = skyTop + cloud.y * (skyBottom - skyTop);
        drawWatermarkCloudscapePuff(ctx, cx, cy, cloud.scale, cloud.alpha);
      }
    }
  } else if (type === "stalactites") {
    const tileW = 420;
    const parallax = scrollOffset * 0.04;
    const offset = ((parallax % tileW) + tileW) % tileW;
    const ceilingY = 0;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      for (const stal of WATERMARK_STALACTITES) {
        const sx = baseX + stal.x;
        if (sx < -60 || sx > w + 60) continue;
        drawWatermarkStalactite(ctx, sx, ceilingY, stal, theme);
      }
    }
  } else if (type === "medieval_castle") {
    const tileW = WATERMARK_CASTLE_TILE_W;
    const parallax = scrollOffset * 0.06;
    const offset = ((parallax % tileW) + tileW) % tileW;
    for (let tile = -1; tile * tileW < w + tileW; tile += 1) {
      const baseX = tile * tileW - offset;
      let cx = baseX;
      for (const part of WATERMARK_CASTLE_PARTS) {
        if (cx + part.w >= -8 && cx <= w + 8) {
          drawWatermarkMedievalCastlePart(ctx, cx, groundY, part, theme);
        }
        cx += part.w;
      }
    }
  }

  ctx.restore();
}

/**
 * Runner type dinosaure — saut immédiat, hauteur selon maintien bref après l'appui.
 */
export class Runner {
  /** Plafond de vélocité verticale (moins négatif = saut moins haut) */
  static JUMP_VELOCITY_CAP = -10;
  /** Référence 60 fps pour intégrer la physique avec delta time */
  static FRAME_SCALE = 60;
  /** Inset hitbox obstacles (formes non rectangulaires dessinées) */
  static OBSTACLE_HIT_INSET = 0.14;
  /** Aucun obstacle avant ce délai (repère du joueur) */
  static START_GRACE_SEC = 2.4;
  /** Fenêtre après avoir quitté le sol pour sauter encore */
  static COYOTE_SEC = 0.1;
  /** Mémorise un appui en l'air pour sauter à l'atterrissage */
  static JUMP_BUFFER_SEC = 0.12;
  /** Vitesse horizontale max (obstacles) */
  static MAX_SPEED = 8.5;
  /** Tours : petit / moyen / grand (toutes sautables) */
  static OBSTACLE_SIZES = {
    small: { w: 17, h: 26 },
    medium: { w: 21, h: 38 },
    large: { w: 25, h: 46 },
  };
  /** Largeur logique du jeu (coordonnées internes) */
  static LOGICAL_WIDTH = 800;
  /** Bonus points instantanés */
  static PICKUP_POINTS_BONUS = 35;
  /** Ralentit la vitesse au ramassage */
  static PICKUP_SLOW_FACTOR = 0.85;
  /** Durée de remontée douce vers la vitesse normale (s) */
  static PICKUP_SLOW_RECOVER_SEC = 8;
  /** Score minimum avant d'envisager une plateforme */
  static PLATFORM_MIN_SCORE = 250;
  /** Hauteur du dessus de plateforme au-dessus du sol */
  static PLATFORM_RISE = 88;
  static PLATFORM_WIDTH_MIN = 1260;
  static PLATFORM_WIDTH_MAX = 1620;
  static PLATFORM_THICKNESS = 12;
  static PLATFORM_RAMP_W = 58;
  /** Portail dimensionnel — rare, max 1 par run */
  static PORTAL_MIN_DELAY_SEC = 11;
  static PORTAL_ROLL_INTERVAL_SEC = 8;
  static PORTAL_ROLL_CHANCE = 0.05;
  static PORTAL_R = 33;
  static PORTAL_HEIGHT_ABOVE_PLAYER = 56;
  static PLAYER_X = 60;
  static PORTAL_SPAWN_OFFSET_MIN = 550;
  static PORTAL_SPAWN_OFFSET_MAX = 750;
  static DIMENSION_TWIN_LAG_SEC = 0.14;
  static DIMENSION_TWIN_OFFSET_X = 54;
  static DIMENSION_FLASH_SEC = 0.5;
  static PIT_WIDTH_MIN = 65;
  static PIT_WIDTH_MAX = 75;
  static PIT_INVULN_SEC = 1.8;
  static PIT_FALL_DEPTH = 150;
  static PIT_OBSTACLE_MARGIN = 8;
  static PIT_OBSTACLE_LOOKAHEAD = 130;
  static PICKUP_SPAWN_CHANCE = 0.22;
  static PIT_SPAWN_CHANCE = 0.22;
  /** Roue de la banque au sol en début de run */
  static BANK_WHEEL_W = 72;
  static BANK_WHEEL_H = 72;
  /** Spawn hors écran à droite, la roue défile vers le joueur */
  static BANK_WHEEL_SPAWN_X = 70;
  static BANK_WHEEL_SEGMENT_COUNT = 12;
  /** Nuage flottant — rare, max 1 par run (comme le portail) */
  static CLOUD_W = 108;
  static CLOUD_MIN_DELAY_SEC = 11;
  static CLOUD_ROLL_INTERVAL_SEC = 8;
  static CLOUD_ROLL_CHANCE = 0.05;
  static CLOUD_SPAWN_OFFSET_MIN = 520;
  static CLOUD_SPAWN_OFFSET_MAX = 720;
  static CLOUD_RIDE_SEC = 2.8;
  static CLOUD_INVULN_SEC = 2;
  static BANK_WHEEL_INVULN_SEC = 2;
  static COURSE_38_LONG_EXTENSION_PX = 12600;
  /** Supporters à droite du drapeau de fin (course campagne). */
  static CAMPAIGN_CELEBRATORS = [
    { shape: "diamond", color: "azure", xOff: 56, jumpStyle: 0.12 },
    { shape: "triangle", color: "emerald", xOff: 100, jumpStyle: 0.38 },
    { shape: "heart", color: "violet", xOff: 144, jumpStyle: 0.58 },
    { shape: "hexagon", color: "amber", xOff: 188, jumpStyle: 0.28 },
  ];

  constructor(canvas, tuning, onScore, onDeath, appearance, theme) {
    if (!canvas) {
      throw new Error("Canvas introuvable — vérifie index.html");
    }
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.tuning = { ...tuning };
    this.onScore = onScore;
    this.onDeath = onDeath;
    this.onBankWheelHit = null;
    this.appearance = appearance ?? { shape: "circle", color: "gold" };
    this.theme = theme ?? null;

    this.dpr = 1;
    this.logicalWidth = Runner.LOGICAL_WIDTH;
    this.logicalHeight = canvas.height;
    this.groundY = this.logicalHeight - 48;
    this.player = { x: Runner.PLAYER_X, y: 0, w: 36, h: 40, vy: 0, grounded: true };
    this.obstacles = [];
    this.pickups = [];
    this.pits = [];
    this.platforms = [];
    this.clouds = [];
    this.fireballs = [];
    this.flameJets = [];
    this.bossFireballs = [];
    this.runShieldCharges = 0;
    this.shieldFlashSec = 0;
    this.shieldBreakSec = 0;
    this.dragonEncounterActive = false;
    this.dragonHp = 0;
    this.dragonMaxHp = 0;
    this.dragonState = null;
    this.dragonStateSec = 0;
    this.dragonAnimPhase = 0;
    this.dragonIntroOffset = 0;
    this.dragonBodyEmergence = 0;
    this.dragonDefeatScreamPlayed = false;
    this.bossShieldProp = null;
    this.bossShieldHeld = false;
    this.bossFireballQueue = 0;
    this.bossFireballCooldown = 0;
    this.stalactites = [];
    this.onPlatform = false;
    this.onCloud = false;
    this.nextGroundEventIn = 820;
    this.nextPlatformIn = 1400;
    this.nextCloudRollSec = Runner.CLOUD_MIN_DELAY_SEC;
    this.cloudSpawnedThisRun = false;
    this.landedCloud = null;
    this.slowRecoverSec = 0;
    this.slowRecoverTotalSec = 0;
    this.slowCapFactor = null;
    this.speed = tuning.speed;
    this.score = 0;
    this.scoreAccumulator = 0;
    this.runPeakScore = 0;
    this.running = false;
    this.dead = false;
    this.paused = false;
    this.frame = 0;
    this.nextObstacleIn = 120;
    this.stats = { timeSec: 0, obstaclesPassed: 0, maxSpeed: tuning.speed };

    this.jumpHeld = false;
    this.jumpHoldTime = 0;
    this.coyoteSec = 0;
    this.jumpBufferSec = 0;
    /** Fenêtre très courte après le départ pour renforcer le saut si on garde appuyé */
    this.jumpBoostWindow = 0.16;

    this.jumpAirDuration = 0;
    this.estimatedAirDuration = 0.45;
    this.landingSquash = 0;
    this.playerPose = { rot: 0, offX: 0, offY: 0, scaleX: 1, scaleY: 1 };
    this.watermarkScroll = 0;
    this.portal = null;
    this.portalSpawnedThisRun = false;
    this.nextPortalRollSec = Runner.PORTAL_MIN_DELAY_SEC;
    this.campaignParentConfig = null;
    this.campaignPortalDetour = false;
    this.campaignDetourCourseId = null;
    this.setupCampaignDetour = null;
    this.dimensionThemePool = [];
    this.dimensionShapePool = [];
    this.dimensionActive = false;
    this.dimensionLifeUsed = false;
    this.twin = null;
    this.twinTrail = [];
    this.trailPoints = [];
    this.dimensionFlashSec = 0;
    this.runPenaltyPhase = null;
    this.shakeSec = 0;
    this.shakeCooldown = 0.55 + Math.random() * 0.45;
    this.shakeMag = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.pitInvulnSec = 0;
    this.pitFlashSec = 0;
    this.runAppearance = null;
    this.runTheme = null;
    this.bankWheelProp = null;
    this.bankWheelResolved = false;
    this.campaignMalusEventQueue = null;
    this.campaignMalusEventIdx = 0;
    this.cloudRide = null;
    this.campaignConfig = null;
    this.campaignEventIdx = 0;
    this.surfaceEventIdx = 0;
    this.campaignUnderground = false;
    this.campaignDistance = 0;
    this.finishLine = null;
    this.fireworks = [];
    this.campaignCelebrating = false;
    this.celebrationSec = 0;
    this.pendingCampaignResult = null;
    this.fireworkBurstsLeft = 0;
    this.celebrators = [];
    this.celebratorsSpawned = false;
    this.routeCheerers = [];
    this.onCampaignComplete = null;
    this.bossActive = false;
    this.bossLasers = [];
    this.bossPhase = 0;
    this.bossFlyingAway = false;
    this.bossFlyOffsetY = 0;
    this.bossOpacity = 1;
    this.bossLaserCooldown = 1.4;
    this.bossLaserPattern = 0;
    this.snowflakes = [];
  }

  configureCampaign(config) {
    this.campaignConfig = config ? { ...config } : null;
    if (config?.dragonBoss) {
      ensureDragonSprites();
    }
    this.campaignEventIdx = 0;
    this.surfaceEventIdx = 0;
    this.campaignUnderground = false;
    this.campaignDistance = 0;
    this.finishLine = null;
    this.celebrators = [];
    this.celebratorsSpawned = false;
    this.routeCheerers = [];
    this.shakeSec = 0;
    this.shakeCooldown = 0.55 + Math.random() * 0.45;
    this.shakeMag = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.campaignParentConfig = null;
    this.campaignPortalDetour = false;
    this.campaignDetourCourseId = null;
  }

  clearCampaign() {
    this.campaignConfig = null;
    this.campaignParentConfig = null;
    this.campaignPortalDetour = false;
    this.campaignDetourCourseId = null;
    this.campaignEventIdx = 0;
    this.surfaceEventIdx = 0;
    this.campaignUnderground = false;
    this.campaignDistance = 0;
    this.finishLine = null;
    this.fireworks = [];
    this.campaignCelebrating = false;
    this.celebrationSec = 0;
    this.pendingCampaignResult = null;
    this.fireworkBurstsLeft = 0;
    this.celebrators = [];
    this.celebratorsSpawned = false;
    this.routeCheerers = [];
    this.clearBossFight();
  }

  clearBossFight() {
    this.bossActive = false;
    this.bossType = null;
    this.bossLasers = [];
    this.bossPhase = 0;
    this.bossFlyingAway = false;
    this.bossFlyOffsetY = 0;
    this.bossOpacity = 1;
    this.bossLaserCooldown = 1.4;
    this.bossLaserPattern = 0;
    this.bossLastVolleyLane = null;
    this.boulderGap = 0;
    this.boulderRoll = 0;
    this.boulderOpacity = 1;
    this.boulderReliefSec = 0;
    this.bossBoulderRetreating = false;
    this.dragonEncounterActive = false;
    this.dragonHp = 0;
    this.dragonMaxHp = 0;
    this.dragonState = null;
    this.dragonStateSec = 0;
    this.dragonAnimPhase = 0;
    this.dragonIntroOffset = 0;
    this.dragonBodyEmergence = 0;
    this.dragonDefeatScreamPlayed = false;
    this.bossShieldProp = null;
    this.bossShieldHeld = false;
    this.bossFireballs = [];
    this.bossFireballQueue = 0;
    this.bossFireballCooldown = 0;
  }

  getCampaignPlayerX() {
    if (this.campaignConfig?.bossFight?.type === "boulder") {
      return Math.round(this.logicalWidth / 2 - this.player.w / 2);
    }
    return Runner.PLAYER_X;
  }

  initBossFight() {
    if (!this.campaignConfig?.isBoss) {
      this.clearBossFight();
      return;
    }
    const bf = this.campaignConfig.bossFight ?? {};
    if (bf.type === "boulder") {
      this.bossActive = true;
      this.bossType = "boulder";
      this.bossLasers = [];
      this.boulderGap = bf.boulderGap ?? 250;
      this.boulderRoll = Math.random() * Math.PI * 2;
      this.boulderOpacity = 1;
      this.boulderReliefSec = 0;
      this.bossBoulderRetreating = false;
      return;
    }
    if (bf.type === "dragon") {
      this.bossType = "dragon";
      this.bossActive = false;
      this.dragonEncounterActive = false;
      this.dragonHp = bf.hp ?? 9;
      this.dragonMaxHp = this.dragonHp;
      this.bossLasers = [];
      return;
    }
    this.bossType = "ufo";
    this.bossActive = true;
    this.bossLasers = [];
    this.bossPhase = Math.random();
    this.bossFlyingAway = false;
    this.bossFlyOffsetY = 0;
    this.bossOpacity = 1;
    this.bossLaserCooldown = 0.85;
    this.bossLaserPattern = 0;
    this.bossUfoPose = null;
    this.bossLastVolleyLane = null;
  }

  getBossLaserLaneY(lane) {
    const gy = this.groundY;
    const ph = this.player.h;
    return lane === 0 ? gy - ph + 2 : gy - ph - 52;
  }

  isBossLaneHot(lane) {
    const laneY = this.getBossLaserLaneY(lane);
    return this.bossLasers.some(
      (l) =>
        Math.abs(l.y - laneY) < 12 &&
        l.x + l.w > this.player.x - 6 &&
        (l.age ?? 0) > 0.05
    );
  }

  canFireBossVolley() {
    const px = this.player.x;
    return !this.bossLasers.some(
      (l) => l.x + l.w > px - 4 && l.x < px + this.player.w + 220
    );
  }

  pickBossVolleyLane() {
    const lowHot = this.isBossLaneHot(0);
    const midHot = this.isBossLaneHot(1);
    if (lowHot && midHot) return null;
    if (lowHot) return 1;
    if (midHot) return 0;
    if (this.bossLastVolleyLane != null) {
      if (Math.random() < 0.7) {
        return this.bossLastVolleyLane === 0 ? 1 : 0;
      }
      return this.bossLastVolleyLane;
    }
    return Math.random() < 0.5 ? 0 : 1;
  }

  getBossSafeStagger() {
    return Math.max(215, this.speed * 40) + Math.random() * 88;
  }

  fireBossVolley(progress) {
    if (!this.canFireBossVolley()) {
      this.bossLaserCooldown = 0.26 + Math.random() * 0.22;
      return false;
    }

    const lane = this.pickBossVolleyLane();
    if (lane == null) {
      this.bossLaserCooldown = 0.3 + Math.random() * 0.22;
      return false;
    }

    this.bossLastVolleyLane = lane;
    const size = Math.random() < 0.48 ? 0 : 1;
    this.spawnBossLaser({ lane, size });

    const doubleChance = 0.1 + progress * 0.24;
    if (progress > 0.18 && Math.random() < doubleChance) {
      this.spawnBossLaser({
        lane,
        size: Math.random() < 0.5 ? 0 : 1,
        xOffset: this.getBossSafeStagger(),
      });
    }

    return true;
  }

  spawnBossLaser(opts = {}) {
    const pose = this.getBossUfoPose();
    const lane = opts.lane ?? (Math.random() < 0.5 ? 0 : 1);
    const sizes = [
      { wMin: 68, wMax: 92, h: 8 },
      { wMin: 102, wMax: 128, h: 11 },
    ];
    const size =
      sizes[opts.size ?? (Math.random() < 0.56 ? 0 : 1)] ??
      sizes[Math.floor(Math.random() * sizes.length)];
    const laneY = this.getBossLaserLaneY(lane);
    const beamLen = size.wMin + Math.random() * (size.wMax - size.wMin);
    const xOffset = opts.xOffset ?? 0;
    const spawnX = pose.leftX - beamLen + xOffset;
    this.bossLasers.push({
      x: spawnX,
      y: laneY,
      w: beamLen,
      h: size.h,
      age: 0,
    });
  }

  getBossUfoPose() {
    const scale = 3.1;
    const w = 46 * scale;
    const h = 15 * scale;
    const scrollPhase = this.stats.timeSec * 90;
    const centerX = this.logicalWidth - 108;
    const rimTargetY = this.groundY - 56 + this.bossFlyOffsetY;
    const cy = rimTargetY - h * 0.62;
    const bob = Math.sin(scrollPhase * 0.007 + this.bossPhase * Math.PI * 2) * (4 * scale);
    const sway = Math.sin(scrollPhase * 0.0035 + this.bossPhase * 1.7) * (6 * scale);
    const cx = centerX + sway;
    const rimY = cy + h * 0.62 + bob;
    return {
      cx,
      cy: cy + bob,
      rimY,
      w,
      h,
      scale,
      scrollPhase,
      phase: this.bossPhase,
      leftX: cx - w * 0.48,
    };
  }

  checkBossLaserCollision(laser) {
    if ((laser.age ?? 0) < 0.12) return false;
    if (laser.x + laser.w < this.player.x + 8) return false;
    const { cx, cy, r } = this.getPlayerHitCircle();
    const pad = 2;
    return this.circleHitsRect(cx, cy, r + pad, {
      x: laser.x,
      y: laser.y - pad,
      w: laser.w,
      h: laser.h + pad * 2,
    });
  }

  checkFireballCollision(fb) {
    if (fb.falling) return false;
    const { cx, cy, r } = this.getPlayerHitCircle();
    const box = {
      x: fb.x - fb.hitW * 0.5,
      y: this.groundY - fb.hitH,
      w: fb.hitW,
      h: fb.hitH,
    };
    const feet = this.player.y + this.player.h;
    if (feet < box.y + 6) return false;
    return this.circleHitsRect(cx, cy, r, box);
  }

  updateFireballs(dt, step, scroll) {
    if (!this.fireballs.length) return;
    const groundSurfaceY = this.groundY - 2;

    for (const fb of this.fireballs) {
      fb.x -= scroll;
      if (fb.approach) {
        fb.x -= (fb.approachVx ?? 0) * step;
        fb.roll = (fb.roll ?? 0) + dt * (fb.approachVx ?? 4) * 1.1;
      } else if (fb.falling) {
        fb.y += fb.vy * step;
        if (fb.y >= groundSurfaceY) {
          fb.falling = false;
          fb.y = groundSurfaceY;
          fb.vy = 0;
          fb.landedSec = 0;
        }
      } else {
        fb.landedSec = (fb.landedSec ?? 0) + dt;
      }
      fb.phase += dt * 10;
    }

    if (
      !this.dead &&
      this.dimensionInvulnSec <= 0 &&
      this.pitInvulnSec <= 0 &&
      !this.onPlatform &&
      !this.cloudRide
    ) {
      for (const fb of this.fireballs) {
        if (!this.checkFireballCollision(fb)) continue;
        if (this.tryDimensionSwitch()) break;
        this.dead = true;
        this.running = false;
        this.jumpHeld = false;
        playDeathSound();
        this.onDeath?.({
          score: this.score,
          stats: { ...this.stats },
        });
        break;
      }
    }

    let write = 0;
    for (let i = 0; i < this.fireballs.length; i += 1) {
      const fb = this.fireballs[i];
      if (
        !fb.falling &&
        fb.lingerSec != null &&
        (fb.landedSec ?? 0) > fb.lingerSec
      ) {
        continue;
      }
      const offRight = fb.falling ? fb.r : fb.hitW * 0.5;
      if (fb.x + offRight > -52) {
        if (fb.falling && fb.y > this.groundY + 80) continue;
        this.fireballs[write++] = fb;
      }
    }
    this.fireballs.length = write;
  }

  checkStalactiteCollision(st) {
    const { cx, cy, r } = this.getPlayerHitCircle();
    const inset = Runner.OBSTACLE_HIT_INSET;
    const box = {
      x: st.x + st.w * inset,
      y: st.y + st.h * inset * 0.35,
      w: st.w * (1 - inset * 2),
      h: st.h * (1 - inset * 0.7),
    };
    return this.circleHitsRect(cx, cy, r, box);
  }

  updateStalactites(dt, step, scroll) {
    if (!this.stalactites.length) return;

    for (const st of this.stalactites) {
      st.x -= scroll;
      if (st.falling) {
        st.y += st.vy * step;
        st.phase += dt * 12;
        const floorY = this.groundY - st.h;
        if (st.y >= floorY) {
          st.y = floorY;
          st.falling = false;
          st.impact = 0.22;
          this.obstacles.push({
            x: st.x,
            y: this.groundY - st.h,
            w: st.w,
            h: st.h,
            size: "small",
            stalactite: true,
          });
        }
      } else if ((st.impact ?? 0) > 0) {
        st.impact = Math.max(0, st.impact - dt);
      }
    }

    if (
      !this.dead &&
      this.dimensionInvulnSec <= 0 &&
      this.pitInvulnSec <= 0 &&
      !this.onPlatform &&
      !this.cloudRide
    ) {
      for (const st of this.stalactites) {
        if (!st.falling) continue;
        if (!this.checkStalactiteCollision(st)) continue;
        if (this.tryDimensionSwitch()) break;
        this.dead = true;
        this.running = false;
        this.jumpHeld = false;
        playDeathSound();
        this.onDeath?.({
          score: this.score,
          stats: { ...this.stats },
        });
        break;
      }
    }

    let write = 0;
    for (let i = 0; i < this.stalactites.length; i += 1) {
      const st = this.stalactites[i];
      if (st.falling) {
        if (st.y + st.h > this.groundY + 40) continue;
        this.stalactites[write++] = st;
      } else if ((st.impact ?? 0) > 0) {
        this.stalactites[write++] = st;
      }
    }
    this.stalactites.length = write;
  }

  drawStalactite(st) {
    if (st.falling) {
      drawFallingStalactite(this.ctx, st, this.theme);
      return;
    }
    if ((st.impact ?? 0) <= 0) return;
    const theme = this.theme;
    const a = Math.min(1, (st.impact ?? 0) / 0.12);
    this.ctx.save();
    this.ctx.globalAlpha = a * 0.55;
    this.ctx.fillStyle = "rgba(180, 160, 130, 0.7)";
    const dustW = st.w * 2.4;
    this.ctx.beginPath();
    this.ctx.ellipse(
      st.x + st.w * 0.5,
      this.groundY - 2,
      dustW * 0.5,
      5 + (1 - a) * 8,
      0,
      0,
      Math.PI * 2
    );
    this.ctx.fill();
    this.ctx.restore();
  }

  drawFireball(fb) {
    const ctx = this.ctx;
    const pulse = 1 + Math.sin(fb.phase) * 0.08;

    if (fb.approach) {
      const r = fb.r * pulse;
      const cx = fb.x;
      const cy = fb.y - r * 0.55;
      const roll = fb.roll ?? 0;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(roll);
      const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
      glow.addColorStop(0, "rgba(255, 210, 120, 0.92)");
      glow.addColorStop(0.45, "rgba(220, 88, 28, 0.78)");
      glow.addColorStop(1, "rgba(120, 28, 8, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c84818";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 220, 140, 0.55)";
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.24, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 20, 8, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (fb.falling) {
      const r = fb.r * pulse;
      ctx.save();
      const trailGrad = ctx.createLinearGradient(fb.x, fb.y - r * 3.2, fb.x, fb.y);
      trailGrad.addColorStop(0, "rgba(255, 200, 80, 0)");
      trailGrad.addColorStop(0.55, "rgba(255, 120, 32, 0.45)");
      trailGrad.addColorStop(1, "rgba(255, 80, 16, 0.85)");
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = r * 1.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fb.x, fb.y - r * 3.2);
      ctx.lineTo(fb.x, fb.y);
      ctx.stroke();
      const glow = ctx.createRadialGradient(fb.x, fb.y, 0, fb.x, fb.y, r * 2.2);
      glow.addColorStop(0, "rgba(255, 248, 180, 0.95)");
      glow.addColorStop(0.35, "rgba(255, 120, 32, 0.72)");
      glow.addColorStop(1, "rgba(255, 24, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fb.x, fb.y, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff5a18";
      ctx.beginPath();
      ctx.arc(fb.x, fb.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const gy = this.groundY;
    const w = fb.hitW * (0.92 + Math.sin(fb.phase) * 0.06);
    const h = fb.hitH * (0.88 + Math.sin(fb.phase * 1.3) * 0.05);
    const cx = fb.x;
    const cy = gy - h * 0.42;
    const impact = fb.groundPatch ? 1 : Math.min(1, (fb.landedSec ?? 0) / 0.22);

    ctx.save();
    if (impact < 1) {
      ctx.globalAlpha = 0.35 + impact * 0.65;
      ctx.fillStyle = "rgba(255, 220, 120, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx, gy - 2, w * (0.55 + (1 - impact) * 0.35), 6 + (1 - impact) * 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.72);
    glow.addColorStop(0, "rgba(255, 240, 140, 0.95)");
    glow.addColorStop(0.4, "rgba(255, 110, 28, 0.78)");
    glow.addColorStop(0.75, "rgba(255, 48, 8, 0.35)");
    glow.addColorStop(1, "rgba(255, 24, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.55, h * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff6218";
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.08, w * 0.38, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe878";
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.08, cy - h * 0.06, w * 0.14, h * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    if (fb.groundPatch) {
      for (let i = -1; i <= 1; i += 1) {
        const fx = cx + i * w * 0.22;
        const fh = h * (0.42 + Math.sin(fb.phase * 1.6 + i) * 0.08);
        ctx.fillStyle = `rgba(255, ${120 + i * 18}, 24, 0.55)`;
        ctx.beginPath();
        ctx.moveTo(fx, gy - 2);
        ctx.quadraticCurveTo(fx - w * 0.08, gy - fh, fx, gy - fh * 0.92);
        ctx.quadraticCurveTo(fx + w * 0.08, gy - fh, fx, gy - 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  updateBossFight(dt, scroll) {
    if (!this.bossActive && !this.dragonEncounterActive) return;
    if (this.bossType === "boulder") {
      this.updateBoulderBoss(dt, scroll);
      return;
    }
    if (this.bossType === "dragon") {
      this.updateDragonBoss(dt);
      return;
    }
    const cfg = this.campaignConfig;
    if (!cfg?.finishDistance) return;
    const bf = cfg.bossFight ?? {};
    const remaining = cfg.finishDistance - this.campaignDistance;
    const retreatAt = bf.retreatAtRemaining ?? cfg.finishLineAhead ?? 1000;

    if (!this.bossFlyingAway && remaining <= retreatAt) {
      this.bossFlyingAway = true;
    }

    this.bossPhase += dt * 0.35;

    if (this.bossFlyingAway) {
      this.bossFlyOffsetY -= dt * 240;
      this.bossOpacity = Math.max(0, this.bossOpacity - dt * 0.7);
    } else if (this.stats.timeSec >= (bf.graceSec ?? Runner.START_GRACE_SEC * 0.55)) {
      this.bossLaserCooldown -= dt;
      const progress = this.campaignDistance / Math.max(1, cfg.finishDistance);
      const minI = bf.laserIntervalMin ?? 0.42;
      const maxI = bf.laserIntervalMax ?? 0.86;
      const interval = Math.max(0.32, maxI - progress * (maxI - minI) * 0.48);
      if (this.bossLaserCooldown <= 0) {
        if (this.canFireBossVolley()) {
          const fired = this.fireBossVolley(progress);
          let cooldown =
            minI + Math.random() * Math.max(0.12, interval - minI) + (Math.random() - 0.5) * 0.14;
          if (fired && Math.random() < 0.1 + progress * 0.16) {
            cooldown *= 0.54;
          }
          this.bossLaserCooldown = cooldown;
        } else {
          this.bossLaserCooldown = 0.1 + Math.random() * 0.1;
        }
      }
    }

    for (const laser of this.bossLasers) {
      laser.x -= scroll;
      laser.age = (laser.age ?? 0) + dt;
    }

    if (
      !this.bossFlyingAway &&
      this.dimensionInvulnSec <= 0 &&
      this.pitInvulnSec <= 0 &&
      !this.onPlatform &&
      !this.cloudRide
    ) {
      for (const laser of this.bossLasers) {
        if (this.checkBossLaserCollision(laser)) {
          if (this.tryDimensionSwitch()) break;
          this.dead = true;
          this.running = false;
          this.jumpHeld = false;
          playDeathSound();
          this.onDeath?.({
            score: this.score,
            stats: { ...this.stats },
          });
          return;
        }
      }
    }

    this.bossLasers = this.bossLasers.filter((l) => l.x + l.w > -24);
  }

  updateBoulderBoss(dt, scroll) {
    const cfg = this.campaignConfig;
    if (!cfg?.finishDistance) return;
    const bf = cfg.bossFight ?? {};
    const remaining = cfg.finishDistance - this.campaignDistance;
    const retreatAt = bf.retreatAtRemaining ?? cfg.finishLineAhead ?? 1000;
    const maxGap = bf.boulderGapMax ?? 300;

    if (!this.bossBoulderRetreating && remaining <= retreatAt) {
      this.bossBoulderRetreating = true;
    }

    const rollSpeed = (this.speed / Math.max(0.001, this.tuning.speed)) * 4.2;
    this.boulderRoll = (this.boulderRoll ?? 0) + dt * rollSpeed;
    if (this.boulderGap == null) this.boulderGap = bf.boulderGap ?? 250;

    if (this.bossBoulderRetreating) {
      this.boulderGap += scroll * 1.2 + dt * 88;
      this.boulderOpacity = Math.max(0, (this.boulderOpacity ?? 1) - dt * 0.5);
      return;
    }

    if (this.boulderReliefSec > 0) {
      this.boulderReliefSec = Math.max(0, this.boulderReliefSec - dt);
      const retreat = bf.reliefRetreatPerSec ?? 26;
      this.boulderGap += retreat * dt;
    } else {
      const creep = bf.creepPerSec ?? 28;
      this.boulderGap -= creep * dt;
    }

    this.boulderGap = Math.max(0, Math.min(maxGap, this.boulderGap));

    const catchDistance = bf.catchDistance ?? 54;
    if (
      this.boulderGap < catchDistance &&
      this.stats.timeSec >= (bf.graceSec ?? Runner.START_GRACE_SEC)
    ) {
      this.dead = true;
      this.running = false;
      this.jumpHeld = false;
      playDeathSound();
      this.onDeath?.({
        score: this.score,
        stats: { ...this.stats },
        success: false,
      });
    }
  }

  getBoulderScreenX() {
    return this.player.x - (this.boulderGap ?? 250);
  }

  drawBoulderBoss() {
    if ((this.boulderOpacity ?? 1) <= 0.02) return;
    drawBossBoulder(
      this.ctx,
      this.getBoulderScreenX(),
      this.groundY,
      this.boulderRoll ?? 0,
      this.boulderOpacity ?? 1
    );
  }

  drawBossFight() {
    if (!this.bossActive && !this.dragonEncounterActive) return;
    if (this.bossType === "boulder") {
      this.drawBoulderBoss();
      return;
    }
    if (this.bossType === "dragon") {
      const ctx = this.ctx;
      for (const fb of this.bossFireballs ?? []) {
        this.drawBossFireball(fb);
      }
      let dragonOpacity = 1;
      if (this.dragonState === "defeated") {
        const fadeT = this.dragonStateSec ?? 0;
        dragonOpacity = Math.max(0, 1 - fadeT / 1.35);
      }
      this.dragonBossPose = drawDragonBossSprite(
        ctx,
        this.logicalWidth,
        this.groundY,
        this.dragonIntroOffset ?? 0,
        this.isDragonMouthOpen(),
        dragonOpacity
      );
      const pose = this.dragonBossPose;
      if (pose && this.dragonMaxHp > 0 && this.dragonState !== "defeated") {
        drawDragonHpBar(ctx, pose.headX, pose.headY, this.dragonHp, this.dragonMaxHp);
      }
      if (this.bossShieldProp?.active) {
        drawBossShieldProp(ctx, this.bossShieldProp, this.dragonAnimPhase ?? 0);
      }
      return;
    }
    const ctx = this.ctx;
    this.bossUfoPose = this.getBossUfoPose();
    if (this.bossOpacity > 0.02) {
      drawBossUfo(ctx, this.bossUfoPose, this.bossOpacity);
    }

    for (const laser of this.bossLasers) {
      drawBossLaserBeam(ctx, laser);
    }
  }

  isDragonMouthOpen() {
    if (!this.dragonEncounterActive) return false;
    const state = this.dragonState;

    if (state === "flame_breath" || state === "flame_breath_shield") {
      return this.dragonStateSec >= 0.08;
    }

    if (state === "fireballs" || state === "fireballs_reflect") {
      return (
        (this.bossFireballs?.length ?? 0) > 0 ||
        (this.bossFireballQueue ?? 0) > 0
      );
    }

    return false;
  }

  startDragonEncounter() {
    const bf = this.campaignConfig?.bossFight ?? {};
    ensureDragonSprites();
    this.dragonEncounterActive = true;
    this.bossActive = true;
    this.bossType = "dragon";
    this.dragonHp = bf.hp ?? 9;
    this.dragonMaxHp = this.dragonHp;
    this.dragonState = "intro";
    this.dragonStateSec = 0;
    this.dragonAnimPhase = 0;
    this.dragonIntroOffset = 220;
    this.dragonBodyEmergence = 0;
    this.dragonDefeatScreamPlayed = false;
    this.dragonCycle = 0;
    this.dragonBossFlameStarted = false;
    this.bossShieldProp = null;
    this.bossShieldHeld = false;
    this.bossFireballs = [];
    this.bossFireballQueue = 0;
    this.bossFireballCooldown = 0;
    this.finishLine = null;
    this.obstacles = [];
    this.flameJets = [];
    this.speed = 0;
    this.player.vy = 0;
    this.jumpHeld = false;
  }

  damageDragon(amount = 1) {
    if (!this.dragonEncounterActive || this.dragonState === "defeated") return;
    const prev = this.dragonHp;
    this.dragonHp = Math.max(0, this.dragonHp - amount);
    if (this.dragonHp < prev) {
      playDragonHitSound();
      if (this.dragonHp <= 0) {
        this.beginDragonDefeat();
      }
    }
  }

  beginDragonDefeat() {
    if (this.dragonState === "defeated") return;
    this.endBossFlameBreath();
    this.dragonState = "defeated";
    this.dragonStateSec = 0;
    if (!this.dragonDefeatScreamPlayed) {
      this.dragonDefeatScreamPlayed = true;
      playDragonDefeatScreamSound();
    }
  }

  spawnBossDescendCloud() {
    const yAbove = 108;
    const cloud = {
      x: this.player.x + this.player.w * 0.5 - 70,
      y: -48,
      targetY: this.groundY - yAbove,
      descending: true,
      w: 140,
      phase: 0,
      mounted: false,
      rideSec: 5.2,
      evasive: false,
      flameGate: true,
      evasiveCooldown: 0,
    };
    this.clouds.push(cloud);
  }

  startBossFlameBreath() {
    if (this.flameJets.some((j) => j.bossFlame)) return;
    const trackW = this.logicalWidth;
    this.dragonBossFlameStarted = true;
    this.flameJets.push({
      length: trackW * 0.86,
      durationSec: 5.2,
      timeLeft: 5.2,
      active: true,
      armed: false,
      phase: 0,
      height: 104,
      armCloud: this.clouds.find((c) => c.flameGate && !c.flameExpired) ?? null,
      bossFlame: true,
      x: 0,
    });
  }

  endBossFlameBreath() {
    this.dragonBossFlameStarted = false;
    this.flameJets = this.flameJets.filter((j) => !j.bossFlame);
    for (const cloud of this.clouds) {
      if (cloud.flameGate) cloud.flameExpired = true;
    }
    if (this.cloudRide?.cloud?.flameGate) {
      this.leaveCloudRide(false);
    }
    this.clouds = this.clouds.filter((c) => !c.flameGate);
  }

  spawnBossShieldProp() {
    this.bossShieldProp = {
      x: this.player.x + this.player.w * 0.5,
      y: -58,
      targetY: this.groundY - 118,
      descending: true,
      active: true,
      collected: false,
      phase: 0,
    };
    this.bossShieldHeld = false;
  }

  tryCollectBossShield() {
    const prop = this.bossShieldProp;
    if (!prop?.active || prop.collected || this.bossShieldHeld) return false;

    prop.phase = (prop.phase ?? 0) + 0.08;
    const { cx, cy, r } = this.getPlayerHitCircle();
    const sy = prop.y + (prop.descending ? 0 : Math.sin(prop.phase * 3.2) * 3);
    const dx = cx - prop.x;
    const dy = cy - sy;
    const reach = r + (prop.descending ? 30 : 26);
    if (dx * dx + dy * dy > reach * reach) return false;

    prop.collected = true;
    prop.active = false;
    prop.descending = false;
    this.bossShieldHeld = true;
    this.shieldBreakSec = 0;
    playPickupSound("shield");
    return true;
  }

  launchBossFireball(reflectable = false) {
    const laneY = this.groundY - (38 + Math.random() * 42);
    this.bossFireballs.push({
      x: this.logicalWidth + 24,
      y: laneY,
      vx: -(7.2 + Math.random() * 1.8),
      r: 15,
      phase: Math.random() * Math.PI * 2,
      reflectable,
      reflected: false,
    });
  }

  drawBossFireball(fb) {
    const ctx = this.ctx;
    const pulse = 1 + Math.sin(fb.phase) * 0.1;
    const r = fb.r * pulse;
    ctx.save();
    const glow = ctx.createRadialGradient(fb.x, fb.y, 0, fb.x, fb.y, r * 2.4);
    glow.addColorStop(0, "rgba(255, 248, 180, 0.95)");
    glow.addColorStop(0.4, "rgba(255, 110, 28, 0.78)");
    glow.addColorStop(1, "rgba(255, 24, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fb.x, fb.y, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fb.reflected ? "#ffe878" : "#ff5a18";
    ctx.beginPath();
    ctx.arc(fb.x, fb.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  updateBossFireballs(dt) {
    const px = this.player.x + this.player.w * 0.5;
    const py = this.player.y + this.player.h * 0.5;
    const shieldHeld = this.bossShieldHeld;

    for (const fb of this.bossFireballs) {
      fb.x += fb.vx * dt * 60;
      fb.phase += dt * 9;

      if (fb.reflected) {
        if (fb.x > this.logicalWidth * 0.72) {
          fb.hitDragon = true;
        }
        continue;
      }

      const dx = px - fb.x;
      const dy = py - fb.y;
      const distSq = dx * dx + dy * dy;
      const hitR = fb.r + 15;
      if (distSq > hitR * hitR) continue;

      const jumping =
        !this.player.grounded ||
        this.player.vy < -1.2 ||
        (this.jumpAirDuration ?? 0) < 0.32;
      const canReflect = shieldHeld && fb.reflectable && jumping;

      if (canReflect) {
        fb.reflected = true;
        fb.vx = Math.abs(fb.vx) * 1.42;
        this.damageDragon(1);
        continue;
      }

      if (shieldHeld && fb.reflectable) {
        fb.absorbed = true;
        continue;
      }

      if (this.tryDimensionSwitch()) continue;
      this.dead = true;
      this.running = false;
      this.jumpHeld = false;
      playDeathSound();
      this.onDeath?.({ score: this.score, stats: { ...this.stats } });
      return;
    }

    this.bossFireballs = this.bossFireballs.filter(
      (fb) =>
        !fb.hitDragon &&
        !fb.absorbed &&
        fb.x > -40 &&
        fb.x < this.logicalWidth + 80 &&
        (fb.reflected ? fb.x < this.logicalWidth + 60 : true)
    );
  }

  updateDragonBoss(dt) {
    if (!this.dragonEncounterActive) return;
    this.dragonAnimPhase = (this.dragonAnimPhase ?? 0) + dt;
    this.dragonStateSec = (this.dragonStateSec ?? 0) + dt;

    if (this.dragonState === "defeated") {
      this.dragonIntroOffset = Math.min(320, (this.dragonIntroOffset ?? 0) + dt * 210);
      if (this.dragonStateSec >= 1.9) {
        this.dragonEncounterActive = false;
        this.finishCampaignSuccess();
      }
      return;
    }

    this.updateBossFireballs(dt);
    if (this.dead) return;

    for (const cloud of this.clouds) {
      if (cloud.descending) {
        cloud.y = Math.min(cloud.targetY, cloud.y + dt * 240);
        cloud.x = this.player.x + this.player.w * 0.5 - cloud.w * 0.5;
        if (cloud.y >= cloud.targetY - 1) {
          cloud.descending = false;
          cloud.y = cloud.targetY;
        }
      }
    }

    const shieldProp = this.bossShieldProp;
    if (shieldProp?.active && shieldProp.descending) {
      shieldProp.y = Math.min(shieldProp.targetY, shieldProp.y + dt * 220);
      shieldProp.x = this.player.x + this.player.w * 0.5;
      shieldProp.phase = (shieldProp.phase ?? 0) + dt * 4;
      if (shieldProp.y >= shieldProp.targetY - 1) {
        shieldProp.descending = false;
        shieldProp.y = shieldProp.targetY;
      }
    }
    this.tryCollectBossShield();

    this.updateFlameJets(dt);
    if (this.dead) return;

    switch (this.dragonState) {
      case "intro": {
        const t = this.dragonStateSec;
        if (t < 2.4) {
          const p = t / 2.4;
          this.dragonIntroOffset = 220 - p * 175;
        } else {
          this.dragonIntroOffset = 45;
        }
        if (this.dragonStateSec >= 2.8) {
          this.dragonState = "cloud_warn";
          this.dragonStateSec = 0;
          this.spawnBossDescendCloud();
        }
        break;
      }
      case "cloud_warn":
      case "flame_breath_shield": {
        const bossJet = this.flameJets.find((j) => j.bossFlame);
        if (this.dragonBossFlameStarted && !bossJet) {
          this.endBossFlameBreath();
          if (this.dragonState === "flame_breath_shield") {
            if (this.dragonHp <= 0) {
              this.beginDragonDefeat();
            } else {
              this.advanceDragonCycle();
            }
          }
          break;
        }
        const cloud = this.clouds.find((c) => c.flameGate && !c.flameExpired);
        if (!bossJet && cloud && !cloud.descending) {
          const onCloud = this.cloudRide?.cloud === cloud;
          if (onCloud && this.dragonStateSec >= 0.45) {
            this.startBossFlameBreath();
            if (this.dragonState === "cloud_warn") {
              this.dragonState = "flame_breath";
              this.dragonStateSec = 0;
            }
          }
        }
        break;
      }
      case "flame_breath": {
        const bossJet = this.flameJets.find((j) => j.bossFlame);
        if (this.dragonBossFlameStarted && !bossJet) {
          this.endBossFlameBreath();
          this.dragonState = "fireballs";
          this.dragonStateSec = 0;
          this.bossFireballQueue = 3;
          this.bossFireballCooldown = 0.35;
        }
        break;
      }
      case "fireballs":
        this.bossFireballCooldown -= dt;
        if (this.bossFireballQueue > 0 && this.bossFireballCooldown <= 0) {
          this.launchBossFireball(false);
          this.bossFireballQueue -= 1;
          this.bossFireballCooldown = 0.55 + Math.random() * 0.25;
        }
        if (
          this.bossFireballQueue <= 0 &&
          !this.bossFireballs.length &&
          this.dragonStateSec >= 1.2
        ) {
          this.dragonState = "shield_offer";
          this.dragonStateSec = 0;
          this.spawnBossShieldProp();
          this.bossFireballQueue = 3;
          this.bossFireballCooldown = 0.5;
        }
        break;
      case "shield_offer":
        if (this.bossShieldHeld) {
          this.dragonState = "fireballs_reflect";
          this.dragonStateSec = 0;
          this.bossFireballQueue = 3;
          this.bossFireballCooldown = 0.55;
        } else if (this.dragonStateSec >= 7.5) {
          this.dragonState = "fireballs_reflect";
          this.dragonStateSec = 0;
          this.bossFireballQueue = 3;
          this.bossFireballCooldown = 0.55;
        }
        break;
      case "fireballs_reflect":
        this.bossFireballCooldown -= dt;
        if (this.bossFireballQueue > 0 && this.bossFireballCooldown <= 0) {
          this.launchBossFireball(true);
          this.bossFireballQueue -= 1;
          this.bossFireballCooldown = 0.72 + Math.random() * 0.2;
        }
        if (
          this.bossFireballQueue <= 0 &&
          !this.bossFireballs.length &&
          this.dragonStateSec >= 1.4
        ) {
          if (this.bossShieldHeld) {
            this.bossShieldProp = null;
            this.dragonState = "flame_breath_shield";
            this.dragonStateSec = 0;
            this.spawnBossDescendCloud();
          } else {
            this.advanceDragonCycle();
          }
        }
        break;
      default:
        break;
    }

    if (this.dragonHp <= 0 && this.dragonState !== "defeated" && this.dragonState !== "flame_breath_shield") {
      this.beginDragonDefeat();
    }
  }

  advanceDragonCycle() {
    this.dragonCycle = (this.dragonCycle ?? 0) + 1;
    if (this.dragonHp <= 0) {
      this.beginDragonDefeat();
      return;
    }
    this.dragonState = "cloud_warn";
    this.dragonStateSec = 0;
    this.spawnBossDescendCloud();
  }

  processCampaignEvents() {
    const cfg = this.campaignConfig;
    if (!cfg) return;
    const usePortalPrelude =
      cfg.portalDetour &&
      !this.campaignPortalDetour &&
      cfg.portalPreludeEvents?.length;
    const useSurface =
      !usePortalPrelude &&
      cfg.surfacePrelude &&
      !this.campaignUnderground &&
      cfg.surfaceEvents?.length;
    const events = usePortalPrelude
      ? cfg.portalPreludeEvents
      : useSurface
        ? cfg.surfaceEvents
        : cfg.events;
    if (!events?.length) return;
    const idxKey = useSurface ? "surfaceEventIdx" : "campaignEventIdx";
    let idx = this[idxKey];
    while (idx < events.length) {
      const ev = events[idx];
      const triggerAt = ev.atDist ?? 0;
      if (this.campaignDistance < triggerAt) break;
      if (!this.shouldSkipCampaignEvent(ev, triggerAt)) {
        this.fireCampaignEvent(ev);
      }
      idx += 1;
    }
    this[idxKey] = idx;
    this.processCampaignMalusEventQueue();
    this.ensureInfiniteSurfaceEvents();
  }

  ensureInfiniteSurfaceEvents() {
    const cfg = this.campaignConfig;
    if (!cfg?.surfaceInfinite || this.campaignUnderground) return;
    const events = cfg.surfaceEvents;
    if (!events?.length) return;
    const lastAt = events.reduce((max, ev) => Math.max(max, ev.atDist ?? 0), 0);
    const needThrough = this.campaignDistance + 4200;
    if (needThrough <= lastAt) return;
    const extended = extendCourse42SurfaceEvents(events, needThrough);
    if (extended.length > events.length) {
      cfg.surfaceEvents = extended;
    }
  }

  processCampaignMalusEventQueue() {
    const queue = this.campaignMalusEventQueue;
    if (!queue?.length) return;
    let idx = this.campaignMalusEventIdx ?? 0;
    while (idx < queue.length) {
      const ev = queue[idx];
      const triggerAt = ev.atDist ?? 0;
      if (this.campaignDistance < triggerAt) break;
      if (!this.shouldSkipCampaignEvent(ev, triggerAt)) {
        this.fireCampaignEvent(ev);
      }
      idx += 1;
    }
    this.campaignMalusEventIdx = idx;
  }

  mergeCampaignMalusEventQueue(newEvents) {
    if (!newEvents?.length) return;
    const queue = [...(this.campaignMalusEventQueue ?? []), ...newEvents];
    queue.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
    let idx = 0;
    while (idx < queue.length && (queue[idx].atDist ?? 0) <= this.campaignDistance) {
      idx += 1;
    }
    this.campaignMalusEventQueue = queue;
    this.campaignMalusEventIdx = idx;
  }

  queueCourse38MalusExtras(type, count, minGapPx) {
    const cfg = this.campaignConfig;
    if (!cfg || count <= 0) return;
    const start = this.campaignDistance + minGapPx;
    const end = this.getCampaignFinishZoneStart() - 160;
    const span = end - start;
    if (span <= 0) return;

    const newEvents = [];
    const step = span / count;
    for (let i = 0; i < count; i += 1) {
      const jitter = (Math.random() - 0.5) * Math.min(80, step * 0.12);
      const atDist = Math.round(start + step * (i + 0.55) + jitter);
      if (type === "obstacle") {
        newEvents.push({ atDist, type: "obstacle", size: "small" });
      } else if (type === "pit") {
        newEvents.push({
          atDist,
          type: "pit",
          width: 56 + Math.round(Math.random() * 10),
        });
      }
    }
    this.mergeCampaignMalusEventQueue(newEvents);
  }

  queueCourse38LongExtensionObstacles() {
    const cfg = this.campaignConfig;
    if (!cfg) return;
    const finish = cfg.finishDistance ?? 36000;
    const extensionStart = finish - Runner.COURSE_38_LONG_EXTENSION_PX;
    const end = this.getCampaignFinishZoneStart() - 120;
    const sizes = ["medium", "large", "medium", "large"];
    const newEvents = [];
    let dist = Math.max(extensionStart + 360, this.campaignDistance + 480);
    let obIdx = 0;
    while (dist < end) {
      newEvents.push({
        atDist: Math.round(dist),
        type: "obstacle",
        size: sizes[obIdx % sizes.length],
      });
      obIdx += 1;
      dist += 288 + (obIdx % 3) * 26 + 42;
    }
    this.mergeCampaignMalusEventQueue(newEvents);
  }

  getCampaignFinishZoneStart() {
    const cfg = this.campaignConfig;
    if (!cfg?.finishDistance) return Infinity;
    return cfg.finishDistance - (cfg.finishLineAhead ?? 1000);
  }

  shouldSkipCampaignEvent(ev, atDist) {
    if (!this.campaignConfig) return false;
    if (ev.type === "pit" && this.campaignConfig.course38LongNoPits) return true;
    if (ev.type !== "obstacle" && ev.type !== "pit") return false;
    if (this.campaignConfig.surfacePrelude && !this.campaignUnderground) return false;
    return atDist >= this.getCampaignFinishZoneStart();
  }

  pruneCampaignObstaclesAfterFlag() {
    if (!this.campaignConfig || !this.finishLine) return;
    const cutX = this.finishLine.x + 6;
    this.obstacles = this.obstacles.filter((ob) => ob.x + ob.w <= cutX);
    this.pits = this.pits.filter((pit) => pit.x + pit.w <= cutX);
  }

  updateCampaignFinishLine(dt) {
    const cfg = this.campaignConfig;
    if (!cfg?.finishDistance) return;
    if (cfg.dragonBoss) return;
    if (cfg.portalDetour && !this.campaignPortalDetour) return;
    if (cfg.surfacePrelude && !this.campaignUnderground) return;
    const remaining = cfg.finishDistance - this.campaignDistance;
    const showAhead = cfg.finishLineAhead ?? 960;
    if (remaining > showAhead) {
      this.finishLine = null;
      return;
    }
    this.finishLine = {
      x: this.player.x + Math.max(0, remaining),
      phase: (this.finishLine?.phase ?? 0) + dt * 5.5,
    };
    this.pruneCampaignObstaclesAfterFlag();
    this.spawnCampaignCelebrators();
  }

  spawnCampaignCelebrators() {
    if (this.celebratorsSpawned || !this.finishLine) return;
    this.celebratorsSpawned = true;
    const pw = 34;
    const ph = 38;
    const floorY = this.groundY - ph;
    for (const spec of Runner.CAMPAIGN_CELEBRATORS) {
      this.celebrators.push({
        shape: spec.shape,
        color: spec.color,
        xOff: spec.xOff,
        jumpStyle: spec.jumpStyle,
        w: pw,
        h: ph,
        x: 0,
        y: floorY,
        vy: 0,
        grounded: true,
        jumpTimer: spec.jumpStyle * 0.45,
        squash: 0,
        cheerPhase: Math.random() * Math.PI * 2,
        pose: { rot: 0, offX: 0, offY: 0, scaleX: -1, scaleY: 1 },
      });
    }
  }

  updateCampaignCelebrators(dt) {
    if (!this.celebrators.length || !this.finishLine) return;
    const flagX = this.finishLine.x;
    const step = dt * Runner.FRAME_SCALE;
    const celebrating = this.campaignCelebrating;

    for (const c of this.celebrators) {
      c.x = flagX + c.xOff;
      c.jumpTimer = (c.jumpTimer ?? 0) - dt;

      const jumpPower = celebrating
        ? -8.4 - c.jumpStyle * 1.4
        : -6.2 - c.jumpStyle * 1.1;
      const jumpInterval = celebrating
        ? 0.26 + c.jumpStyle * 0.14
        : 0.48 + c.jumpStyle * 0.22;

      if (c.grounded && c.jumpTimer <= 0) {
        c.vy = jumpPower;
        c.grounded = false;
        c.jumpTimer = jumpInterval;
      }

      if (!c.grounded) {
        c.vy += this.tuning.gravity * step;
        c.y += c.vy * step;
        const landY = this.groundY - c.h;
        if (c.y >= landY) {
          c.y = landY;
          c.vy = 0;
          c.grounded = true;
          c.squash = 1;
        }
      }

      c.cheerPhase += dt * (celebrating ? 9 : 4.5);
      const rot = c.grounded
        ? Math.sin(c.cheerPhase) * (celebrating ? 0.18 : 0.1)
        : Math.max(-0.42, Math.min(0.28, c.vy * 0.038));
      c.pose = {
        rot,
        offX: celebrating && c.grounded ? Math.sin(c.cheerPhase * 1.4) * 2 : 0,
        offY: c.grounded ? 0 : 1,
        scaleX: -1,
        scaleY: 1 - (c.squash ?? 0) * 0.11,
      };
      if (c.squash > 0) c.squash = Math.max(0, c.squash - dt * 6);
    }
  }

  drawCampaignCelebrators() {
    if (!this.celebrators.length) return;
    const ctx = this.ctx;
    for (const c of this.celebrators) {
      if (c.x + c.w < -20 || c.x > this.logicalWidth + 40) continue;
      drawAvatarAnimated(
        ctx,
        snapCrisp(c.x),
        snapCrisp(c.y),
        c.w,
        c.h,
        c.shape,
        c.color,
        c.pose
      );
    }
  }

  spawnRouteCheerer(ev) {
    const pw = 32;
    const ph = 36;
    const floorY = this.groundY - ph;
    this.routeCheerers.push({
      shape: ev.shape ?? "circle",
      color: ev.color ?? "gold",
      x: this.logicalWidth + 24 + (ev.xOffset ?? 0),
      y: floorY,
      w: pw,
      h: ph,
      vy: 0,
      grounded: true,
      jumpTimer: (ev.jumpStyle ?? 0.3) * 0.42,
      jumpStyle: ev.jumpStyle ?? 0.3,
      cheerPhase: Math.random() * Math.PI * 2,
      squash: 0,
      pose: { rot: 0, offX: 0, offY: 0, scaleX: -1, scaleY: 1 },
    });
  }

  updateRouteCheerers(dt, scroll) {
    if (!this.routeCheerers.length) return;
    const step = dt * Runner.FRAME_SCALE;
    for (const c of this.routeCheerers) {
      c.x -= scroll;
      c.jumpTimer = (c.jumpTimer ?? 0) - dt;
      const jumpPower = -7.4 - (c.jumpStyle ?? 0.3) * 1.5;
      const jumpInterval = 0.34 + (c.jumpStyle ?? 0.3) * 0.16;
      if (c.grounded && c.jumpTimer <= 0) {
        c.vy = jumpPower;
        c.grounded = false;
        c.jumpTimer = jumpInterval;
      }
      if (!c.grounded) {
        c.vy += this.tuning.gravity * step;
        c.y += c.vy * step;
        const landY = this.groundY - c.h;
        if (c.y >= landY) {
          c.y = landY;
          c.vy = 0;
          c.grounded = true;
          c.squash = 1;
        }
      }
      c.cheerPhase += dt * 8.5;
      const rot = c.grounded
        ? Math.sin(c.cheerPhase) * 0.16
        : Math.max(-0.4, Math.min(0.28, c.vy * 0.038));
      c.pose = {
        rot,
        offX: c.grounded ? Math.sin(c.cheerPhase * 1.35) * 2.2 : 0,
        offY: c.grounded ? 0 : 1,
        scaleX: -1,
        scaleY: 1 - (c.squash ?? 0) * 0.11,
      };
      if (c.squash > 0) c.squash = Math.max(0, c.squash - dt * 6);
    }
    let write = 0;
    for (let i = 0; i < this.routeCheerers.length; i += 1) {
      const c = this.routeCheerers[i];
      if (c.x + c.w > -36) this.routeCheerers[write++] = c;
    }
    this.routeCheerers.length = write;
  }

  drawRouteCheerers() {
    if (!this.routeCheerers.length) return;
    const ctx = this.ctx;
    for (const c of this.routeCheerers) {
      if (c.x + c.w < -24 || c.x > this.logicalWidth + 48) continue;
      drawAvatarAnimated(
        ctx,
        snapCrisp(c.x),
        snapCrisp(c.y),
        c.w,
        c.h,
        c.shape,
        c.color,
        c.pose
      );
    }
  }

  spawnRouteFirework(variant = 0) {
    const cx = this.logicalWidth * (0.48 + (variant % 5) * 0.07);
    const cy = this.groundY - 72 - (variant % 4) * 18;
    const colors = ["#e8c547", "#ff8844", "#7eb8e8", "#ff6688", "#fff8c8", "#9ae878"];
    const color = colors[variant % colors.length];
    const sparks = 7 + (variant % 3) * 2;
    for (let i = 0; i < sparks; i += 1) {
      const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.28;
      const speed = 1.1 + Math.random() * 2.2;
      this.fireworks.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        life: 0.38 + Math.random() * 0.42,
        maxLife: 1,
        color,
        r: 1.5 + Math.random() * 2,
      });
    }
    playFireworkBurstSound(variant);
  }

  updateAmbientFireworks(dt) {
    if (!this.fireworks.length) return;
    for (const p of this.fireworks) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += dt * 5.2;
      p.vx *= 0.985;
      p.life -= dt;
    }
    this.fireworks = this.fireworks.filter((p) => p.life > 0);
  }

  fireCampaignEvent(ev) {
    switch (ev.type) {
      case "obstacle": {
        const size = ev.size ?? "small";
        const spec = Runner.OBSTACLE_SIZES[size] ?? Runner.OBSTACLE_SIZES.small;
        this.obstacles.push({
          x: this.logicalWidth + 10,
          y: this.groundY - spec.h,
          w: spec.w,
          h: spec.h,
          size,
        });
        break;
      }
      case "pickup": {
        const type =
          ev.pickupType === "slow"
            ? "slow"
            : ev.pickupType === "shield"
              ? "shield"
              : "points";
        let y;
        if (typeof ev.yAboveGround === "number") {
          y = this.groundY - ev.yAboveGround;
        } else {
          const minY = this.groundY - this.player.h - 88;
          const maxY = this.groundY - this.player.h - 42;
          const yRatio = ev.yRatio ?? 0.45;
          y = minY + (maxY - minY) * yRatio;
        }
        this.pickups.push({
          x: this.logicalWidth + 24,
          y,
          r: 17,
          type,
          bob: Math.random() * Math.PI * 2,
          slowFactor: ev.slowFactor,
          slowRecoverSec: ev.slowRecoverSec,
          boulderGapBonus: ev.boulderGapBonus,
          boulderReliefSec: ev.boulderReliefSec,
        });
        break;
      }
      case "platform": {
        const w = ev.width ?? 280;
        const rise = ev.rise ?? Runner.PLATFORM_RISE;
        this.platforms.push({
          x: this.logicalWidth + 48,
          w,
          surfaceY: this.groundY - rise,
          thickness: Runner.PLATFORM_THICKNESS,
          ridden: false,
        });
        break;
      }
      case "pit": {
        const w =
          ev.width ??
          Runner.PIT_WIDTH_MIN +
            Math.random() * (Runner.PIT_WIDTH_MAX - Runner.PIT_WIDTH_MIN);
        this.pits.push({
          x: this.logicalWidth + 36,
          w,
          undergroundEntry: Boolean(ev.undergroundEntry),
        });
        break;
      }
      case "speedBoost": {
        const target =
          ev.speed ?? this.tuning.speed + (ev.add ?? 0.35);
        this.tuning = { ...this.tuning, speed: target };
        this.speed = Math.max(this.speed, target);
        break;
      }
      case "cloud": {
        this.spawnCampaignCloud(ev);
        break;
      }
      case "fireball": {
        this.spawnCampaignFireball(ev);
        break;
      }
      case "ground_fire": {
        this.spawnCampaignGroundFire(ev);
        break;
      }
      case "cloud_flame": {
        this.spawnCampaignCloudFlame(ev);
        break;
      }
      case "flame_jet": {
        this.spawnCampaignFlameJet(ev);
        break;
      }
      case "stalactite": {
        this.spawnCampaignStalactite(ev);
        break;
      }
      case "cheerer": {
        this.spawnRouteCheerer(ev);
        break;
      }
      case "route_firework": {
        this.spawnRouteFirework(ev.variant ?? 0);
        break;
      }
      case "bank_wheel": {
        if (!this.bankWheelProp?.active && !this.bankWheelResolved) {
          this.spawnBankWheelPropNearPlayer();
        }
        break;
      }
      default:
        break;
    }
  }

  finishCampaignSuccess() {
    if (
      this.dead ||
      !this.running ||
      !this.campaignConfig ||
      this.campaignCelebrating
    ) {
      return;
    }
    this.running = false;
    this.jumpHeld = false;
    this.campaignCelebrating = true;
    this.celebrationSec = 0;
    const parent = this.campaignParentConfig;
    const reportingId = parent?.id ?? this.campaignConfig.id;
    this.pendingCampaignResult = {
      score: this.score,
      stats: { ...this.stats },
      success: true,
      courseId: reportingId,
      detourCourseId: this.campaignDetourCourseId ?? null,
    };
    playCampaignVictorySound();
    this.spawnFinishFireworks();
    this.fireworkBurstsLeft = 2;
  }

  spawnFinishFireworks(originX, originY, burstVariant = 0) {
    const cx = originX ?? this.player.x + this.player.w * 0.55;
    const cy = originY ?? this.groundY - this.player.h - 36;
    const colors = ["#e8c547", "#ff8844", "#7eb8e8", "#ff5566", "#fffef8", "#c9f06a"];
    const burstCount = 3 + Math.floor(Math.random() * 2);
    for (let b = 0; b < burstCount; b += 1) {
      const bx = cx + (Math.random() - 0.5) * 130;
      const by = cy - 24 - Math.random() * 90;
      const color = colors[(b + Math.floor(Math.random() * colors.length)) % colors.length];
      const sparks = 10 + Math.floor(Math.random() * 8);
      for (let i = 0; i < sparks; i += 1) {
        const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 3.2;
        this.fireworks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.4,
          life: 0.45 + Math.random() * 0.55,
          maxLife: 1,
          color,
          r: 1.8 + Math.random() * 2.4,
        });
      }
    }
    playFireworkBurstSound(burstVariant);
  }

  updateCelebration(dt) {
    this.celebrationSec += dt;
    this.finishLine = {
      ...(this.finishLine ?? {}),
      x: this.player.x + 18,
      phase: (this.finishLine?.phase ?? 0) + dt * 7,
    };
    this.updateCampaignCelebrators(dt);

    if (this.fireworkBurstsLeft > 0) {
      if (this.celebrationSec >= 0.22 && this.fireworkBurstsLeft === 2) {
        this.spawnFinishFireworks(this.player.x + 20, this.groundY - 120, 1);
        this.fireworkBurstsLeft = 1;
      } else if (this.celebrationSec >= 0.55 && this.fireworkBurstsLeft === 1) {
        this.spawnFinishFireworks(this.player.x + 48, this.groundY - 150, 2);
        this.fireworkBurstsLeft = 0;
      }
    }

    for (const p of this.fireworks) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += dt * 5.2;
      p.vx *= 0.985;
      p.life -= dt;
    }
    this.fireworks = this.fireworks.filter((p) => p.life > 0);

    if (this.celebrationSec >= 1.45) {
      this.campaignCelebrating = false;
      const result = this.pendingCampaignResult;
      this.pendingCampaignResult = null;
      this.fireworks = [];
      this.onCampaignComplete?.(result);
    }
  }

  drawFireworks() {
    if (!this.fireworks.length) return;
    const ctx = this.ctx;
    for (const p of this.fireworks) {
      const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.85)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.35 + alpha * 0.65), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha * 0.45;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  applyTuning(tuning) {
    this.tuning = { ...tuning };
    if (!this.running) this.speed = tuning.speed;
  }

  applyCanvasBuffer() {
    this.canvas.width = Math.round(this.logicalWidth * this.dpr);
    this.canvas.height = Math.round(this.logicalHeight * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    if (this.ctx.imageSmoothingQuality) {
      this.ctx.imageSmoothingQuality = "low";
    }
  }

  /** Après changement de taille du canvas (portrait / paysage). */
  resizeCanvasBuffer(height, groundBand = 48, dpr = 1) {
    const h = Math.max(280, Math.floor(height));
    const band = Math.max(24, Math.floor(groundBand));
    const newGroundY = h - band;
    const nextDpr = Math.max(1, Math.min(4, dpr));
    const changed =
      this.logicalHeight !== h ||
      this.groundY !== newGroundY ||
      this.dpr !== nextDpr;
    if (!changed) return;

    const delta = newGroundY - this.groundY;
    this.logicalHeight = h;
    this.dpr = nextDpr;
    this.groundY = newGroundY;
    this.applyCanvasBuffer();

    if (!this.running && !this.dead) {
      this.player.y = this.groundY - this.player.h;
      return;
    }

    for (const cloud of this.clouds) {
      cloud.y += delta * 0.35;
    }

    if (delta === 0) return;

    this.player.y += delta;
    if (this.player.grounded) {
      this.player.y = this.groundY - this.player.h;
    } else {
      const floorY = this.groundY - this.player.h;
      if (this.player.y > floorY) {
        this.player.y = floorY;
        this.player.vy = 0;
        this.player.grounded = true;
      }
    }

    for (const ob of this.obstacles) {
      ob.y += delta;
    }
    for (const p of this.pickups) {
      p.y += delta;
    }
    if (this.portal) {
      this.portal.y += delta;
    }
    if (this.bankWheelProp?.active) {
      this.bankWheelProp.y += delta;
    }
  }

  repositionBankWheelProp() {
    const wheel = this.bankWheelProp;
    if (!wheel?.active) return;
    wheel.y = this.groundY - wheel.h;
  }

  getCloudSpawnY() {
    const jumpReach = 112;
    const surfaceY = Math.round(
      Math.max(this.logicalHeight * 0.16 + 8, this.groundY - jumpReach)
    );
    return Math.min(surfaceY, this.groundY - 64);
  }

  getCloudSurfaceY(cloud) {
    const bob = Math.sin(cloud.phase) * 3;
    const visualLift = cloud.evasive ? 18 : 0;
    return cloud.y + visualLift + bob;
  }

  getEvasiveCloudSurfaceY(cloud) {
    return cloud.y + 18 + Math.sin(cloud.phase) * 3;
  }

  tryDodgeEvasiveClouds(fromJump = false) {
    const xLeft = this.player.x + 5;
    const xRight = this.player.x + this.player.w - 5;
    const feet = this.player.y + this.player.h;

    for (const cloud of this.clouds) {
      if (!cloud.evasive || cloud.mounted || (cloud.evasiveCooldown ?? 0) > 0) continue;

      const surfaceY = this.getEvasiveCloudSurfaceY(cloud);
      const overlapX = xRight > cloud.x - 28 && xLeft < cloud.x + cloud.w + 28;
      if (!overlapX) continue;

      const risingToward =
        this.player.vy < -0.25 && feet > surfaceY - 104 && feet < surfaceY + 36;
      const fallingOnto =
        this.player.vy >= 0 &&
        feet >= surfaceY - 12 &&
        this.player.y <= surfaceY - this.player.h + 28;
      const jumpPressed = fromJump && feet > surfaceY - 112;

      if (risingToward || fallingOnto || jumpPressed) {
        this.dodgeEvasiveCloud(cloud);
      }
    }
  }

  getJumpMax() {
    const cap = Number(this.tuning.jumpCap ?? Runner.JUMP_VELOCITY_CAP);
    const jump = Number(this.tuning.jump ?? Runner.JUMP_VELOCITY_CAP);
    const strongest = Math.min(
      Number.isFinite(jump) ? jump : Runner.JUMP_VELOCITY_CAP,
      Number.isFinite(cap) ? cap : Runner.JUMP_VELOCITY_CAP
    );
    return Math.min(strongest, -2);
  }

  getJumpMin() {
    const jMax = this.getJumpMax();
    const raw = Number(this.tuning.jumpMin ?? jMax * 0.58);
    const weakest = Number.isFinite(raw) ? raw : jMax * 0.58;
    // vy négatif : plus proche de 0 = saut plus faible au tap initial
    return Math.max(weakest, jMax);
  }

  sanitizeJumpVy(vy) {
    const v = Number(vy);
    if (!Number.isFinite(v) || v >= -0.35) {
      return this.getJumpMin();
    }
    return Math.max(v, this.getJumpMax());
  }

  updateEarthquakeShake(dt) {
    const active =
      this.campaignConfig?.earthquakeShake || this.campaignConfig?.id === 44;
    if (!active || !this.running || this.dead) {
      this.shakeX = 0;
      this.shakeY = 0;
      return;
    }

    this.shakeCooldown -= dt;
    if (this.shakeCooldown <= 0 && this.shakeSec <= 0) {
      this.shakeSec = 0.42 + Math.random() * 0.58;
      this.shakeCooldown = 2.2 + Math.random() * 2.8;
      this.shakeMag = 9 + Math.random() * 7;
    }

    if (this.shakeSec > 0) {
      this.shakeSec = Math.max(0, this.shakeSec - dt);
      const fade = Math.min(1, this.shakeSec / 0.16);
      const mag = this.shakeMag * fade;
      const wave = Math.sin(this.stats.timeSec * 52) * mag * 0.42;
      this.shakeX = wave + (Math.random() - 0.5) * 2 * mag;
      this.shakeY = (Math.random() - 0.5) * 2 * mag * 0.72;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  /** Multiplicateur d'espace entre obstacles (début de run plus calme) */
  getEarlyGapMultiplier() {
    const t = this.stats.timeSec;
    const passed = this.stats.obstaclesPassed;
    if (passed < 2) return 3.6;
    if (passed < 5) return 2.75;
    if (passed < 8) return 2.15;
    if (t < 16) return 1.6;
    if (t < 30) return 1.28;
    if (t < 45) return 1.08;
    return 1.08;
  }

  clearRunState() {
    this.player.y = this.groundY - this.player.h;
    this.player.vy = 0;
    this.player.grounded = true;
    this.obstacles = [];
    this.pickups = [];
    this.pits = [];
    this.platforms = [];
    this.clouds = [];
    this.fireballs = [];
    this.flameJets = [];
    this.bossFireballs = [];
    this.runShieldCharges = 0;
    this.shieldFlashSec = 0;
    this.shieldBreakSec = 0;
    this.dragonEncounterActive = false;
    this.dragonHp = 0;
    this.dragonMaxHp = 0;
    this.dragonState = null;
    this.dragonStateSec = 0;
    this.dragonAnimPhase = 0;
    this.dragonIntroOffset = 0;
    this.dragonBodyEmergence = 0;
    this.dragonDefeatScreamPlayed = false;
    this.bossShieldProp = null;
    this.bossShieldHeld = false;
    this.bossFireballQueue = 0;
    this.bossFireballCooldown = 0;
    this.dragonBossFlameStarted = false;
    this.stalactites = [];
    this.onPlatform = false;
    this.onCloud = false;
    this.landedCloud = null;
    this.nextGroundEventIn = 720 + Math.random() * 420;
    this.nextPlatformIn = 1600 + Math.random() * 900;
    this.nextCloudRollSec = Runner.CLOUD_MIN_DELAY_SEC;
    this.cloudSpawnedThisRun = false;
    this.slowRecoverSec = 0;
    this.slowRecoverTotalSec = 0;
    this.slowCapFactor = null;
    this.boulderReliefSec = 0;
    this.speed = this.tuning.speed;
    this.applyStartSpeedBoost();
    this.score = 0;
    this.scoreAccumulator = 0;
    this.runPeakScore = 0;
    this.dead = false;
    this.paused = false;
    this.frame = 0;
    this.nextObstacleIn = 440;
    this.jumpHeld = false;
    this.jumpHoldTime = 0;
    this.coyoteSec = 0;
    this.jumpBufferSec = 0;
    this.jumpAirDuration = 0;
    this.estimatedAirDuration = 0.45;
    this.landingSquash = 0;
    this.playerPose = { rot: 0, offX: 0, offY: 0, scaleX: 1, scaleY: 1 };
    this.watermarkScroll = 0;
    this.snowflakes = [];
    this.portal = null;
    this.portalSpawnedThisRun = false;
    this.bankWheelProp = null;
    this.bankWheelResolved = false;
    this.campaignMalusEventQueue = null;
    this.campaignMalusEventIdx = 0;
    this.cloudRide = null;
    this.nextPortalRollSec = Runner.PORTAL_MIN_DELAY_SEC;
    this.dimensionActive = false;
    this.dimensionLifeUsed = false;
    this.twin = null;
    this.twinTrail = [];
    this.trailPoints = [];
    this.dimensionFlashSec = 0;
    this.dimensionInvulnSec = 0;
    this.campaignDistance = 0;
    this.finishLine = null;
    this.fireworks = [];
    this.campaignCelebrating = false;
    this.celebrationSec = 0;
    this.pendingCampaignResult = null;
    this.fireworkBurstsLeft = 0;
    this.celebrators = [];
    this.celebratorsSpawned = false;
    this.routeCheerers = [];
    this.stats = {
      timeSec: 0,
      obstaclesPassed: 0,
      maxSpeed: this.tuning.speed,
      pickupsPoints: 0,
      pickupsSlow: 0,
      platformsRidden: 0,
      portalsEntered: 0,
      dimensionSwitches: 0,
    };
    this.shakeSec = 0;
    this.shakeCooldown = 0.55 + Math.random() * 0.45;
    this.shakeMag = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  reset() {
    const campaignConfig = this.campaignConfig;
    const onCampaignComplete = this.onCampaignComplete;
    this.clearRunState();
    this.clearRunModifiers();
    this.campaignConfig = campaignConfig;
    this.campaignEventIdx = 0;
    this.surfaceEventIdx = 0;
    this.campaignUnderground = false;
    this.campaignDistance = 0;
    this.finishLine = null;
    this.onCampaignComplete = onCampaignComplete;
    this.running = false;
    this.runPenaltyPhase = null;
    this.pitInvulnSec = 0;
    this.pitFlashSec = 0;
  }

  applyRunResetPenalty() {
    const savedModifiers = this.runModifiers;
    this.clearRunState();
    this.runModifiers = savedModifiers;
    this.running = true;
    if (this.runAppearance) {
      this.appearance = { ...this.runAppearance };
    }
    if (this.runTheme) {
      this.theme = this.runTheme;
    }
    this.onScore?.(0);
    this.player.y = -this.player.h - 48;
    this.player.vy = 0;
    this.player.grounded = false;
    this.runPenaltyPhase = "sky_drop";
    this.pitInvulnSec = Runner.PIT_INVULN_SEC;
    this.pitFlashSec = 0.4;
  }

  beginPitFall() {
    if (this.isOverUndergroundEntryPit()) {
      if (this.runPenaltyPhase !== "surface_pit_drop") {
        this.runPenaltyPhase = "surface_pit_drop";
        this.player.vy = Math.max(this.player.vy, 3.2);
        this.player.grounded = false;
        playPitFallSound();
      }
      return;
    }
    if (this.campaignConfig) {
      this.dead = true;
      this.running = false;
      this.jumpHeld = false;
      playDeathSound();
      this.onDeath?.({
        score: this.score,
        stats: { ...this.stats },
        success: false,
      });
      return;
    }
    if (this.runPenaltyPhase) return;
    this.runPenaltyPhase = "pit_fall";
    this.player.grounded = false;
    this.player.vy = Math.max(this.player.vy, 2.2);
    playPitFallSound();
  }

  isOverUndergroundEntryPit() {
    const cfg = this.campaignConfig;
    if (!cfg?.surfacePrelude || this.campaignUnderground) return false;
    const left = this.player.x + 6;
    const right = this.player.x + this.player.w - 6;
    const feet = this.player.y + this.player.h;
    if (feet < this.groundY - 6) return false;
    for (const pit of this.pits) {
      if (!pit.undergroundEntry) continue;
      const margin = 8;
      if (right > pit.x + margin && left < pit.x + pit.w - margin) {
        return true;
      }
    }
    return false;
  }

  enterCampaignUnderground() {
    const cfg = this.campaignConfig;
    if (!cfg?.surfacePrelude || this.campaignUnderground) return;

    this.campaignUnderground = true;
    this.campaignDistance = 0;
    this.campaignEventIdx = 0;
    this.surfaceEventIdx = cfg.surfaceEvents?.length ?? 0;
    this.obstacles = [];
    this.pits = [];
    this.pickups = [];
    this.platforms = [];
    this.clouds = [];
    this.fireballs = [];
    this.flameJets = [];
    this.bossFireballs = [];
    this.runShieldCharges = 0;
    this.shieldFlashSec = 0;
    this.shieldBreakSec = 0;
    this.dragonEncounterActive = false;
    this.dragonHp = 0;
    this.dragonMaxHp = 0;
    this.dragonState = null;
    this.dragonStateSec = 0;
    this.dragonAnimPhase = 0;
    this.dragonIntroOffset = 0;
    this.dragonBodyEmergence = 0;
    this.dragonDefeatScreamPlayed = false;
    this.bossShieldProp = null;
    this.bossShieldHeld = false;
    this.bossFireballQueue = 0;
    this.bossFireballCooldown = 0;
    this.stalactites = [];
    this.finishLine = null;
    this.celebrators = [];
    this.celebratorsSpawned = false;
    this.routeCheerers = [];
    this.snowflakes = [];

    if (cfg.undergroundTheme) {
      this.theme = {
        ...this.theme,
        ...cfg.undergroundTheme,
        obstacleHex:
          cfg.undergroundTheme.obstacleHex ?? this.theme?.obstacleHex ?? "#4a3828",
        obstacleHexLight:
          cfg.undergroundTheme.obstacleHexLight ??
          this.theme?.obstacleHexLight ??
          "#6a5840",
      };
    }

    this.runPenaltyPhase = "underground_drop";
    this.player.y = 12;
    this.player.vy = 0;
    this.player.grounded = false;
    this.dimensionFlashSec = 0.75;
  }

  isOnCourse34Surface() {
    return (
      this.campaignConfig?.surfacePrelude === true && !this.campaignUnderground
    );
  }

  isPlayerOverPit() {
    if (
      this.onPlatform ||
      this.onCloud ||
      this.cloudRide ||
      this.pitInvulnSec > 0 ||
      this.runPenaltyPhase
    ) {
      return false;
    }
    const left = this.player.x + 6;
    const right = this.player.x + this.player.w - 6;
    const feet = this.player.y + this.player.h;
    if (feet < this.groundY - 6) return false;

    for (const pit of this.pits) {
      const margin = 8;
      if (right > pit.x + margin && left < pit.x + pit.w - margin) {
        return true;
      }
    }
    return false;
  }

  isPitBlockedByObstacle(pitX, pitW) {
    const margin = Runner.PIT_OBSTACLE_MARGIN;
    const pitLeft = pitX - margin;
    const pitRight = pitX + pitW + margin;

    for (const ob of this.obstacles) {
      if (ob.x + ob.w > pitLeft && ob.x < pitRight) {
        return true;
      }
    }

    if (this.nextObstacleIn < Runner.PIT_OBSTACLE_LOOKAHEAD) {
      const maxObW = Math.max(...Object.values(Runner.OBSTACLE_SIZES).map((s) => s.w));
      const futurePitX = pitX - this.nextObstacleIn;
      const futureObX = this.logicalWidth + 10;
      if (
        futureObX + maxObW > futurePitX - margin &&
        futureObX < futurePitX + pitW + margin
      ) {
        return true;
      }
    }

    return false;
  }

  spawnPit() {
    const w =
      Runner.PIT_WIDTH_MIN +
      Math.random() * (Runner.PIT_WIDTH_MAX - Runner.PIT_WIDTH_MIN);
    const x = this.logicalWidth + 36;
    if (this.isPitBlockedByObstacle(x, w)) {
      return false;
    }
    this.pits.push({ x, w });
    return true;
  }

  drawPit(pit, theme) {
    const ctx = this.ctx;
    const h = this.logicalHeight;
    const gy = this.groundY;
    const x = snapCrisp(pit.x);
    const pw = pit.w;
    const ground = theme?.ground ?? "#8b7355";
    const groundLine = theme?.groundLine ?? "#6b5344";
    const decor = theme?.decor ?? "#b8a88a";

    const pitTop = darkenHex(ground, 0.62);
    const pitMid = darkenHex(ground, 0.46);
    const pitDeep = darkenHex(ground, 0.28);
    const pitWall = darkenHex(groundLine, 0.55);
    const pitDecor = darkenHex(decor, 0.48);

    ctx.fillStyle = pitTop;
    ctx.fillRect(x - 1, gy - 3, pw + 2, 3);

    const grad = ctx.createLinearGradient(0, gy, 0, gy + 72);
    grad.addColorStop(0, pitTop);
    grad.addColorStop(0.25, pitMid);
    grad.addColorStop(1, pitDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(x, gy, pw, h - gy);

    ctx.fillStyle = pitWall;
    ctx.fillRect(x, gy + 2, 5, h - gy);
    ctx.fillRect(x + pw - 5, gy + 2, 5, h - gy);

    ctx.fillStyle = pitDecor;
    ctx.fillRect(x + 8, gy + 10, 10, 3);
    ctx.fillRect(x + pw - 20, gy + 14, 8, 3);
    ctx.fillRect(x + pw * 0.4, gy + 22, 12, 3);

    ctx.strokeStyle = groundLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + 7, gy + 9);
    ctx.lineTo(x + 3, gy + 18);
    ctx.moveTo(x + pw, gy);
    ctx.lineTo(x + pw - 8, gy + 8);
    ctx.lineTo(x + pw - 3, gy + 16);
    ctx.stroke();

    ctx.strokeStyle = darkenHex(groundLine, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + pw, gy);
    ctx.stroke();
  }

  configureDimension({ themePool, shapePool } = {}) {
    if (themePool) this.dimensionThemePool = themePool;
    if (shapePool) this.dimensionShapePool = shapePool;
  }

  tryRollPortal() {
    if (this.portalSpawnedThisRun || this.portal || this.dimensionActive) return;
    if (this.stats.timeSec < Runner.PORTAL_MIN_DELAY_SEC) return;

    const portalChance =
      this.runModifiers?.portalChance ?? Runner.PORTAL_ROLL_CHANCE;
    while (this.stats.timeSec >= this.nextPortalRollSec) {
      if (Math.random() < portalChance) {
        this.spawnPortal();
        return;
      }
      this.nextPortalRollSec += Runner.PORTAL_ROLL_INTERVAL_SEC;
    }
  }

  spawnPortal() {
    if (this.portalSpawnedThisRun || this.portal || this.dimensionActive) return;
    const offset =
      Runner.PORTAL_SPAWN_OFFSET_MIN +
      Math.random() * (Runner.PORTAL_SPAWN_OFFSET_MAX - Runner.PORTAL_SPAWN_OFFSET_MIN);
    this.portal = {
      x: this.player.x + offset,
      y: this.groundY - this.player.h - Runner.PORTAL_HEIGHT_ABOVE_PLAYER,
      r: Runner.PORTAL_R,
      phase: 0,
    };
    this.portalSpawnedThisRun = true;
  }

  checkPortalCollision() {
    if (!this.portal) return false;
    const { cx, cy, r } = this.getPlayerHitCircle();
    const px = this.portal.x;
    const py = this.portal.y + Math.sin(this.portal.phase) * 3;
    const dx = cx - px;
    const dy = cy - py;
    const reach = r + this.portal.r * 1.05;
    return dx * dx + dy * dy <= reach * reach;
  }

  enterDimension() {
    if (!this.portal || this.dimensionActive) return;

    const themes = this.dimensionThemePool.length
      ? this.dimensionThemePool
      : [this.theme];
    let nextTheme = themes[Math.floor(Math.random() * themes.length)];
    if (themes.length > 1) {
      const others = themes.filter((t) => t.bgId !== this.theme?.bgId);
      if (others.length) {
        nextTheme = others[Math.floor(Math.random() * others.length)];
      }
    }
    this.theme = nextTheme;

    const shapes = this.dimensionShapePool.length
      ? this.dimensionShapePool
      : [this.appearance.shape];
    let twinShape = shapes[Math.floor(Math.random() * shapes.length)];
    const altShapes = shapes.filter((s) => s !== this.appearance.shape);
    if (altShapes.length) {
      twinShape = altShapes[Math.floor(Math.random() * altShapes.length)];
    }
    const colors = AVATAR_COLORS.map((c) => c.id);
    const twinColor = colors[Math.floor(Math.random() * colors.length)];

    this.portal = null;
    this.dimensionActive = true;
    this.dimensionFlashSec = Runner.DIMENSION_FLASH_SEC;
    this.twin = { shape: twinShape, color: twinColor };
    this.twinTrail = [];
    this.stats.portalsEntered += 1;
    playPortalSound();
  }

  isCampaignPortalDetourPending() {
    const parent = this.campaignParentConfig ?? this.campaignConfig;
    return Boolean(parent?.portalDetour && !this.campaignPortalDetour);
  }

  updateMandatoryCampaignPortal() {
    if (!this.isCampaignPortalDetourPending()) return;
    const parent = this.campaignParentConfig ?? this.campaignConfig;
    const portalAt = parent?.portalPreludeDistance ?? 12375;
    if (this.campaignDistance < portalAt - 340) return;
    if (!this.portal) {
      this.portal = {
        x: this.player.x + 240,
        y: this.groundY - this.player.h - Runner.PORTAL_HEIGHT_ABOVE_PLAYER,
        r: Runner.PORTAL_R,
        phase: 0,
        mandatory: true,
      };
      this.portalSpawnedThisRun = true;
    }
  }

  enterCampaignPortalDetour() {
    const parent = this.campaignParentConfig ?? this.campaignConfig;
    if (!parent?.portalDetour || this.campaignPortalDetour) return;

    const detourId = Math.floor(Math.random() * 44) + 1;
    const detourCourse = getCourseById(detourId);
    if (!detourCourse) return;

    this.campaignParentConfig = { ...parent };
    this.campaignPortalDetour = true;
    this.campaignDetourCourseId = detourId;
    this.stats.detourPickupsBase = this.stats.pickupsPoints;
    this.stats.portalsEntered += 1;

    this.portal = null;
    this.portalSpawnedThisRun = true;
    this.dimensionActive = false;
    this.dimensionLifeUsed = false;
    this.twin = null;
    this.twinTrail = [];

    this.obstacles = [];
    this.pits = [];
    this.pickups = [];
    this.platforms = [];
    this.clouds = [];
    this.fireballs = [];
    this.flameJets = [];
    this.bossFireballs = [];
    this.runShieldCharges = 0;
    this.shieldFlashSec = 0;
    this.shieldBreakSec = 0;
    this.dragonEncounterActive = false;
    this.dragonHp = 0;
    this.dragonMaxHp = 0;
    this.dragonState = null;
    this.dragonStateSec = 0;
    this.dragonAnimPhase = 0;
    this.dragonIntroOffset = 0;
    this.dragonBodyEmergence = 0;
    this.dragonDefeatScreamPlayed = false;
    this.bossShieldProp = null;
    this.bossShieldHeld = false;
    this.bossFireballQueue = 0;
    this.bossFireballCooldown = 0;
    this.stalactites = [];
    this.finishLine = null;
    this.celebrators = [];
    this.celebratorsSpawned = false;
    this.routeCheerers = [];
    this.snowflakes = [];
    this.campaignMalusEventQueue = null;
    this.campaignMalusEventIdx = 0;
    this.bankWheelProp = null;
    this.bankWheelResolved = detourCourse.disableBankWheel !== false;

    this.campaignDistance = 0;
    this.campaignEventIdx = 0;
    this.surfaceEventIdx = 0;
    this.campaignUnderground = false;
    this.runPenaltyPhase = null;
    this.pitInvulnSec = 0;

    this.campaignConfig = { ...detourCourse };
    this.setupCampaignDetour?.(detourCourse);

    this.dimensionFlashSec = 0.85;
    playPortalSound();
  }

  tryDimensionSwitch() {
    if (!this.dimensionActive || this.dimensionLifeUsed || !this.twin) return false;
    this.dimensionLifeUsed = true;
    this.appearance = {
      shape: this.twin.shape,
      color: this.twin.color,
      trail: this.getActiveTrailId(),
    };
    this.twin = null;
    this.twinTrail = [];
    this.dimensionFlashSec = 0.32;
    this.dimensionInvulnSec = 0.6;
    this.stats.dimensionSwitches += 1;
    return true;
  }

  getTwinDisplayState() {
    const targetTime = this.stats.timeSec - Runner.DIMENSION_TWIN_LAG_SEC;
    let snap = null;
    for (let i = this.twinTrail.length - 1; i >= 0; i--) {
      if (this.twinTrail[i].time <= targetTime) {
        snap = this.twinTrail[i];
        break;
      }
    }
    return (
      snap ?? {
        y: this.player.y,
        pose: { ...this.playerPose },
      }
    );
  }

  drawPortal() {
    if (!this.portal) return;
    const ctx = this.ctx;
    const p = this.portal;
    const x = p.x;
    const y = p.y + Math.sin(p.phase) * 5;
    const r = p.r;
    const pulse = 0.88 + Math.sin(p.phase * 1.8) * 0.12;
    const spin = p.phase * 0.55;

    ctx.save();

    // Halo externe
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = "#b388ff";
    ctx.beginPath();
    ctx.arc(x, y, r + 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#69f0ff";
    ctx.beginPath();
    ctx.arc(x, y, r + 18, 0, Math.PI * 2);
    ctx.fill();

    // Anneaux tournants
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.65 - i * 0.1;
      ctx.strokeStyle = i % 2 === 0 ? "#e040fb" : "#00e5ff";
      ctx.lineWidth = i === 0 ? 4 : 2.5;
      ctx.setLineDash(i % 2 ? [10, 8] : []);
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        r * (0.62 + i * 0.14) * pulse,
        r * (0.44 + i * 0.09),
        spin + i * 0.7,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Coeur lumineux
    ctx.globalAlpha = 0.92;
    const grad = ctx.createRadialGradient(x, y, r * 0.05, x, y, r * 0.88);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.35, "#80deea");
    grad.addColorStop(0.7, "#7c4dff");
    grad.addColorStop(1, "#311b92");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.82, 0, Math.PI * 2);
    ctx.fill();

    // Contour net
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  getActiveTrailId() {
    const id = this.appearance?.trail ?? this.runAppearance?.trail ?? "none";
    return typeof id === "string" ? id : "none";
  }

  updateRunnerTrail(scroll) {
    const trailId = this.getActiveTrailId();
    if (!shouldEmitTrail(trailId)) {
      if (this.trailPoints.length) this.trailPoints = [];
      return;
    }

    const isGrassTrail = trailId === "grass_grow";
    const canEmitGrass =
      this.player.grounded &&
      !this.cloudRide &&
      !this.onPlatform &&
      !this.runPenaltyPhase;

    if (scroll > 0) {
      for (let i = 0; i < this.trailPoints.length; i += 1) {
        this.trailPoints[i].x -= scroll;
      }
      this.trailPoints = this.trailPoints.filter((p) => p.x > -40);
    }

    if (isGrassTrail && !canEmitGrass) return;

    if (this.frame % 2 !== 0) return;

    const anchorX = isGrassTrail
      ? this.player.x + this.player.w * 0.42
      : this.player.x + this.player.w * 0.38;
    const anchorY = isGrassTrail
      ? this.groundY - 1
      : this.player.y + this.player.h * 0.62;
    this.trailPoints.push({ x: anchorX, y: anchorY });

    const max = isGrassTrail ? 56 : 20;
    while (this.trailPoints.length > max) {
      this.trailPoints.shift();
    }
  }

  drawTwinGhost() {
    if (!this.dimensionActive || !this.twin || this.dimensionLifeUsed) return;
    const twinState = this.getTwinDisplayState();
    const tx = snapCrisp(this.player.x - Runner.DIMENSION_TWIN_OFFSET_X);
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = 0.72;
    drawAvatarAnimated(
      ctx,
      tx,
      snapCrisp(twinState.y),
      this.player.w,
      this.player.h,
      this.twin.shape,
      this.twin.color,
      twinState.pose
    );
    ctx.restore();
  }

  resolvePlayerSupport() {
    const floorY = this.groundY - this.player.h;
    let supportY = floorY;
    let onPlatform = false;
    let onCloud = false;
    this.landedCloud = null;
    const xLeft = this.player.x + 5;
    const xRight = this.player.x + this.player.w - 5;
    const feet = this.player.y + this.player.h;
    const cx = (xLeft + xRight) * 0.5;

    if (this.cloudRide) {
      const cloud = this.cloudRide.cloud;
      const surfaceY = this.getCloudSurfaceY(cloud);
      return surfaceY - this.player.h;
    }

    for (const cloud of this.clouds) {
      if (cloud.mounted) continue;
      if (xRight < cloud.x + 6 || xLeft > cloud.x + cloud.w - 6) continue;
      const surfaceY = this.getCloudSurfaceY(cloud);
      const platFloor = surfaceY - this.player.h;
      const bossCloud = this.dragonEncounterActive && cloud.flameGate;
      const canLand =
        this.player.vy >= 0 &&
        feet >= surfaceY - (bossCloud ? 20 : 4) &&
        this.player.y <= platFloor + (bossCloud ? 40 : 20);
      const stillOn =
        this.player.grounded &&
        this.player.y <= platFloor + (bossCloud ? 14 : 8) &&
        feet >= surfaceY - (bossCloud ? 16 : 10);
      const jumpingToward =
        cloud.evasive &&
        this.player.vy < -0.25 &&
        feet > surfaceY - 104 &&
        feet < surfaceY + 36;
      if (
        cloud.evasive &&
        (canLand || stillOn || jumpingToward) &&
        (cloud.evasiveCooldown ?? 0) <= 0
      ) {
        this.dodgeEvasiveCloud(cloud);
        continue;
      }
      if (canLand || stillOn) {
        if (platFloor < supportY) {
          supportY = platFloor;
          onPlatform = false;
          onCloud = true;
          this.landedCloud = cloud;
        }
      }
    }

    for (const pl of this.platforms) {
      if (xRight < pl.x || xLeft > pl.x + pl.w) continue;

      const rampEnd = pl.x + Runner.PLATFORM_RAMP_W;
      let surfaceY = pl.surfaceY;
      if (cx < rampEnd) {
        const t = Math.max(0, Math.min(1, (cx - pl.x) / Runner.PLATFORM_RAMP_W));
        surfaceY = this.groundY - Runner.PLATFORM_RISE * (0.22 + t * 0.78);
      }

      const platFloor = surfaceY - this.player.h;
      const canLand =
        this.player.vy >= 0 &&
        feet >= surfaceY - 3 &&
        this.player.y <= platFloor + 18;
      const stillOn =
        this.player.grounded &&
        this.player.y <= platFloor + 6 &&
        feet >= surfaceY - 8;

      if (canLand || stillOn) {
        if (platFloor < supportY) {
          supportY = platFloor;
          onPlatform = true;
          if (!pl.ridden) {
            pl.ridden = true;
            this.stats.platformsRidden += 1;
          }
        }
      }
    }

    this.onCloud = onCloud;
    this.onPlatform = onPlatform && !onCloud;
    if (!onPlatform && !onCloud && this.isPlayerOverPit()) {
      return null;
    }
    return supportY;
  }

  tryRollCloud() {
    if (this.cloudSpawnedThisRun || this.cloudRide || this.clouds.length) return;
    if (this.stats.timeSec < Runner.CLOUD_MIN_DELAY_SEC) return;

    const cloudChance =
      this.runModifiers?.cloudChance ?? Runner.CLOUD_ROLL_CHANCE;
    while (this.stats.timeSec >= this.nextCloudRollSec) {
      if (Math.random() < cloudChance) {
        this.spawnCloud();
        return;
      }
      this.nextCloudRollSec += Runner.CLOUD_ROLL_INTERVAL_SEC;
    }
  }

  spawnCloud() {
    if (this.cloudSpawnedThisRun || this.cloudRide || this.clouds.length) return;
    const offset =
      Runner.CLOUD_SPAWN_OFFSET_MIN +
      Math.random() * (Runner.CLOUD_SPAWN_OFFSET_MAX - Runner.CLOUD_SPAWN_OFFSET_MIN);
    this.clouds.push({
      x: this.player.x + offset,
      y: this.getCloudSpawnY(),
      w: Runner.CLOUD_W,
      phase: Math.random() * Math.PI * 2,
      mounted: false,
    });
    this.cloudSpawnedThisRun = true;
  }

  spawnCampaignCloud(ev) {
    const offset = ev.offset ?? 480;
    let y;
    if (typeof ev.yAboveGround === "number") {
      y = this.groundY - ev.yAboveGround;
    } else {
      y = this.getCloudSpawnY();
    }
    this.clouds.push({
      x: this.logicalWidth + offset,
      y,
      w: ev.width ?? Runner.CLOUD_W,
      phase: Math.random() * Math.PI * 2,
      mounted: false,
      rideSec: ev.rideSec ?? Runner.CLOUD_RIDE_SEC,
      evasive: Boolean(ev.evasive),
      evasiveCooldown: 0,
    });
    this.cloudSpawnedThisRun = true;
  }

  spawnCampaignFireball(ev) {
    if (ev.approach) {
      const r = ev.radius ?? 30;
      const hitW = ev.hitW ?? r * 2.35;
      const hitH = ev.hitH ?? r * 1.9;
      this.fireballs.push({
        x: this.logicalWidth + (ev.xOffset ?? 140),
        y: this.groundY - r * 0.92,
        r,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        falling: false,
        approach: true,
        approachVx: ev.approachVx ?? 4.2,
        landedSec: 0,
        lingerSec: null,
        hitW,
        hitH,
        roll: Math.random() * Math.PI * 2,
      });
      return;
    }
    const xOffset = ev.xOffset ?? 200 + Math.random() * 420;
    const r = ev.radius ?? 14;
    this.fireballs.push({
      x: this.logicalWidth + xOffset,
      y: ev.y ?? -48,
      r,
      vy: ev.vy ?? 6.2,
      phase: Math.random() * Math.PI * 2,
      falling: true,
      landedSec: 0,
      lingerSec: ev.lingerSec ?? null,
      hitW: ev.hitW ?? 40,
      hitH: ev.hitH ?? 28,
    });
  }

  spawnCampaignGroundFire(ev) {
    const hitW = ev.width ?? 108;
    const hitH = ev.height ?? 28;
    this.fireballs.push({
      x: this.logicalWidth + (ev.xOffset ?? 200),
      y: this.groundY - 2,
      r: 12,
      vy: 0,
      phase: Math.random() * Math.PI * 2,
      falling: false,
      landedSec: 999,
      lingerSec: null,
      hitW,
      hitH,
      groundPatch: true,
    });
  }

  spawnCampaignFlameJet(ev) {
    const trackW = this.logicalWidth;
    this.flameJets.push({
      preludeJet: true,
      preludePhase: "sweep",
      flameLeading: trackW + 24,
      flameTrailing: trackW,
      trackW,
      engulfSec: ev.durationSec ?? 4.2,
      engulfLeft: ev.durationSec ?? 4.2,
      height: ev.flameHeight ?? 108,
      phase: 0,
      shieldProtected: false,
      armed: true,
      anchored: false,
      departing: false,
      active: false,
      x: trackW + 20,
      length: trackW,
    });
  }

  isPlayerInPreludeFlame(jet) {
    const trackW = jet.trackW ?? this.logicalWidth;
    const left = jet.flameLeading ?? 0;
    const right = jet.flameTrailing ?? trackW;
    const px1 = this.player.x + 4;
    const px2 = this.player.x + this.player.w - 4;
    if (px2 < left || px1 > right) return false;
    const feet = this.player.y + this.player.h;
    const flameTop = this.groundY - (jet.height ?? 108);
    return feet >= flameTop + 8;
  }

  tryPreludeFlameHit(jet) {
    if (!this.isPlayerInPreludeFlame(jet)) return false;
    if (jet.shieldProtected || (this.runShieldCharges ?? 0) > 0) return false;
    if (this.tryDimensionSwitch()) return true;
    this.dead = true;
    this.running = false;
    this.jumpHeld = false;
    playDeathSound();
    this.onDeath?.({
      score: this.score,
      stats: { ...this.stats },
    });
    return true;
  }

  spawnCampaignCloudFlame(ev) {
    const duration = ev.durationSec ?? 5;
    const offset = ev.offset ?? 360;
    const yAbove = ev.yAboveGround ?? 104;
    const cloudW = ev.width ?? 140;
    const cloud = {
      x: this.logicalWidth + offset,
      y: this.groundY - yAbove,
      w: cloudW,
      phase: Math.random() * Math.PI * 2,
      mounted: false,
      rideSec: duration,
      evasive: false,
      flameGate: true,
      evasiveCooldown: 0,
    };
    const jet = {
      length: ev.flameLength ?? 1560,
      durationSec: duration,
      timeLeft: 0,
      active: false,
      armed: true,
      phase: 0,
      height: ev.flameHeight ?? 80,
      armCloud: cloud,
    };
    cloud.flameJetRef = jet;
    this.clouds.push(cloud);
    this.flameJets.push(jet);
    this.cloudSpawnedThisRun = true;
  }

  checkFlameJetCollision(jet) {
    if (!jet.active) return false;
    if (this.cloudRide?.cloud?.flameGate) return false;
    if (jet.preludeJet) {
      if (jet.preludePhase !== "hold" && jet.preludePhase !== "sweep") return false;
      if (jet.shieldProtected) return false;
      return this.isPlayerInPreludeFlame(jet);
    }
    const px = this.player.x + this.player.w * 0.5;
    const cloud = jet.armCloud;
    const left = cloud ? cloud.x - 40 : jet.x ?? 0;
    const right = left + jet.length;
    if (px < left + 10 || px > right - 10) return false;
    const feet = this.player.y + this.player.h;
    const flameTop = this.groundY - jet.height;
    return feet >= flameTop + 8;
  }

  updateFlameJets(dt) {
    if (!this.flameJets.length) return;
    const scroll = this.speed * dt * Runner.FRAME_SCALE;

    for (const jet of this.flameJets) {
      const cloud = jet.armCloud;
      if (jet.bossFlame && cloud) {
        jet.x = cloud.x - 52;
      }
      if (cloud?.flameExpired) {
        jet.active = false;
        jet.armed = false;
        continue;
      }

      if (jet.armed && cloud && cloud.x <= this.player.x + cloud.w * 0.55) {
        jet.active = true;
        jet.armed = false;
        jet.timeLeft = jet.durationSec;
        if (this.cloudRide?.cloud === cloud) {
          this.cloudRide.timeLeft = jet.timeLeft;
        }
      }

      if (jet.preludeJet) {
        const trackW = jet.trackW ?? this.logicalWidth;

        if (jet.preludePhase === "sweep") {
          jet.flameTrailing = trackW;
          jet.flameLeading = (jet.flameLeading ?? trackW) - scroll;
          jet.x = Math.max(0, jet.flameLeading);
          jet.length = trackW - jet.x;
          jet.phase += dt * 8;

          if (this.tryPreludeFlameHit(jet)) break;

          if (jet.flameLeading <= 0) {
            jet.preludePhase = "hold";
            jet.flameLeading = 0;
            jet.flameTrailing = trackW;
            jet.shieldProtected = (this.runShieldCharges ?? 0) > 0;
            jet.engulfLeft = jet.engulfSec ?? 4.2;
            jet.active = true;
            jet.armed = false;
          }
          continue;
        }

        if (jet.preludePhase === "hold") {
          jet.flameLeading = 0;
          jet.flameTrailing = trackW;
          jet.x = 0;
          jet.length = trackW;
          jet.engulfLeft -= dt;
          jet.active = true;
          jet.phase += dt * 11;

          if (
            !this.dead &&
            this.dimensionInvulnSec <= 0 &&
            this.pitInvulnSec <= 0 &&
            this.checkFlameJetCollision(jet)
          ) {
            if (this.tryDimensionSwitch()) continue;
            this.dead = true;
            this.running = false;
            this.jumpHeld = false;
            playDeathSound();
            this.onDeath?.({
              score: this.score,
              stats: { ...this.stats },
            });
            break;
          }

          if (jet.engulfLeft <= 0) {
            if (jet.shieldProtected) {
              this.runShieldCharges = 0;
              this.shieldBreakSec = 0.48;
              playShieldBreakSound();
            }
            jet.preludePhase = "depart";
            jet.active = false;
            jet.departing = true;
          }
          continue;
        }

        if (jet.preludePhase === "depart") {
          jet.flameLeading -= scroll * 1.25;
          jet.flameTrailing -= scroll * 1.25;
          jet.x = jet.flameLeading;
          jet.length = trackW;
          jet.departing = true;
          jet.phase += dt * 9;
          continue;
        }
      }

      if (jet.preludeJet) {
        continue;
      }

      if (!jet.active) continue;

      if (jet.bossFlame && this.bossShieldHeld && !jet.shieldConsumed) {
        jet.shieldConsumed = true;
        this.bossShieldHeld = false;
        this.shieldBreakSec = 0.48;
        playShieldBreakSound();
      }

      jet.timeLeft -= dt;
      jet.phase += dt * 10;

      if (this.cloudRide?.cloud === cloud) {
        this.cloudRide.timeLeft = Math.min(this.cloudRide.timeLeft, jet.timeLeft);
      }

      if (jet.timeLeft <= 0) {
        jet.active = false;
        if (cloud) cloud.flameExpired = true;
        if (this.cloudRide?.cloud === cloud) {
          this.leaveCloudRide(false);
        }
        continue;
      }

      if (
        !this.dead &&
        this.dimensionInvulnSec <= 0 &&
        this.pitInvulnSec <= 0 &&
        this.checkFlameJetCollision(jet)
      ) {
        if (this.tryDimensionSwitch()) continue;
        this.dead = true;
        this.running = false;
        this.jumpHeld = false;
        playDeathSound();
        this.onDeath?.({
          score: this.score,
          stats: { ...this.stats },
        });
        break;
      }
    }

    let write = 0;
    for (let i = 0; i < this.flameJets.length; i += 1) {
      const jet = this.flameJets[i];
      if (jet.preludeJet && jet.preludePhase === "depart" && (jet.flameTrailing ?? 0) < -80) {
        continue;
      }
      if (jet.active || jet.armed || jet.anchored || jet.departing || jet.preludeJet) {
        this.flameJets[write++] = jet;
      }
    }
    this.flameJets.length = write;
  }

  drawFlameJet(jet) {
    if (jet.preludeJet) {
      const trackW = jet.trackW ?? this.logicalWidth;
      drawPreludeFlameSweep(
        this.ctx,
        jet.flameLeading ?? 0,
        jet.flameTrailing ?? trackW,
        trackW,
        this.groundY,
        jet.height ?? 108,
        jet.phase ?? 0
      );
      return;
    }

    if (!jet.active && !jet.armed) return;
    const ctx = this.ctx;
    const cloud = jet.armCloud;
    let left = jet.bossFlame ? 0 : cloud ? cloud.x - 44 : jet.x ?? 0;
    let width = jet.bossFlame ? this.logicalWidth * 0.86 : jet.length;
    const right = left + width;
    const gy = this.groundY;
    const h = jet.height;
    const top = gy - h;
    const pulse = 1 + Math.sin(jet.phase) * (jet.bossFlame ? 0.1 : 0.07);

    ctx.save();
    if (jet.bossFlame) {
      ctx.globalAlpha = 0.96;
      const groundGlow = ctx.createLinearGradient(left, gy - 30, right, gy);
      groundGlow.addColorStop(0, "rgba(255, 200, 80, 0.65)");
      groundGlow.addColorStop(1, "rgba(255, 50, 10, 0)");
      ctx.fillStyle = groundGlow;
      ctx.fillRect(left, gy - 32, width, 34);
    }
    const grad = ctx.createLinearGradient(0, top, 0, gy);
    if (jet.bossFlame) {
      grad.addColorStop(0, "rgba(255, 252, 200, 0.98)");
      grad.addColorStop(0.18, "rgba(255, 168, 48, 0.95)");
      grad.addColorStop(0.5, "rgba(255, 72, 16, 0.92)");
      grad.addColorStop(1, "rgba(200, 32, 8, 0.55)");
    } else {
      grad.addColorStop(0, "rgba(255, 240, 120, 0.92)");
      grad.addColorStop(0.22, "rgba(255, 120, 28, 0.88)");
      grad.addColorStop(0.55, "rgba(255, 58, 12, 0.82)");
      grad.addColorStop(1, "rgba(180, 28, 8, 0.35)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(left, top, width, h * pulse);

    for (let fx = left + 28; fx < right - 20; fx += 34) {
      const tongueH = h * (0.55 + Math.sin(jet.phase * 1.4 + fx * 0.04) * 0.22);
      const fxGrad = ctx.createLinearGradient(fx, gy - tongueH, fx, gy);
      fxGrad.addColorStop(0, "rgba(255, 248, 180, 0.75)");
      fxGrad.addColorStop(0.5, "rgba(255, 100, 24, 0.65)");
      fxGrad.addColorStop(1, "rgba(255, 40, 8, 0)");
      ctx.fillStyle = fxGrad;
      ctx.beginPath();
      ctx.moveTo(fx - 10, gy);
      ctx.quadraticCurveTo(fx - 4, gy - tongueH, fx, gy - tongueH * 0.92);
      ctx.quadraticCurveTo(fx + 4, gy - tongueH, fx + 10, gy);
      ctx.fill();
    }
    ctx.restore();
  }

  spawnCampaignStalactite(ev) {
    const w = ev.width ?? 16 + Math.round(Math.random() * 12);
    const h = ev.height ?? 34 + Math.round(Math.random() * 16);
    this.stalactites.push({
      x: this.logicalWidth + (ev.xOffset ?? 180 + Math.random() * 320),
      y: -h + 6,
      w,
      h,
      vy: ev.vy ?? 6.6,
      falling: true,
      phase: Math.random() * Math.PI * 2,
      impact: 0,
    });
  }

  dodgeEvasiveCloud(cloud) {
    cloud.x += 188 + this.speed * 3.6;
    cloud.phase += 0.85;
    cloud.evasiveCooldown = 0.16;
  }

  mountCloud(cloud) {
    if (cloud.evasive) return;
    const rideSec =
      cloud.flameGate && cloud.flameJetRef
        ? cloud.flameJetRef.active
          ? cloud.flameJetRef.timeLeft
          : cloud.flameJetRef.durationSec
        : cloud.rideSec ?? Runner.CLOUD_RIDE_SEC;
    this.cloudRide = {
      cloud,
      timeLeft: rideSec,
      phase: cloud.phase,
    };
    cloud.mounted = true;
    this.player.vy = 0;
    this.player.grounded = true;
    this.jumpHeld = false;
    this.jumpHoldTime = 0;
    this.coyoteSec = 0;
    this.jumpBufferSec = 0;
    this.onCloud = true;
  }

  hasActivePlatformAhead() {
    return this.platforms.some((pl) => pl.x + pl.w > this.player.x - 20);
  }

  trySchedulePlatform() {
    if (this.runModifiers && !this.runModifiers.allowPlatforms) return;
    if (this.score < Runner.PLATFORM_MIN_SCORE) return;
    if (this.hasActivePlatformAhead()) return;

    this.nextPlatformIn -= this.speed * 0.55;
    if (this.nextPlatformIn > 0) return;

    if (Math.random() > 0.38) {
      this.nextPlatformIn = 900 + Math.random() * 700;
      return;
    }
    this.spawnPlatform();
  }

  spawnPlatform() {
    const w =
      Runner.PLATFORM_WIDTH_MIN +
      Math.random() * (Runner.PLATFORM_WIDTH_MAX - Runner.PLATFORM_WIDTH_MIN);
    this.platforms.push({
      x: this.logicalWidth + 48,
      w,
      surfaceY: this.groundY - Runner.PLATFORM_RISE,
      thickness: Runner.PLATFORM_THICKNESS,
      ridden: false,
    });
    this.nextPlatformIn = 1900 + Math.random() * 1300;
  }

  drawPlatform(pl) {
    const ctx = this.ctx;
    const theme = this.theme;
    const top = pl.surfaceY;
    const h = pl.thickness;
    const fill = theme?.ground ?? "#8b7355";
    const fillLight = theme?.decor ?? "#b8a88a";
    const line = theme?.groundLine ?? "#6b5344";
    const rampW = Math.min(Runner.PLATFORM_RAMP_W, pl.w * 0.16);
    const slabBottom = top + h;

    ctx.fillStyle = fillLight;
    ctx.beginPath();
    ctx.moveTo(pl.x, this.groundY);
    ctx.lineTo(pl.x + rampW, top);
    ctx.lineTo(pl.x + pl.w, top);
    ctx.lineTo(pl.x + pl.w, slabBottom);
    ctx.lineTo(pl.x, slabBottom);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pl.x, this.groundY);
    ctx.lineTo(pl.x + rampW, top);
    ctx.lineTo(pl.x + pl.w, top);
    ctx.lineTo(pl.x + pl.w, slabBottom);
    ctx.lineTo(pl.x, slabBottom);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = fill;
    const pillarStep = 72;
    for (let px = pl.x + pillarStep * 0.5; px < pl.x + pl.w - 18; px += pillarStep) {
      ctx.fillRect(px, slabBottom, 10, this.groundY - slabBottom);
    }
  }

  initRunModifiers() {
    this.runModifiers = {
      pickupChance: Runner.PICKUP_SPAWN_CHANCE,
      pitChance: Runner.PIT_SPAWN_CHANCE,
      portalChance: Runner.PORTAL_ROLL_CHANCE,
      cloudChance: Runner.CLOUD_ROLL_CHANCE,
      maxSpeed: this.tuning?.maxSpeed ?? Runner.MAX_SPEED,
      allowPickups: true,
      allowPlatforms: true,
      scorePenaltyAt100: false,
      scorePenaltyApplied: false,
      scorePenaltyThreshold: 100,
      scorePenaltyEvery100: 0,
      nextScorePenaltyAt: 100,
      startSpeedMultiplier: 1,
    };
  }

  clearRunModifiers() {
    this.runModifiers = null;
  }

  applyWorldModifierCleanup(effectId) {
    switch (effectId) {
      case "malus_no_pickups":
        this.pickups = [];
        break;
      case "malus_no_platforms":
        this.platforms = [];
        this.onPlatform = false;
        break;
      case "bonus_no_pits":
        this.pits = [];
        break;
      case "bonus_speed_cap_8":
        this.speed = Math.min(this.speed, 8);
        break;
      default:
        break;
    }
  }

  spawnBankWheelProp() {
    const w = Runner.BANK_WHEEL_W;
    const h = Runner.BANK_WHEEL_H;
    this.bankWheelProp = {
      x: this.logicalWidth + Runner.BANK_WHEEL_SPAWN_X,
      y: this.groundY - h,
      w,
      h,
      phase: 0,
      active: true,
    };
    this.bankWheelResolved = false;
  }

  spawnBankWheelPropNearPlayer() {
    const w = Runner.BANK_WHEEL_W;
    const h = Runner.BANK_WHEEL_H;
    this.bankWheelProp = {
      x: this.player.x + 168,
      y: this.groundY - h,
      w,
      h,
      phase: 0,
      active: true,
    };
    this.bankWheelResolved = false;
  }

  leaveCloudRide(fromJump = false) {
    const cloud = this.cloudRide?.cloud;
    this.cloudRide = null;
    this.onCloud = false;
    if (cloud) {
      const idx = this.clouds.indexOf(cloud);
      if (idx >= 0) this.clouds.splice(idx, 1);
    }
    if (!fromJump) {
      if (!this.campaignConfig?.noCloudInvuln) {
        this.pitInvulnSec = Math.max(this.pitInvulnSec, Runner.CLOUD_INVULN_SEC);
      }
      this.pitFlashSec = Math.max(this.pitFlashSec, 0.28);
      this.player.vy = 0.8;
      this.player.grounded = false;
    }
  }

  ensureSnowfall() {
    if (!this.theme?.snowfall) {
      this.snowflakes = [];
      return;
    }
    if (this.snowflakes.length) return;
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    this.snowflakes = Array.from({ length: 96 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.4,
      vy: 34 + Math.random() * 48,
      vx: -10 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.42 + Math.random() * 0.48,
    }));
  }

  updateSnowfall(dt) {
    if (!this.theme?.snowfall) return;
    this.ensureSnowfall();
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const drift = this.stats.timeSec;
    for (const flake of this.snowflakes) {
      flake.y += flake.vy * dt;
      flake.x += (flake.vx + Math.sin(flake.phase + drift * 2.4) * 14) * dt;
      flake.phase += dt * 1.8;
      if (flake.y > h + 8) {
        flake.y = -8;
        flake.x = Math.random() * w;
      }
      if (flake.x < -8) flake.x = w + 4;
      if (flake.x > w + 8) flake.x = -4;
    }
  }

  drawSnowfall(ctx, w, h) {
    if (!this.theme?.snowfall || !this.snowflakes.length) return;
    ctx.save();
    for (const flake of this.snowflakes) {
      ctx.globalAlpha = flake.alpha;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCloud(cloud, fade = 1) {
    const ctx = this.ctx;
    const x = cloud.x + cloud.w * 0.5;
    const bob = Math.sin(cloud.phase) * 3;
    const cy = cloud.y + 18 + bob;

    ctx.save();
    ctx.globalAlpha = 0.9 * fade;
    const puff = (ox, oy, r) => {
      ctx.beginPath();
      ctx.arc(x + ox, cy + oy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    puff(-34, 0, 16);
    puff(-12, -6, 18);
    puff(14, -4, 20);
    puff(36, 2, 15);
    puff(8, 8, 14);
    ctx.fillStyle = "rgba(220,235,255,0.78)";
    puff(-20, 4, 12);
    puff(22, 6, 13);
    ctx.restore();
  }

  checkBankWheelCollision() {
    const wheel = this.bankWheelProp;
    if (!wheel?.active) return false;
    const { cx, cy, r } = this.getPlayerHitCircle();
    // Slightly forgiving pickup radius so the wheel reliably triggers.
    const pad = 10;
    const left = wheel.x - pad;
    const right = wheel.x + wheel.w + pad;
    const top = wheel.y - pad;
    const bottom = wheel.y + wheel.h + pad;
    const nearX = Math.max(left, Math.min(cx, right));
    const nearY = Math.max(top, Math.min(cy, bottom));
    const dx = cx - nearX;
    const dy = cy - nearY;
    const hitR = r + 6;
    return dx * dx + dy * dy <= hitR * hitR;
  }

  drawBankWheelProp() {
    const wheel = this.bankWheelProp;
    if (!wheel?.active) return;
    const ctx = this.ctx;
    const cx = wheel.x + wheel.w * 0.5;
    const baseY = this.groundY;
    const cy = wheel.y + wheel.h * 0.5;
    const r = wheel.w * 0.4;
    const spin = wheel.phase;

    ctx.fillStyle = "#6b5344";
    ctx.fillRect(wheel.x + 6, baseY - 10, wheel.w - 12, 10);
    ctx.fillStyle = "#8b7355";
    ctx.fillRect(wheel.x + 2, baseY - 4, wheel.w - 4, 4);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(spin);

    ctx.beginPath();
    ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(232, 197, 71, 0.45)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(232, 197, 71, 0.25)";
    ctx.fill();

    const segments = Runner.BANK_WHEEL_SEGMENT_COUNT;
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "#c9a227" : "#8b6914";
      ctx.fill();
      ctx.strokeStyle = "rgba(26, 20, 16, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = "#e8c547";
    ctx.fill();
    ctx.strokeStyle = "#1a1410";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  addInstantScore(points) {
    this.scoreAccumulator += points;
    const newScore = Math.floor(this.scoreAccumulator);
    if (newScore !== this.score) {
      this.score = newScore;
      this.onScore?.(this.score);
      this.applyScorePenaltiesIfNeeded();
    }
  }

  deductScore(points) {
    this.scoreAccumulator = Math.max(0, this.scoreAccumulator - points);
    const newScore = Math.floor(this.scoreAccumulator);
    if (newScore !== this.score) {
      this.score = newScore;
      this.onScore?.(this.score);
    }
    this.applyScorePenaltiesIfNeeded();
  }

  applyStartSpeedBoost() {
    const m = this.runModifiers;
    if (!m?.startSpeedMultiplier || m.startSpeedMultiplier <= 1) return;
    const cap = this.getRunMaxSpeed() * this.getSpeedCapMultiplier();
    this.speed = Math.min(cap, this.tuning.speed * m.startSpeedMultiplier);
  }

  /** Bouclier court après "Continuer" du cashout pari. */
  applyBetContinueShield(seconds = 3) {
    const safeSec = Math.max(0, Number(seconds) || 0);
    if (safeSec <= 0) return;
    this.pitInvulnSec = Math.max(this.pitInvulnSec, safeSec);
    this.dimensionInvulnSec = Math.max(this.dimensionInvulnSec, Math.min(0.8, safeSec * 0.33));
    this.pitFlashSec = Math.max(this.pitFlashSec, Math.min(0.45, safeSec * 0.15));
  }

  /** Invulnérabilité courte après la roue de la banque. */
  applyBankWheelInvulnerability(seconds = Runner.BANK_WHEEL_INVULN_SEC) {
    const safeSec = Math.max(0, Number(seconds) || 0);
    if (safeSec <= 0) return;
    this.pitInvulnSec = Math.max(this.pitInvulnSec, safeSec);
    this.pitFlashSec = Math.max(this.pitFlashSec, Math.min(0.5, safeSec * 0.2));
  }

  applyScorePenaltiesIfNeeded() {
    const m = this.runModifiers;
    if (!m) return;

    const threshold = m.scorePenaltyThreshold ?? 100;
    if (
      m.scorePenaltyAt100 &&
      !m.scorePenaltyApplied &&
      (this.scoreAccumulator >= threshold || this.score >= threshold)
    ) {
      m.scorePenaltyApplied = true;
      const penalty = m.scorePenaltyAmount ?? 50;
      this.scoreAccumulator = Math.max(0, this.scoreAccumulator - penalty);
      const newScore = Math.floor(this.scoreAccumulator);
      if (newScore !== this.score) {
        this.score = newScore;
        this.onScore?.(this.score);
      }
    }

    if (m.scorePenaltyEvery100 > 0) {
      while (
        this.scoreAccumulator >= m.nextScorePenaltyAt ||
        this.score >= m.nextScorePenaltyAt
      ) {
        const step = m.scorePenaltyEvery100;
        this.scoreAccumulator = Math.max(0, this.scoreAccumulator - step);
        const newScore = Math.floor(this.scoreAccumulator);
        if (newScore !== this.score) {
          this.score = newScore;
          this.onScore?.(this.score);
        }
        m.nextScorePenaltyAt += 100;
      }
    }
  }

  applyBankWheelEffect(effectId) {
    if (this.dead) return;
    if (!this.runModifiers) {
      if (!this.running) return;
      this.initRunModifiers();
    } else if (!this.running) {
      return;
    }
    const m = this.runModifiers;
    this.applyWorldModifierCleanup(effectId);
    switch (effectId) {
      case "bonus_score_50":
        this.addInstantScore(50);
        break;
      case "bonus_score_30":
        this.addInstantScore(30);
        break;
      case "bonus_more_pickups":
        m.pickupChance = 0.42;
        break;
      case "bonus_more_portals":
        m.portalChance = 0.14;
        break;
      case "bonus_no_pits":
        m.pitChance = 0;
        break;
      case "bonus_speed_cap_8":
        m.maxSpeed = 8;
        this.speed = Math.min(this.speed, 8);
        break;
      case "malus_no_pickups":
        m.allowPickups = false;
        break;
      case "malus_no_platforms":
        m.allowPlatforms = false;
        break;
      case "malus_more_pits":
        m.pitChance = 0.38;
        break;
      case "malus_score_penalty_100":
        m.scorePenaltyAt100 = true;
        m.scorePenaltyThreshold = 100;
        m.scorePenaltyAmount = 50;
        m.scorePenaltyApplied = false;
        this.applyScorePenaltiesIfNeeded();
        break;
      case "malus_faster_start":
        m.startSpeedMultiplier = 1.45;
        this.applyStartSpeedBoost();
        break;
      case "malus_score_every_100":
        m.scorePenaltyEvery100 = 10;
        this.applyScorePenaltiesIfNeeded();
        break;
      case "malus_course38_long":
        if (this.campaignConfig) {
          this.campaignConfig.finishDistance = 36000;
          this.campaignConfig.course38LongNoPits = true;
        }
        this.pits = [];
        if (this.campaignMalusEventQueue?.length) {
          this.campaignMalusEventQueue = this.campaignMalusEventQueue.filter(
            (ev) => ev.type !== "pit"
          );
          let idx = 0;
          while (
            idx < this.campaignMalusEventQueue.length &&
            (this.campaignMalusEventQueue[idx].atDist ?? 0) <= this.campaignDistance
          ) {
            idx += 1;
          }
          this.campaignMalusEventIdx = idx;
        }
        this.queueCourse38LongExtensionObstacles();
        break;
      case "malus_course38_more_obstacles":
        this.queueCourse38MalusExtras("obstacle", 5, 620);
        break;
      case "malus_course38_more_pits":
        this.queueCourse38MalusExtras("pit", 3, 780);
        break;
      default:
        break;
    }
  }

  getRunMaxSpeed() {
    return this.runModifiers?.maxSpeed ?? Runner.MAX_SPEED;
  }

  start() {
    this.reset();
    const trail = this.appearance?.trail ?? "none";
    this.runAppearance = {
      ...this.appearance,
      trail: typeof trail === "string" ? trail : "none",
    };
    this.runTheme = this.theme;
    this.initRunModifiers();
    if (this.campaignConfig?.bankWheelAtDist != null) {
      this.bankWheelProp = null;
      this.bankWheelResolved = false;
    } else if (!this.campaignConfig?.disableBankWheel) {
      this.spawnBankWheelProp();
    } else {
      this.bankWheelProp = null;
      this.bankWheelResolved = true;
    }
    if (this.campaignConfig?.isBoss) {
      this.initBossFight();
    } else {
      this.clearBossFight();
    }
    this.running = true;
    this.player.x = this.getCampaignPlayerX();
    this.player.y = this.groundY - this.player.h;
  }

  performJump() {
    if (this.cloudRide) {
      this.leaveCloudRide(true);
    }
    this.jumpBufferSec = 0;
    this.coyoteSec = 0;
    this.jumpHeld = true;
    this.jumpHoldTime = 0;

    this.player.vy = this.sanitizeJumpVy(this.getJumpMin());
    this.player.grounded = false;
    const floorY = this.groundY - this.player.h;
    if (this.player.y >= floorY - 1) {
      this.player.y = floorY - 3;
    }
    this.jumpAirDuration = 0;
    const vy = Math.abs(this.player.vy);
    const g = this.tuning.gravity * Runner.FRAME_SCALE;
    this.estimatedAirDuration = Math.max(0.32, (2 * vy) / Math.max(g, 0.01));
    this.tryDodgeEvasiveClouds(true);
    if (this.player.vy < 0) {
      playJumpSound();
    }
  }

  requestJump() {
    if (this.cloudRide) {
      this.performJump();
      return;
    }
    if (this.player.grounded || this.coyoteSec > 0) {
      this.performJump();
      return;
    }
    this.jumpBufferSec = Runner.JUMP_BUFFER_SEC;
  }

  tryConsumeJumpBuffer() {
    if (this.paused || !this.running || this.dead) return;
    if (this.jumpBufferSec <= 0) return;
    if (this.player.grounded || this.coyoteSec > 0) {
      this.performJump();
    }
  }

  onJumpPress() {
    if (!this.running || this.dead || this.runPenaltyPhase === "pit_fall") return;
    if (this.cloudRide) {
      if (this.paused) {
        this.jumpBufferSec = Runner.JUMP_BUFFER_SEC;
        this.jumpHeld = true;
        return;
      }
      this.requestJump();
      return;
    }
    if (this.paused) {
      this.jumpBufferSec = Runner.JUMP_BUFFER_SEC;
      this.jumpHeld = true;
      return;
    }
    this.requestJump();
  }

  onJumpRelease() {
    if (this.paused) {
      this.jumpHeld = false;
      return;
    }
    if (!this.jumpHeld) return;
    this.jumpHeld = false;
    if (this.player.vy >= 0) return;

    const jMin = this.getJumpMin();
    if (this.jumpHoldTime < 0.1) {
      this.player.vy = Math.max(this.player.vy, jMin);
    }
  }

  updateJumpBoost(step) {
    if (this.cloudRide || !this.jumpHeld || this.player.vy >= 0) return;

    const dtSec = step / Runner.FRAME_SCALE;
    this.jumpHoldTime += dtSec;
    if (this.jumpHoldTime > this.jumpBoostWindow) return;

    const t = this.jumpHoldTime / this.jumpBoostWindow;
    const jMin = this.getJumpMin();
    const jMax = this.getJumpMax();
    const targetVy = jMin + (jMax - jMin) * t;
    this.player.vy = Math.min(this.player.vy, targetVy);
  }

  /** Pose visuelle du coureur (saut périlleux en avant — n'affecte pas la hitbox). */
  computePlayerPose(dtSec) {
    const p = this.player;

    if (p.grounded) {
      if (this.landingSquash > 0) {
        this.landingSquash = Math.max(0, this.landingSquash - dtSec * 11);
      }
      const s = this.landingSquash * 0.14;
      return {
        rot: 0,
        offX: 0,
        offY: s * 5,
        scaleX: 1 + s,
        scaleY: 1 - s * 0.65,
      };
    }

    const progress = Math.min(1, this.jumpAirDuration / this.estimatedAirDuration);
    return {
      rot: progress * Math.PI * 2,
      offX: 0,
      offY: 0,
      scaleX: 1,
      scaleY: 1,
    };
  }

  /** Cercle de collision du joueur (plus juste que le rectangle visuel). */
  getPlayerHitCircle() {
    const p = this.player;
    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * (p.grounded ? 0.48 : 0.52);
    const r = Math.min(p.w, p.h) * (p.grounded ? 0.34 : 0.36);
    return { cx, cy, r };
  }

  getObstacleHitbox(ob) {
    const inset = Math.min(ob.w, ob.h) * Runner.OBSTACLE_HIT_INSET;
    return {
      x: ob.x + inset,
      y: ob.y + inset,
      w: Math.max(4, ob.w - inset * 2),
      h: Math.max(4, ob.h - inset * 2),
    };
  }

  /** Petit au début, puis moyen, puis grand (de plus en plus rare). */
  pickObstacleSize() {
    const t = this.stats.timeSec;
    const passed = this.stats.obstaclesPassed;

    if (t < 10 && passed < 4) return "small";

    const r = Math.random();

    if (t < 22 && passed < 9) {
      return r < 0.74 ? "small" : "medium";
    }

    if (t < 38 && passed < 16) {
      if (r < 0.1) return "large";
      if (r < 0.4) return "medium";
      return "small";
    }

    if (r < 0.13) return "large";
    if (r < 0.46) return "medium";
    return "small";
  }

  circleHitsRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  checkObstacleCollision(ob, prevX) {
    const { cx, cy, r } = this.getPlayerHitCircle();
    const box = this.getObstacleHitbox(ob);
    if (this.circleHitsRect(cx, cy, r, box)) return true;

    const scroll = prevX - ob.x;
    if (scroll <= 0.5) return false;

    const sweptW = Math.min(scroll, Math.max(box.w * 0.4, this.player.w * 0.45));
    const sweptRight = box.x + box.w + sweptW;
    if (cx + r < box.x || cx - r > sweptRight) return false;

    const swept = {
      x: box.x,
      y: box.y,
      w: box.w + sweptW,
      h: box.h,
    };
    return this.circleHitsRect(cx, cy, r, swept);
  }

  getSpeedCapMultiplier() {
    if (this.slowRecoverSec <= 0) return 1;
    const total = this.slowRecoverTotalSec || Runner.PICKUP_SLOW_RECOVER_SEC;
    const factor = this.slowCapFactor ?? Runner.PICKUP_SLOW_FACTOR;
    const t = 1 - this.slowRecoverSec / total;
    return factor + (1 - factor) * t;
  }

  spawnPickup() {
    const type = Math.random() < 0.58 ? "points" : "slow";
    const minY = this.groundY - this.player.h - 88;
    const maxY = this.groundY - this.player.h - 42;
    const y = minY + Math.random() * (maxY - minY);
    this.pickups.push({
      x: this.logicalWidth + 24,
      y,
      r: 17,
      type,
      bob: Math.random() * Math.PI * 2,
    });
  }

  tryScheduleGroundEvent() {
    if (this.campaignConfig?.disablePits && this.campaignConfig?.disableRandomObstacles) {
      return;
    }
    if (this.stats.timeSec < Runner.START_GRACE_SEC + 9) return;
    this.nextGroundEventIn -= this.speed * 0.35;
    if (this.nextGroundEventIn > 0) return;

    const pickupChance =
      this.runModifiers?.pickupChance ?? Runner.PICKUP_SPAWN_CHANCE;
    const pitChance = this.runModifiers?.pitChance ?? Runner.PIT_SPAWN_CHANCE;
    const allowPickups = this.runModifiers?.allowPickups !== false;
    const wantPickup = allowPickups && Math.random() < pickupChance;
    const wantPit = pitChance > 0 && Math.random() < pitChance;
    let spawned = false;

    if (wantPickup) {
      this.spawnPickup();
      spawned = true;
    }
    if (wantPit && this.spawnPit()) {
      spawned = true;
    }

    this.nextGroundEventIn = spawned
      ? 620 + Math.random() * 540
      : 420 + Math.random() * 380;
  }

  collectPickup(p) {
    playPickupSound(p.type);
    if (p.type === "shield") {
      this.runShieldCharges = 1;
      this.shieldBreakSec = 0;
      this.stats.pickupsSlow += 1;
      return;
    }
    if (p.type === "points") {
      this.scoreAccumulator += Runner.PICKUP_POINTS_BONUS;
      const newScore = Math.floor(this.scoreAccumulator);
      if (newScore !== this.score) {
        this.score = newScore;
        this.onScore?.(this.score);
        this.applyScorePenaltiesIfNeeded();
      }
      this.stats.pickupsPoints += 1;
    } else {
      if (this.bossType === "boulder" && !(p.boulderReliefSec > 0)) {
        return;
      }
      const factor = p.slowFactor ?? Runner.PICKUP_SLOW_FACTOR;
      const recover = p.slowRecoverSec ?? Runner.PICKUP_SLOW_RECOVER_SEC;
      if (this.bossType !== "boulder") {
        this.speed *= factor;
        this.speed = Math.max(this.tuning.speed * factor, this.speed);
      }
      this.slowRecoverSec = recover;
      this.slowRecoverTotalSec = recover;
      this.slowCapFactor = factor;
      if (this.bossType === "boulder") {
        const bf = this.campaignConfig?.bossFight ?? {};
        this.boulderReliefSec = Math.max(
          this.boulderReliefSec ?? 0,
          p.boulderReliefSec ?? bf.reliefDurationSec ?? 5
        );
      }
      this.stats.pickupsSlow += 1;
    }
  }

  checkPickupCollision(p) {
    const { cx, cy, r } = this.getPlayerHitCircle();
    const py = p.y + Math.sin(this.stats.timeSec * 4 + p.bob) * 4;
    const dx = cx - p.x;
    const dy = cy - py;
    const reach = r + p.r * 0.85;
    return dx * dx + dy * dy <= reach * reach;
  }

  drawFinishLine() {
    const line = this.finishLine;
    if (!line) return;
    const ctx = this.ctx;
    const poleX = Math.round(line.x + 10);
    const gy = this.groundY;
    const poleTop = gy - 208;
    const phase = line.phase ?? 0;
    const wave = Math.sin(phase) * 5;
    const flutter = Math.sin(phase * 1.7) * 3;

    ctx.strokeStyle = "#6b4a32";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(poleX, gy - 2);
    ctx.lineTo(poleX, poleTop);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(26, 20, 16, 0.35)";
    ctx.beginPath();
    ctx.moveTo(poleX + 1, gy - 2);
    ctx.lineTo(poleX + 1, poleTop);
    ctx.stroke();

    const flagW = 58;
    const flagH = 42;
    const fx = poleX;
    const fy = poleTop - flagH + 8;

    ctx.fillStyle = "#d93838";
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(
      fx + flagW * 0.55 + wave,
      fy + flagH * 0.18 + flutter,
      fx + flagW + wave,
      fy + flagH * 0.42
    );
    ctx.quadraticCurveTo(
      fx + flagW * 0.72 + wave * 0.6,
      fy + flagH * 0.78,
      fx,
      fy + flagH
    );
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#1a1410";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#e8c547";
    ctx.beginPath();
    ctx.arc(fx + flagW * 0.52 + wave * 0.35, fy + flagH * 0.48, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1a1410";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#1a1410";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("FIN", fx + flagW * 0.52 + wave * 0.35, fy + flagH * 0.5);

    ctx.fillStyle = "rgba(232, 197, 71, 0.35)";
    ctx.beginPath();
    ctx.arc(poleX, poleTop - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPickup(p) {
    const ctx = this.ctx;
    const bob = Math.sin(this.stats.timeSec * 4 + p.bob) * 4;
    const x = p.x;
    const y = p.y + bob;
    const r = p.r;
    const isPoints = p.type === "points";
    const isShield = p.type === "shield";

    ctx.beginPath();
    ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    ctx.fillStyle = isPoints
      ? "rgba(232, 197, 71, 0.35)"
      : isShield
        ? "rgba(140, 170, 220, 0.42)"
        : "rgba(120, 180, 220, 0.4)";
    ctx.fill();

    if (isShield) {
      ctx.fillStyle = "#6a88c8";
      ctx.beginPath();
      ctx.moveTo(x, y - r + 2);
      ctx.lineTo(x + r - 2, y - 2);
      ctx.lineTo(x, y + r - 1);
      ctx.lineTo(x - r + 2, y - 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(26, 20, 16, 0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y - r + 6);
      ctx.lineTo(x, y + r - 5);
      ctx.stroke();
      return;
    }

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = isPoints ? "#e8c547" : "#7eb8e8";
    ctx.fill();
    ctx.strokeStyle = "rgba(26, 20, 16, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#1a1410";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = isPoints ? "bold 16px sans-serif" : "bold 15px sans-serif";
    ctx.fillText(isPoints ? "+" : "−", x, y + 1);
  }

  spawnObstacle() {
    const passed = this.stats.obstaclesPassed;
    const size = this.pickObstacleSize();
    const spec = Runner.OBSTACLE_SIZES[size];
    this.obstacles.push({
      x: this.logicalWidth + 10,
      y: this.groundY - spec.h,
      w: spec.w,
      h: spec.h,
      size,
    });
    const gap =
      this.tuning.gapMin +
      Math.random() * (this.tuning.gapMax - this.tuning.gapMin);
    const mult = this.getEarlyGapMultiplier();
    const minGap = passed < 6 ? 212 : 142;
    this.nextObstacleIn = Math.max(minGap, gap * mult);
  }

  update(dt) {
    if (!this.running || this.dead) return;
    if (this.paused) return;

    this.tryConsumeJumpBuffer();

    const step = dt * Runner.FRAME_SCALE;
    this.frame += 1;
    this.tryDodgeEvasiveClouds();

    if (this.pitFlashSec > 0) {
      this.pitFlashSec = Math.max(0, this.pitFlashSec - dt);
    }
    if (this.shieldBreakSec > 0) {
      this.shieldBreakSec = Math.max(0, this.shieldBreakSec - dt);
    }
    if (this.pitInvulnSec > 0) {
      this.pitInvulnSec = Math.max(0, this.pitInvulnSec - dt);
    }
    this.updateSnowfall(dt);
    this.updateEarthquakeShake(dt);

    if (this.runPenaltyPhase === "pit_fall") {
      this.stats.timeSec += dt;
      this.updateJumpBoost(step);
      this.player.vy += this.tuning.gravity * step;
      this.player.y += this.player.vy * step;
      this.player.grounded = false;
      this.playerPose = this.computePlayerPose(dt);
      if (this.player.y > this.groundY + Runner.PIT_FALL_DEPTH) {
        this.applyRunResetPenalty();
      }
      return;
    }

    if (this.runPenaltyPhase === "surface_pit_drop") {
      this.stats.timeSec += dt;
      this.updateJumpBoost(step);
      this.player.vy += this.tuning.gravity * step;
      this.player.y += this.player.vy * step;
      this.player.grounded = false;
      this.playerPose = this.computePlayerPose(dt);
      if (this.player.y >= this.groundY + 58) {
        this.enterCampaignUnderground();
      }
      return;
    }

    if (this.runPenaltyPhase === "underground_drop") {
      this.stats.timeSec += dt;
      this.updateJumpBoost(step);
      this.player.vy += this.tuning.gravity * step;
      this.player.y += this.player.vy * step;
      this.player.grounded = false;
      this.playerPose = this.computePlayerPose(dt);
      const floorY = this.groundY - this.player.h;
      if (this.player.y >= floorY) {
        this.player.y = floorY;
        this.player.vy = 0;
        this.player.grounded = true;
        this.runPenaltyPhase = null;
        this.landingSquash = 1;
        this.pitInvulnSec = 0.9;
        this.pitFlashSec = 0.22;
      }
      return;
    }

    if (this.runPenaltyPhase === "sky_drop") {
      this.stats.timeSec += dt;
      this.updateJumpBoost(step);
      this.player.vy += this.tuning.gravity * step;
      this.player.y += this.player.vy * step;
      const wasGrounded = this.player.grounded;
      const supportY = this.resolvePlayerSupport();
      if (supportY != null && this.player.y >= supportY) {
        this.player.y = supportY;
        this.player.vy = 0;
        this.player.grounded = true;
        if (!wasGrounded) {
          this.landingSquash = 1;
          this.jumpAirDuration = 0;
          this.runPenaltyPhase = null;
        }
      } else {
        this.player.grounded = false;
        this.jumpAirDuration += dt;
      }
      this.playerPose = this.computePlayerPose(dt);
      return;
    }

    this.stats.timeSec += dt;
    this.updateJumpBoost(step);

    if (this.slowRecoverSec > 0) {
      this.slowRecoverSec = Math.max(0, this.slowRecoverSec - dt);
      if (this.slowRecoverSec <= 0) {
        this.slowRecoverTotalSec = 0;
        this.slowCapFactor = null;
        if (this.bossType === "boulder") {
          const cap = this.getRunMaxSpeed();
          this.speed = Math.min(cap, Math.max(this.speed, this.tuning.speed));
        }
      }
    }
    const speedCap = this.getRunMaxSpeed() * this.getSpeedCapMultiplier();
    this.speed = Math.min(speedCap, this.speed + step * 0.09);
    this.stats.maxSpeed = Math.max(this.stats.maxSpeed, this.speed);

    const pps = this.tuning.pointsPerSecond;
    this.scoreAccumulator += pps * dt;
    const newScore = Math.floor(this.scoreAccumulator);
    if (newScore !== this.score) {
      this.score = newScore;
      this.onScore?.(this.score);
    }
    if (
      this.runModifiers?.scorePenaltyAt100 ||
      (this.runModifiers?.scorePenaltyEvery100 ?? 0) > 0
    ) {
      this.applyScorePenaltiesIfNeeded();
    }

    if (this.cloudRide) {
      const cloud = this.cloudRide.cloud;
      cloud.phase += dt * 3.2;
      this.cloudRide.phase = cloud.phase;
      this.cloudRide.timeLeft -= dt;
      cloud.x = this.player.x + this.player.w * 0.5 - cloud.w * 0.5;
      this.player.vy = 0;
      this.player.y = this.getCloudSurfaceY(cloud) - this.player.h;
      this.player.grounded = true;
      this.jumpAirDuration += dt;
      if (this.cloudRide.timeLeft <= 0) {
        this.leaveCloudRide(false);
      }
    } else {
      this.player.vy += this.tuning.gravity * step;
      this.player.y += this.player.vy * step;
      const wasGrounded = this.player.grounded;
      const supportY = this.resolvePlayerSupport();
      if (supportY == null) {
        this.player.grounded = false;
        this.jumpAirDuration += dt;
        if (this.player.y + this.player.h >= this.groundY - 4) {
          if (this.dragonEncounterActive) {
            this.player.y = this.groundY - this.player.h;
            this.player.vy = 0;
            this.player.grounded = true;
          } else {
            this.beginPitFall();
          }
        }
      } else if (this.player.y >= supportY) {
        this.player.y = supportY;
        this.player.vy = 0;
        this.player.grounded = true;
        if (!wasGrounded) {
          this.landingSquash = 1;
          this.jumpAirDuration = 0;
          if (this.landedCloud && !this.cloudRide) {
            this.mountCloud(this.landedCloud);
            this.landedCloud = null;
          } else if (this.jumpBufferSec > 0) {
            this.performJump();
          }
        } else if (this.landedCloud && !this.cloudRide) {
          this.mountCloud(this.landedCloud);
          this.landedCloud = null;
        }
      } else {
        this.player.grounded = false;
        this.jumpAirDuration += dt;
      }
    }

    if (this.player.grounded) {
      this.coyoteSec = Runner.COYOTE_SEC;
    } else {
      this.coyoteSec = Math.max(0, this.coyoteSec - dt);
    }
    if (this.jumpBufferSec > 0) {
      this.jumpBufferSec = Math.max(0, this.jumpBufferSec - dt);
    }

    this.playerPose = this.computePlayerPose(dt);

    this.updateFlameJets(dt);

    if (this.dimensionFlashSec > 0) {
      this.dimensionFlashSec = Math.max(0, this.dimensionFlashSec - dt);
    }
    if (this.dimensionInvulnSec > 0) {
      this.dimensionInvulnSec = Math.max(0, this.dimensionInvulnSec - dt);
    }

    if (this.portal) {
      this.portal.phase += dt * 5;
    }

    if (this.dimensionActive && this.twin && !this.dimensionLifeUsed) {
      this.twinTrail.push({
        time: this.stats.timeSec,
        y: this.player.y,
        pose: { ...this.playerPose },
      });
      if (this.twinTrail.length > 180) this.twinTrail.shift();
    }

    const campaign = this.campaignConfig;
    if (!campaign?.disablePortal) this.tryRollPortal();
    if (!campaign?.disableCloud) this.tryRollCloud();

    if (!campaign && this.stats.timeSec >= Runner.START_GRACE_SEC) {
      this.nextObstacleIn -= this.speed * 0.85 * step;
      if (this.nextObstacleIn <= 0) this.spawnObstacle();
      this.tryScheduleGroundEvent();
      this.trySchedulePlatform();
    }

    const px = this.player.x;
    const scroll = this.speed * step;
    this.watermarkScroll += scroll;
    this.updateRunnerTrail(scroll);

    if (campaign) {
      if (this.dragonEncounterActive) {
        this.speed = 0;
      }
      if (
        this.runPenaltyPhase !== "underground_drop" &&
        this.runPenaltyPhase !== "surface_pit_drop" &&
        !this.dragonEncounterActive
      ) {
        this.campaignDistance += scroll;
      }
      this.processCampaignEvents();
      this.updateBossFight(dt, scroll);
      if (this.dead) return;
      this.updateRouteCheerers(dt, scroll);
      this.updateAmbientFireworks(dt);
      this.updateMandatoryCampaignPortal();
      this.updateCampaignFinishLine(dt);
      this.updateCampaignCelebrators(dt);
      const preludeBlocked =
        this.campaignConfig?.portalDetour && !this.campaignPortalDetour;
      const canFinish =
        !preludeBlocked &&
        (!campaign.surfacePrelude || this.campaignUnderground);
      if (canFinish && this.campaignDistance >= campaign.finishDistance) {
        if (campaign.dragonBoss) {
          if (!this.dragonEncounterActive) {
            this.campaignDistance = campaign.finishDistance;
            this.startDragonEncounter();
          }
          return;
        }
        this.finishCampaignSuccess();
        return;
      }
    }

    const wheel = this.bankWheelProp;
    if (wheel?.active) {
      wheel.phase += dt * 5.5;
      wheel.x -= scroll;
      if (this.checkBankWheelCollision()) {
        wheel.active = false;
        this.bankWheelResolved = true;
        const onHit = this.onBankWheelHit;
        if (typeof onHit === "function") {
          this.paused = true;
          try {
            onHit();
          } catch (err) {
            console.error("bank wheel hit handler failed", err);
            this.paused = false;
          }
        } else {
          // Safety for standalone paths: never freeze if no handler is wired.
          this.paused = false;
        }
      } else if (wheel.x + wheel.w < px - 16) {
        if (this.campaignConfig?.mandatoryBankWheel) {
          wheel.x = this.player.x + 156;
        } else {
          wheel.active = false;
          this.bankWheelResolved = true;
        }
      }
    }

    for (const cloud of this.clouds) {
      if (!cloud.mounted) {
        cloud.phase += dt * (cloud.evasive ? 3.1 : 2.4);
        if ((cloud.evasiveCooldown ?? 0) > 0) {
          cloud.evasiveCooldown = Math.max(0, cloud.evasiveCooldown - dt);
        }
        cloud.x -= scroll;
      }
    }
    let cloudWrite = 0;
    for (let i = 0; i < this.clouds.length; i++) {
      const cloud = this.clouds[i];
      if (cloud.flameExpired) continue;
      if (cloud.mounted || cloud.x + cloud.w > -50) {
        this.clouds[cloudWrite++] = cloud;
      }
    }
    this.clouds.length = cloudWrite;

    for (const pl of this.platforms) {
      pl.x -= scroll;
    }
    let platformWrite = 0;
    for (let i = 0; i < this.platforms.length; i++) {
      const pl = this.platforms[i];
      if (pl.x + pl.w > -40) this.platforms[platformWrite++] = pl;
    }
    this.platforms.length = platformWrite;

    const allowPickups = this.runModifiers?.allowPickups !== false;
    for (const p of this.pickups) {
      p.x -= scroll;
      if (allowPickups && this.checkPickupCollision(p)) {
        this.collectPickup(p);
        p.collected = true;
      }
    }
    let pickupWrite = 0;
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      if (!p.collected && p.x + p.r > -24) this.pickups[pickupWrite++] = p;
    }
    this.pickups.length = pickupWrite;

    for (const pit of this.pits) {
      pit.x -= scroll;
    }
    let pitWrite = 0;
    for (let i = 0; i < this.pits.length; i++) {
      const pit = this.pits[i];
      if (pit.x + pit.w > -30) this.pits[pitWrite++] = pit;
    }
    this.pits.length = pitWrite;

    this.updateFireballs(dt, step, scroll);
    this.updateStalactites(dt, step, scroll);
    if (this.dead) return;

    if (this.portal) {
      this.portal.x -= scroll;
      if (this.checkPortalCollision()) {
        if (this.isCampaignPortalDetourPending()) {
          this.enterCampaignPortalDetour();
        } else if (!campaign?.disablePortal) {
          this.enterDimension();
        }
      } else if (this.portal.mandatory && this.portal.x + this.portal.r < this.player.x - 24) {
        this.portal.x = this.player.x + 220;
      } else if (!this.portal.mandatory && this.portal.x + this.portal.r < -30) {
        this.portal = null;
      }
    }

    for (const ob of this.obstacles) {
      const prevX = ob.x;
      ob.x -= scroll;
      if (this.dimensionInvulnSec > 0 || this.pitInvulnSec > 0) continue;
      if (!this.onPlatform && !this.cloudRide && this.checkObstacleCollision(ob, prevX)) {
        if (this.tryDimensionSwitch()) {
          continue;
        }
        this.dead = true;
        this.running = false;
        this.jumpHeld = false;
        playDeathSound();
        this.onDeath?.({
          score: this.score,
          stats: { ...this.stats },
        });
        return;
      }
      if (!ob.passed && ob.x + ob.w < px) {
        ob.passed = true;
        this.stats.obstaclesPassed += 1;
      }
    }
    let obstacleWrite = 0;
    for (let i = 0; i < this.obstacles.length; i++) {
      const ob = this.obstacles[i];
      if (ob.x + ob.w > -20) this.obstacles[obstacleWrite++] = ob;
    }
    this.obstacles.length = obstacleWrite;

    if (this.campaignConfig && this.finishLine) {
      this.pruneCampaignObstaclesAfterFlag();
    }
  }

  drawObstacle(ob) {
    const theme = this.theme;
    if (ob.stalactite) {
      drawGroundStalactite(this.ctx, snapCrisp(ob.x), snapCrisp(ob.y), ob.w, ob.h, theme);
      return;
    }
    const hex = theme?.obstacleHex ?? "#3d6b22";
    const hexLight = theme?.obstacleHexLight ?? "#4a8528";
    drawTower(
      this.ctx,
      snapCrisp(ob.x),
      snapCrisp(ob.y),
      ob.w,
      ob.h,
      hex,
      hexLight
    );
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    if (w <= 0 || h <= 0) return;
    const theme = this.theme;
    const sky = theme?.sky ?? "#d4c4a0";
    const ground = theme?.ground ?? "#8b7355";
    const groundLine = theme?.groundLine ?? "#6b5344";
    const decor = theme?.decor ?? "#b8a88a";

    if (theme?.watermark === "volcano") {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#280808");
      skyGrad.addColorStop(0.5, "#a02818");
      skyGrad.addColorStop(1, "#d84020");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (
      theme?.id === "campaign_surface_entry" || this.isOnCourse34Surface()
    ) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#5eb8e8");
      skyGrad.addColorStop(0.45, "#9fd4f5");
      skyGrad.addColorStop(1, "#d0ecfa");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (theme?.watermark === "snow_mountain") {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#88b0d0");
      skyGrad.addColorStop(0.45, "#c8dce8");
      skyGrad.addColorStop(1, "#e8f0f8");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (theme?.watermark === "cloudscape") {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#7ec8e8");
      skyGrad.addColorStop(0.55, "#b8e4f8");
      skyGrad.addColorStop(1, "#dceef8");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (theme?.sunnySky && theme?.watermark === "farm_hills") {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#6eb8f0");
      skyGrad.addColorStop(0.38, "#a8daf8");
      skyGrad.addColorStop(0.72, "#d4f0c0");
      skyGrad.addColorStop(1, "#b8e8a0");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
      const sunX = w * 0.8;
      const sunY = this.groundY * 0.2;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 52);
      sunGrad.addColorStop(0, "rgba(255, 252, 220, 0.98)");
      sunGrad.addColorStop(0.45, "rgba(255, 232, 120, 0.72)");
      sunGrad.addColorStop(1, "rgba(255, 210, 80, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 248, 180, 0.95)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme?.watermark === "farm_hills") {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#7ec0e8");
      skyGrad.addColorStop(0.42, "#b8e0f4");
      skyGrad.addColorStop(0.78, "#d8f0c8");
      skyGrad.addColorStop(1, "#c8e8b0");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (theme?.watermark === "stalactites") {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#0e0c0a");
      skyGrad.addColorStop(0.35, "#2a2218");
      skyGrad.addColorStop(0.72, "#4a3c30");
      skyGrad.addColorStop(1, "#5a4838");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (theme?.twilightSky) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.groundY);
      skyGrad.addColorStop(0, "#1a1428");
      skyGrad.addColorStop(0.28, "#3a2858");
      skyGrad.addColorStop(0.55, "#6a4878");
      skyGrad.addColorStop(0.78, "#c86848");
      skyGrad.addColorStop(1, "#e88858");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255, 210, 140, 0.22)";
      ctx.beginPath();
      ctx.arc(w * 0.78, this.groundY * 0.34, 28, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    this.drawSnowfall(ctx, w, h);

    drawBackgroundWatermark(
      ctx,
      w,
      this.groundY,
      theme,
      this.watermarkScroll,
      this.stats.timeSec
    );

    drawGroundWithPits(
      ctx,
      w,
      h,
      this.groundY,
      ground,
      groundLine,
      decor,
      this.runPenaltyPhase === "underground_drop" ? [] : this.pits,
      (this.stats.timeSec * this.speed * 9) % 40
    );

    for (const pl of this.platforms) {
      this.drawPlatform(pl);
    }

    for (const cloud of this.clouds) {
      const fade =
        cloud.mounted && this.cloudRide
          ? Math.min(1, Math.max(0.2, this.cloudRide.timeLeft / 0.55))
          : 1;
      this.drawCloud(cloud, fade);
    }

    for (const jet of this.flameJets) {
      this.drawFlameJet(jet);
    }

    for (const pit of this.pits) {
      this.drawPit(pit, theme);
    }

    for (const ob of this.obstacles) {
      this.drawObstacle(ob);
    }

    for (const fb of this.fireballs) {
      this.drawFireball(fb);
    }

    for (const st of this.stalactites) {
      this.drawStalactite(st);
    }

    for (const p of this.pickups) {
      this.drawPickup(p);
    }

    this.drawBossFight();

    this.drawFinishLine();

    this.drawCampaignCelebrators();

    this.drawRouteCheerers();

    this.drawPortal();

    this.drawTwinGhost();

    if (shouldEmitTrail(this.getActiveTrailId())) {
      drawRunnerTrail(ctx, this.trailPoints, this.appearance.color, this.getActiveTrailId(), this.groundY);
    }

    drawAvatarAnimated(
      ctx,
      snapCrisp(this.player.x),
      snapCrisp(this.player.y),
      this.player.w,
      this.player.h,
      this.appearance.shape,
      this.appearance.color,
      this.playerPose
    );

    if ((this.runShieldCharges ?? 0) > 0 || (this.shieldBreakSec ?? 0) > 0 || this.bossShieldHeld) {
      drawRunPlayerShield(
        ctx,
        this.player,
        this.stats.timeSec,
        this.shieldBreakSec ?? 0
      );
    }

    this.drawBankWheelProp();

    if (this.runPenaltyPhase === "surface_pit_drop") {
      const tunnelA = Math.min(
        0.55,
        Math.max(0, (this.player.y - this.groundY + 8) / 72)
      );
      ctx.fillStyle = `rgba(8, 12, 20, ${tunnelA})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.dimensionFlashSec > 0) {
      const flashA = Math.min(0.92, this.dimensionFlashSec * 2.4);
      ctx.fillStyle = `rgba(255,255,255,${flashA})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (this.pitFlashSec > 0) {
      const pitA = Math.min(0.55, this.pitFlashSec * 1.4);
      ctx.fillStyle = `rgba(40,24,16,${pitA})`;
      ctx.fillRect(0, 0, w, h);
    }

    this.drawFireworks();

    if (!this.running && !this.dead && !this.campaignCelebrating) {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(t("runner.jump1"), w / 2, h / 2 - 14);
      ctx.fillText(t("runner.jump2"), w / 2, h / 2 + 8);
    }
  }

  tick(timestamp, lastTimestamp) {
    const dt = lastTimestamp
      ? Math.min(0.034, (timestamp - lastTimestamp) / 1000)
      : 1 / 60;
    if (this.campaignCelebrating) {
      this.updateCelebration(dt);
    } else {
      this.update(dt);
    }
    try {
      this.draw();
    } catch (err) {
      console.error("Runner.draw failed", err);
    }
    return dt;
  }
}
