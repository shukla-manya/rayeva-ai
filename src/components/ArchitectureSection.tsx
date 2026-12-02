"use client";

import { ImpactSVG } from "@/components/svg/ImpactSVG";
import { WhatsAppSVG } from "@/components/svg/WhatsAppSVG";

export function ArchitectureSection() {
  return (
    <section id="architecture" className="py-20 px-6 scroll-mt-8">
      <div className="mx-auto max-w-6xl">
        <p className="section-label mb-2">Outlines</p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-800 tracking-tight mb-3">
          Architecture overview
        </h2>
        <p className="text-sage-600 mb-12 max-w-2xl leading-relaxed">
          All four modules implemented: Catalog, Proposals, Impact Reporting, Support Bot.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-card card-hover">
            <div className="flex items-center gap-4 mb-5">
              <div className="rounded-xl bg-forest-500/10 p-3 text-forest-600">
                <ImpactSVG className="svg-hover" />
              </div>
              <h3 className="font-display text-lg font-semibold text-forest-800">
                Module 3: AI Impact Reporting Generator
              </h3>
            </div>
            <ul className="space-y-2.5 text-sm text-sage-700 leading-relaxed">
              <li><strong className="text-forest-700">Input:</strong> Order line items (product IDs, quantities).</li>
              <li><strong className="text-forest-700">Logic:</strong> Product-level plastic/carbon/local flags; defaults where missing. Compute totals.</li>
              <li><strong className="text-forest-700">AI:</strong> Human-readable statement from computed metrics only.</li>
              <li><strong className="text-forest-700">Output:</strong> OrderImpact (plasticSavedGrams, carbonAvoidedKg, localSourcingSummary, statement).</li>
              <li><strong className="text-forest-700">API:</strong> POST /api/orders, POST /api/orders/[id]/impact.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-earth-200/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-card card-hover">
            <div className="flex items-center gap-4 mb-5">
              <div className="rounded-xl bg-forest-500/10 p-3 text-forest-600">
                <WhatsAppSVG className="svg-hover" />
              </div>
              <h3 className="font-display text-lg font-semibold text-forest-800">
                Module 4: AI WhatsApp Support Bot
              </h3>
            </div>
            <ul className="space-y-2.5 text-sm text-sage-700 leading-relaxed">
              <li><strong className="text-forest-700">Order status:</strong> Intent + order number → lookup in DB → reply with real status.</li>
              <li><strong className="text-forest-700">Return policy:</strong> Static FAQ; no DB writes.</li>
              <li><strong className="text-forest-700">Escalation:</strong> Refund/complaint/“manager” → escalate, set Order.escalatedAt, reply.</li>
              <li><strong className="text-forest-700">Logging:</strong> Every turn in AiLog (module: "whatsapp", conversationId).</li>
              <li><strong className="text-forest-700">API:</strong> POST /api/support/chat.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-sage-200/80 bg-sage-50/60 p-6 sm:p-8 shadow-soft">
          <h3 className="font-display text-lg font-medium text-forest-700 mb-3">Shared stack</h3>
          <p className="text-sm text-sage-700 leading-relaxed">
            Env-based API keys (<code className="rounded bg-white/80 px-1.5 py-0.5 text-forest-700 font-medium border border-sage-200">OPENAI_API_KEY</code>), structured JSON outputs with Zod validation,
            prompt + response logging to <code className="rounded bg-white/80 px-1.5 py-0.5 text-forest-700 font-medium border border-sage-200">AiLog</code>, clear separation between AI services and business logic (DB, validation in <code className="rounded bg-white/80 px-1.5 py-0.5 text-forest-700 font-medium border border-sage-200">src/services</code> and <code className="rounded bg-white/80 px-1.5 py-0.5 text-forest-700 font-medium border border-sage-200">src/lib</code>).
          </p>
        </div>
      </div>
    </section>
  );
}
