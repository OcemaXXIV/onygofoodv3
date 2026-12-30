"use client";

import { useState } from "react";
import { deleteMember, updateMember } from "@/lib/admin/actions";
import { ROLE_LABELS } from "@/lib/admin/roles";
import type { TeamRole } from "@/lib/types";
import { useAction } from "./useAction";

export type TeamRow = { id: string; full_name: string; phone: string | null; email: string; role: TeamRole; is_active: boolean; onygo_id: string | null };

type Props = { members: TeamRow[]; canEdit: boolean; selfId: string; primaryEmail: string };

export function TeamList({ members, canEdit, selfId, primaryEmail }: Props) {
  const [editing, setEditing] = useState<TeamRow | null>(null);
  const { pending, error, run } = useAction();

  return (
    <ul className="space-y-3">
      {error && <li role="alert" className="font-semibold text-red-700">{error}</li>}
      {members.map((m) => {
        const locked = m.id === selfId || m.email.toLowerCase() === primaryEmail;
        return (
          <li key={m.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-titre font-semibold">{m.full_name} <span className="text-sm text-vert">· {ROLE_LABELS[m.role] ?? m.role}{!m.is_active && " (désactivé)"}</span></p>
            <p className="text-sm break-all">{m.email}{m.phone && ` · ${m.phone}`}</p>
            {m.onygo_id && <p className="text-sm font-semibold">{m.onygo_id}</p>}
            {canEdit && editing?.id !== m.id && (
              <div className="mt-2 flex gap-2">
                <button type="button" className="btn-light" onClick={() => setEditing(m)}>Modifier</button>
                {!locked && (
                  <button type="button" className="btn-light text-red-700" disabled={pending}
                    onClick={() => confirm(`Retirer l'accès de ${m.full_name} ?`) && run(() => deleteMember(m.id))}>Supprimer</button>
                )}
              </div>
            )}
            {editing?.id === m.id && (
              <form onSubmit={(e) => { e.preventDefault(); run(() => updateMember(m.id, { ...editing, phone: editing.phone ?? "" }), () => setEditing(null)); }}>
                <label className="label">Nom complet
                  <input className="field" required value={editing.full_name} onChange={(e) => setEditing({ ...editing, full_name: e.target.value })} />
                </label>
                <label className="label">Téléphone
                  <input className="field" type="tel" required value={editing.phone ?? ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
                </label>
                <label className="label">Rôle
                  <select className="field" disabled={locked} value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as TeamRole })}>
                    {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <label className="mt-3 flex gap-2"><input type="checkbox" className="accent-vert" disabled={locked} checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />Accès actif</label>
                <div className="mt-3 flex gap-3">
                  <button className="btn" disabled={pending}>Enregistrer</button>
                  <button type="button" className="btn-light" onClick={() => setEditing(null)}>Annuler</button>
                </div>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
