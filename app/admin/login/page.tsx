"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  const [refusal, setRefusal] = useState("");

  // Après un refus, on affiche la cause exacte.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("refus")) return;
    fetch("/api/admin/diagnostic", { cache: "no-store" })
      .then((r) => r.text())
      .then((reason) => setRefusal(`Accès refusé. ${reason}`))
      .catch(() => setRefusal("Accès refusé."));
  }, []);

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <Image src="/logo.png" alt="OnygoFood" width={160} height={160} priority unoptimized className="mx-auto mb-6 rounded-3xl" />
      <h1 className="text-2xl font-bold">Administration OnygoFood</h1>
      <LoginForm next="/admin" notice={refusal} />
      <p className="mt-4 text-sm text-nuit/60">Accès réservé à l&apos;équipe.</p>
    </main>
  );
}
