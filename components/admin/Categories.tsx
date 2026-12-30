"use client";

import { useState } from "react";
import { deleteCategory, saveCategory } from "@/lib/admin/actions";
import { useAction } from "./useAction";

export type CategoryRow = { id: string; name: string; description: string | null; display_order: number; is_visible: boolean };

export function Categories({ categories }: { categories: CategoryRow[] }) {
  const [editing, setEditing] = useState<(Omit<CategoryRow, "id"> & { id: string | null }) | null>(null);
  const { pending, error, run } = useAction();
  const blank = { id: null, name: "", description: "", display_order: categories.length + 1, is_visible: true };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Catégories</h1>
        <button type="button" className="btn" onClick={() => setEditing(blank)}>+ Nouvelle catégorie</button>
      </div>
      {error && <p role="alert" className="mb-3 font-semibold text-red-700">{error}</p>}

      {editing && (
        <form key={editing.id ?? "new"} className="mb-4 rounded-2xl bg-white p-5 shadow-sm"
          onSubmit={(e) => { e.preventDefault(); run(() => saveCategory(editing.id, { ...editing, description: editing.description ?? "" }), () => setEditing(null)); }}>
          <label className="label">Nom
            <input className="field" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </label>
          <label className="label">Description
            <input className="field" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </label>
          <label className="label">Ordre d&apos;affichage
            <input className="field" type="number" step={1} value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} />
          </label>
          <label className="mt-3 flex gap-2"><input type="checkbox" className="accent-vert" checked={editing.is_visible} onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })} />Visible sur le site</label>
          <div className="mt-4 flex gap-3">
            <button className="btn" disabled={pending}>Enregistrer</button>
            <button type="button" className="btn-light" onClick={() => setEditing(null)}>Annuler</button>
          </div>
        </form>
      )}

      <ul className="space-y-3">
        {categories.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
            <div className="flex-1">
              <p className="font-titre font-semibold">{c.name}</p>
              <p className="text-sm text-nuit/60">{c.description} · ordre {c.display_order}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${c.is_visible ? "bg-emerald-100 text-emerald-800" : "bg-fond"}`}>{c.is_visible ? "Visible" : "Masquée"}</span>
            <button type="button" className="btn-light" onClick={() => setEditing(c)}>Modifier</button>
            <button type="button" className="btn-light text-red-700" disabled={pending}
              onClick={() => confirm(`Supprimer « ${c.name} » ? Ses plats resteront, sans catégorie.`) && run(() => deleteCategory(c.id))}>Supprimer</button>
          </li>
        ))}
      </ul>
    </>
  );
}
