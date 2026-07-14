import { getColorHex } from "./avatar.js";

export const CONFETTI_TRAIL_COLORS = [
  "#e8c547",
  "#e84393",
  "#59f5da",
  "#c9f06a",
  "#ff8844",
  "#7eb8e8",
];

export const RUNNER_TRAILS = [
  { id: "none", labelKey: "trail.none" },
  {
    id: "runner_color",
    labelKey: "trail.runner_color",
    campaignOnly: true,
    followsRunnerColor: true,
  },
  {
    id: "confetti",
    labelKey: "trail.confetti",
    campaignOnly: true,
  },
  {
    id: "laser_red",
    labelKey: "trail.laser_red",
    campaignOnly: true,
  },
  {
    id: "grass_grow",
    labelKey: "trail.grass_grow",
    campaignOnly: true,
  },
  {
    id: "fire",
    labelKey: "trail.fire",
    campaignOnly: true,
  },
];

const trailIds = new Set(RUNNER_TRAILS.map((trail) => trail.id));

export function isValidTrailId(trailId) {
  return trailIds.has(trailId);
}

export function getTrailById(trailId) {
  return RUNNER_TRAILS.find((trail) => trail.id === trailId) ?? null;
}

export function normalizeUnlockedTrails(state) {
  if (!state) return;
  const raw = state.unlockedTrails;
  if (!Array.isArray(raw)) {
    state.unlockedTrails = [];
    return;
  }
  state.unlockedTrails = [...new Set(raw.filter((id) => isValidTrailId(id) && id !== "none"))];
}

export function isTrailUnlocked(state, trailId) {
  if (!isValidTrailId(trailId) || trailId === "none") return true;
  normalizeUnlockedTrails(state);
  return state.unlockedTrails.includes(trailId);
}

export function normalizeRunnerTrail(state) {
  if (!state) return;
  normalizeUnlockedTrails(state);
  const id = typeof state.runnerTrail === "string" ? state.runnerTrail : "none";
  state.runnerTrail = isValidTrailId(id) ? id : "none";
  if (!isTrailUnlocked(state, state.runnerTrail)) {
    state.runnerTrail = "none";
  }
}

export function shouldEmitTrail(trailId) {
  return trailId && trailId !== "none";
}

function hexToRgba(hex, alpha) {
  const h = String(hex || "#e8c547").replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getTrailPreviewClass(trailId) {
  if (trailId === "none") return "trail-preview--none";
  if (trailId === "confetti") return "trail-preview--confetti";
  if (trailId === "laser_red") return "trail-preview--laser";
  if (trailId === "grass_grow") return "trail-preview--grass";
  if (trailId === "fire") return "trail-preview--fire";
  return "trail-preview--glow";
}

const CONFETTI_PREVIEW_PIECES = [
  { x: 1.5, y: 8.2, w: 4, h: 2.4, r: -22, fill: CONFETTI_TRAIL_COLORS[0], opacity: 0.52 },
  { x: 7.5, y: 4.8, w: 3.2, h: 2, r: 34, fill: CONFETTI_TRAIL_COLORS[1], opacity: 0.62 },
  { x: 12.5, y: 9.1, w: 3.8, h: 2.3, r: -12, fill: CONFETTI_TRAIL_COLORS[2], opacity: 0.7 },
  { x: 18, y: 5.2, w: 3.4, h: 2.1, r: 48, fill: CONFETTI_TRAIL_COLORS[3], opacity: 0.78 },
  { x: 23.5, y: 8.5, w: 4.2, h: 2.5, r: -36, fill: CONFETTI_TRAIL_COLORS[4], opacity: 0.86 },
  { x: 29, y: 4.5, w: 3.5, h: 2, r: 18, fill: CONFETTI_TRAIL_COLORS[5], opacity: 0.92 },
  { x: 34.5, y: 9, w: 3.2, h: 2.2, r: -44, fill: CONFETTI_TRAIL_COLORS[1], opacity: 0.96 },
  { x: 38, y: 5.8, w: 3, h: 2, r: 28, fill: CONFETTI_TRAIL_COLORS[0], opacity: 1 },
];

/** Aperçu SVG — petits rectangles colorés comme la traînée en jeu. */
export function confettiTrailPreviewSvg(large = false) {
  const rects = CONFETTI_PREVIEW_PIECES.map((p) => {
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="0.35" fill="${p.fill}" opacity="${p.opacity}" transform="rotate(${p.r} ${cx} ${cy})"/>`;
  }).join("");
  const largeClass = large ? " trail-preview-svg--large" : "";
  return `<svg class="trail-preview-svg trail-preview-svg--confetti${largeClass}" viewBox="0 0 42 14" aria-hidden="true">${rects}</svg>`;
}

export function laserRedTrailPreviewSvg(large = false) {
  const largeClass = large ? " trail-preview-svg--large" : "";
  return `<svg class="trail-preview-svg trail-preview-svg--laser${largeClass}" viewBox="0 0 42 14" aria-hidden="true">
    <rect x="2" y="6" width="34" height="3" rx="1" fill="#ff2840" opacity="0.88"/>
    <rect x="4" y="6.8" width="28" height="1.2" rx="0.5" fill="#fff4a0" opacity="0.95"/>
    <circle cx="36" cy="7.5" r="2.2" fill="#ff5878" opacity="0.92"/>
  </svg>`;
}

export function grassGrowTrailPreviewSvg(large = false) {
  const largeClass = large ? " trail-preview-svg--large" : "";
  return `<svg class="trail-preview-svg trail-preview-svg--grass${largeClass}" viewBox="0 0 42 14" aria-hidden="true">
    <rect x="0" y="11" width="42" height="3" rx="0.5" fill="#5a8a40" opacity="0.55"/>
    <path d="M6 11 Q6.5 7 7 4" stroke="#4a9038" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M10 11 Q10.5 6.5 11.5 3" stroke="#62a842" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M14 11 Q14.5 8 15 5.5" stroke="#4a9038" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M20 11 Q20.5 6 21.5 2.5" stroke="#72b84a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M26 11 Q26.5 7.5 27 4.5" stroke="#62a842" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M32 11 Q32.5 5.5 33.5 2" stroke="#7ac050" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M36 11 Q36.5 8 37 6" stroke="#4a9038" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function fireTrailPreviewSvg(large = false) {
  const largeClass = large ? " trail-preview-svg--large" : "";
  return `<svg class="trail-preview-svg trail-preview-svg--fire${largeClass}" viewBox="0 0 42 14" aria-hidden="true">
    <rect x="2" y="5.5" width="32" height="4" rx="1.2" fill="#ff5a18" opacity="0.75"/>
    <rect x="5" y="6.2" width="22" height="2" rx="0.6" fill="#ffe878" opacity="0.9"/>
    <circle cx="35" cy="7.5" r="2.4" fill="#ff8844" opacity="0.95"/>
    <circle cx="30" cy="8" r="1.4" fill="#fff0a0" opacity="0.85"/>
  </svg>`;
}

export function trailPreviewInnerHtml(trailId, previewColor = "#e8c547") {
  if (trailId === "confetti") {
    return confettiTrailPreviewSvg(false);
  }
  if (trailId === "laser_red") {
    return laserRedTrailPreviewSvg(false);
  }
  if (trailId === "grass_grow") {
    return grassGrowTrailPreviewSvg(false);
  }
  if (trailId === "fire") {
    return fireTrailPreviewSvg(false);
  }
  const previewClass = getTrailPreviewClass(trailId);
  const style =
    trailId !== "none" ? ` style="--trail-color:${previewColor}"` : "";
  return `<span class="trail-preview ${previewClass}"${style} aria-hidden="true"></span>`;
}

function drawConfettiTrail(ctx, points) {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  for (let i = 0; i < n; i += 1) {
    const p = sorted[i];
    const t = (i + 1) / n;
    const alpha = 0.42 + t * 0.4;
    for (let j = 0; j < 2; j += 1) {
      const color = CONFETTI_TRAIL_COLORS[(i + j) % CONFETTI_TRAIL_COLORS.length];
      const ox = ((i * 7 + j * 13) % 11) - 5;
      const oy = ((i * 5 + j * 9) % 9) - 4;
      const w = 2.5 + (j % 2) * 1.2;
      const h = 2 + (i % 2);
      ctx.save();
      ctx.translate(p.x + ox, p.y + oy);
      ctx.rotate(((i + j) % 6) * 0.42);
      ctx.fillStyle = hexToRgba(color, alpha);
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }
}

function drawLaserRedTrail(ctx, points) {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  for (let i = 0; i < n; i += 1) {
    const p = sorted[i];
    const t = (i + 1) / n;
    const alpha = 0.38 + t * 0.5;
    const w = 9 + t * 18;
    const h = 2.5 + t * 2.5;
    ctx.save();
    ctx.shadowColor = "rgba(255, 60, 90, 0.85)";
    ctx.shadowBlur = 5 + t * 5;
    ctx.fillStyle = `rgba(255, 40, 64, ${alpha})`;
    ctx.fillRect(p.x - w, p.y - h / 2, w, h);
    ctx.fillStyle = `rgba(255, 240, 160, ${alpha * 0.9})`;
    ctx.fillRect(p.x - w, p.y - h * 0.22, w, Math.max(1, h * 0.32));
    ctx.restore();
  }
}

function drawGrassGrowTrail(ctx, points, groundY) {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  for (let i = 0; i < n; i += 1) {
    const p = sorted[i];
    const t = (i + 1) / n;
    const gy = groundY != null ? groundY - 1 : p.y;
    const alpha = 0.42 + t * 0.52;
    const bladeCount = 3 + (i % 2);
    for (let b = 0; b < bladeCount; b += 1) {
      const bx = p.x + (b - (bladeCount - 1) / 2) * 5;
      const h = 5 + t * 14 + (b % 2) * 3;
      const lean = (b - 1) * 2.5;
      const green = b % 2 === 0 ? "#4a9038" : "#62a842";
      ctx.strokeStyle = `rgba(${parseInt(green.slice(1, 3), 16)},${parseInt(green.slice(3, 5), 16)},${parseInt(green.slice(5, 7), 16)},${alpha})`;
      ctx.lineWidth = 1.2 + t * 0.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx, gy);
      ctx.quadraticCurveTo(bx + lean * 0.4, gy - h * 0.55, bx + lean, gy - h);
      ctx.stroke();
    }
  }
}

function drawFireTrail(ctx, points) {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  for (let i = 0; i < n; i += 1) {
    const p = sorted[i];
    const t = (i + 1) / n;
    const alpha = 0.34 + t * 0.52;
    const w = 8 + t * 16;
    const h = 3 + t * 5;
    ctx.save();
    ctx.shadowColor = "rgba(255, 100, 24, 0.8)";
    ctx.shadowBlur = 4 + t * 6;
    ctx.fillStyle = `rgba(255, 90, 24, ${alpha})`;
    ctx.fillRect(p.x - w, p.y - h / 2, w, h);
    ctx.fillStyle = `rgba(255, 232, 120, ${alpha * 0.88})`;
    ctx.fillRect(p.x - w * 0.82, p.y - h * 0.28, w * 0.72, Math.max(1, h * 0.38));
    ctx.restore();
    if (i % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = "#ffcc44";
      ctx.beginPath();
      ctx.arc(p.x - w * 0.35, p.y - h * 0.55, 1.8 + t * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/** Traînée derrière le coureur (couleur du coureur ou confettis). */
export function drawRunnerTrail(ctx, points, colorId, trailId = "runner_color", groundY = null) {
  if (!points?.length) return;
  if (trailId === "confetti") {
    drawConfettiTrail(ctx, points);
    return;
  }
  if (trailId === "laser_red") {
    drawLaserRedTrail(ctx, points);
    return;
  }
  if (trailId === "grass_grow") {
    drawGrassGrowTrail(ctx, points, groundY);
    return;
  }
  if (trailId === "fire") {
    drawFireTrail(ctx, points);
    return;
  }
  const hex = getColorHex(colorId || "gold");
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const n = sorted.length;
  for (let i = 0; i < n; i += 1) {
    const t = (i + 1) / n;
    const alpha = 0.08 + t * 0.28;
    const radius = 3 + t * 9;
    const p = sorted[i];
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(hex, alpha);
    ctx.fill();
  }
  if (n >= 2) {
    ctx.beginPath();
    ctx.moveTo(sorted[0].x, sorted[0].y);
    for (let i = 1; i < n; i += 1) {
      ctx.lineTo(sorted[i].x, sorted[i].y);
    }
    ctx.strokeStyle = hexToRgba(hex, 0.16);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}
