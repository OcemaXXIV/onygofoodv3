"use client";

import { useSyncExternalStore } from "react";

export type CartItem = {
  /** Identifie la ligne : le même plat avec d'autres suppléments est une autre ligne. */
  key: string;
  dishId: string;
  name: string;
  price: number;
  photo: string | null;
  quantity: number;
  extraIds: string[];
};
export type NewItem = Omit<CartItem, "quantity" | "key" | "extraIds"> & { extraIds?: string[] };

const KEY = "onygofood.cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;

function read(): CartItem[] {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    // Les paniers enregistrés avant les suppléments n'ont ni clé ni liste.
    cache = Array.isArray(saved) ? saved.map((i) => ({ ...i, key: i.key ?? i.dishId, extraIds: i.extraIds ?? [] })) : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Stockage indisponible : le panier reste en mémoire pendant la visite.
  }
  listeners.forEach((notify) => notify());
}

export function useCart() {
  const items = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => void listeners.delete(notify);
    },
    read,
    () => EMPTY,
  );
  return {
    items,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  };
}

export function addToCart(item: NewItem, quantity = 1) {
  const extraIds = [...(item.extraIds ?? [])].sort();
  const key = [item.dishId, ...extraIds].join("+");
  const current = read();
  const existing = current.find((i) => i.key === key);
  const line = { ...item, key, extraIds, quantity: Math.min(20, (existing?.quantity ?? 0) + quantity) };
  write(existing ? current.map((i) => (i === existing ? line : i)) : [...current, line]);
}

export function setQuantity(key: string, quantity: number) {
  write(
    quantity < 1
      ? read().filter((i) => i.key !== key)
      : read().map((i) => (i.key === key ? { ...i, quantity: Math.min(20, quantity) } : i)),
  );
}

export const clearCart = () => write([]);
