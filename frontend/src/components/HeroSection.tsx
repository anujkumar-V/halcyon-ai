"use client";

import React from "react";
import { ShieldCheck, Globe, Cpu, ArrowDownRight, Terminal } from "lucide-react";
import { StatusPill } from "./StatusPill";
import { HealthResponse } from "@/lib/types";

interface HeroSectionProps {
  health: HealthResponse | null;
  healthLoading: boolean;
  onCtaClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  health,
  healthLoading,
  onCtaClick,
}) => {
  const getHealthStatus = () => {
    if (healthLoading) return "loading";
    if (!health || health.status !== "healthy") return "error";
    return "healthy";
  };

  return (
    <section className="relative pt-12 pb-16 border-b border-zinc-800/80 bg-obsidian-950 overflow-hidden">
      {/* Fine Dot Grid & SVG Ray Matrix */}
      <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-emerald-500/5 via-sky-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Badges & Backend Pulse */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-900/80 text-[11px] font-mono text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Homingo Hackathon Track B3: The AI On-Call Engineer</span>
          </div>

          <StatusPill
            status={getHealthStatus()}
            label={
              healthLoading
                ? "Checking Backend..."
                : health?.status === "healthy"
                ? `FastAPI Online (WAL Mode) • SQLite OK`
                : "Backend Offline (Port 8000)"
            }
          />
        </div>

        {/* Headline & Mission */}
        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-white">
            Halcyon{" "}
            <span className="text-zinc-500 font-normal">
              — Your 3 AM AI On-Call Engineer.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            When alarms fire at 3 AM, human SREs face an average{" "}
            <span className="text-zinc-200 font-medium underline decoration-red-500/60 underline-offset-4">
              42-minute baseline MTTR
            </span>
            . Halcyon executes an autonomous sub-minute response loop: scrubs
            sensitive secrets locally, scrapes live vendor status via{" "}
            <span className="text-zinc-200 font-medium">Olostep API</span>, and
            synthesizes verified hotfix diffs via{" "}
            <span className="text-zinc-200 font-medium">Gemini</span>.
          </p>
        </div>

        {/* Feature Signals Strip & CTA */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            onClick={onCtaClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs font-mono transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)] active:scale-95"
          >
            <Terminal className="w-4 h-4" />
            <span>Open Incident War Room</span>
            <ArrowDownRight className="w-3.5 h-3.5" />
          </button>

          <div className="hidden sm:flex items-center gap-6 pl-4 border-l border-zinc-800 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Zero-Trust Pre-LLM Scrubber</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-sky-400" />
              <span>Olostep Live Outage Scraper</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>Sub-60s MTTR Guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
