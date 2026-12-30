"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** QR à présenter au livreur. Il contient le numéro et le code secret. */
export function OrderQr({ number, code }: { number: string; code: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    void QRCode.toDataURL(`ONYGO:${number}:${code}`, { margin: 1, width: 240 }).then(setUrl);
  }, [number, code]);

  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white p-4 text-left">
      <div>
        <p className="font-titre font-semibold">Présentez ce QR code au livreur</p>
        <p className="mt-2 inline-block rounded-full bg-fond px-3 py-1 text-sm">Code secret : <strong className="tracking-widest">{code}</strong></p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="QR code de la commande" className="size-28 shrink-0" />}
    </div>
  );
}
