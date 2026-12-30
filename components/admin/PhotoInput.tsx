"use client";

import { useState } from "react";
import { createPhotoUpload } from "@/lib/admin/actions";
import { createClient } from "@/lib/supabase/client";

type Props = { value: string | null; onChange: (url: string | null) => void; label?: string };

export function PhotoInput({ value, onChange, label = "Photo" }: Props) {
  const [message, setMessage] = useState("");

  async function upload(file: File) {
    if (file.size > 5 * 1024 * 1024) return setMessage("Photo trop lourde (5 Mo maximum).");
    setMessage("Envoi en cours…");
    const target = await createPhotoUpload(file.type);
    if (!target.path || !target.token) return setMessage(target.error ?? "Envoi impossible.");
    const bucket = createClient().storage.from("dishes");
    const { error } = await bucket.uploadToSignedUrl(target.path, target.token, file);
    if (error) return setMessage("Envoi impossible. Réessayez.");
    onChange(bucket.getPublicUrl(target.path).data.publicUrl);
    setMessage("Photo envoyée. N'oubliez pas d'enregistrer.");
  }

  return (
    <div className="label">
      {label}
      <div className="mt-1 flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value && <img src={value} alt="" className="size-16 rounded-xl object-cover" />}
        <input type="file" aria-label={label} accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
        {value && <button type="button" className="btn-light" onClick={() => onChange(null)}>Retirer</button>}
      </div>
      {message && <p className="mt-1 font-normal">{message}</p>}
    </div>
  );
}
