const nombre = new Intl.NumberFormat("fr-FR");
export const fcfa = (value: number) => `${nombre.format(value)} FCFA`;

export const dateLongue = (isoDate: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(`${isoDate}T00:00:00Z`));
