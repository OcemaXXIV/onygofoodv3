"use client";

import { setOrderStatus } from "@/lib/admin/actions";
import { NEXT_STATUS, STATUS_COLORS, STATUS_LABELS } from "@/lib/status";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { useAction } from "./useAction";

/** Liste des statuts et bouton « étape suivante » d'une commande. */
export function OrderStatusControls({ id, number, status, children }: { id: string; number: string; status: OrderStatus; children?: React.ReactNode }) {
  const { pending, error, run } = useAction();
  const next = NEXT_STATUS[status];
  return (
    <>
      <select aria-label={`Statut de ${number}`} disabled={pending} value={status}
        onChange={(e) => run(() => setOrderStatus(id, e.target.value as OrderStatus))}
        className={`mt-2 rounded-full px-3 py-1 text-sm font-semibold ${STATUS_COLORS[status]}`}>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
      </select>
      <div className="mt-3 flex gap-3">
        {children}
        {next && <button type="button" className="btn flex-1 py-2" disabled={pending} onClick={() => run(() => setOrderStatus(id, next[0]))}>{next[1]} →</button>}
      </div>
      {error && <p role="alert" className="mt-2 font-semibold text-red-700">{error}</p>}
    </>
  );
}
