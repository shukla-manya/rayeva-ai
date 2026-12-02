"use client";

import { CatalogSection } from "@/components/CatalogSection";
import { ProposalSection } from "@/components/ProposalSection";
import { ImpactSection } from "@/components/ImpactSection";
import { SupportSection } from "@/components/SupportSection";
import { ArchitectureSection } from "@/components/ArchitectureSection";
import { LeafSVG } from "@/components/svg/LeafSVG";
import { SparkleSVG } from "@/components/svg/SparkleSVG";
import { HeroBranchSVG } from "@/components/svg/HeroBranchSVG";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-earth-200/50 bg-earth-50/90 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <span className="rounded-xl bg-forest-500/10 p-2 text-forest-600 transition-colors group-hover:bg-forest-500/15">
              <LeafSVG className="w-8 h-8" />
            </span>
            <span className="font-display text-xl font-semibold text-forest-800 tracking-tight">
              Rayeva AI
            </span>
          </a>
          <nav className="flex items-center gap-8 text-sm">
            <a href="#catalog" className="nav-link">Catalog</a>
            <a href="#proposals" className="nav-link">Proposals</a>
            <a href="#impact" className="nav-link">Impact</a>
            <a href="#support" className="nav-link">Support</a>
            <a href="#architecture" className="nav-link">Architecture</a>
            <a href="/api/ai-logs" target="_blank" rel="noopener noreferrer" className="nav-link">
              AI Logs
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-earth-200/50 bg-hero-mesh bg-earth-50 py-24 sm:py-28 px-6">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-forest-500/[0.04] blur-3xl" />
            <div className="absolute top-0 right-1/4 w-72 h-72 rounded-full bg-sage-400/[0.06] blur-2xl" />
            <div className="absolute bottom-0 left-1/3 w-64 h-64 rounded-full bg-earth-300/20 blur-2xl" />
          </div>
          <HeroBranchSVG />
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-forest-500/20 bg-white/60 px-4 py-2 text-sm text-forest-700 shadow-soft mb-8 backdrop-blur-sm">
              <SparkleSVG className="text-forest-500" />
              <span>Structured, production-ready AI</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-forest-800 tracking-display leading-[1.15] mb-6">
              Reduce manual catalog effort.
              <br />
              <span className="gradient-text">Better B2B proposals.</span>
            </h1>
            <p className="text-sage-600 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
              AI-powered modules for auto-categorization, proposal generation, impact reporting,
              and WhatsApp support—grounded in real business logic.
            </p>
          </div>
        </section>

        <CatalogSection />
        <ProposalSection />
        <ImpactSection />
        <SupportSection />
        <ArchitectureSection />
      </main>

      <footer className="border-t border-earth-200/50 bg-white/50 py-8 px-6 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-sage-500">
          <span>Rayeva – AI Systems Assignment · Full Stack / AI Intern</span>
          <span className="font-medium text-sage-600">
            Made with ♥ by Manya Shukla · 2026
          </span>
        </div>
      </footer>
    </div>
  );
}
