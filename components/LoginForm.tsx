"use client";

import { useState } from "react";

/** Connexion avec un Onygo ID ou un e-mail. */
export function LoginForm({ next, notice = "" }: { next: string; notice?: string }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(url: string, body: object) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      return { ok: response.ok, result };
    } catch {
      return { ok: false, result: { error: "Connexion impossible. Vérifiez votre réseau." } };
    } finally {
      setBusy(false);
    }
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const { ok, result } = await post("/api/auth/login", { identifier, password });
    // Rechargement complet pour que le serveur lise la nouvelle session.
    if (ok) window.location.assign(next);
    else setMessage(result.error);
  }

  async function forgotten() {
    if (!identifier) return setMessage("Saisissez d'abord votre Onygo ID ou votre e-mail.");
    const { result } = await post("/api/auth/reset", { identifier });
    setMessage(result.message ?? result.error);
  }

  return (
    <form onSubmit={login} className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
      <label className="label">Onygo ID ou e-mail
        <input className="field" required autoComplete="username" autoCapitalize="none" placeholder="ONY-XXXXXXXX" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
      </label>
      <label className="label">Mot de passe
        <input className="field" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button className="btn mt-4 w-full" disabled={busy}>Se connecter</button>
      <button type="button" className="mt-3 w-full text-sm underline" disabled={busy} onClick={forgotten}>Mot de passe oublié</button>
      {(message || notice) && <p role="status" className="mt-3 text-sm font-semibold">{message || notice}</p>}
    </form>
  );
}
