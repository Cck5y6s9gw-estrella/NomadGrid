"use client";

import { useCallback, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

export type SavedComparison = { id: string; name: string; slugs: string[]; ts: number };

const KEY = "roavio_saved_compares";
const MAX_SAVED = 20;

function readLocal(): SavedComparison[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function writeLocal(list: SavedComparison[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // blocked storage
  }
}

/** Saved comparisons: synced to the user's account when signed in, otherwise kept in this browser. */
export function useSavedComparisons() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [local, setLocal] = useState<SavedComparison[]>([]);

  useEffect(() => {
    setLocal(readLocal());
  }, []);

  const remote = ((user?.unsafeMetadata?.savedComparisons as SavedComparison[] | undefined) ?? []).filter(Boolean);
  const list = isSignedIn ? remote : local;

  const persist = useCallback(
    async (next: SavedComparison[]) => {
      const trimmed = next.slice(0, MAX_SAVED);
      if (isSignedIn && user) {
        try {
          await user.update({ unsafeMetadata: { ...user.unsafeMetadata, savedComparisons: trimmed } });
          return;
        } catch {
          // fall through to local storage if the account update fails
        }
      }
      writeLocal(trimmed);
      setLocal(trimmed);
    },
    [isSignedIn, user]
  );

  const save = useCallback(
    (name: string, slugs: string[]) => {
      const key = [...slugs].sort().join(",");
      const rest = list.filter((s) => [...s.slugs].sort().join(",") !== key);
      return persist([{ id: String(Date.now()), name, slugs, ts: Date.now() }, ...rest]);
    },
    [list, persist]
  );

  const remove = useCallback((id: string) => persist(list.filter((s) => s.id !== id)), [list, persist]);

  return { ready: isLoaded, list, save, remove };
}
