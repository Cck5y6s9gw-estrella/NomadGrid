"use client";

import { useSyncExternalStore } from "react";

export const COMPARE_KEY = "roavio_last_compare";
export const COMPARE_MAX = 4;
const EVENT = "roavio-compare-change";

const EMPTY: string[] = [];
let cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

function parse(raw: string | null): string[] {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((s) => typeof s === "string").slice(0, COMPARE_MAX) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function snapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(COMPARE_KEY);
  } catch {
    // blocked storage
  }
  if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  return cache.value;
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function writeCompare(slugs: string[]) {
  try {
    window.localStorage.setItem(COMPARE_KEY, JSON.stringify(slugs.slice(0, COMPARE_MAX)));
  } catch {
    // blocked storage (private mode, etc.)
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Current comparison selection (shared between the compare page, city cards and the floating bar). */
export function useCompareSelection(): string[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

export function toggleCompare(slug: string) {
  const cur = snapshot();
  if (cur.includes(slug)) writeCompare(cur.filter((s) => s !== slug));
  else if (cur.length < COMPARE_MAX) writeCompare([...cur, slug]);
}
