/** CSV lisible par Excel en français : point-virgule et marque UTF-8. */
export function toCsv(rows: (string | number | null | undefined)[][]) {
  const cell = (value: string | number | null | undefined) => {
    if (typeof value === "number") return String(value);
    let text = value ?? "";
    // Un numéro de téléphone reste du texte ; une saisie commençant par = + - @ ne devient pas une formule.
    if (/^\+?\d{8,}$/.test(text)) text = `\t${text}`;
    else if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  return "\uFEFF" + rows.map((row) => row.map(cell).join(";")).join("\r\n");
}
