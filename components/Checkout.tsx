"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearCart, setQuantity, useCart } from "@/lib/cart";
import { useCity } from "@/lib/city";
import { DELIVERY_SLOT } from "@/lib/delivery";
import { PAYMENT_OPTIONS } from "@/lib/feature-flags";
import { dateLongue, fcfa } from "@/lib/format";
import { saveLastOrder } from "@/lib/last-order";
import type { PreorderWindow } from "@/lib/preorder";
import type { City, PaymentMethod } from "@/lib/types";
import { CitySelector } from "./CitySelector";
import { QuantityStepper } from "./QuantityStepper";

const HINTS: Record<PaymentMethod, string> = {
  MOBILE_MONEY: "MTN / Airtel",
  CARD: "Visa ou Mastercard",
  WHATSAPP_BUSINESS: "Confirmer sur WhatsApp",
  EXPENSEO: "Mode test : aucun argent débité",
};
const card = "mt-3 rounded-2xl border border-nuit/10 bg-white p-4";

export function Checkout({ cities }: { cities: City[] }) {
  const router = useRouter();
  const { items, total, count } = useCart();
  const [cityId, selectCity] = useCity(cities);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [preorder, setPreorder] = useState<PreorderWindow | null>(null);
  const [chosenDate, setChosenDate] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("MOBILE_MONEY");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // La date de livraison vient du serveur (et est revérifiée à l'envoi).
  const loadWindow = () =>
    fetch("/api/preorder-window", { cache: "no-store" })
      .then((r) => r.json())
      .then(setPreorder)
      .catch(() => setError("Connexion impossible. Vérifiez votre réseau."));

  useEffect(() => {
    void loadWindow();
  }, []);

  // Date choisie par le client ; sinon (ou si elle vient de fermer) la première date ouverte.
  const dates = preorder?.allowedDates ?? [];
  const date = dates.includes(chosenDate) ? chosenDate : (dates[0] ?? "");
  const dateLabel = (d: string) => (d === preorder?.today ? `Aujourd'hui, ${dateLongue(d)}` : dateLongue(d));

  if (!items.length) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center">
        <p>Votre panier est vide.</p>
        <Link href="/menu" className="mt-3 inline-block font-semibold text-vert underline">Voir le menu</Link>
      </div>
    );
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form, cityId, deliveryDate: date, payment,
          items: items.map((i) => ({ dishId: i.dishId, quantity: i.quantity, extraIds: i.extraIds })),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error);
        void loadWindow();
        return;
      }
      saveLastOrder({ ...result, name: form.name, address: form.address, payment });
      router.push("/confirmation");
      clearCart();
    } catch {
      setError("Envoi impossible. Vérifiez votre réseau puis réessayez.");
    } finally {
      setSending(false);
    }
  }

  const input = (key: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="label">{label}
      <input {...props} className="field" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <form onSubmit={send}>
      <p className="-mt-2 mb-2 text-sm text-nuit/60">{count} article{count > 1 ? "s" : ""}</p>
      <section className={card}>
        <p className="font-titre font-semibold">📍 Livraison entre {DELIVERY_SLOT}</p>
        <label className="label">Jour de livraison *
          <select className="field" value={date} onChange={(e) => setChosenDate(e.target.value)} disabled={!date} required>
            {!date && <option value="">Chargement…</option>}
            {dates.map((d) => <option key={d} value={d}>{dateLabel(d)}</option>)}
          </select>
        </label>
        {input("address", "Lieu de livraison (entreprise, quartier) *", { required: true, minLength: 3 })}
        <div className="-mt-3"><CitySelector cities={cities} value={cityId} onChange={selectCity} /></div>
      </section>

      <section className={card}>
        <h2 className="font-bold">Vos informations</h2>
        <div className="grid grid-cols-2 gap-x-3">
          {input("name", "Nom complet *", { required: true, minLength: 2, autoComplete: "name" })}
          {input("phone", "Téléphone *", { required: true, type: "tel", autoComplete: "tel", placeholder: "06 123 45 67" })}
        </div>
        {input("email", "E-mail (facultatif)", { type: "email", autoComplete: "email" })}
      </section>

      <ul className={`${card} divide-y divide-nuit/10`}>
        {items.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">
              <span className="block font-semibold">{item.name}</span>
              <span className="font-bold text-vert">{fcfa(item.price * item.quantity)}</span>
            </span>
            <QuantityStepper value={item.quantity} min={0} onChange={(q) => setQuantity(item.key, q)} />
          </li>
        ))}
      </ul>

      <fieldset className={card}>
        <legend className="float-left w-full font-titre font-bold">Moyen de paiement</legend>
        {PAYMENT_OPTIONS.map((option) => (
          <label key={option.value} className={`clear-left mt-2 flex items-center gap-3 rounded-xl border-2 p-3 ${payment === option.value ? "border-vert bg-vert/5" : "border-nuit/10"} ${option.enabled ? "" : "opacity-50"}`}>
            <span className="flex-1">
              <span className="block font-semibold">{option.label}</span>
              <span className="text-sm text-nuit/60">{HINTS[option.value]}</span>
            </span>
            <input type="radio" name="payment" className="size-5 accent-vert" disabled={!option.enabled} checked={payment === option.value} onChange={() => setPayment(option.value)} />
          </label>
        ))}
      </fieldset>

      <p className={`${card} flex justify-between font-titre text-lg font-bold`}><span>Total</span><span>{fcfa(total)}</span></p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 font-semibold text-red-700">{error}</p>}
      <button className="mt-4 w-full rounded-2xl bg-vert py-4 font-titre font-semibold text-white disabled:opacity-50" disabled={sending || !date}>
        {sending ? "Envoi…" : `Confirmer la commande (${fcfa(total)})`}
      </button>
    </form>
  );
}
