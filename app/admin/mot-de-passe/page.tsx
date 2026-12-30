"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Page d'arrivée des e-mails d'invitation et de réinitialisation. */
export default function PasswordPage() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("Vérification du lien…");

  useEffect(() => {
    async function openSession() {
      const supabase = createClient();
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const access_token = hash.get("access_token");
      const refresh_token = hash.get("refresh_token");
      if (access_token && refresh_token) {
        await supabase.auth.setSession({ access_token, refresh_token });
        window.history.replaceState(null, "", window.location.pathname);
      }
      const { data } = await supabase.auth.getSession();
      setReady(Boolean(data.session));
      setMessage(data.session ? "" : "Lien expiré ou invalide. Utilisez « Mot de passe oublié » sur la page de connexion.");
    }
    void openSession();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await createClient().auth.updateUser({ password });
    if (error) return setMessage("Mot de passe refusé : choisissez-en un plus long et différent.");
    // Un client n'a pas accès au back-office : il retourne à son compte.
    const team = await fetch("/api/admin/diagnostic", { cache: "no-store" }).then((r) => r.text()).catch(() => "");
    window.location.assign(team.startsWith("OK") ? "/admin" : "/compte");
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold">Choisir mon mot de passe</h1>
      {ready && (
        <form onSubmit={save} className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          <label className="label">Nouveau mot de passe (10 caractères minimum)
            <input className="field" type="password" minLength={10} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button className="btn mt-4 w-full">Enregistrer</button>
        </form>
      )}
      {message && <p role="status" className="mt-4 font-semibold">{message}</p>}
      {!ready && <a href="/compte" className="mt-4 inline-block underline">Page de connexion</a>}
    </main>
  );
}
