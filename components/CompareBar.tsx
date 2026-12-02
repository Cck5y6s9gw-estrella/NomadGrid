"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cities } from "@/data/cities";
import { useLanguage } from "@/lib/i18n";
import { tCity } from "@/lib/dictionary";
import { useCompareSelection, writeCompare, toggleCompare } from "@/lib/compareStore";

/** Floating bar: shows the cities picked for comparison from anywhere on the site. */
export default function CompareBar() {
  const { lang, prefix } = useLanguage();
  const pathname = usePathname() || "";
  const selected = useCompareSelection();
  const es = lang === "es";

  if (selected.length === 0 || /\/compare(\/|$)/.test(pathname)) return null;

  const picked = selected.map((s) => cities.find((c) => c.slug === s)).filter(Boolean) as typeof cities;
  const canCompare = picked.length >= 2;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 px-3 sm:px-6 pointer-events-none"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="pointer-events-auto mx-auto max-w-3xl flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-[var(--card-solid)] backdrop-blur-md shadow-xl px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
          {picked.map((c) => (
            <span key={c.slug} className="inline-flex items-center gap-1 rounded-full border border-line bg-background/60 pl-3 pr-1 py-1 text-xs text-foreground">
              {tCity(c.name, lang)}
              <button
                type="button"
                onClick={() => toggleCompare(c.slug)}
                aria-label={es ? `Quitar ${tCity(c.name, lang)}` : `Remove ${tCity(c.name, lang)}`}
                className="w-5 h-5 inline-flex items-center justify-center rounded-full text-muted hover:text-accent"
              >
                ×
              </button>
            </span>
          ))}
          {!canCompare && <span className="text-xs text-muted">{es ? "Añade otra ciudad" : "Add another city"}</span>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => writeCompare([])}
            className="text-xs text-muted hover:text-red-400 px-2 py-1.5"
          >
            {es ? "Limpiar" : "Clear"}
          </button>
          {canCompare ? (
            <Link
              href={`${prefix}/compare?cities=${selected.join(",")}`}
              className="rounded-full bg-accent text-white text-sm font-medium px-4 py-2 hover:opacity-90"
            >
              {es ? `Comparar (${picked.length})` : `Compare (${picked.length})`}
            </Link>
          ) : (
            <span className="rounded-full bg-foreground/10 text-muted text-sm font-medium px-4 py-2">
              {es ? "Comparar" : "Compare"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
