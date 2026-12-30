"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";
import { findHandover, setOrderStatus, type Handover } from "@/lib/admin/actions";
import { PAYMENT_OPTIONS } from "@/lib/feature-flags";
import { fcfa } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/status";

export function Scanner() {
  const video = useRef<HTMLVideoElement>(null);
  const [camera, setCamera] = useState(false);
  const [form, setForm] = useState({ number: "", code: "" });
  const [order, setOrder] = useState<Handover | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function check(number: string, code: string) {
    setBusy(true);
    setMessage("");
    setOrder(null);
    try {
      const result = await findHandover(number, code);
      if (result.order) setOrder(result.order);
      else setMessage(result.error ?? "Vérification impossible.");
    } catch {
      setMessage("Connexion impossible.");
    } finally {
      setBusy(false);
    }
  }

  // Caméra allumée : on cherche un QR code plusieurs fois par seconde.
  useEffect(() => {
    if (!camera) return;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setInterval>;
    let stopped = false;
    const canvas = document.createElement("canvas");

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "environment" } })
      .then(async (s) => {
        stream = s;
        if (stopped || !video.current) return s.getTracks().forEach((t) => t.stop());
        video.current.srcObject = s;
        await video.current.play();
        timer = setInterval(() => {
          const v = video.current;
          if (!v?.videoWidth) return;
          canvas.width = v.videoWidth;
          canvas.height = v.videoHeight;
          const context = canvas.getContext("2d", { willReadFrequently: true })!;
          context.drawImage(v, 0, 0);
          const image = context.getImageData(0, 0, canvas.width, canvas.height);
          const [prefix, number, code] = jsQR(image.data, image.width, image.height)?.data.split(":") ?? [];
          if (prefix === "ONYGO" && number && code) {
            setCamera(false);
            void check(number, code);
          }
        }, 300);
      })
      .catch(() => {
        setMessage("Caméra refusée ou indisponible. Saisissez le numéro et le code ci-dessous.");
        setCamera(false);
      });

    return () => {
      stopped = true;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camera]);

  async function deliver() {
    if (!order) return;
    setBusy(true);
    const result = await setOrderStatus(order.id, "DELIVERED").catch(() => ({ error: "Connexion impossible." }));
    setBusy(false);
    if (result.error) return setMessage(result.error);
    setOrder({ ...order, status: "DELIVERED" });
    setForm({ number: "", code: "" });
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Scan &amp; remise de commande</h1>
      <div className="relative mt-3 grid aspect-square place-items-center overflow-hidden rounded-3xl bg-nuit text-white">
        {camera ? (
          <>
            <video ref={video} playsInline muted className="size-full object-cover" />
            <span aria-hidden className="absolute inset-[18%] rounded-3xl border-4 border-white" />
          </>
        ) : (
          <button type="button" className="btn" onClick={() => { setOrder(null); setMessage(""); setCamera(true); }}>Scanner un QR code</button>
        )}
      </div>
      {camera && <button type="button" className="btn-light mt-2 w-full" onClick={() => setCamera(false)}>Arrêter la caméra</button>}
      <p className="mt-2 text-center text-sm text-nuit/60">Scannez le QR code du client pour valider la livraison.</p>

      {message && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 font-semibold text-red-700">{message}</p>}

      {order && (
        <section role="status" className="mt-3 rounded-2xl border border-vert bg-emerald-50 p-4">
          <p className="font-titre font-bold">✓ Commande {order.order_number} reconnue</p>
          <p>{order.customer_name} · {fcfa(order.total_fcfa)} · {PAYMENT_OPTIONS.find((p) => p.value === order.payment_method)?.label}</p>
          <ul>{order.items.map((i) => <li key={i}>{i}</li>)}</ul>
          <p className="mt-2 inline-block rounded bg-white px-2 text-sm font-bold">{STATUS_LABELS[order.status]}</p>
          {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
            <button type="button" className="btn mt-3 w-full" disabled={busy} onClick={deliver}>Valider la remise au client</button>
          )}
        </section>
      )}

      <form className="mt-4 rounded-2xl bg-white p-4" onSubmit={(e) => { e.preventDefault(); void check(form.number, form.code); }}>
        <h2 className="font-bold">Ou saisir le code secret du client</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="label">Numéro
            <input className="field uppercase" required placeholder="OF-2847" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
          </label>
          <label className="label">Code secret
            <input className="field uppercase" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </label>
        </div>
        <button className="btn mt-3 w-full" disabled={busy}>Valider</button>
      </form>
    </div>
  );
}
