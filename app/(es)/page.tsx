import type { Metadata } from "next";
import { alts } from "@/lib/seo";
import HomeClient from "@/components/HomeClient";
import { getRecentArticles } from "@/lib/articles";
import { getFeaturedSlugs } from "@/lib/featured";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: alts("/", "es"),
};

export default function Home() {
  return <HomeClient articles={getRecentArticles(3)} featuredSlugs={getFeaturedSlugs(4)} />;
}
