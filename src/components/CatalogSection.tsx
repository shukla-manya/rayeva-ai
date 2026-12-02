"use client";

import { useState } from "react";
import { CatalogSVG } from "@/components/svg/CatalogSVG";
import { LeafSVG } from "@/components/svg/LeafSVG";

type Product = {
  id: string;
  name: string;
  primaryCategory: string;
  subCategory: string | null;
  seoTags: string[];
  sustainabilityFilters: string[];
  createdAt: string;
};

export function CatalogSection() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    product: Product;
    generated: { primaryCategory: string; subCategory: string; seoTags: string[]; sustainabilityFilters: string[] };
  } | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [listLoaded, setListLoaded] = useState(false);

  async function loadProducts() {
    if (listLoaded) return;
    try {
      const res = await fetch("/api/catalog/products");
      const data = await res.json();
      if (data.products) setProducts(data.products);
      setListLoaded(true);
    } catch {
      setListLoaded(true);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/catalog/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
      setProducts((prev) => [data.product, ...prev]);
      setListLoaded(true);
      setName("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="catalog" className="py-20 px-6 scroll-mt-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start gap-4 mb-12">
          <div className="rounded-2xl bg-forest-500/10 p-3.5 text-forest-600 transition-all duration-300 hover:scale-105 hover:bg-forest-500/15 shadow-soft">
            <CatalogSVG className="w-10 h-10 svg-hover" />
          </div>
          <div>
            <p className="section-label mb-1">Module 1</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-800 tracking-tight">
              AI Auto-Category & Tag Generator
            </h2>
            <p className="text-sage-600 text-sm mt-1.5 leading-relaxed">
              Primary category, sub-category, 5–10 SEO tags, sustainability filters · Stored in DB
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <div
            className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-card card-hover"
            onMouseEnter={loadProducts}
          >
            <h3 className="font-display text-lg font-medium text-forest-700 mb-5">Generate from product</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Product name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bamboo fibre coffee cups"
                  className="input-elegant"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Description (optional)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description for better accuracy"
                  rows={3}
                  className="input-elegant resize-none"
                />
              </div>
              {error && (
                <p className="text-red-600 text-sm bg-red-50/80 rounded-xl px-3 py-2 border border-red-100">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <LeafSVG className="w-5 h-5" />
                )}
                {loading ? "Generating…" : "Generate & save"}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {result && (
              <div className="rounded-2xl border border-forest-500/20 bg-gradient-to-b from-forest-500/5 to-transparent p-6 shadow-soft">
                <h3 className="font-display text-lg font-medium text-forest-700 mb-4">Generated (saved)</h3>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="section-label text-sage-500">Primary</dt>
                    <dd className="font-medium text-forest-800 mt-0.5">{result.generated.primaryCategory}</dd>
                  </div>
                  <div>
                    <dt className="section-label text-sage-500">Sub-category</dt>
                    <dd className="font-medium text-forest-800 mt-0.5">{result.generated.subCategory}</dd>
                  </div>
                  <div>
                    <dt className="section-label text-sage-500">SEO tags</dt>
                    <dd className="flex flex-wrap gap-2 mt-1.5">
                      {result.generated.seoTags.map((t, i) => (
                        <span
                          key={i}
                          className="rounded-lg bg-white/90 px-2.5 py-1 text-sage-700 border border-sage-200/80 text-xs font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </dd>
                  </div>
                  <div>
                    <dt className="section-label text-sage-500">Sustainability filters</dt>
                    <dd className="flex flex-wrap gap-2 mt-1.5">
                      {result.generated.sustainabilityFilters.map((f, i) => (
                        <span
                          key={i}
                          className="rounded-lg bg-forest-500/15 text-forest-700 px-2.5 py-1 text-xs font-medium border border-forest-500/20"
                        >
                          {f}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <div
              className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-card card-hover"
              onMouseEnter={loadProducts}
            >
              <h3 className="font-display text-lg font-medium text-forest-700 mb-4">Catalog (from DB)</h3>
              {products.length === 0 ? (
                <div className="rounded-xl border border-dashed border-earth-200 bg-earth-50/50 py-12 text-center">
                  <CatalogSVG className="w-12 h-12 mx-auto text-sage-300 mb-3" />
                  <p className="text-sage-500 text-sm">Generate a product to see entries here.</p>
                </div>
              ) : (
                <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {products.map((p) => (
                    <li
                      key={p.id}
                      className="rounded-xl border border-earth-200/60 bg-earth-50/40 p-4 transition-all duration-200 hover:bg-earth-50/80 hover:border-earth-200"
                    >
                      <p className="font-medium text-forest-800">{p.name}</p>
                      <p className="text-xs text-sage-600 mt-1">
                        {p.primaryCategory}
                        {p.subCategory ? ` · ${p.subCategory}` : ""}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {p.sustainabilityFilters.slice(0, 4).map((f, i) => (
                          <span key={i} className="text-xs rounded-md bg-forest-500/10 text-forest-600 px-2 py-0.5 font-medium">
                            {f}
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
