/** Multiplie une quantité écrite en texte libre (« 350 g », « 1 pincée », « 2 à 3 feuilles »). */
const NUMBER = String.raw`(?:\d+\s+\d+/\d+|\d+/\d+|\d{1,3}(?:[\s\u00a0\u202f]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)`;
const QUANTITY = new RegExp(String.raw`^(\s*(?:environ\s+|env\.\s*|~\s*)?)(${NUMBER})(?:(\s*(?:-|à)\s*)(${NUMBER}))?(.*)$`, "i");
const COUNTED = /^(\s*)(pièce|pincée|sachet|gousse|cuillère|feuille|botte|boîte|tasse|verre|cube|tranche)s?(?![\p{L}])/iu;
const format = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

function value(text: string) {
  const clean = text.trim();
  const fraction = clean.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1] ?? 0) + Number(fraction[2]) / Number(fraction[3]);
  return Number(clean.replace(/[\s\u00a0\u202f]/g, "").replace(",", "."));
}

/** `scaled` vaut false quand la quantité ne commence pas par un nombre : elle reste telle quelle. */
export function scaleQuantity(text: string, factor: number): { text: string; scaled: boolean } {
  if (factor === 1) return { text, scaled: true };
  const match = text.match(QUANTITY);
  if (!match) return { text, scaled: false };
  const [, start, first, link = "", second, rest] = match;
  const low = value(first) * factor;
  const high = second ? value(second) * factor : null;
  if (!Number.isFinite(low)) return { text, scaled: false };
  const unit = rest.replace(COUNTED, (_, space: string, word: string) => `${space}${word}${(high ?? low) >= 2 ? "s" : ""}`);
  return { text: `${start}${format.format(low)}${high === null ? "" : `${link}${format.format(high)}`}${unit}`, scaled: true };
}
