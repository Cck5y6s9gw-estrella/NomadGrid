import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import { autolinkCities } from "@/lib/autolink";

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

export type Article = {
  slug: string;
  title: { es: string; en: string };
  dek: { es: string; en: string };
  date: string;
  cover: string;
  bodyHtml: { es: string; en: string };
};

function splitLanguages(rawBody: string): { es: string; en: string } {
  const marker = "---EN---";
  const parts = rawBody.split(marker);
  return {
    es: (parts[0] || "").trim(),
    en: (parts[1] || "").trim(),
  };
}

function formatDate(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return typeof value === "string" ? value : "";
}

function readArticleFile(filename: string): Article {
  const slug = filename.replace(/\.md$/, "");
  const fullPath = path.join(ARTICLES_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const { es, en } = splitLanguages(content);

  return {
    slug,
    title: { es: data.title_es ?? "", en: data.title_en ?? "" },
    dek: { es: data.dek_es ?? "", en: data.dek_en ?? "" },
    date: formatDate(data.date),
    cover: data.cover ?? "",
    bodyHtml: {
      es: autolinkCities(marked.parse(es) as string, "es"),
      en: autolinkCities(marked.parse(en) as string, "en"),
    },
  };
}

export function getAllArticles(): Article[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md"));
  return files.map(readArticleFile).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getArticleBySlug(slug: string): Article | null {
  const fullPath = path.join(ARTICLES_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;
  return readArticleFile(`${slug}.md`);
}

export type RelatedArticle = { slug: string; title: { es: string; en: string }; dek: { es: string; en: string }; cover: string };

function citySlugsIn(a: Article): Set<string> {
  return new Set([...a.bodyHtml.es.matchAll(/\/cities\/([a-z0-9-]+)"/g)].map((m) => m[1]));
}

/** Artículos que comparten más ciudades con este (desempate: más recientes). */
export function getRelatedArticles(slug: string, n = 3): RelatedArticle[] {
  const all = getAllArticles();
  const me = all.find((a) => a.slug === slug);
  if (!me) return [];
  const mine = citySlugsIn(me);
  return all
    .filter((a) => a.slug !== slug)
    .map((a, i) => {
      let shared = 0;
      for (const c of citySlugsIn(a)) if (mine.has(c)) shared++;
      return { a, shared, i };
    })
    .sort((x, y) => y.shared - x.shared || x.i - y.i)
    .slice(0, n)
    .map(({ a }) => ({ slug: a.slug, title: a.title, dek: a.dek, cover: a.cover }));
}

export function getRecentArticles(n = 3): RelatedArticle[] {
  return getAllArticles()
    .slice(0, n)
    .map((a) => ({ slug: a.slug, title: a.title, dek: a.dek, cover: a.cover }));
}
