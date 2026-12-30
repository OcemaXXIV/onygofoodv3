/** Reconnaît un Onygo ID saisi librement (« ony 7k3p9qxm ») et le remet au format ONY-7K3P9QXM. */
export function parseOnygoId(input: string) {
  const compact = input.toUpperCase().replace(/[\s-]/g, "");
  return /^ONY[2-9A-HJKMNP-Z]{8}$/.test(compact) ? `ONY-${compact.slice(3)}` : null;
}
