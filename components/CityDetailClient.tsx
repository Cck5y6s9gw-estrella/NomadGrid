"use client";

import Link from "@/components/LocaleLink";
import { imgW, imgSet } from "@/lib/img";
import Navbar from "./Navbar";
import CityBackdrop from "./CityBackdrop";
import FavoriteButton from "./FavoriteButton";
import CityGuideSection from "./CityGuideSection";
import CityEsimSection from "./CityEsimSection";
import Breadcrumbs from "./Breadcrumbs";
import SimilarCities from "./SimilarCities";
import CityFaq from "./CityFaq";
import { cities, type City } from "@/data/cities";
import { visaDisclaimer, visaDisclaimerEn } from "@/data/visaDisclaimer";
import type { CityGuide } from "@/data/cityGuides";
import { useLanguage } from "@/lib/i18n";
import { t, tCountry, tContinent, tClimate, tCity } from "@/lib/dictionary";
import { useCurrency } from "@/lib/currency";
import { getCityInsights } from "@/lib/cityInsights";
import { IconCoin, IconWifi, IconShield, IconSun, IconStar, IconUmbrella } from "./Icon";

export default function CityDetailClient({ city, guide, guideEn }: { city: City; guide: CityGuide; guideEn?: CityGuide }) {
  const { lang } = useLanguage();
  const { fmt } = useCurrency();
  const d = t(lang);

  const { strengths, considerations } = getCityInsights(city, cities, lang);

  const hasEnGuide = Boolean(guideEn);
  const activeGuide = lang === "en" && guideEn ? guideEn : guide;

  const stats = [
    { label: d.statCostMonth, value: fmt(city.costPerMonth, lang), Icon: IconCoin },
    { label: d.statInternetLabel, value: `${city.internetSpeed} Mbps`, Icon: IconWifi },
    { label: d.statSafetyLabel, value: `${city.safetyScore} / 10`, Icon: IconShield },
    { label: d.statClimateLabel, value: tClimate(city.climateType, lang), Icon: IconSun },
    { label: d.statQualityLabel, value: `${city.qualityOfLife} / 10`, Icon: IconStar },
    { label: d.statBeachLabel, value: city.hasBeach ? d.yes : d.no, Icon: IconUmbrella },
  ];

  const sourceRows = [
    {
      label: d.metricCost,
      value: `${fmt(city.costPerMonth, lang)}${d.perMonth}`,
      method: d.costOfLivingMethod,
      url: city.sources.costOfLiving,
    },
    {
      label: "Internet",
      value: `${city.internetSpeed} Mbps`,
      method: d.internetMethod,
      url: city.sources.internet,
    },
    {
      label: d.metricSafety,
      value: `${city.safetyScore} / 10`,
      method: d.safetyMethod,
      url: city.sources.safety,
    },
    {
      label: d.metricQuality,
      value: `${city.qualityOfLife} / 10`,
      method: d.qualityMethod,
      url: city.sources.qualityOfLife,
    },
  ];

  return (
    <main className="min-h-screen text-foreground">
      <CityBackdrop image={city.imageUrl} />
      <Navbar />

      {/* Hero image */}
      <div className="relative h-80 pt-14">
        <div className="absolute inset-0 hero-fade">
          <img
            src={imgW(city.imageUrl, 1600, 75)}
            srcSet={imgSet(city.imageUrl, [800, 1200, 1600])}
            sizes="100vw"
            width={1600}
            height={320}
            fetchPriority="high"
            decoding="async"
            alt={tCity(city.name, lang)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-6 pb-8">
          <p className="text-sm text-foreground/70 mb-1">{tCountry(city.country, lang)} · {tContinent(city.continent, lang)}</p>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-5xl text-foreground drop-shadow-[0_2px_14px_rgba(0,0,0,0.35)]">{tCity(city.name, lang)}</h1>
            <FavoriteButton citySlug={city.slug} variant="hero" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <Breadcrumbs
          items={[
            { es: "Inicio", en: "Home", href: "/" },
            { es: "Ciudades", en: "Cities", href: "/cities" },
            { es: tCity(city.name, "es"), en: tCity(city.name, "en") },
          ]}
        />
        {/* Resumen rápido */}
        <div className="bg-card border border-accent/20 rounded-2xl p-5 mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { v: fmt(city.costPerMonth, lang), l: lang === "en" ? "per month, excl. rent" : "al mes, sin alquiler" },
              { v: `${city.safetyScore}/10`, l: d.statSafetyLabel },
              { v: `${city.internetSpeed} Mbps`, l: "Internet" },
              { v: `${city.qualityOfLife}/10`, l: d.statQualityLabel },
            ].map((x) => (
              <div key={x.l}>
                <div className="font-serif text-3xl text-accent">{x.v}</div>
                <div className="text-xs text-muted mt-1">{x.l}</div>
              </div>
            ))}
          </div>
          {(strengths[0] || considerations[0]) && (
            <p className="text-sm text-muted mt-4 pt-4 border-t border-white/10">
              {strengths[0] && (
                <span>
                  <span className="text-emerald-400 font-medium">{lang === "en" ? "Great for: " : "Ideal para: "}</span>
                  {strengths.slice(0, 2).map((x) => x.label.toLowerCase()).join(", ")}.{" "}
                </span>
              )}
              {considerations[0] && (
                <span>
                  <span className="text-amber-400 font-medium">{lang === "en" ? "Less ideal: " : "No tan ideal: "}</span>
                  {considerations.slice(0, 2).map((x) => x.label.toLowerCase()).join(", ")}.
                </span>
              )}
            </p>
          )}
          <p className="text-xs text-muted/80 mt-3">
            {lang === "en" ? "Figures are estimates from public sources (Numbeo, Ookla, UN). " : "Cifras estimadas a partir de fuentes públicas (Numbeo, Ookla, ONU). "}
            <Link href="/metodologia" className="underline hover:text-accent">
              {lang === "en" ? "How we calculate this" : "Cómo lo calculamos"}
            </Link>
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-12">
          {stats.map((s, i) => (
            <div
              key={s.label}
              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
              className="animate-pop-in bg-card border border-white/10 rounded-2xl p-4 text-center shadow-lg shadow-black/20 hover:border-accent/70 transition-colors duration-300"
            >
              <s.Icon className="w-6 h-6 mx-auto mb-2 text-accent" />
              <div className="text-sm font-semibold text-foreground">{s.value}</div>
              <div className="text-xs text-muted mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <section>
              <h2 className="text-3xl mb-3">{d.aboutCity(tCity(city.name, lang))}</h2>
              <p className="text-muted leading-relaxed">{city.description[lang]}</p>
            </section>

            {/* Strengths & Considerations */}
            <section>
              <h2 className="text-3xl mb-4">{d.highlightedData}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-card border border-accent/20 rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-accent mb-3">{d.strengths}</h3>
                  {strengths.length > 0 ? (
                    <ul className="space-y-3">
                      {strengths.map((s) => (
                        <li key={s.label} className="text-sm text-muted">
                          <span className="text-foreground font-medium block">{s.label}</span>
                          {s.detail}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">{d.noStrengths}</p>
                  )}
                </div>
                <div className="bg-card border border-border rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-muted mb-3">{d.considerations}</h3>
                  {considerations.length > 0 ? (
                    <ul className="space-y-3">
                      {considerations.map((c) => (
                        <li key={c.label} className="text-sm text-muted">
                          <span className="text-foreground font-medium block">{c.label}</span>
                          {c.detail}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">{d.noConsiderations}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Visa, sanidad y barrios (guía ampliada) */}
            {guide && (
              <>
                <div className="bg-card border border-border rounded-2xl p-4 text-xs text-muted leading-relaxed">
                  {lang === "en" ? visaDisclaimerEn : visaDisclaimer}
                </div>
                {lang === "en" && !hasEnGuide && (
                  <div className="bg-accent/5 border border-accent/20 rounded-2xl p-4 text-xs text-muted leading-relaxed">
                    {d.guideNotTranslatedYet}
                  </div>
                )}
                <CityGuideSection title={d.visaFiscal} section={activeGuide.visaFiscal} sourcesLabel={d.sources} />
                <CityGuideSection title={d.sanidad} section={activeGuide.sanidad} sourcesLabel={d.sources} />
                <CityGuideSection title={d.barrios} section={activeGuide.barrios} sourcesLabel={d.sources} />
              </>
            )}

            {/* eSIM y datos móviles */}
            <CityEsimSection city={city} />


            {/* Sources */}
            <section>
              <h2 className="text-3xl mb-1">{d.dataSources}</h2>
              <p className="text-sm text-muted mb-4">{d.dataSourcesSubtitle}{" "}<Link href="/metodologia" className="text-accent hover:underline">{lang === "en" ? "Methodology" : "Metodología"}</Link></p>
              <div className="bg-card border border-border rounded-2xl divide-y divide-border">
                {sourceRows.map((row) => (
                  <div key={row.label} className="p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="sm:max-w-md">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-foreground">{row.label}</span>
                        <span className="text-xs text-accent font-medium">{row.value}</span>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">{row.method}</p>
                    </div>
                    <a href={row.url} target="_blank" rel="noopener noreferrer nofollow" className="shrink-0 text-xs font-medium text-accent hover:underline whitespace-nowrap">
                      {d.seeSource}
                    </a>
                  </div>
                ))}
              </div>
            </section>

            <CityFaq city={city} />

            <SimilarCities city={city} />
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Quick stats */}
            <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold mb-3">{d.summary}</h3>
              {[
                { label: d.summaryContinent, value: tContinent(city.continent, lang) },
                { label: d.summaryCurrency, value: city.currency },
                { label: d.summaryCost, value: fmt(city.costPerMonth, lang) },
                { label: d.summaryInternet, value: `${city.internetSpeed} Mbps` },
                { label: d.summarySafety, value: `${city.safetyScore} / 10` },
                { label: d.summaryQuality, value: `${city.qualityOfLife} / 10` },
              ].map((r) => (
                <div key={r.label} className="flex justify-between text-sm">
                  <span className="text-muted">{r.label}</span>
                  <span className="text-foreground font-medium">{r.value}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <Link href="/compare" className="block w-full text-center bg-accent text-white py-3 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
              {d.compareWithOther}
            </Link>
            <Link href="/cities" className="block w-full text-center border border-border text-foreground py-3 rounded-full text-sm font-medium hover:border-accent transition-colors">
              {d.seeAllCities}
            </Link>
          </div>
        </div>
      </div>

      <footer className="border-t border-border py-8 px-6 text-center text-xs text-muted mt-12">
        {d.footerText}
        <span className="mx-2">·</span>
        <Link href="/feedback" className="hover:text-accent transition-colors">{d.footerFeedback}</Link>
      </footer>
    </main>
  );
}
