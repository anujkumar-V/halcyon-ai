"use client";

import React from "react";
import {
  Clock,
  DollarSign,
  Moon,
  Activity,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { MetricsResponse, IncidentListResponse } from "@/lib/types";
import { formatCurrency, formatNumber, formatTimeAgo } from "@/lib/utils";

interface MetricsHistoryDashboardProps {
  metrics: MetricsResponse | null;
  incidents: IncidentListResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectIncident?: (incidentId: string) => void;
}

export const MetricsHistoryDashboard: React.FC<MetricsHistoryDashboardProps> = ({
  metrics,
  incidents,
  loading,
  error,
  onRefresh,
}) => {
  const summary = metrics?.summary;

  return (
    <section id="metrics-dashboard" className="space-y-6 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white tracking-tight">
            MTTR Evidence & Incident History
          </h2>
          <p className="text-xs font-mono text-zinc-400 mt-0.5">
            Empirical telemetry tracking AI speedup vs 42-minute on-call baseline.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-xs font-mono text-zinc-300 transition-colors disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* 4 Sharp KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Total Incidents */}
        <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 shadow-md space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Total Triaged</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {summary ? formatNumber(summary.total_incidents_triaged) : "—"}
          </div>
          <div className="text-[11px] font-mono text-zinc-500">
            {summary
              ? `${summary.code_bugs_count} Code Bugs • ${summary.vendor_outages_count} Vendor Outages`
              : "Awaiting telemetry..."}
          </div>
        </div>

        {/* Card 2: AI Triage Latency */}
        <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 shadow-md space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Avg AI Latency</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {summary ? `${summary.avg_ai_triage_latency_seconds}s` : "—"}
          </div>
          <div className="text-[11px] font-mono text-emerald-400 font-medium">
            vs 42m (2,520s) Human Baseline
          </div>
        </div>

        {/* Card 3: Dollars Preserved */}
        <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 shadow-md space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Dollars Preserved</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {summary ? formatCurrency(summary.total_revenue_saved_usd) : "—"}
          </div>
          <div className="text-[11px] font-mono text-zinc-500">
            Calculated via live burn rate
          </div>
        </div>

        {/* Card 4: Engineer Sleep Hours Saved */}
        <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 shadow-md space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Sleep Hours Preserved</span>
            <Moon className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {summary ? `${summary.total_time_saved_hours}h` : "—"}
          </div>
          <div className="text-[11px] font-mono text-purple-400/90 font-medium">
            No 3 AM pager wakeups
          </div>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/20 text-xs font-mono text-red-300 flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>Error loading metrics: {error}</span>
        </div>
      )}

      {/* Recent Incidents Table */}
      <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] shadow-2xl overflow-hidden">
        <div className="px-4 py-3 bg-zinc-900/60 border-b border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-mono text-zinc-400 font-medium">
            Historical Incident Ledger ({incidents?.total || 0})
          </span>
          <span className="text-[11px] font-mono text-zinc-500">
            Stored in SQLite (WAL Mode)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-900/40 text-zinc-400 border-b border-zinc-800/80">
              <tr>
                <th className="py-2.5 px-4 font-medium">Incident</th>
                <th className="py-2.5 px-4 font-medium">Service</th>
                <th className="py-2.5 px-4 font-medium">Severity</th>
                <th className="py-2.5 px-4 font-medium">Classification</th>
                <th className="py-2.5 px-4 font-medium">Burn Rate</th>
                <th className="py-2.5 px-4 font-medium">AI Latency</th>
                <th className="py-2.5 px-4 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {loading && !incidents ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-500">
                    Loading incident ledger...
                  </td>
                </tr>
              ) : incidents && incidents.items.length > 0 ? (
                incidents.items.map((inc) => (
                  <tr
                    key={inc.incident_id}
                    className="hover:bg-zinc-900/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-white truncate max-w-xs">
                      {inc.title}
                    </td>
                    <td className="py-3 px-4 text-zinc-400">
                      <span className="px-1.5 py-0.5 rounded bg-zinc-800/80 border border-zinc-700/50 text-[11px]">
                        {inc.service_name}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inc.severity === "P1" || inc.severity === "P0"
                            ? "bg-red-500/10 text-red-400 border border-red-500/30"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          inc.classification === "VENDOR_OUTAGE"
                            ? "bg-amber-500/10 text-amber-300"
                            : "bg-red-500/10 text-red-300"
                        }`}
                      >
                        {inc.classification === "VENDOR_OUTAGE" ? "Vendor Outage" : "Code Bug"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-amber-300 font-medium">
                      {formatCurrency(inc.burn_rate_per_minute)}/min
                    </td>
                    <td className="py-3 px-4 text-emerald-400">
                      {inc.ai_triage_latency_seconds}s
                    </td>
                    <td className="py-3 px-4 text-right text-zinc-500">
                      {formatTimeAgo(inc.created_at)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-500">
                    No incidents recorded yet. Simulate a 3 AM crash above to log the first incident!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
