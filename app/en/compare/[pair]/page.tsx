import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import PairPage, { pairTexts } from "@/components/PairPage";
import { allPairs, parsePair, pairSlug } from "@/lib/pairs";
import { alts } from "@/lib/seo";

export function generateStaticParams() {
  return [...allPairs()].map((pair) => ({ pair }));
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }): Promise<Metadata> {
  const { pair } = await params;
  const t = pairTexts(pair, "en");
  if (!t) return {};
  const robots = allPairs().has(pair) ? undefined : { index: false, follow: true };
  const url = `https://www.roavio.es/en/compare/${pair}`;
  return {
    title: t.title,
    description: t.description,
    robots,
    alternates: alts(`/compare/${pair}`, "en"),
    openGraph: { title: t.title, description: t.description, url, images: [{ url: t.a.imageUrl }] },
    twitter: { card: "summary_large_image", title: t.title, description: t.description, images: [t.a.imageUrl] },
  };
}

export default async function ComparePairEn({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const parsed = parsePair(pair);
  if (!parsed) notFound();
  const canonical = pairSlug(parsed[0].slug, parsed[1].slug);
  if (canonical !== pair) permanentRedirect(`/en/compare/${canonical}`);
  return <PairPage pair={pair} lang="en" />;
}
