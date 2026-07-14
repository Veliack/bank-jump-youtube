/** Roue de la banque — effets possibles pour une run (bonus / malus entrelacés). */

export const BANK_WHEEL_EFFECTS = [
  { id: "bonus_score_50", kind: "bonus" },
  { id: "malus_faster_start", kind: "malus" },
  { id: "bonus_score_30", kind: "bonus" },
  { id: "malus_no_pickups", kind: "malus" },
  { id: "bonus_more_pickups", kind: "bonus" },
  { id: "malus_no_platforms", kind: "malus" },
  { id: "bonus_more_portals", kind: "bonus" },
  { id: "malus_more_pits", kind: "malus" },
  { id: "bonus_no_pits", kind: "bonus" },
  { id: "malus_score_penalty_100", kind: "malus" },
  { id: "bonus_speed_cap_8", kind: "bonus" },
  { id: "malus_score_every_100", kind: "malus" },
];

export const COURSE_38_BANK_WHEEL_EFFECTS = [
  { id: "malus_course38_long", kind: "malus" },
  { id: "malus_course38_more_obstacles", kind: "malus" },
  { id: "malus_course38_more_pits", kind: "malus" },
];

let activeBankWheelEffects = null;

const SEGMENT_COLORS = {
  bonus: ["#5a9a32", "#4a8528", "#6aad3d", "#527a30", "#3d6f22", "#629428"],
  malus: ["#b84848", "#9b3a3a", "#c45a5a", "#a84848", "#7a2e2e", "#8f4040"],
};

/** Coche (bonus) / croix (malus) — icônes simples sur chaque part. */
const BANK_WHEEL_ICON_SVG = {
  bonus: `<path class="bank-wheel-mark bank-wheel-mark--ok" d="M-7.5 -0.5 L-2.5 5.5 L7.5 -6.5" fill="none" stroke="#b8f0a0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  malus: `<path class="bank-wheel-mark bank-wheel-mark--ko" d="M-6.5 -6.5 L6.5 6.5 M6.5 -6.5 L-6.5 6.5" fill="none" stroke="#6b1818" stroke-width="3" stroke-linecap="round"/>`,
};

function wedgePath(cx, cy, r, startDeg, endDeg) {
  const rad = (d) => ((d - 90) * Math.PI) / 180;
  const x0 = cx + r * Math.cos(rad(startDeg));
  const y0 = cy + r * Math.sin(rad(startDeg));
  const x1 = cx + r * Math.cos(rad(endDeg));
  const y1 = cy + r * Math.sin(rad(endDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

function iconTransform(cx, cy, r, midDeg) {
  const rad = ((midDeg - 90) * Math.PI) / 180;
  const ix = cx + r * Math.cos(rad);
  const iy = cy + r * Math.sin(rad);
  return `translate(${ix.toFixed(2)} ${iy.toFixed(2)}) rotate(${midDeg.toFixed(2)})`;
}

export function setActiveBankWheelEffects(effects) {
  activeBankWheelEffects = effects?.length ? effects : null;
}

export function resetActiveBankWheelEffects() {
  activeBankWheelEffects = null;
}

export function getActiveBankWheelEffects() {
  return activeBankWheelEffects ?? BANK_WHEEL_EFFECTS;
}

export function buildBankWheelSpinnerMarkup(effects = getActiveBankWheelEffects()) {
  const cx = 100;
  const cy = 100;
  const outerR = 92;
  const n = effects.length;
  const step = 360 / n;
  let bonusIdx = 0;
  let malusIdx = 0;

  const segments = effects.map((effect, i) => {
    const start = i * step;
    const end = (i + 1) * step;
    const mid = start + step / 2;
    const palette = SEGMENT_COLORS[effect.kind];
    const fill =
      effect.kind === "bonus"
        ? palette[bonusIdx++ % palette.length]
        : palette[malusIdx++ % palette.length];
    const path = wedgePath(cx, cy, outerR, start, end);
    const icon = BANK_WHEEL_ICON_SVG[effect.kind] ?? "";
    const tf = iconTransform(cx, cy, outerR * 0.58, mid);
    return `<g class="bank-wheel-segment bank-wheel-segment--${effect.kind}" data-effect="${effect.id}">
      <path d="${path}" fill="${fill}" stroke="#1a1410" stroke-width="1.2"/>
      <g class="bank-wheel-segment-icon" transform="${tf}">${icon}</g>
    </g>`;
  }).join("");

  return `<svg class="bank-wheel-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="10" fill="#e8c547" stroke="#1a1410" stroke-width="1.5"/>
    ${segments}
  </svg>`;
}

export function pickBankWheelEffectIndex(effects = getActiveBankWheelEffects()) {
  return Math.floor(Math.random() * effects.length);
}

export function getBankWheelEffect(index, effects = getActiveBankWheelEffects()) {
  return effects[index] ?? effects[0];
}
