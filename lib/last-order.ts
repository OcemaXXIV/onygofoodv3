"use client";

import type { PaymentMethod } from "./types";

export type LastOrder = {
  order_number: string;
  code: string;
  total_fcfa: number;
  delivery_date: string;
  items: { name: string; quantity: number; unit_price_fcfa: number }[];
  name: string;
  address: string;
  payment: PaymentMethod;
  expenseo_url?: string | null;
};

const KEY = "onygofood.lastOrder";
let memory: string | null = null;

export function saveLastOrder(order: LastOrder) {
  memory = JSON.stringify(order);
  try {
    localStorage.setItem(KEY, memory);
  } catch {}
}

export function readLastOrder(): string | null {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
