"use client";

import { useState } from "react";
import { ProposalSVG } from "@/components/svg/ProposalSVG";
import { LeafSVG } from "@/components/svg/LeafSVG";

type ProposalGenerated = {
  suggestedMix: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    sustainabilityNotes?: string;
  }>;
  budgetAllocation: Record<string, number>;
  totalEstimatedCost: number;
  impactSummary: { headline: string; bullets: string[] };
};

export function ProposalSection() {
  const [budgetLimit, setBudgetLimit] = useState("");
  const [preferences, setPreferences] = useState("");
  const [useCase, setUseCase] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ generated: ProposalGenerated } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const budget = parseFloat(budgetLimit);
    if (Number.isNaN(budget) || budget <= 0) {
      setError("Enter a valid positive budget.");
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/proposals/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          budgetLimit: budget,
          preferences: preferences.trim() || undefined,
          useCase: useCase.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const gen = result?.generated;

  return (
    <section id="proposals" className="py-20 px-6 bg-sage-50/40 border-y border-earth-200/40 scroll-mt-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start gap-4 mb-12">
          <div className="rounded-2xl bg-forest-500/10 p-3.5 text-forest-600 transition-all duration-300 hover:scale-105 hover:bg-forest-500/15 shadow-soft">
            <ProposalSVG className="w-10 h-10 svg-hover" />
          </div>
          <div>
            <p className="section-label mb-1">Module 2</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-800 tracking-tight">
              AI B2B Proposal Generator
            </h2>
            <p className="text-sage-600 text-sm mt-1.5 leading-relaxed">
              Sustainable product mix, budget allocation, cost breakdown, impact summary · Stored in DB
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          <div className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-card card-hover">
            <h3 className="font-display text-lg font-medium text-forest-700 mb-5">New proposal</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Budget limit *</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  placeholder="e.g. 5000"
                  className="input-elegant"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Preferences (optional)</label>
                <input
                  type="text"
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="e.g. focus on packaging, compostable"
                  className="input-elegant"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1.5">Use case (optional)</label>
                <input
                  type="text"
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  placeholder="e.g. office catering for 50 people"
                  className="input-elegant"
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
                {loading ? "Generating…" : "Generate proposal"}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {gen && (
              <>
                <div className="rounded-2xl border-l-4 border-l-forest-500 border border-earth-200/60 bg-white/90 p-6 shadow-soft">
                  <h3 className="font-display text-lg font-medium text-forest-700 mb-2">Impact summary</h3>
                  <p className="font-medium text-forest-800 mb-4 leading-snug">{gen.impactSummary.headline}</p>
                  <ul className="space-y-2 text-sm text-sage-700">
                    {gen.impactSummary.bullets.map((b, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span className="text-forest-500 mt-0.5">•</span>
                        <span className="leading-relaxed">{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 shadow-card card-hover">
                  <h3 className="font-display text-lg font-medium text-forest-700 mb-4">Product mix</h3>
                  <ul className="space-y-3 text-sm">
                    {gen.suggestedMix.map((item, i) => (
                      <li
                        key={i}
                        className="flex justify-between items-start gap-4 py-3 border-b border-earth-100 last:border-0"
                      >
                        <div>
                          <p className="font-medium text-forest-800">{item.productName}</p>
                          <p className="text-sage-600 text-xs mt-0.5">
                            {item.quantity} × {item.unitPrice} = {item.totalPrice}
                          </p>
                          {item.sustainabilityNotes && (
                            <p className="text-xs text-forest-600 mt-1">{item.sustainabilityNotes}</p>
                          )}
                        </div>
                        <span className="font-semibold text-forest-700 tabular-nums">{item.totalPrice}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 pt-4 border-t border-earth-200 flex justify-between font-semibold text-forest-800">
                    <span>Total (≤ budget)</span>
                    <span className="tabular-nums">{gen.totalEstimatedCost}</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-earth-200/60 bg-white/80 p-6 shadow-soft">
                  <h3 className="font-display text-lg font-medium text-forest-700 mb-3">Budget allocation</h3>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(gen.budgetAllocation).map(([cat, amt]) => (
                      <span
                        key={cat}
                        className="rounded-xl bg-sage-100/80 px-3 py-2 text-sm text-sage-800 font-medium border border-sage-200/60"
                      >
                        {cat}: {amt}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
            {!gen && (
              <div className="rounded-2xl border border-dashed border-earth-200 bg-earth-50/50 p-12 text-center">
                <ProposalSVG className="w-14 h-14 mx-auto mb-4 text-sage-300" />
                <p className="text-sage-600 text-sm max-w-xs mx-auto leading-relaxed">
                  Enter a budget and click Generate to see a suggested B2B proposal.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
