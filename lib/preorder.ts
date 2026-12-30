/** Fenêtre de précommande OnygoFood.
 *  Pour un midi donné, les commandes ouvrent 7 jours avant à 10h et ferment le jour même à 10h.
 *  Sept dates de livraison sont donc proposées à un instant donné :
 *  - avant 10h : d'aujourd'hui à dans 6 jours ;
 *  - à partir de 10h : de demain à dans 7 jours.
 *  Les heures sont celles de Pointe-Noire, quel que soit le fuseau du téléphone ou du serveur. */

export const PREORDER_TIMEZONE = "Africa/Brazzaville";
export const SAME_DAY_CUTOFF_HOUR = 10;
export const MAX_DAYS_AHEAD = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

function localParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PREORDER_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

function addDays(isoDate: string, days: number) {
  return new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export type PreorderWindow = {
  today: string;
  sameDayOpen: boolean;
  /** Dates de livraison acceptées, au format AAAA-MM-JJ. */
  allowedDates: string[];
  message: string;
};

export function getPreorderWindow(now: Date = new Date()): PreorderWindow {
  const { date: today, hour } = localParts(now);
  const sameDayOpen = hour < SAME_DAY_CUTOFF_HOUR;

  const first = sameDayOpen ? 0 : 1;
  const allowedDates = Array.from({ length: MAX_DAYS_AHEAD }, (_, i) => addDays(today, first + i));

  const message = sameDayOpen
    ? `Commandez avant ${SAME_DAY_CUTOFF_HOUR}h pour être livré ce midi, ou précommandez jusqu'à une semaine à l'avance.`
    : "Les commandes pour ce midi sont closes. Précommandez pour demain ou jusqu'à une semaine à l'avance.";

  return { today, sameDayOpen, allowedDates, message };
}

export type DeliveryCheck = { ok: true } | { ok: false; error: string };

/** À appeler côté serveur avant d'enregistrer toute commande. */
export function validateDeliveryDate(deliveryDate: unknown, now: Date = new Date()): DeliveryCheck {
  const { today, allowedDates, message } = getPreorderWindow(now);
  if (typeof deliveryDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) {
    return { ok: false, error: "Date de livraison invalide." };
  }
  if (allowedDates.includes(deliveryDate)) return { ok: true };
  return { ok: false, error: deliveryDate === today ? message : "Cette date n'est pas ouverte à la commande. " + message };
}
