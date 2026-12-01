import { cities } from "@/data/cities";

// Deterministic PRNG so the pick is stable within a day
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Cities featured on the home page. Rotates every day (UTC), picks cities with
 * solid scores, avoids the 5 most recently added (shown in their own section)
 * and spreads the picks across continents when possible.
 */
export function getFeaturedSlugs(n = 4, now: Date = new Date()): string[] {
  const day = Math.floor(now.getTime() / 86_400_000);
  const rand = mulberry32(day * 2654435761);
  const recent = new Set(cities.slice(-5).map((c) => c.slug));
  let pool = cities.filter((c) => !recent.has(c.slug) && c.safetyScore >= 5.5 && c.qualityOfLife >= 6);
  if (pool.length < n) pool = cities.filter((c) => !recent.has(c.slug));
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked: typeof cities = [];
  const used = new Set<string>();
  for (const c of shuffled) {
    if (picked.length >= n) break;
    if (!used.has(c.continent)) {
      picked.push(c);
      used.add(c.continent);
    }
  }
  for (const c of shuffled) {
    if (picked.length >= n) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked.map((c) => c.slug);
}
