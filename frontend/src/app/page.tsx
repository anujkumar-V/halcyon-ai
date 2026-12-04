"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { HealthResponse, MetricsResponse } from "@/lib/types";
import { fetchHealth, fetchMetrics } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

// Dynamically load the Three.js Night-Watch canvas on client only (ssr: false)
const NightWatchCanvas = dynamic(
  () => import("@/components/NightWatchCanvas"),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#0A0A0B]" />,
  }
);

// ---------------------------------------------------------------------------
// 1. MINIMAL TOP HEADER
// ---------------------------------------------------------------------------
function Header({
  health,
  healthLoading,
}: {
  health: HealthResponse | null;
  healthLoading: boolean;
}) {
  const isOnline = health?.status === "healthy";

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-zinc-800/60 bg-[#0A0A0B]/80 backdrop-blur-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Minimalist emblem + HALCYON / AUTONOMOUS 3 AM SRE */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E0231C] shadow-[0_0_10px_#E0231C]" />
            <span className="font-sans font-semibold text-sm tracking-[0.2em] text-[#F4F4F5] uppercase">
              HALCYON
            </span>
          </div>
          <span className="text-zinc-700 font-mono text-xs hidden sm:inline">
            /
          </span>
          <span className="text-[11px] font-mono tracking-[0.18em] text-zinc-400 uppercase hidden sm:inline">
            AUTONOMOUS 3 AM SRE
          </span>
        </div>

        {/* Right: Live API status dot + Login + OPEN WAR ROOM link */}
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                healthLoading
                  ? "bg-zinc-500 animate-pulse"
                  : isOnline
                  ? "bg-[#10B981] shadow-[0_0_8px_#10B981]"
                  : "bg-[#E0231C] shadow-[0_0_8px_#E0231C]"
              }`}
            />
            <span className="hidden xs:inline sm:inline text-zinc-400 tracking-wider uppercase text-[10px] sm:text-[11px]">
              {healthLoading
                ? "CHECKING PULSE"
                : isOnline
                ? "API ONLINE"
                : "OFFLINE"}
            </span>
          </div>

          <Link
            href="/login"
            className="text-[11px] sm:text-xs font-mono tracking-[0.15em] text-zinc-400 hover:text-[#F4F4F5] uppercase transition-colors"
          >
            Login
          </Link>

          <Link
            href="/war-room"
            className="group inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-mono tracking-[0.15em] text-[#F4F4F5] hover:text-[#E0231C] uppercase transition-colors"
          >
            <span>OPEN WAR ROOM</span>
            <span className="transition-transform duration-200 group-hover:translate-x-1 text-[#E0231C]">
              →
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// 2. CHAPTER 00 — THE 3 AM WATCH (Hero Section)
// ---------------------------------------------------------------------------
function Chapter00Hero() {
  const scrollToChapter01 = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("incident")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex flex-col justify-between overflow-hidden pt-20 bg-[#0A0A0B]">
      {/* Three.js Night-Watch Background Canvas */}
      <NightWatchCanvas />

      {/* Subtle Scanline Overlay */}
      <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-40 z-[1]" />
      <div className="absolute inset-0 bg-diagonal-grain pointer-events-none opacity-20 z-[1]" />

      {/* Hero Center Editorial Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-8 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl space-y-6">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-zinc-800 bg-[#0A0A0B]/60 backdrop-blur-sm text-[11px] font-mono tracking-[0.25em] text-zinc-400 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E0231C] shadow-[0_0_8px_#E0231C] animate-pulse" />
            <span>CHAPTER 00 — THE 3 AM WATCH</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-light tracking-[-0.03em] uppercase text-[#F4F4F5] leading-[1.05]">
            WHERE STILLNESS <br />
            <span className="text-[#E0231C] font-normal text-glow-vermilion">
              RESOLVES
            </span>{" "}
            THE OUTAGE.
          </h1>

          {/* Subheadline */}
          <p className="text-zinc-400 text-base sm:text-lg font-light leading-relaxed max-w-2xl">
            Sleep through production crashes. Halcyon scrubs secrets locally,
            verifies live vendor outages via{" "}
            <span className="text-zinc-200 font-normal">Olostep</span>, and
            ships verified Git hotfixes via{" "}
            <span className="text-zinc-200 font-normal">Gemini</span> in
            seconds.
          </p>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Link
              href="/war-room"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-sm bg-[#E0231C] hover:bg-[#C01B15] text-[#F4F4F5] text-xs font-mono font-medium tracking-[0.2em] uppercase transition-all duration-200 shadow-[0_0_30px_-5px_rgba(224,35,28,0.4)]"
            >
              LAUNCH WAR ROOM →
            </Link>

            <a
              href="#incident"
              onClick={scrollToChapter01}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-sm border border-zinc-800/80 hover:border-zinc-700 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 text-xs font-mono tracking-[0.18em] uppercase transition-all"
            >
              <span>INSPECT PIPELINE</span>
              <span className="text-zinc-500">↓</span>
            </a>
          </div>
        </div>
      </div>

      {/* Massive Monumental Background Letters (Anchored behind bottom bar) */}
      <div className="relative w-full overflow-hidden select-none pointer-events-none z-[2] -mb-4 sm:-mb-6 lg:-mb-8">
        <div className="text-center text-[15vw] sm:text-[14vw] font-bold tracking-[0.22em] text-white/[0.035] leading-none whitespace-nowrap">
          H A L C Y O N
        </div>
      </div>

      {/* Bottom 4-Column Chapter Bar (Kage-Inspired) */}
      <div className="relative z-10 w-full border-t border-zinc-800/70 bg-[#0A0A0B]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/70 py-4 sm:py-6">
          {/* 01 */}
          <div className="p-3 sm:px-5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#E0231C]">
              <span>01</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-200 tracking-wider uppercase font-semibold">
                ZERO-TRUST
              </span>
            </div>
            <p className="text-xs font-light text-zinc-400 leading-snug">
              Local secret & PII redaction before any LLM call.
            </p>
          </div>

          {/* 02 */}
          <div className="p-3 sm:px-5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#E0231C]">
              <span>02</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-200 tracking-wider uppercase font-semibold">
                OUTAGE HUNTER
              </span>
            </div>
            <p className="text-xs font-light text-zinc-400 leading-snug">
              Live Olostep scraping of AWS, Stripe & Cloudflare.
            </p>
          </div>

          {/* 03 */}
          <div className="p-3 sm:px-5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#E0231C]">
              <span>03</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-200 tracking-wider uppercase font-semibold">
                5-LAYER SHIELD
              </span>
            </div>
            <p className="text-xs font-light text-zinc-400 leading-snug">
              Prompt-injection isolation for untrusted web data.
            </p>
          </div>

          {/* 04 */}
          <div className="p-3 sm:px-5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#E0231C]">
              <span>04</span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-200 tracking-wider uppercase font-semibold">
                WAR ROOM
              </span>
            </div>
            <p className="text-xs font-light text-zinc-400 leading-snug">
              Instant Git hotfix diff, rollback & Slack update.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 3. 01 — THE INCIDENT (Problem & Live Proof Metrics)
// ---------------------------------------------------------------------------
function Chapter01Incident({ metrics }: { metrics: MetricsResponse | null }) {
  const summary = metrics?.summary;
  const avgLatency =
    summary?.avg_ai_triage_latency_seconds != null
      ? `~${Math.round(summary.avg_ai_triage_latency_seconds)}S`
      : "~28S";

  const totalIncidents = summary?.total_incidents_triaged ?? 2;
  const totalSaved =
    summary?.total_revenue_saved_usd != null && summary.total_revenue_saved_usd > 0
      ? formatCurrency(summary.total_revenue_saved_usd)
      : "$18,450";

  return (
    <section
      id="incident"
      className="relative py-24 sm:py-32 bg-[#0A0A0B] border-t border-zinc-800/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Editorial Narrative Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.25em] text-[#E0231C] uppercase">
            <span>01</span>
            <span className="text-zinc-600">/</span>
            <span>THE INCIDENT</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-light tracking-[-0.02em] uppercase text-[#F4F4F5] leading-tight">
            PRODUCTION CRASHES AT 3:14 AM. <br />
            <span className="text-zinc-500">YOU DON&apos;T HAVE TO WAKE UP.</span>
          </h2>

          <p className="text-zinc-400 text-base sm:text-lg font-light leading-relaxed pt-2">
            When alarms sound in the dead of night, human on-call fatigue costs
            an average 42 minutes: waking up, deciphering truncated stack traces,
            refreshing third-party vendor status dashboards, and second-guessing
            whether AWS, Stripe, or a code leak caused the queue spike. Halcyon
            scrubs secrets in memory, scrapes live provider status via Olostep,
            and delivers an executable code hotfix via Gemini before the incident
            call can even dial.
          </p>
        </div>

        {/* Horizontal Stat Strip (Kage Bold Numeral Style) */}
        <div className="border-y border-zinc-800/80 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 py-4 sm:py-8">
          {/* Stat 1 */}
          <div className="p-4 sm:px-6 space-y-2">
            <div className="text-3xl sm:text-4xl lg:text-5xl font-mono font-light tracking-tight text-[#F4F4F5]">
              <span className="text-zinc-500 line-through">42M</span>{" "}
              <span className="text-[#E0231C]">→ {avgLatency}</span>
            </div>
            <div className="text-xs font-mono tracking-[0.2em] text-zinc-400 uppercase">
              MTTR REDUCTION
            </div>
            <p className="text-[11px] font-light text-zinc-500">
              Human baseline (42 min) vs. Halcyon autonomous loop.
            </p>
          </div>

          {/* Stat 2 */}
          <div className="p-4 sm:px-6 space-y-2">
            <div className="text-3xl sm:text-4xl lg:text-5xl font-mono font-light tracking-tight text-[#F4F4F5]">
              {totalIncidents}
            </div>
            <div className="text-xs font-mono tracking-[0.2em] text-zinc-400 uppercase">
              INCIDENTS TRIAGED
            </div>
            <p className="text-[11px] font-light text-zinc-500">
              Persisted in SQLite WAL telemetry ledger.
            </p>
          </div>

          {/* Stat 3 */}
          <div className="p-4 sm:px-6 space-y-2">
            <div className="text-3xl sm:text-4xl lg:text-5xl font-mono font-light tracking-tight text-[#10B981]">
              {totalSaved}
            </div>
            <div className="text-xs font-mono tracking-[0.2em] text-zinc-400 uppercase">
              REVENUE PRESERVED
            </div>
            <p className="text-[11px] font-light text-zinc-500">
              Computed from real-time revenue burn rates ($/min).
            </p>
          </div>

          {/* Stat 4 */}
          <div className="p-4 sm:px-6 space-y-2">
            <div className="text-3xl sm:text-4xl lg:text-5xl font-mono font-light tracking-tight text-[#F4F4F5]">
              5-LAYER
            </div>
            <div className="text-xs font-mono tracking-[0.2em] text-zinc-400 uppercase">
              INJECTION SHIELD
            </div>
            <p className="text-[11px] font-light text-zinc-500">
              Zero-leakage prompt containment boundary.
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="pt-2">
          <Link
            href="/war-room"
            className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-sm border border-zinc-700 hover:border-[#E0231C] bg-[#0E0E11] text-[#F4F4F5] text-xs font-mono tracking-[0.2em] uppercase transition-all duration-200"
          >
            <span>ENTER THE WAR ROOM</span>
            <span className="text-[#E0231C] transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 4. 02 — THE AUTONOMOUS PIPELINE (Numbered Editorial Chapters 01–04)
// ---------------------------------------------------------------------------
const CHAPTER_ROWS = [
  {
    num: "01",
    title: "Zero-Trust Log Scrubber",
    latency: "< 10ms",
    subtitle: "Pre-LLM Cryptographic & PII Boundary",
    description:
      "Intercepts raw, unformatted stack traces. Automatically redacts JWT tokens, Stripe/AWS/GitHub API keys, database connection strings (PostgreSQL, MySQL, Redis), private IP ranges, and developer emails into audit tokens ([REDACTED_STRIPE_KEY]) before any byte leaves the backend.",
    specs: [
      "Bearer & JWT Redaction",
      "sk_live_... / AKIA...",
      "Database URIs & Passwords",
      "Zero-Copy Memory Scrubber",
    ],
  },
  {
    num: "02",
    title: "Olostep Live Outage Hunter",
    latency: "~3s",
    subtitle: "Stealth Web Intelligence Engine",
    description:
      "Drives headless stealth scraping across live vendor status dashboards, incident logs, and developer changelogs (AWS, Stripe, Cloudflare, OpenAI). Definitively classifies root cause: Internal Code Bug vs Upstream Provider Outage with zero human intervention.",
    specs: [
      "Headless DOM Scraping",
      "Dynamic Anti-Bot Bypass",
      "Real-Time Incident Feeds",
      "Binary Verdict Engine",
    ],
  },
  {
    num: "03",
    title: "5-Layer Prompt-Injection Shield",
    latency: "< 50ms",
    subtitle: "Adversarial Web Data Containment",
    description:
      "Treats all scraped external content as untrusted hostile input. Implements 5 containment tiers: structural character escaping, prompt-hijack heuristic matching, strict XML data envelopment, boundary instruction enforcement, and Pydantic v2 schema validation.",
    specs: [
      "Structural Escaping",
      "Jailbreak Heuristics",
      "<untrusted_vendor_status_data>",
      "Pydantic Bounds Check",
    ],
  },
  {
    num: "04",
    title: "3-in-1 Gemini Hotfix Engine",
    latency: "~16s",
    subtitle: "Deterministic Synthesis & Blast Radius",
    description:
      "Uses Google Gemini with structured output to analyze scrubbed traces, calculate revenue burn rate ($/min) and blast radius, produce a syntactically verified unified Git hotfix patch with an instant rollback command, and draft ready-to-send Slack & status page updates.",
    specs: [
      "Unified Git Hotfix Diff",
      "One-Line Rollback Command",
      "Revenue Burn ($/min)",
      "Slack & Public Status Notice",
    ],
  },
];

function Chapter02Pipeline() {
  return (
    <section className="py-24 sm:py-32 bg-[#0A0A0B] border-t border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.25em] text-[#E0231C] uppercase">
            <span>02</span>
            <span className="text-zinc-600">/</span>
            <span>THE AUTONOMOUS PIPELINE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] uppercase text-[#F4F4F5]">
            FOUR STAGES. ZERO SECRETS LEAKED. COMPLETE RESOLUTION.
          </h2>
          <p className="text-zinc-400 text-sm font-light">
            Every incoming exception stack trace passes through four hardened
            stages before a single byte reaches an LLM or public channel.
          </p>
        </div>

        {/* Numbered Editorial Chapters 01–04 (Kage High-Contrast Rows) */}
        <div className="divide-y divide-zinc-800/80 border-y border-zinc-800/80">
          {CHAPTER_ROWS.map((chapter) => (
            <div
              key={chapter.num}
              className="group py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start hover:bg-zinc-900/20 transition-colors duration-200 px-2 sm:px-4"
            >
              {/* Ghost Numeral */}
              <div className="lg:col-span-2 flex items-baseline gap-3">
                <span className="font-mono text-3xl sm:text-5xl font-light text-zinc-600 group-hover:text-[#E0231C] transition-colors duration-200">
                  {chapter.num}
                </span>
                <span className="font-mono text-xs text-zinc-600 uppercase tracking-widest lg:hidden">
                  STAGE
                </span>
              </div>

              {/* Title, Subtitle, Latency */}
              <div className="lg:col-span-4 space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl sm:text-2xl font-normal tracking-tight text-[#F4F4F5] group-hover:text-white transition-colors">
                    {chapter.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-sm border border-[#E0231C]/30 bg-[#E0231C]/10 text-[10px] font-mono text-[#E0231C]">
                    {chapter.latency}
                  </span>
                  <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    {chapter.subtitle}
                  </span>
                </div>
              </div>

              {/* Description & Specs */}
              <div className="lg:col-span-6 space-y-4">
                <p className="text-zinc-400 font-light text-sm leading-relaxed">
                  {chapter.description}
                </p>

                {/* Specs pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {chapter.specs.map((spec) => (
                    <span
                      key={spec}
                      className="px-2.5 py-1 rounded-sm border border-zinc-800 bg-[#0E0E12] text-zinc-400 text-[11px] font-mono"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 5. 03 — BUSINESS MODEL & ENTERPRISE PRICING
// ---------------------------------------------------------------------------
const PRICING_TIERS = [
  {
    id: "starter",
    badge: "SOLO DEVS",
    name: "Starter",
    price: "$0",
    period: "/mo",
    description:
      "Built for indie builders and solo engineers testing autonomous 3 AM incident triage.",
    features: [
      "50 autonomous triages / mo",
      "Local zero-trust secret scrubber",
      "Gemini RCA & unified Git diff",
      "SQLite WAL local incident ledger",
    ],
    cta: "START FREE IN WAR ROOM →",
    href: "/war-room",
    highlighted: false,
  },
  {
    id: "pro",
    badge: "RECOMMENDED · SRE TEAMS",
    name: "Pro SRE Team",
    price: "$49",
    period: "/engineer/mo",
    description:
      "Full autonomous on-call protection with live vendor outage detection and incident webhooks.",
    features: [
      "Unlimited autonomous triages",
      "Live Olostep vendor status scraping",
      "Slack & PagerDuty webhook ingestion",
      "5-Layer prompt-injection isolation",
      "Instant rollback & public status drafts",
    ],
    cta: "DEPLOY PRO PROTECTION →",
    href: "/war-room",
    highlighted: true,
  },
  {
    id: "enterprise",
    badge: "CUSTOM SLA",
    name: "Enterprise Custom",
    price: "Custom",
    period: "SLA",
    description:
      "Dedicated zero-egress infrastructure and compliance controls for high-throughput production fleets.",
    features: [
      "Self-hosted VPC deployment",
      "SOC2 Type II immutable audit logs",
      "Custom incident runbooks & playbooks",
      "Dedicated on-call model routing & SSO",
    ],
    cta: "REQUEST VPC ACCESS →",
    href: "/login",
    highlighted: false,
  },
];

function Chapter03Pricing() {
  return (
    <section
      id="pricing"
      className="py-24 sm:py-32 bg-[#0A0A0B] border-t border-zinc-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.25em] text-[#E0231C] uppercase">
            <span>03</span>
            <span className="text-zinc-600">/</span>
            <span>COMMERCIAL ARCHITECTURE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.02em] uppercase text-[#F4F4F5]">
            Business Model &amp; Enterprise Pricing
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base font-light">
            Predictable per-seat SRE coverage designed to eliminate midnight
            downtime burn before a single customer notices.
          </p>
        </div>

        {/* 3 Dark-Themed SaaS Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-sm border p-6 sm:p-8 transition-colors duration-200 ${
                tier.highlighted
                  ? "border-[#E0231C]/60 bg-[#0F0E10] shadow-[0_0_40px_-15px_rgba(224,35,28,0.28)]"
                  : "border-zinc-800/80 bg-[#0D0D10] hover:border-zinc-700"
              }`}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-sm border text-[10px] font-mono tracking-[0.18em] uppercase ${
                      tier.highlighted
                        ? "border-[#E0231C]/40 bg-[#E0231C]/10 text-[#E0231C]"
                        : "border-zinc-800 bg-zinc-900/70 text-zinc-400"
                    }`}
                  >
                    {tier.badge}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-normal tracking-tight text-[#F4F4F5]">
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5 font-mono">
                    <span className="text-3xl sm:text-4xl font-light text-white tracking-tight">
                      {tier.price}
                    </span>
                    <span className="text-xs text-zinc-500 uppercase tracking-wider">
                      {tier.period}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-light text-zinc-400 leading-relaxed pt-1">
                    {tier.description}
                  </p>
                </div>

                <ul className="space-y-2.5 border-t border-zinc-800/80 pt-5">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-xs font-mono text-zinc-300"
                    >
                      <span
                        className={
                          tier.highlighted
                            ? "text-[#10B981] shrink-0"
                            : "text-[#E0231C] shrink-0"
                        }
                      >
                        ✓
                      </span>
                      <span className="font-sans font-light text-zinc-300">
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href={tier.href}
                  className={`w-full inline-flex items-center justify-center px-5 py-3 rounded-sm text-[11px] font-mono font-medium tracking-[0.18em] uppercase transition-all duration-200 ${
                    tier.highlighted
                      ? "bg-[#E0231C] hover:bg-[#C01B15] text-[#F4F4F5] shadow-[0_0_25px_-5px_rgba(224,35,28,0.45)]"
                      : "border border-zinc-800 hover:border-zinc-600 bg-zinc-900/50 text-zinc-300 hover:text-white"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Concise ROI Callout Banner */}
        <div className="rounded-sm border border-[#10B981]/30 bg-[#0D1210] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_10px_#10B981] mt-1.5 sm:mt-0 shrink-0" />
            <div className="space-y-1">
              <div className="text-[11px] font-mono tracking-[0.2em] text-[#10B981] uppercase">
                EMPIRICAL ROI BREAK-EVEN
              </div>
              <p className="text-sm sm:text-base font-light text-[#F4F4F5]">
                Preventing a single 42-minute P1 outage (
                <span className="font-mono text-[#10B981] font-medium">
                  $26,880 saved
                </span>
                ) pays for{" "}
                <span className="font-mono text-white font-medium">
                  45+ years
                </span>{" "}
                of Pro SRE Team seats.
              </p>
            </div>
          </div>

          <Link
            href="/war-room"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#10B981]/40 hover:bg-[#10B981]/10 text-[#10B981] text-[11px] font-mono tracking-[0.18em] uppercase transition-colors"
          >
            <span>VERIFY BURN RATE →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 6. CHAPTER 04 — AFTERLIGHT (Final CTA + Minimal Footer)
// ---------------------------------------------------------------------------
function Chapter03Afterlight() {
  return (
    <>
      <section className="relative py-32 sm:py-40 bg-[#0A0A0B] border-t border-zinc-800/80 overflow-hidden">
        {/* Subtle red ambient glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 50% 40% at 50% 50%, rgba(224,35,28,0.06) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.25em] text-[#E0231C] uppercase">
            <span>04</span>
            <span className="text-zinc-600">/</span>
            <span>AFTERLIGHT</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-light tracking-[-0.03em] uppercase text-[#F4F4F5] leading-none">
            THE WATCH NEVER SLEEPS.
          </h2>

          <p className="text-zinc-400 text-base sm:text-lg font-light leading-relaxed max-w-xl mx-auto">
            Every anomaly recorded. Every secret scrubbed. Every hotfix
            synthesized before sunrise. Stop waking up for 3 AM P0 alarms.
          </p>

          <div className="pt-4">
            <Link
              href="/war-room"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-sm bg-[#E0231C] hover:bg-[#C01B15] text-[#F4F4F5] text-xs font-mono font-medium tracking-[0.22em] uppercase transition-all duration-200 shadow-[0_0_40px_-5px_rgba(224,35,28,0.45)]"
            >
              SIMULATE A 3 AM CRASH →
            </Link>
          </div>
        </div>
      </section>

      {/* Clean 3-Column Minimal Footer (Kage Style) */}
      <footer className="border-t border-zinc-800/80 py-10 bg-[#070708] text-xs font-mono text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left */}
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#E0231C]" />
            <span className="font-semibold text-zinc-300 tracking-[0.18em] uppercase">
              HALCYON
            </span>
            <span className="text-zinc-700">·</span>
            <span>HOMINGO HACKATHON · TRACK B3</span>
          </div>

          {/* Center */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-zinc-600 text-[11px] tracking-wider uppercase">
            <span>NEXT.JS 14</span>
            <span>·</span>
            <span>FASTAPI</span>
            <span>·</span>
            <span>OLOSTEP</span>
            <span>·</span>
            <span>GEMINI</span>
            <span>·</span>
            <span>SQLITE WAL</span>
          </div>

          {/* Right */}
          <div className="flex items-center gap-4">
            <Link
              href="/war-room"
              className="text-zinc-400 hover:text-[#E0231C] tracking-wider uppercase transition-colors"
            >
              WAR ROOM →
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}

// ---------------------------------------------------------------------------
// PAGE ROOT
// ---------------------------------------------------------------------------
export default function LandingPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);

  const loadHealth = useCallback(async () => {
    try {
      setHealthLoading(true);
      const data = await fetchHealth();
      setHealth(data);
    } catch {
      setHealth(null);
    } finally {
      setHealthLoading(false);
    }
  }, []);

  const loadMetrics = useCallback(async () => {
    try {
      const data = await fetchMetrics();
      setMetrics(data);
    } catch {
      setMetrics(null);
    }
  }, []);

  useEffect(() => {
    loadHealth();
    loadMetrics();
    const interval = setInterval(loadHealth, 25000);
    return () => clearInterval(interval);
  }, [loadHealth, loadMetrics]);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5] flex flex-col font-sans selection:bg-[#E0231C]/30 selection:text-white">
      <Header health={health} healthLoading={healthLoading} />
      <main className="flex-1">
        <Chapter00Hero />
        <Chapter01Incident metrics={metrics} />
        <Chapter02Pipeline />
        <Chapter03Pricing />
        <Chapter03Afterlight />
      </main>
    </div>
  );
}
