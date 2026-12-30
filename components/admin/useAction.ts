"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/lib/admin/actions";

/** Lance une action serveur et garde le message d'erreur éventuel. */
export function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function run(action: () => Promise<Result>, onSuccess?: () => void) {
    setError("");
    start(async () => {
      try {
        const result = await action();
        if (result.error) setError(result.error);
        else onSuccess?.();
      } catch {
        setError("Connexion impossible. Rechargez la page.");
      }
    });
  }

  return { pending, error, run };
}
