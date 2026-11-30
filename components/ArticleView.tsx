"use client";

import { useState } from "react";
import Link from "@/components/LocaleLink";
import Navbar from "./Navbar";
import { useLanguage } from "@/lib/i18n";
import { imgW } from "@/lib/img";
import type { Article, RelatedArticle } from "../lib/articles";

type Lang = "es" | "en";

export default function ArticleView({ article, related = [] }: { article: Article; related?: RelatedArticle[] }) {
  const { lang: ctxLang } = useLanguage();
  const [lang, setLang] = useState<Lang>(ctxLang);

  return (
    <>
      <Navbar />
      <main className="relative overflow-hidden min-h-screen bg-background text-foreground px-6 pt-28 pb-20">
        <div className="relative mx-auto max-w-2xl animate-fade-up">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/articulos"
              className="text-sm text-muted hover:text-accent transition-colors"
            >
              {lang === "es" ? "← Volver a artículos" : "← Back to articles"}
            </Link>

            <div className="flex gap-2">
              <button
                onClick={() => setLang("es")}
                className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
                  lang === "es"
                    ? "bg-accent text-white border-accent"
                    : "border-border text-muted hover:border-accent/60"
                }`}
              >
                ES
              </button>
              <button
                onClick={() => setLang("en")}
                className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
                  lang === "en"
                    ? "bg-accent text-white border-accent"
                    : "border-border text-muted hover:border-accent/60"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {article.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.cover}
              alt={article.title[lang]}
              fetchPriority="high"
              decoding="async"
              className="w-full h-72 object-cover rounded-3xl border border-border shadow-lg shadow-black/20 mb-8"
            />
          )}

          <p className="text-xs text-muted uppercase tracking-wide mb-3">
            {article.date}
          </p>
          <h1 className="font-serif text-5xl tracking-tight leading-tight mb-3">
            {article.title[lang]}
          </h1>
          <p className="text-lg text-muted mb-10">{article.dek[lang]}</p>

          <div
            className="article-body"
            dangerouslySetInnerHTML={{ __html: article.bodyHtml[lang] }}
          />

          {related.length > 0 && (
            <section className="mt-14">
              <h2 className="text-2xl font-extrabold tracking-tight mb-5">
                {lang === "es" ? "Sigue leyendo" : "Keep reading"}
              </h2>
              <div className="grid gap-4">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/articulos/${r.slug}`}
                    className="group flex gap-4 rounded-2xl border border-border p-3 hover:border-accent/60 transition-colors"
                  >
                    {r.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imgW(r.cover, 300)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="w-24 h-24 sm:w-28 sm:h-24 rounded-xl object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug group-hover:text-accent transition-colors">
                        {r.title[lang] || r.title.es}
                      </p>
                      <p className="text-sm text-muted mt-1 line-clamp-2">{r.dek[lang] || r.dek.es}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="mt-16 pt-6 border-t border-border">
            <Link
              href="/articulos"
              className="text-sm font-medium text-accent hover:text-accent/80 transition-colors"
            >
              {lang === "es" ? "← Ver todos los artículos" : "← See all articles"}
            </Link>
          </div>

          <style>{`
            .article-body h2 { font-size: 1.5rem; font-weight: 800; letter-spacing: -0.01em; margin: 32px 0 14px; color: var(--foreground); }
            .article-body p { margin: 0 0 18px; font-size: 1.05rem; line-height: 1.75; color: var(--foreground-soft); }
            .article-body strong { color: var(--foreground); }
            .article-body a { color: var(--accent); text-decoration: underline; text-underline-offset: 2px; }
            .article-body img { border-radius: 14px; margin: 20px 0; max-width: 100%; }
            .article-body ul, .article-body ol { margin: 0 0 18px; padding-left: 24px; color: var(--foreground-soft); line-height: 1.7; }
          `}</style>
        </div>
      </main>
    </>
  );
}