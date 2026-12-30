"use client";

import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  return (
    <button type="button" className="btn-light mt-6"
      onClick={async () => { await createClient().auth.signOut(); window.location.assign("/compte"); }}>
      Se déconnecter
    </button>
  );
}
