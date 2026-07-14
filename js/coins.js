/** Pièce d'or — affichage chiffre + icône. */

export const COIN_SRC_OR = "assets/coin-coffre-or.png";

export function coinImgHtml(size = 20, className = "coin-inline-img") {
  return `<img src="${COIN_SRC_OR}" alt="" class="${className}" width="${size}" height="${size}" decoding="async" aria-hidden="true" />`;
}

export function coinAmountHtml(amount, options = {}) {
  const { size = 20, signed = false, wrapClass = "coin-amount" } = options;
  const v = Number(amount) || 0;
  const n = Math.abs(v);
  let prefix = "";
  if (signed) {
    if (v > 0) prefix = "+";
    else if (v < 0) prefix = "−";
  }
  return `<span class="${wrapClass}"><span class="coin-amount-value">${prefix}${n}</span>${coinImgHtml(size)}</span>`;
}

export function formatCoinDeltaHtml(delta, size = 18) {
  const d = Number(delta) || 0;
  if (d === 0) return coinAmountHtml(0, { size });
  return coinAmountHtml(d, { size, signed: true });
}

/** Remplace le marqueur 🪙 dans une chaîne HTML/i18n par l'image de pièce. */
export function injectCoinIcons(html, size = 18) {
  if (!html || !html.includes("🪙")) return html;
  const icon = coinImgHtml(size, "coin-inline-img coin-inline-img--replace");
  return html.split("🪙").join(icon);
}
