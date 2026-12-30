"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Report = { message: string; details: string[]; ok: boolean };

export function DishImport() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<Report | null>(null);

  async function send(file: File) {
    setBusy(true);
    setReport(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/dishes/import", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) return setReport({ ok: false, message: result.error, details: result.details ?? [] });
      const ignored: string[] = result.skipped;
      setReport({
        ok: true,
        message: `${result.imported} plat(s) importé(s).${ignored.length ? ` ${ignored.length} ignoré(s) car déjà présent(s) :` : ""}`,
        details: ignored.slice(0, 20),
      });
      router.refresh();
    } catch {
      setReport({ ok: false, message: "Envoi impossible. Vérifiez votre réseau.", details: [] });
    } finally {
      setBusy(false);
      // Permet de renvoyer le même fichier après correction.
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="mb-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-light" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Import en cours…" : "Importer des plats (Excel)"}
        </button>
        <a className="btn-light" href="/api/admin/dishes/template" download>Télécharger le modèle</a>
        <input ref={input} type="file" accept=".xlsx" hidden aria-label="Fichier Excel des plats"
          onChange={(e) => e.target.files?.[0] && void send(e.target.files[0])} />
      </div>
      {report && (
        <div role="status" className={`mt-3 rounded-2xl p-4 ${report.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-700"}`}>
          <p className="font-semibold">{report.message}</p>
          {report.details.length > 0 && <ul className="mt-1 list-disc pl-5 text-sm">{report.details.map((d, i) => <li key={i}>{d}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
