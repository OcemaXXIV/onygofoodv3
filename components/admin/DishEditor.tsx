"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveDish } from "@/lib/admin/actions";
import type { DishForm } from "@/lib/admin/dish-input";
import { PhotoInput } from "./PhotoInput";
import { useAction } from "./useAction";

export function DishEditor({ id, initial, categories }: { id: string | null; initial: DishForm; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const { pending, error, run } = useAction();
  const set = <K extends keyof DishForm>(key: K, value: DishForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const input = (key: "name" | "code" | "price_fcfa" | "short_description" | "allergens" | "extra_info" | "sides_included" | "prep_time_minutes", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="label">{label}
      <input {...props} className="field" value={form[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  return (
    <form className="rounded-2xl bg-white p-5 shadow-sm" onSubmit={(e) => { e.preventDefault(); run(() => saveDish(id, form), () => router.push("/admin/plats")); }}>
      <div className="grid gap-x-4 sm:grid-cols-[1fr_12rem]">
        {input("name", "Nom du plat", { required: true })}
        {input("code", "Code du plat", { maxLength: 20, placeholder: "PL-01" })}
      </div>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <label className="label">Catégorie
          <select className="field" value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
            <option value="">Sans catégorie</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {input("price_fcfa", "Prix (FCFA)", { type: "number", min: 0, step: 1, required: true })}
      </div>
      {input("prep_time_minutes", "Temps de préparation (minutes)", { type: "number", min: 0, step: 1 })}
      {input("short_description", "Description courte")}
      <label className="label">Description détaillée
        <textarea className="field" rows={3} value={form.long_description} onChange={(e) => set("long_description", e.target.value)} />
      </label>
      <div className="grid gap-x-4 sm:grid-cols-2">
        {input("allergens", "Allergènes")}
        {input("extra_info", "Informations complémentaires")}
      </div>
      {input("sides_included", "Accompagnement inclus", { placeholder: "Alloco ou riz blanc" })}
      <fieldset className="mt-4 min-w-0 rounded-2xl bg-fond p-4">
        <legend className="font-titre font-semibold">Suppléments payants (proposés au client)</legend>
        {form.extras.map((extra, i) => (
          <div key={extra.id ?? i} className="mt-2 flex gap-2">
            {(["name", "price"] as const).map((key) => (
              <input key={key} className={`field ${key === "price" ? "max-w-32" : ""}`} inputMode={key === "price" ? "numeric" : undefined}
                aria-label={key === "name" ? "Supplément" : "Prix du supplément"} placeholder={key === "name" ? "Piment vert" : "200"}
                value={extra[key]} onChange={(e) => set("extras", form.extras.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)))} />
            ))}
            <button type="button" className="btn-light" aria-label="Retirer" onClick={() => set("extras", form.extras.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn-light mt-2" onClick={() => set("extras", [...form.extras, { name: "", price: "" }])}>+ Ajouter un supplément</button>
      </fieldset>
      <PhotoInput value={form.photo_url} onChange={(url) => set("photo_url", url)} />

      <fieldset className="mt-5 min-w-0 rounded-2xl bg-fond p-4">
        <legend className="font-titre font-semibold">Recette (visible par l&apos;équipe seulement)</legend>
        <p className="label">Ingrédients et quantités</p>
        {form.ingredients.map((ing, i) => (
          <div key={i} className="mt-2 flex gap-2">
            {(["name", "quantity"] as const).map((key) => (
              <input key={key} className="field" aria-label={key === "name" ? "Ingrédient" : "Quantité"} placeholder={key === "name" ? "Ingrédient" : "Quantité"}
                value={ing[key]} onChange={(e) => set("ingredients", form.ingredients.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)))} />
            ))}
            <button type="button" className="btn-light" aria-label="Retirer" onClick={() => set("ingredients", form.ingredients.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn-light mt-2" onClick={() => set("ingredients", [...form.ingredients, { name: "", quantity: "" }])}>+ Ajouter un ingrédient</button>

        <p className="label">Étapes de préparation</p>
        {form.steps.map((step, i) => {
          const change = (patch: Partial<typeof step>) =>
            setForm((f) => ({ ...f, steps: f.steps.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
          return (
            <div key={`${i}-${form.steps.length}`} className="mt-3 flex items-start gap-2">
              <span className="pt-3 font-bold">{i + 1}.</span>
              <div className="min-w-0 flex-1">
                <textarea className="field" rows={2} aria-label={`Étape ${i + 1}`} value={step.instruction} onChange={(e) => change({ instruction: e.target.value })} />
                <PhotoInput label={`Photo de l'étape ${i + 1}`} value={step.photo_url} onChange={(url) => change({ photo_url: url })} />
              </div>
              <button type="button" className="btn-light" aria-label="Retirer" onClick={() => set("steps", form.steps.filter((_, j) => j !== i))}>✕</button>
            </div>
          );
        })}
        <button type="button" className="btn-light mt-2" onClick={() => set("steps", [...form.steps, { instruction: "", photo_url: null }])}>+ Ajouter une étape</button>
      </fieldset>

      <div className="mt-4 flex flex-wrap gap-5">
        <label className="flex gap-2"><input type="checkbox" className="accent-vert" checked={form.is_available} onChange={(e) => set("is_available", e.target.checked)} />Disponible à la commande</label>
        <label className="flex gap-2"><input type="checkbox" className="accent-vert" checked={form.is_featured} onChange={(e) => set("is_featured", e.target.checked)} />Mettre en avant sur l&apos;accueil</label>
      </div>
      {error && <p role="alert" className="mt-3 font-semibold text-red-700">{error}</p>}
      <div className="mt-4 flex gap-3">
        <button className="btn" disabled={pending}>Enregistrer</button>
        <Link href="/admin/plats" className="btn-light self-center">Annuler</Link>
      </div>
    </form>
  );
}
