"use client";

import { useState } from "react";
import { deleteAllOrders } from "@/lib/admin/actions";
import { useAction } from "./useAction";

export function DeleteData() {
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const { pending, error, run } = useAction();

  if (!open) return <button type="button" className="btn-light mt-8 text-red-700" onClick={() => setOpen(true)}>Supprimer les données</button>;

  return (
    <form className="mt-8 rounded-2xl border-2 border-red-200 bg-white p-5"
      onSubmit={(e) => { e.preventDefault(); run(() => deleteAllOrders(word), () => { setOpen(false); setWord(""); }); }}>
      <p className="font-semibold text-red-700">Toutes les commandes seront définitivement effacées, y compris pour les autres applications reliées à cette base. Les plats, catégories et membres sont conservés.</p>
      <label className="label">Saisissez SUPPRIMER
        <input className="field" value={word} onChange={(e) => setWord(e.target.value)} />
      </label>
      {error && <p role="alert" className="mt-2 font-semibold text-red-700">{error}</p>}
      <div className="mt-3 flex gap-3">
        <button className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-40" disabled={pending || word !== "SUPPRIMER"}>Effacer les commandes</button>
        <button type="button" className="btn-light" onClick={() => setOpen(false)}>Annuler</button>
      </div>
    </form>
  );
}
