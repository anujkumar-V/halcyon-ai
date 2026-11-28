"use client";

import React, { useEffect, useState, useCallback } from "react";
import { HeroSection } from "@/components/HeroSection";
import { IncidentWarRoom } from "@/components/IncidentWarRoom";
import { TriageResultPanel } from "@/components/TriageResultPanel";
import { MetricsHistoryDashboard } from "@/components/MetricsHistoryDashboard";
import { HealthResponse, IncidentListResponse, MetricsResponse, TriageResult } from "@/lib/types";
import { fetchHealth, fetchIncidents, fetchMetrics } from "@/lib/api";

export default function WarRoomPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState<boolean>(true);

  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [incidents, setIncidents] = useState<IncidentListResponse | null>(null);
  const [metricsLoading, setMetricsLoading] = useState<boolean>(true);
  const [metricsError, setMetricsError] = useState<string | null>(null);

  const [latestTriage, setLatestTriage] = useState<TriageResult | null>(null);

  const loadHealth = async () => {
    try {
      setHealthLoading(true);
      const data = await fetchHealth();
      setHealth(data);
    } catch {
      setHealth(null);
    } finally {
      setHealthLoading(false);
    }
  };

  const loadTelemetry = useCallback(async () => {
    try {
      setMetricsLoading(true);
      setMetricsError(null);
      const [metricsData, incidentsData] = await Promise.all([
        fetchMetrics(),
        fetchIncidents(15, 0),
      ]);
      setMetrics(metricsData);
      setIncidents(incidentsData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load telemetry.";
      setMetricsError(msg);
    } finally {
      setMetricsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
    loadTelemetry();
    const interval = setInterval(loadHealth, 25000);
    return () => clearInterval(interval);
  }, [loadTelemetry]);

  const handleTriageComplete = (result: TriageResult) => {
    setLatestTriage(result);
    loadTelemetry();
    setTimeout(() => {
      const el = document.getElementById("triage-result");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  };

  const handleScrollToWarRoom = () => {
    const el = document.getElementById("war-room");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col font-sans">
      <HeroSection
        health={health}
        healthLoading={healthLoading}
        onCtaClick={handleScrollToWarRoom}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-white tracking-tight">
              Incident War Room
            </h2>
            <p className="text-xs font-mono text-zinc-400 mt-0.5">
              Paste unformatted logs or test instantly using 1-Click crash presets.
            </p>
          </div>
          <IncidentWarRoom onTriageComplete={handleTriageComplete} />
        </section>

        {latestTriage && (
          <section className="space-y-4 pt-2">
            <div>
              <h3 className="text-xl font-semibold text-white tracking-tight">
                Autonomous Triage Diagnosis &amp; Hotfix
              </h3>
              <p className="text-xs font-mono text-zinc-400 mt-0.5">
                Generated in {latestTriage.mttr_metrics.ai_triage_latency_seconds}s via Gemini &amp; Olostep live scraping.
              </p>
            </div>
            <TriageResultPanel result={latestTriage} />
          </section>
        )}

        <MetricsHistoryDashboard
          metrics={metrics}
          incidents={incidents}
          loading={metricsLoading}
          error={metricsError}
          onRefresh={loadTelemetry}
        />
      </main>

      <footer className="border-t border-zinc-800/80 py-6 bg-zinc-950/80 text-xs font-mono text-zinc-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>Halcyon AI • Homingo Hackathon (Track B3: The AI On-Call Engineer)</div>
          <div className="flex items-center gap-4 text-zinc-400">
            <span>Next.js 14 App Router</span>
            <span>•</span><span>FastAPI (Python)</span>
            <span>•</span><span>Olostep API</span>
            <span>•</span><span>Gemini API</span>
            <span>•</span><span>SQLite WAL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
