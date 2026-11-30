import { cities, type City } from "@/data/cities";
import { vsArticles } from "@/lib/vsArticles";

export function similarCities(city: City, n: number): City[] {
  return cities
    .filter((c) => c.slug !== city.slug)
    .map((c) => ({
      c,
      score:
        Math.abs(c.costPerMonth - city.costPerMonth) / Math.max(city.costPerMonth, 1) +
        Math.abs(c.safetyScore - city.safetyScore) / 10 +
        Math.abs(c.qualityOfLife - city.qualityOfLife) / 10 +
        (c.country === city.country ? -0.35 : 0) +
        (c.continent === city.continent ? -0.1 : 0) +
        (c.hasBeach === city.hasBeach ? -0.05 : 0),
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, n)
    .map((x) => x.c);
}

export function pairSlug(a: string, b: string): string {
  const [x, y] = a < b ? [a, b] : [b, a];
  return `${x}-vs-${y}`;
}

let cache: Set<string> | null = null;
export function allPairs(): Set<string> {
  if (cache) return cache;
  const set = new Set<string>();
  // Solo se enlazan e indexan los pares más útiles: el vecino más parecido de cada ciudad
  // y los pares con artículo "X vs Y". El resto de pares sigue funcionando pero con noindex.
  for (const c of cities) for (const o of similarCities(c, 1)) set.add(pairSlug(c.slug, o.slug));
  for (const v of vsArticles) set.add(pairSlug(v.slugs[0], v.slugs[1]));
  cache = set;
  return set;
}

export function hasPair(a: string, b: string): boolean {
  return allPairs().has(pairSlug(a, b));
}

export function parsePair(pair: string): [City, City] | null {
  const parts = pair.split("-vs-");
  if (parts.length !== 2) return null;
  const [a, b] = parts;
  const ca = cities.find((c) => c.slug === a);
  const cb = cities.find((c) => c.slug === b);
  return ca && cb ? [ca, cb] : null;
}
