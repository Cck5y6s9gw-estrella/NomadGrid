"use client";

import { useSyncExternalStore } from "react";
import { formatMoney } from "@/lib/dictionary";

export type Currency = "EUR" | "USD" | "GBP";
export const CURRENCIES: Currency[] = ["EUR", "USD", "GBP"];
// Tipos de cambio aproximados desde EUR (referencia, no en tiempo real)
export const RATES: Record<Currency, number> = { EUR: 1, USD: 1.16, GBP: 0.85 };
const SYMBOL: Record<Currency, string> = { EUR: "€", USD: "$", GBP: "£" };
const KEY = "roavio_currency";
const EVT = "roavio-currency-change";

function read(): Currency {
  try {
    const v = localStorage.getItem(KEY);
    return v === "USD" || v === "GBP" ? v : "EUR";
  } catch {
    return "EUR";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setCurrency(c: Currency) {
  try {
    localStorage.setItem(KEY, c);
  } catch {}
  window.dispatchEvent(new Event(EVT));
}

export function useCurrency() {
  const cur = useSyncExternalStore(subscribe, read, () => "EUR" as Currency);
  const fmt = (eur: number, lang: "es" | "en") => {
    const v = formatMoney(Math.round(eur * RATES[cur]), lang);
    return cur === "EUR" ? `${v} €` : `${SYMBOL[cur]}${v}`;
  };
  return { cur, setCur: setCurrency, fmt };
}
