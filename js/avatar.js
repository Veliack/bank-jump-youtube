export const AVATAR_SHAPES = [
  { id: "circle", label: "Rond" },
  { id: "square", label: "Carré" },
  { id: "triangle", label: "Triangle" },
  { id: "diamond", label: "Losange" },
  { id: "pentagon", label: "Pentagone" },
  { id: "hexagon", label: "Hexagone" },
  { id: "octagon", label: "Octogone" },
  { id: "heart", label: "Cœur" },
  { id: "cross", label: "Croix" },
  { id: "arrow", label: "Flèche" },
  { id: "shield", label: "Bouclier" },
  { id: "drop", label: "Goutte" },
];

export const PREMIUM_AVATAR_SHAPES = [
  { id: "square_crown", label: "Carré couronne", base: "square", campaignOnly: true },
  { id: "square_house", label: "Carré maison", base: "square", campaignOnly: true },
  { id: "square_star", label: "Carré étoile", base: "square", campaignOnly: true },
  { id: "circle_hat", label: "Rond chapeau", base: "circle", campaignOnly: true },
  { id: "triangle_coin", label: "Triangle pièce", base: "triangle", campaignOnly: true },
  { id: "circle_glasses", label: "Rond lunettes", base: "circle", campaignOnly: true },
  { id: "circle_ufo", label: "Ovni", base: "circle", campaignOnly: true },
  { id: "circle_cloud", label: "Nuage", base: "circle", campaignOnly: true },
  { id: "diamond_pin", label: "Losange pin", base: "diamond", campaignOnly: true },
  { id: "shield_wings", label: "Bouclier ailes", base: "shield", milestoneOnly: true },
  { id: "shield_sword", label: "Bouclier épée", base: "shield", campaignOnly: true },
];

const shapeIds = new Set(AVATAR_SHAPES.map((s) => s.id));
const premiumShapeIds = new Set(PREMIUM_AVATAR_SHAPES.map((s) => s.id));
const allShapeIds = new Set([...shapeIds, ...premiumShapeIds]);
const premiumShapeMap = Object.fromEntries(
  PREMIUM_AVATAR_SHAPES.map((shape) => [shape.id, shape])
);
export const AVATAR_COLORS = [
  { id: "gold", hex: "#e8c547", label: "Or" },
  { id: "crimson", hex: "#c0392b", label: "Rouge" },
  { id: "azure", hex: "#2980b9", label: "Bleu" },
  { id: "emerald", hex: "#27ae60", label: "Vert" },
  { id: "violet", hex: "#8e44ad", label: "Violet" },
  { id: "amber", hex: "#d35400", label: "Ambre" },
  { id: "silver", hex: "#bdc3c7", label: "Argent" },
  { id: "teal", hex: "#1abc9c", label: "Turquoise", campaignOnly: true },
  { id: "rose", hex: "#e84393", label: "Rose", campaignOnly: true },
  { id: "white", hex: "#f5f6f8", label: "Blanc", campaignOnly: true },
  { id: "black", hex: "#141418", label: "Noir", campaignOnly: true },
];

export function isCampaignAvatarColor(colorId) {
  return AVATAR_COLORS.some((color) => color.id === colorId && color.campaignOnly);
}

const colorMap = Object.fromEntries(AVATAR_COLORS.map((c) => [c.id, c.hex]));

export function isPremiumAvatarShape(shapeId) {
  return premiumShapeIds.has(shapeId);
}

export function getAvatarBaseShape(shapeId) {
  return premiumShapeMap[shapeId]?.base ?? shapeId;
}

export function getColorHex(colorId) {
  return colorMap[colorId] ?? AVATAR_COLORS[0].hex;
}

export function hasProfile(state) {
  return Boolean(
    state?.playerName &&
      allShapeIds.has(state.avatarShape) &&
      colorMap[state.avatarColor]
  );
}

export function sanitizePlayerName(raw) {
  let name = String(raw ?? "")
    .trim()
    .replace(/[<>"'`\\]/g, "")
    .replace(/\s+/g, " ");
  if (name.length > 12) name = name.slice(0, 12);
  return name;
}

export function isValidPlayerName(name) {
  const n = sanitizePlayerName(name);
  return n.length >= 2;
}

export function normalizeProfile(state) {
  if (!state) return;
  if (state.playerName) {
    state.playerName = sanitizePlayerName(state.playerName);
  }
  if (!allShapeIds.has(state.avatarShape)) {
    state.avatarShape = AVATAR_SHAPES[0].id;
  }
  if (!colorMap[state.avatarColor]) {
    state.avatarColor = AVATAR_COLORS[0].id;
  }
}

export function avatarHtml(shapeId, colorId, sizeClass = "") {
  const hex = getColorHex(colorId);
  const shape = allShapeIds.has(shapeId) ? shapeId : AVATAR_SHAPES[0].id;
  return `<span class="avatar avatar--${shape} ${sizeClass}" style="--avatar-fill:${hex}" aria-hidden="true"></span>`;
}

function snapCrisp(v) {
  return Math.round(v * 2) / 2;
}

function drawShapeAccessory(ctx, x, y, w, h, shapeId) {
  const cx = snapCrisp(x + w / 2);
  const lw = 1;
  const stroke = "rgba(26, 20, 16, 0.45)";

  if (shapeId === "square_star") {
    const starCy = y + h * 0.52;
    const outerR = Math.min(w, h) * 0.28;
    const innerR = outerR * 0.42;
    ctx.fillStyle = "#e8c547";
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = starCy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    return;
  }

  if (shapeId === "square_crown") {
    const crownW = w * 0.62;
    const crownH = h * 0.3;
    const crownBaseY = y;
    const left = cx - crownW / 2;
    ctx.fillStyle = "#e8c547";
    ctx.beginPath();
    ctx.moveTo(left, crownBaseY);
    ctx.lineTo(left + crownW, crownBaseY);
    ctx.lineTo(left + crownW, crownBaseY - crownH * 0.38);
    ctx.lineTo(left + crownW * 0.84, crownBaseY - crownH);
    ctx.lineTo(left + crownW * 0.64, crownBaseY - crownH * 0.58);
    ctx.lineTo(cx, crownBaseY - crownH * 0.82);
    ctx.lineTo(left + crownW * 0.36, crownBaseY - crownH * 0.58);
    ctx.lineTo(left + crownW * 0.16, crownBaseY - crownH);
    ctx.lineTo(left, crownBaseY - crownH * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    return;
  }

  if (shapeId === "square_house") {
    const roofW = w * 0.78;
    const roofH = h * 0.3;
    const roofBaseY = y;
    const left = cx - roofW / 2;
    ctx.fillStyle = "#b84848";
    ctx.beginPath();
    ctx.moveTo(cx, roofBaseY - roofH);
    ctx.lineTo(left + roofW, roofBaseY);
    ctx.lineTo(left, roofBaseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    const doorW = w * 0.22;
    const doorH = h * 0.22;
    const doorX = cx - doorW / 2;
    const doorY = y + h * 0.62;
    ctx.fillStyle = "#5a3d28";
    ctx.fillRect(Math.round(doorX), Math.round(doorY), Math.round(doorW), Math.round(doorH));
    ctx.strokeRect(Math.round(doorX), Math.round(doorY), Math.round(doorW), Math.round(doorH));
    return;
  }

  if (shapeId === "circle_hat") {
    const brimW = w * 0.96;
    const brimH = h * 0.09;
    const brimY = y + h * 0.16;
    const topW = w * 0.5;
    const topH = h * 0.2;
    const topY = brimY - topH + brimH * 0.35;
    ctx.fillStyle = "#3d3028";
    ctx.fillRect(Math.round(cx - brimW / 2), Math.round(brimY), Math.round(brimW), Math.round(brimH));
    ctx.fillRect(Math.round(cx - topW / 2), Math.round(topY), Math.round(topW), Math.round(topH));
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeRect(cx - brimW / 2, brimY, brimW, brimH);
    ctx.strokeRect(cx - topW / 2, topY, topW, topH);
    return;
  }

  if (shapeId === "triangle_coin") {
    const coinR = Math.min(w, h) * 0.17;
    const coinY = y + h * 0.2;
    ctx.fillStyle = "#bdc3c7";
    ctx.beginPath();
    ctx.arc(cx, coinY, coinR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.strokeStyle = "rgba(90, 80, 60, 0.55)";
    ctx.lineWidth = Math.max(1, lw * 0.8);
    ctx.beginPath();
    ctx.arc(cx, coinY, coinR * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  if (shapeId === "circle_glasses") {
    const cyGlasses = y + h * 0.48;
    const r = Math.min(w, h) * 0.16;
    const lx = cx - w * 0.2;
    const rx = cx + w * 0.2;
    ctx.strokeStyle = "#3a312a";
    ctx.lineWidth = Math.max(1, lw * 1.1);
    ctx.beginPath();
    ctx.arc(lx, cyGlasses, r, 0, Math.PI * 2);
    ctx.arc(rx, cyGlasses, r, 0, Math.PI * 2);
    ctx.moveTo(lx + r, cyGlasses);
    ctx.lineTo(rx - r, cyGlasses);
    ctx.stroke();
    return;
  }

  if (shapeId === "diamond_pin") {
    const pinY = y + h * 0.23;
    ctx.fillStyle = "#e8c547";
    ctx.beginPath();
    ctx.moveTo(cx, pinY - h * 0.09);
    ctx.lineTo(cx + w * 0.08, pinY);
    ctx.lineTo(cx, pinY + h * 0.09);
    ctx.lineTo(cx - w * 0.08, pinY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
    return;
  }

  if (shapeId === "shield_sword") {
    const bladeTop = y + h * 0.06;
    const bladeBottom = y + h * 0.78;
    const shoulderY = y + h * 0.2;
    const bladeOuter = w * 0.13;
    const bladeInner = w * 0.045;
    const guardY = y + h * 0.53;
    const guardW = w * 0.38;
    const guardH = h * 0.08;
    const gripW = w * 0.08;
    const gripTop = guardY + guardH * 0.2;
    const pommelR = w * 0.055;

    // Blade.
    ctx.fillStyle = "rgba(214, 222, 232, 0.98)";
    ctx.beginPath();
    ctx.moveTo(cx, bladeTop);
    ctx.lineTo(cx + bladeOuter, shoulderY);
    ctx.lineTo(cx + bladeInner, bladeBottom);
    ctx.lineTo(cx - bladeInner, bladeBottom);
    ctx.lineTo(cx - bladeOuter, shoulderY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
    ctx.lineWidth = lw;
    ctx.stroke();

    // Center groove.
    ctx.strokeStyle = "rgba(130, 142, 156, 0.72)";
    ctx.lineWidth = Math.max(1, w * 0.02);
    ctx.beginPath();
    ctx.moveTo(cx, bladeTop + h * 0.1);
    ctx.lineTo(cx, bladeBottom - h * 0.05);
    ctx.stroke();

    // Guard + grip + pommel.
    ctx.fillStyle = "#a7884f";
    ctx.fillRect(cx - guardW / 2, guardY, guardW, guardH);
    ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
    ctx.lineWidth = lw;
    ctx.strokeRect(cx - guardW / 2, guardY, guardW, guardH);

    ctx.fillStyle = "#6d4b2a";
    ctx.fillRect(cx - gripW / 2, gripTop, gripW, h * 0.2);
    ctx.strokeRect(cx - gripW / 2, gripTop, gripW, h * 0.2);

    ctx.fillStyle = "#b89658";
    ctx.beginPath();
    ctx.arc(cx, gripTop + h * 0.22, pommelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (shapeId === "shield_wings") {
    const wingY = y + h * 0.52;
    const wingOut = w * 0.5;
    const wingIn = w * 0.06;
    const wingUp = h * 0.18;
    const wingDown = h * 0.16;
    ctx.fillStyle = "rgba(232, 197, 71, 0.94)";
    ctx.beginPath();
    ctx.moveTo(cx - wingIn, wingY - h * 0.06);
    ctx.lineTo(cx - wingOut, wingY - wingUp);
    ctx.lineTo(cx - wingOut * 0.94, wingY + wingDown);
    ctx.lineTo(cx - wingIn * 0.7, wingY + h * 0.02);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + wingIn, wingY - h * 0.06);
    ctx.lineTo(cx + wingOut, wingY - wingUp);
    ctx.lineTo(cx + wingOut * 0.94, wingY + wingDown);
    ctx.lineTo(cx + wingIn * 0.7, wingY + h * 0.02);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(cx - wingIn, wingY - h * 0.06);
    ctx.lineTo(cx - wingOut, wingY - wingUp);
    ctx.lineTo(cx - wingOut * 0.94, wingY + wingDown);
    ctx.lineTo(cx - wingIn * 0.7, wingY + h * 0.02);
    ctx.closePath();
    ctx.moveTo(cx + wingIn, wingY - h * 0.06);
    ctx.lineTo(cx + wingOut, wingY - wingUp);
    ctx.lineTo(cx + wingOut * 0.94, wingY + wingDown);
    ctx.lineTo(cx + wingIn * 0.7, wingY + h * 0.02);
    ctx.closePath();
    ctx.stroke();
    return;
  }
}

function drawCloudEmblem(ctx, x, y, w, h, options = {}) {
  const { forRun = false } = options;
  const puffs = [
    [-32, 2, 15, "rgba(255, 255, 255, 0.95)"],
    [-10, -5, 17, "rgba(255, 255, 255, 0.96)"],
    [12, -3, 19, "rgba(255, 255, 255, 0.97)"],
    [34, 3, 14, "rgba(255, 255, 255, 0.94)"],
    [6, 7, 13, "rgba(244, 248, 255, 0.92)"],
  ];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [ox, oy, r] of puffs) {
    minX = Math.min(minX, ox - r);
    maxX = Math.max(maxX, ox + r);
    minY = Math.min(minY, oy - r);
    maxY = Math.max(maxY, oy + r);
  }

  const cloudW = maxX - minX;
  const cloudH = maxY - minY;
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const pad = 0.12;
  const scale = forRun
    ? w / 52
    : Math.min((w * (1 - 2 * pad)) / cloudW, (h * (1 - 2 * pad)) / cloudH);
  const cx = snapCrisp(x + w / 2);
  const cy = snapCrisp(y + h / 2);

  for (const [ox, oy, r, fill] of puffs) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(
      cx + (ox - centerX) * scale,
      cy + (oy - centerY) * scale,
      r * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function drawUfoEmblem(ctx, x, y, w, h, colorHex, stroke = true) {
  const cx = snapCrisp(x + w / 2);
  const rimY = y + h * 0.58;
  const bodyRx = w * 0.46;
  const bodyRy = h * 0.22;

  ctx.fillStyle = colorHex;
  ctx.beginPath();
  ctx.ellipse(cx, rimY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(210, 235, 255, 0.78)";
  ctx.beginPath();
  ctx.ellipse(cx, rimY - h * 0.12, w * 0.18, h * 0.2, 0, Math.PI, 0);
  ctx.fill();

  const lights = 4;
  for (let i = 0; i < lights; i += 1) {
    const lx = cx + bodyRx * (-0.58 + (i / (lights - 1)) * 1.16);
    ctx.fillStyle = i % 2 === 0 ? "#ffe066" : "#ff8866";
    ctx.beginPath();
    ctx.arc(lx, rimY + bodyRy * 0.12, Math.max(1.2, w * 0.042), 0, Math.PI * 2);
    ctx.fill();
  }

  if (stroke) {
    ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, rimY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawDiamondPinEmblem(ctx, x, y, w, h, stroke = true) {
  const cx = x + w / 2;
  const top = y + 1;
  const right = x + w - 1;
  const bottom = y + h - 1;
  const left = x + 1;
  const midY = y + h * 0.45;

  // Base diamond.
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(right, midY);
  ctx.lineTo(cx, bottom);
  ctx.lineTo(left, midY);
  ctx.closePath();
  ctx.fillStyle = "#3194d8";
  ctx.fill();

  // Dark top cap.
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(right, midY);
  ctx.lineTo(left, midY);
  ctx.closePath();
  ctx.fillStyle = "#2f628f";
  ctx.fill();

  // Gold chevron.
  const chevronTop = y + h * 0.18;
  const chevronMid = y + h * 0.42;
  const chevronInner = y + h * 0.58;
  ctx.beginPath();
  ctx.moveTo(cx, chevronTop);
  ctx.lineTo(x + w * 0.8, chevronMid);
  ctx.lineTo(x + w * 0.67, chevronInner);
  ctx.lineTo(cx, y + h * 0.36);
  ctx.lineTo(x + w * 0.33, chevronInner);
  ctx.lineTo(x + w * 0.2, chevronMid);
  ctx.closePath();
  ctx.fillStyle = "#e4c74e";
  ctx.fill();

  // Dark bottom wings.
  ctx.beginPath();
  ctx.moveTo(left, y + h * 0.68);
  ctx.lineTo(cx, y + h * 0.68);
  ctx.lineTo(x + w * 0.27, bottom);
  ctx.closePath();
  ctx.fillStyle = "#3b3328";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(right, y + h * 0.68);
  ctx.lineTo(cx, y + h * 0.68);
  ctx.lineTo(x + w * 0.73, bottom);
  ctx.closePath();
  ctx.fill();

  if (stroke) {
    ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(right, midY);
    ctx.lineTo(cx, bottom);
    ctx.lineTo(left, midY);
    ctx.closePath();
    ctx.stroke();
  }
}

export function traceShapePath(ctx, x, y, w, h, shape) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) / 2;
  ctx.beginPath();

  switch (shape) {
    case "square":
      ctx.rect(x + 1, y + 1, w - 2, h - 2);
      break;
    case "triangle":
      ctx.moveTo(cx, y + 2);
      ctx.lineTo(x + w - 2, y + h - 2);
      ctx.lineTo(x + 2, y + h - 2);
      ctx.closePath();
      break;
    case "diamond":
      ctx.moveTo(cx, y + 2);
      ctx.lineTo(x + w - 2, cy);
      ctx.lineTo(cx, y + h - 2);
      ctx.lineTo(x + 2, cy);
      ctx.closePath();
      break;
    case "pentagon": {
      for (let i = 0; i < 5; i++) {
        const a = ((Math.PI * 2) / 5) * i - Math.PI / 2;
        const px = cx + r * 0.92 * Math.cos(a);
        const py = cy + r * 0.92 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case "hexagon": {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + r * 0.92 * Math.cos(a);
        const py = cy + r * 0.92 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case "octagon": {
      for (let i = 0; i < 8; i++) {
        const a = ((Math.PI * 2) / 8) * i - Math.PI / 8;
        const px = cx + r * 0.9 * Math.cos(a);
        const py = cy + r * 0.9 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case "star": {
      const outer = r * 0.95;
      const inner = r * 0.42;
      for (let i = 0; i < 10; i++) {
        const rad = (Math.PI / 5) * i - Math.PI / 2;
        const dist = i % 2 === 0 ? outer : inner;
        const px = cx + Math.cos(rad) * dist;
        const py = cy + Math.sin(rad) * dist;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case "heart": {
      const top = y + h * 0.28;
      const bottom = y + h - 2;
      ctx.moveTo(cx, bottom);
      ctx.bezierCurveTo(x - w * 0.1, y + h * 0.55, x + 2, top, cx, top + h * 0.12);
      ctx.bezierCurveTo(x + w - 2, top, x + w * 1.1, y + h * 0.55, cx, bottom);
      ctx.closePath();
      break;
    }
    case "cross": {
      const arm = Math.min(w, h) * 0.34;
      ctx.moveTo(cx - arm / 2, y + 2);
      ctx.lineTo(cx + arm / 2, y + 2);
      ctx.lineTo(cx + arm / 2, cy - arm / 2);
      ctx.lineTo(x + w - 2, cy - arm / 2);
      ctx.lineTo(x + w - 2, cy + arm / 2);
      ctx.lineTo(cx + arm / 2, cy + arm / 2);
      ctx.lineTo(cx + arm / 2, y + h - 2);
      ctx.lineTo(cx - arm / 2, y + h - 2);
      ctx.lineTo(cx - arm / 2, cy + arm / 2);
      ctx.lineTo(x + 2, cy + arm / 2);
      ctx.lineTo(x + 2, cy - arm / 2);
      ctx.lineTo(cx - arm / 2, cy - arm / 2);
      ctx.closePath();
      break;
    }
    case "arrow": {
      ctx.moveTo(cx, y + 2);
      ctx.lineTo(x + w - 2, y + h * 0.58);
      ctx.lineTo(cx + w * 0.22, y + h * 0.58);
      ctx.lineTo(cx + w * 0.22, y + h - 2);
      ctx.lineTo(cx - w * 0.22, y + h - 2);
      ctx.lineTo(cx - w * 0.22, y + h * 0.58);
      ctx.lineTo(x + 2, y + h * 0.58);
      ctx.closePath();
      break;
    }
    case "shield": {
      ctx.moveTo(cx, y + 2);
      ctx.lineTo(x + w - 2, y + h * 0.22);
      ctx.quadraticCurveTo(x + w - 2, y + h * 0.72, cx, y + h - 2);
      ctx.quadraticCurveTo(x + 2, y + h * 0.72, x + 2, y + h * 0.22);
      ctx.closePath();
      break;
    }
    case "drop": {
      ctx.moveTo(cx, y + 2);
      ctx.bezierCurveTo(x + w - 2, y + h * 0.2, x + w - 2, cy, cx, y + h - 2);
      ctx.bezierCurveTo(x + 2, cy, x + 2, y + h * 0.2, cx, y + 2);
      ctx.closePath();
      break;
    }
    default:
      ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  }
}

/** Dessine une forme remplie (coureur, obstacles, etc.). */
export function drawShape(ctx, x, y, w, h, shapeId, colorHex, stroke = true) {
  const bx = snapCrisp(x);
  const by = snapCrisp(y);
  const bw = Math.round(w);
  const bh = Math.round(h);
  if (shapeId === "diamond_pin") {
    drawDiamondPinEmblem(ctx, bx, by, bw, bh, stroke);
    return;
  }
  if (shapeId === "circle_ufo") {
    drawUfoEmblem(ctx, bx, by, bw, bh, colorHex, stroke);
    return;
  }
  if (shapeId === "circle_cloud") {
    drawCloudEmblem(ctx, bx, by, bw, bh, { forRun: true });
    return;
  }
  const baseShape = getAvatarBaseShape(shapeId);
  const shape = allShapeIds.has(shapeId) ? baseShape : "circle";
  ctx.imageSmoothingEnabled = false;
  traceShapePath(ctx, bx, by, bw, bh, shape);
  ctx.fillStyle = colorHex;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = "rgba(26, 20, 16, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (isPremiumAvatarShape(shapeId)) {
    drawShapeAccessory(ctx, bx, by, bw, bh, shapeId);
  }
}

/** Dessine le pion du coureur (forme + couleur du profil). */
export function drawAvatar(ctx, x, y, w, h, shapeId, colorId) {
  drawShape(ctx, x, y, w, h, shapeId, getColorHex(colorId));
}

const PREVIEW_MAX_DPR = 4;

/** Aperçu net (courses, résultats) — buffer HiDPI + rendu pixel art. */
export function renderShapePreviewCanvas(canvas, shapeId, colorId, displaySize = 40) {
  if (!canvas) return;
  const size = Math.max(16, Math.round(displaySize));
  const dpr = Math.min(PREVIEW_MAX_DPR, Math.max(1, window.devicePixelRatio || 1));
  const buffer = Math.round(size * dpr);

  canvas.width = buffer;
  canvas.height = buffer;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, buffer, buffer);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = "low";

  const pad = Math.max(2, Math.round(size * 0.08));
  drawAvatar(ctx, pad, pad, size - pad * 2, size - pad * 2, shapeId, colorId);
}

/**
 * Dessine l'avatar avec rotation / décalage (animation de saut).
 * pose: { rot, offX, offY, scaleX, scaleY }
 */
export function drawAvatarAnimated(ctx, x, y, w, h, shapeId, colorId, pose = {}) {
  const {
    rot = 0,
    offX = 0,
    offY = 0,
    scaleX = 1,
    scaleY = 1,
  } = pose;
  const cx = snapCrisp(x + w / 2 + offX);
  const cy = snapCrisp(y + h / 2 + offY);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = "low";
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  drawAvatar(ctx, -w / 2, -h / 2, w, h, shapeId, colorId);
  ctx.restore();
}
