import type { Metadata } from "next";
import { alts } from "@/lib/seo";
import HomeClient from "@/components/HomeClient";
import { getRecentArticles } from "@/lib/articles";

export const metadata: Metadata = {
  alternates: alts("/", "es"),
};

export default function Home() {
  return <HomeClient articles={getRecentArticles(3)} />;
}
