"use client";

import { useState } from "react";
import { deleteCity, saveCity } from "@/lib/admin/actions";
import { useAction } from "./useAction";

export type CityRow = { id: string; name: string; is_active: boolean };

export function Cities({ cities }: { cities: CityRow[] }) {
  const [editing, setEditing] = useState<{ id: string | null; name: string; is_active: boolean } | null>(null);
  const { pending, error, run } = useAction();

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Villes</h1>
        <button type="button" className="btn" onClick={() => setEditing({ id: null, name: "", is_active: true })}>+ Nouvelle ville</button>
      </div>
      {error && <p role="alert" className="mb-3 font-semibold text-red-700">{error}</p>}

      {editing && (
        <form key={editing.id ?? "new"} className="mb-4 rounded-2xl bg-white p-5 shadow-sm"
          onSubmit={(e) => { e.preventDefault(); run(() => saveCity(editing.id, editing), () => setEditing(null)); }}>
          <label className="label">Nom de la ville
            <input className="field" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </label>
          <label className="mt-3 flex gap-2"><input type="checkbox" className="accent-vert" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />Ville desservie (visible sur le site)</label>
          <div className="mt-4 flex gap-3">
            <button className="btn" disabled={pending}>Enregistrer</button>
            <button type="button" className="btn-light" onClick={() => setEditing(null)}>Annuler</button>
          </div>
        </form>
      )}

      <ul className="space-y-3">
        {cities.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
            <p className="flex-1 font-titre font-semibold">{c.name}</p>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${c.is_active ? "bg-emerald-100 text-emerald-800" : "bg-fond"}`}>{c.is_active ? "Desservie" : "Désactivée"}</span>
            <button type="button" className="btn-light" onClick={() => setEditing(c)}>Modifier</button>
            <button type="button" className="btn-light text-red-700" disabled={pending}
              onClick={() => confirm(`Supprimer la ville « ${c.name} » ?`) && run(() => deleteCity(c.id))}>Supprimer</button>
          </li>
        ))}
      </ul>
    </>
  );
}
