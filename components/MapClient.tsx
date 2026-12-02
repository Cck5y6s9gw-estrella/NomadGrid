"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "@/components/LocaleLink";
import { Map as MaplibreMap, Marker, Popup, NavigationControl, config as maplibreConfig } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { cities, type City } from "@/data/cities";
import { pois } from "@/data/coworkings";
import { useLanguage } from "@/lib/i18n";
import { t, tCity } from "@/lib/dictionary";
import { IconSearch, IconMessage } from "@/components/Icon";
import { THEME_CHANGE_EVENT, type Theme } from "@/components/ThemeProvider";

const CATEGORY_COLORS: Record<string, string> = {
  coworking: "#ea580c",
  hotel: "#38bdf8",
  cafe: "#f59e0b",
};

const STYLE_DARK = "https://tiles.openfreemap.org/styles/dark";
const STYLE_LIGHT = "https://tiles.openfreemap.org/styles/positron";
const CITY_ZOOM = 13.2;
// Por debajo de este zoom solo se ven las ciudades (la vista de conjunto); a
// partir de aqui aparecen los coworkings de la zona, con su ficha al pulsar.
const POI_MIN_ZOOM = 10;

// Repinta la paleta oscura genérica del basemap con los colores de marca de Roavio
// (fondo #0b0f1a, tarjetas #121723, acento naranja #ea580c) para que el mapa se
// sienta parte de la app y no un widget de terceros aparte. Hay una variante
// para cada tema (ver applyBrandThemeLight más abajo), elegida según
// data-theme en <html> y reaplicada cuando el usuario cambia de tema.
function applyBrandThemeDark(map: MaplibreMap) {
  const setColor = (layerId: string, prop: string, color: string) => {
    try {
      (map.setPaintProperty as (id: string, prop: string, value: unknown) => void)(layerId, prop, color);
    } catch {
      // La capa puede no existir en todas las versiones del estilo; se ignora.
    }
  };

  setColor("background", "background-color", "#0b0f1a");
  setColor("water", "fill-color", "#0e2233");
  setColor("waterway", "line-color", "#0e2233");
  setColor("landcover_ice_shelf", "fill-color", "#0b0f1a");
  setColor("landcover_glacier", "fill-color", "#0b0f1a");
  setColor("landuse_residential", "fill-color", "#141a29");
  setColor("landcover_wood", "fill-color", "#152318");
  setColor("landuse_park", "fill-color", "#182a1c");
  setColor("building", "fill-color", "#161b2c");

  setColor("aeroway-taxiway", "line-color", "#2a2333");
  setColor("aeroway-area", "fill-color", "#0b0f1a");
  setColor("aeroway-runway", "line-color", "#0b0f1a");
  setColor("road_area_pier", "fill-color", "#0b0f1a");
  setColor("road_pier", "line-color", "#0b0f1a");

  setColor("highway_path", "line-color", "#2a2333");
  setColor("highway_minor", "line-color", "#241f33");
  setColor("highway_major_casing", "line-color", "rgba(234,88,12,0.18)");
  setColor("highway_major_inner", "line-color", "#3a2f4a");
  setColor("highway_major_subtle", "line-color", "#ea580c");
  setColor("highway_motorway_casing", "line-color", "rgba(234,88,12,0.35)");
  setColor("highway_motorway_subtle", "line-color", "#ea580c");

  setColor("railway_transit", "line-color", "#3a2f4a");
  setColor("railway_minor", "line-color", "#3a2f4a");
  setColor("railway", "line-color", "#3a2f4a");

  setColor("boundary_state", "line-color", "rgba(234,88,12,0.25)");
  setColor("boundary_country_z0-4", "line-color", "rgba(234,88,12,0.45)");
  setColor("boundary_country_z5-", "line-color", "rgba(234,88,12,0.45)");

  [
    "place_other",
    "place_suburb",
    "place_village",
    "place_town",
    "place_city",
    "place_city_large",
    "place_state",
    "place_country_other",
    "place_country_minor",
    "place_country_major",
  ].forEach((id) => {
    setColor(id, "text-color", "#f5f5f4");
    setColor(id, "text-halo-color", "#0b0f1a");
  });
}

// Variante clara — mismo criterio de capas, tonos de cartografía convencional
// (agua y parques con su tinte habitual) sobre una base blanca en vez de
// azul marino, coherente con --background en modo claro.
function applyBrandThemeLight(map: MaplibreMap) {
  const setColor = (layerId: string, prop: string, color: string) => {
    try {
      (map.setPaintProperty as (id: string, prop: string, value: unknown) => void)(layerId, prop, color);
    } catch {
      // La capa puede no existir en todas las versiones del estilo; se ignora.
    }
  };

  setColor("background", "background-color", "#ffffff");
  setColor("water", "fill-color", "#cfe3f0");
  setColor("waterway", "line-color", "#cfe3f0");
  setColor("landcover_ice_shelf", "fill-color", "#ffffff");
  setColor("landcover_glacier", "fill-color", "#ffffff");
  setColor("landuse_residential", "fill-color", "#f3f1ec");
  setColor("landcover_wood", "fill-color", "#e3ede1");
  setColor("landuse_park", "fill-color", "#e6f0e1");
  setColor("building", "fill-color", "#eceef2");

  setColor("aeroway-taxiway", "line-color", "#ddd7c0");
  setColor("aeroway-area", "fill-color", "#ffffff");
  setColor("aeroway-runway", "line-color", "#ffffff");
  setColor("road_area_pier", "fill-color", "#ffffff");
  setColor("road_pier", "line-color", "#ffffff");

  setColor("highway_path", "line-color", "#ddd7c0");
  setColor("highway_minor", "line-color", "#dde1e6");
  setColor("highway_major_casing", "line-color", "rgba(234,88,12,0.18)");
  setColor("highway_major_inner", "line-color", "#ced2da");
  setColor("highway_major_subtle", "line-color", "#ea580c");
  setColor("highway_motorway_casing", "line-color", "rgba(234,88,12,0.35)");
  setColor("highway_motorway_subtle", "line-color", "#ea580c");

  setColor("railway_transit", "line-color", "#c7cbd4");
  setColor("railway_minor", "line-color", "#c7cbd4");
  setColor("railway", "line-color", "#c7cbd4");

  setColor("boundary_state", "line-color", "rgba(234,88,12,0.25)");
  setColor("boundary_country_z0-4", "line-color", "rgba(234,88,12,0.45)");
  setColor("boundary_country_z5-", "line-color", "rgba(234,88,12,0.45)");

  [
    "place_other",
    "place_suburb",
    "place_village",
    "place_town",
    "place_city",
    "place_city_large",
    "place_state",
    "place_country_other",
    "place_country_minor",
    "place_country_major",
  ].forEach((id) => {
    setColor(id, "text-color", "#14181f");
    setColor(id, "text-halo-color", "#ffffff");
  });
}

export default function MapClient() {
  const { lang } = useLanguage();
  const d = t(lang);
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MaplibreMap | null>(null);
  const themeRef = useRef<Theme>("dark");
  const poiMarkersRef = useRef<Marker[]>([]);
  const cityMarkersRef = useRef<Marker[]>([]);
  const poiElsRef = useRef<HTMLDivElement[]>([]);
  const cityElsRef = useRef<HTMLDivElement[]>([]);

  const flyToCity = (city: City) => {
    mapRef.current?.flyTo({
      center: [city.coords.lng, city.coords.lat],
      zoom: CITY_ZOOM,
      duration: 1600,
      curve: 1.4,
    });
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibreConfig.WORKER_URL = "/maplibre-gl-worker.js";

    const initialTheme: Theme =
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    themeRef.current = initialTheme;

    const map = new MaplibreMap({
      container: containerRef.current,
      style: initialTheme === "light" ? STYLE_LIGHT : STYLE_DARK,
      center: [10, 20],
      zoom: 1.4,
      // Con el mundo completo visible a este zoom, dejar que se repita crea copias
      // fantasma de los marcadores en los bordes. Con una sola copia, todo queda
      // anclado a su sitio real.
      renderWorldCopies: false,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    mapRef.current = map;

    // El contenedor puede no tener aun su tamano final en el primer frame (layout
    // de flex/Tailwind sin asentar todavia), lo que descuadra la proyeccion de
    // lng/lat a pixeles y hace que los marcadores aparezcan mal colocados aunque
    // las teselas del mapa se vean bien (el canvas se estira por CSS). Un
    // ResizeObserver mantiene el mapa recalculando su tamano real siempre.
    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);
    map.resize();

    map.on("style.load", () => {
      (themeRef.current === "light" ? applyBrandThemeLight : applyBrandThemeDark)(map);
    });

    function handleThemeChange(e: Event) {
      const next = (e as CustomEvent<Theme>).detail;
      themeRef.current = next;
      map.setStyle(next === "light" ? STYLE_LIGHT : STYLE_DARK);
    }
    window.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);

    map.on("load", () => {
      // Ciudades — un punto discreto por cada una de las 45, para ubicarlas de un
      // vistazo. Al hacer clic, la cámara se acerca hasta el nivel de calle.
      cities.forEach((city, index) => {
        const el = document.createElement("div");
        el.className = "roavio-city-marker";
        el.title = tCity(city.name, lang);
        el.innerHTML = `
          <span class="roavio-city-marker__ring">
            <span class="roavio-city-marker__photo" style="background-image:url('${city.imageUrl}')"></span>
          </span>
        `;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          setSelectedCity(city);
          flyToCity(city);
        });

        const marker = new Marker({ element: el })
          .setLngLat([city.coords.lng, city.coords.lat])
          .addTo(map);
        cityMarkersRef.current.push(marker);
        cityElsRef.current.push(el);

        // Fundido de entrada por opacidad — nunca transform, para no pisar el
        // translate que MapLibre aplica al mismo elemento para posicionarlo.
        window.setTimeout(() => el.classList.add("is-visible"), 15 + (index % 12) * 20);
      });

      // Coworkings (y, más adelante, hoteles y cafés) — el detalle que aparece al
      // acercarse a una ciudad.
      pois.forEach((poi) => {
        const el = document.createElement("div");
        el.className = "roavio-poi-marker";
        el.style.setProperty("--poi-color", CATEGORY_COLORS[poi.category]);
        el.innerHTML = `<span class="roavio-poi-marker__pin"></span>`;

        const neighborhood = lang === "es" ? poi.neighborhood.es : poi.neighborhood.en;
        const price = poi.priceInfo ? (lang === "es" ? poi.priceInfo.es : poi.priceInfo.en) : "";
        const websiteHost = poi.website ? poi.website.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
        const popupHtml = `
          <div style="font-family: inherit; min-width: 200px; max-width: 240px;">
            ${
              poi.imageUrl
                ? `<div style="margin:-10px -10px 8px; border-radius:8px 8px 0 0; overflow:hidden; height:110px;"><img src="${poi.imageUrl}" alt="${poi.name}" style="width:100%; height:100%; object-fit:cover; display:block;" /></div>`
                : ""
            }
            <div style="display:flex; align-items:center; gap:6px; margin-bottom:6px;">
              <span style="display:inline-block; width:7px; height:7px; border-radius:50%; background:${CATEGORY_COLORS[poi.category]};"></span>
              <span style="font-size:10px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:#a8a29e;">${d.mapPoiCoworkingLabel}</span>
            </div>
            <div style="font-weight: 700; font-size: 14px; color:#0b0f1a; line-height:1.25; margin-bottom:4px;">${poi.name}</div>
            <div style="font-size: 12px; color:#57534e; margin-bottom:${price ? "3px" : "0"};"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#78716c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:3px;"><path d="M12 21.5s6.7-7 6.7-12.2a6.7 6.7 0 1 0-13.4 0c0 5.2 6.7 12.2 6.7 12.2Z"/><circle cx="12" cy="9.3" r="2.3"/></svg>${neighborhood}</div>
            ${price ? `<div style="font-size: 12px; color:#57534e; margin-bottom:2px;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#78716c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:3px;"><circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.3c0-1 .9-1.6 2.2-1.6 1.4 0 2.3.6 2.3 1.5 0 1.9-4.5 1.3-4.5 3.3 0 1 1 1.6 2.3 1.6 1.3 0 2.2-.6 2.2-1.6"/></svg>${price}</div>` : ""}
            ${
              poi.website
                ? `<a href="${poi.website}" target="_blank" rel="noopener noreferrer" style="display:flex; align-items:center; gap:4px; margin-top:8px; padding-top:8px; border-top:1px solid #e7e5e4; font-size:12px; font-weight:600; color:#ea580c; text-decoration:none;">${d.mapPoiVisitWebsite} (${websiteHost}) ↗</a>`
                : ""
            }
          </div>
        `;

        const marker = new Marker({ element: el, anchor: "bottom" })
          .setLngLat([poi.lng, poi.lat])
          .setPopup(new Popup({ offset: 18 }).setHTML(popupHtml))
          .addTo(map);
        poiMarkersRef.current.push(marker);
        poiElsRef.current.push(el);
      });

      // Nunca a la vez: de lejos solo se ven las ciudades (foto grande); al
      // ampliar por encima del umbral, las ciudades se retiran y aparecen los
      // pines de coworking de esa zona, para no saturar el mapa.
      //
      // Además, a nivel de mundo hay ~45 ciudades y muchas están muy cerca
      // entre sí (Europa sobre todo), así que el pin de ciudad se ENCOGE de
      // forma continua cuanto más alejado está el zoom: a zoom mundial es un
      // punto pequeño y nítido; según te acercas a una región va creciendo
      // hasta su tamaño completo justo antes de que aparezcan los coworkings.
      // Esto evita que se amontonen/solapen decenas de fotos grandes a la vez.
      const CITY_SCALE_MIN_ZOOM = 1.5;
      const CITY_SCALE_MAX_ZOOM = POI_MIN_ZOOM;
      const CITY_SCALE_FLOOR = 0.34;

      const updateLayerVisibility = () => {
        const zoom = map.getZoom();
        const zoomedIn = zoom >= POI_MIN_ZOOM;
        poiElsRef.current.forEach((el) => el.classList.toggle("is-visible", zoomedIn));

        const t = Math.min(
          1,
          Math.max(0, (zoom - CITY_SCALE_MIN_ZOOM) / (CITY_SCALE_MAX_ZOOM - CITY_SCALE_MIN_ZOOM))
        );
        const scale = CITY_SCALE_FLOOR + (1 - CITY_SCALE_FLOOR) * t;
        cityElsRef.current.forEach((el) => {
          el.classList.toggle("is-hidden-zoomed", zoomedIn);
          el.style.setProperty("--city-scale", scale.toFixed(3));
        });
      };
      map.on("zoom", updateLayerVisibility);
      // La primera pasada respeta el fundido de entrada escalonado de las
      // ciudades — solo forzamos los coworkings si ya se arranca ampliado.
      updateLayerVisibility();

      map.resize();
    });

    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
      resizeObserver.disconnect();
      poiMarkersRef.current.forEach((m) => m.remove());
      poiMarkersRef.current = [];
      poiElsRef.current = [];
      cityMarkersRef.current.forEach((m) => m.remove());
      cityMarkersRef.current = [];
      cityElsRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    return cities.filter((c) => c.name.toLowerCase().includes(q) || tCity(c.name, lang).toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  function selectCity(city: City) {
    setSelectedCity(city);
    setQuery("");
  }

  function expandToCity() {
    if (!selectedCity) return;
    flyToCity(selectedCity);
  }

  return (
    <div className="relative w-full h-[calc(100vh-56px)] overflow-hidden">
      <div ref={containerRef} className="w-full h-full bg-background" />

      {/* Resplandor de marca — pura atmósfera, no interactivo */}
      <div
        className="pointer-events-none absolute inset-0 z-[900]"
        style={{
          background:
            "radial-gradient(900px 560px at 88% -12%, rgba(234,88,12,0.22) 0%, rgba(234,88,12,0) 60%), radial-gradient(700px 480px at -8% 112%, rgba(234,88,12,0.14) 0%, rgba(234,88,12,0) 60%)",
        }}
      />

      {/* Panel de búsqueda — lado derecho, solo para navegar el mapa */}
      <div className="absolute top-4 right-4 z-[1000] w-80 max-w-[calc(100%-2rem)]">
        <div className="bg-[var(--card-solid)] backdrop-blur border border-border rounded-2xl p-3 shadow-xl shadow-black/30">
          <div className="relative">
            <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value) setSelectedCity(null);
              }}
              placeholder={d.mapSearchPlaceholder}
              className="w-full bg-background border border-border rounded-xl pl-9 pr-3.5 py-2.5 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent/60 transition-colors"
            />
          </div>

          {filtered.length > 0 && (
            <div className="mt-2 max-h-80 overflow-y-auto space-y-1">
              {filtered.map((city) => (
                <button
                  key={city.slug}
                  onClick={() => selectCity(city)}
                  className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-accent/10 transition-colors text-left"
                >
                  <img
                    src={city.imageUrl}
                    alt={tCity(city.name, lang)}
                    className="w-11 h-11 rounded-lg object-cover flex-shrink-0"
                  />
                  <span className="text-sm font-medium text-foreground">{tCity(city.name, lang)}</span>
                </button>
              ))}
            </div>
          )}

          {selectedCity && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={selectedCity.imageUrl}
                  alt={tCity(selectedCity.name, lang)}
                  className="w-12 h-12 rounded-xl object-cover flex-shrink-0 ring-2 ring-accent/40"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate">{tCity(selectedCity.name, lang)}</div>
                  <button
                    onClick={() => setSelectedCity(null)}
                    className="text-xs text-muted hover:text-accent transition-colors"
                  >
                    {d.mapChangeCity}
                  </button>
                </div>
              </div>
              <button
                onClick={expandToCity}
                className="w-full flex items-center justify-center gap-2 bg-accent text-white px-4 py-3 rounded-xl font-semibold text-sm shadow-lg shadow-accent/30 hover:opacity-90 hover:shadow-accent/50 active:scale-[0.98] transition-all"
              >
                {d.mapExpandCta}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Leyenda — abajo a la izquierda */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className="bg-[var(--card-solid)] backdrop-blur border border-border rounded-2xl px-4 py-3 shadow-xl shadow-black/30 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-foreground font-medium">
            <span className="w-3 h-3 rounded-full inline-block bg-accent ring-2 ring-white/70" />
            {d.mapLegendCity}
          </div>
          <div className="flex items-center gap-2 text-foreground font-medium">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ background: CATEGORY_COLORS.coworking, boxShadow: `0 0 8px ${CATEGORY_COLORS.coworking}80` }}
            />
            {d.mapLegendCoworking}
          </div>
          <div className="flex items-center gap-2 text-muted">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block opacity-70"
              style={{ background: CATEGORY_COLORS.hotel }}
            />
            {d.mapLegendHotel}
          </div>
          <div className="flex items-center gap-2 text-muted">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block opacity-70"
              style={{ background: CATEGORY_COLORS.cafe }}
            />
            {d.mapLegendCafe}
          </div>
        </div>
      </div>

      {/* CTA de feedback — abajo a la derecha, para reportar un coworking
          que falte o algo que este mal. */}
      <div className="absolute bottom-4 right-4 z-[1000]">
        <Link
          href="/feedback?type=coworking"
          className="flex items-center gap-2 bg-[var(--card-solid)] backdrop-blur border border-border hover:border-accent/60 rounded-full pl-3 pr-4 py-2.5 shadow-xl shadow-black/30 text-xs font-medium text-foreground hover:text-accent transition-colors"
        >
          <IconMessage className="w-4 h-4 text-accent" />
          {d.mapFeedbackCtaShort}
        </Link>
      </div>
    </div>
  );
}
