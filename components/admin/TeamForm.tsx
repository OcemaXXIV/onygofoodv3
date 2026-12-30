"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const EMPTY = { full_name: "", phone: "", email: "", role: "KITCHEN", password: "" };

export function TeamForm() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) return setMessage(result.error);
      setForm(EMPTY);
      setMessage(result.message);
      router.refresh();
    } catch {
      setMessage("Envoi impossible.");
    } finally {
      setBusy(false);
    }
  }

  const input = (key: keyof typeof EMPTY, label: string, type: string, props: React.InputHTMLAttributes<HTMLInputElement> = { required: true }) => (
    <label className="label">{label}
      <input {...props} className="field" type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <form onSubmit={send} className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="font-bold">Ajouter un membre</h2>
      {input("full_name", "Nom complet", "text")}
      {input("phone", "Téléphone", "tel")}
      {input("email", "E-mail", "email")}
      <label className="label">Rôle
        <select className="field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="SUPER_ADMIN">Super admin (tous les droits)</option>
          <option value="MANAGER">Manager (tout sauf la gestion des membres)</option>
          <option value="KITCHEN">Cuisine (commandes, recettes et analyses)</option>
          <option value="COURIER">Livreur (commandes et analyses)</option>
        </select>
      </label>
      {input("password", "Mot de passe provisoire (facultatif, 8 caractères minimum)", "text", { minLength: 8, autoComplete: "off" })}
      <p className="mt-1 text-sm text-nuit/60">Avec un mot de passe, le compte est utilisable tout de suite, sans e-mail. Sans mot de passe, une invitation est envoyée par e-mail.</p>
      <button className="btn mt-4" disabled={busy}>Ajouter</button>
      {message && <p role="status" className="mt-3 font-semibold">{message}</p>}
    </form>
  );
}
