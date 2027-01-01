"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Vrai si un membre de l'équipe est connecté. Aucun appel au serveur pour un simple visiteur. */
export function useTeamMember(path: string) {
  const [member, setMember] = useState(false);
  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const { data } = await createClient().auth.getSession();
        const answer = data.session ? await (await fetch("/api/admin/me", { cache: "no-store" })).json() : null;
        if (current) setMember(Boolean(answer?.member));
      } catch {
        if (current) setMember(false);
      }
    })();
    return () => { current = false; };
  }, [path]);
  return member;
}
