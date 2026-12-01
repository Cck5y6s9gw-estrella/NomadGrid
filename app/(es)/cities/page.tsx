"use client";

import { useState } from "react";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";
import CityCard from "@/components/CityCard";
import { cities } from "@/data/cities";
import { useLanguage } from "@/lib/i18n";
import { t, formatMoney, tCountry, tContinent, tCity } from "@/lib/dictionary";
import { IconUmbrella } from "@/components/Icon";

const continentValues = ["Todos", "Europa", "Asia", "América", "Norteamérica", "África", "Oceanía"];

export default function CitiesPage() {
  const { lang } = useLanguage();
  const d = t(lang);
  const [search, setSearch] = useState("");
  const [continent, setContinent] = useState("Todos");
  const [beachOnly, setBeachOnly] = useState(false);
  const [sortBy, setSortBy] = useState("name");
  const [maxBudget, setMaxBudget] = useState(5000);
  const [minInternet, setMinInternet] = useState(0);
  const [minSafety, setMinSafety] = useState(0);
  const es = lang === "es";
  const hasFilters = search !== "" || continent !== "Todos" || beachOnly || maxBudget < 5000 || minInternet > 0 || minSafety > 0;
  const resetFilters = () => {
    setSearch("");
    setContinent("Todos");
    setBeachOnly(false);
    setMaxBudget(5000);
    setMinInternet(0);
    setMinSafety(0);
  };

  const filtered = cities
    .filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        tCity(c.name, lang).toLowerCase().includes(search.toLowerCase()) ||
        c.country.toLowerCase().includes(search.toLowerCase()) ||
        tCountry(c.country, lang).toLowerCase().includes(search.toLowerCase());
      const matchContinent = continent === "Todos" || c.continent === continent;
      const matchBeach = !beachOnly || c.hasBeach;
      const matchBudget = c.costPerMonth <= maxBudget;
      const matchInternet = c.internetSpeed >= minInternet;
      const matchSafety = c.safetyScore >= minSafety;
      return matchSearch && matchContinent && matchBeach && matchBudget && matchInternet && matchSafety;
    })
    .sort((a, b) => {
      if (sortBy === "cost") return a.costPerMonth - b.costPerMonth;
      if (sortBy === "quality") return b.qualityOfLife - a.qualityOfLife;
      if (sortBy === "safety") return b.safetyScore - a.safetyScore;
      if (sortBy === "internet") return b.internetSpeed - a.internetSpeed;
      return tCity(a.name, lang).localeCompare(tCity(b.name, lang));
    });

  return (
    <main className="min-h-screen bg-background text-foreground relative overflow-hidden">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-4xl mb-2">{d.exploreTitle}</h1>
          <p className="text-muted text-sm">{d.citiesFound(filtered.length)}</p>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder={d.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
          >
            <option value="name">{d.sortName}</option>
            <option value="cost">{d.sortCost}</option>
            <option value="quality">{d.sortQuality}</option>
            <option value="safety">{d.sortSafety}</option>
            <option value="internet">{d.sortInternet}</option>
          </select>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {continentValues.map((c) => (
            <button
              key={c}
              onClick={() => setContinent(c)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${continent === c ? "bg-accent text-white border-accent" : "border-border text-muted hover:border-accent"}`}
            >
              {c === "Todos" ? d.filterAll : tContinent(c, lang)}
            </button>
          ))}
          <button
            onClick={() => setBeachOnly(!beachOnly)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${beachOnly ? "bg-accent text-white border-accent" : "border-border text-muted hover:border-accent"}`}
          >
            <IconUmbrella className="w-3.5 h-3.5 inline -mt-0.5 mr-1" />{d.filterBeachOnly}
          </button>
          <div className="flex items-center gap-2 ml-2">
            <span className="text-xs text-muted">{d.maxBudget}</span>
            <input
              type="range"
              min={500}
              max={5000}
              step={100}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-24 accent-accent"
            />
            <span className="text-xs text-muted w-16">€{formatMoney(maxBudget, lang)}</span>
          </div>
          <div className="flex items-center gap-2 ml-2">
            <span className="text-xs text-muted">{es ? "Internet mín." : "Min. internet"}</span>
            <select
              value={minInternet}
              onChange={(e) => setMinInternet(Number(e.target.value))}
              className="bg-card border border-border rounded-full px-3 py-1 text-xs text-foreground focus:outline-none focus:border-accent"
            >
              <option value={0}>{es ? "Cualquiera" : "Any"}</option>
              <option value={50}>50 Mbps</option>
              <option value={100}>100 Mbps</option>
              <option value={200}>200 Mbps</option>
            </select>
          </div>
          <div className="flex items-center gap-2 ml-2">
            <span className="text-xs text-muted">{es ? "Seguridad mín." : "Min. safety"}</span>
            <select
              value={minSafety}
              onChange={(e) => setMinSafety(Number(e.target.value))}
              className="bg-card border border-border rounded-full px-3 py-1 text-xs text-foreground focus:outline-none focus:border-accent"
            >
              <option value={0}>{es ? "Cualquiera" : "Any"}</option>
              <option value={5}>5+</option>
              <option value={6.5}>6,5+</option>
              <option value={8}>8+</option>
            </select>
          </div>
          {hasFilters && (
            <button
              onClick={resetFilters}
              className="text-xs px-3 py-1.5 rounded-full border border-border text-muted hover:text-red-400 hover:border-red-400/50 transition-colors ml-2"
            >
              {es ? "↺ Limpiar filtros" : "↺ Clear filters"}
            </button>
          )}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <p className="text-lg">{d.noCitiesFound}</p>
            <p className="text-sm mt-2">{d.tryOtherFilters}</p>
            {hasFilters && (
              <button onClick={resetFilters} className="mt-4 text-sm px-4 py-2 rounded-full border border-border hover:border-accent hover:text-accent transition-colors">
                {es ? "Limpiar filtros" : "Clear filters"}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((city, i) => (
              <CityCard key={city.slug} city={city} index={i} />
            ))}
          </div>
        )}
      </div>

      <footer className="border-t border-border py-8 px-6 text-center text-xs text-muted">
        {d.footerText}
        <span className="mx-2">·</span>
        <Link href="/feedback" className="hover:text-accent transition-colors">{d.footerFeedback}</Link>
      </footer>
    </main>
  );
}
