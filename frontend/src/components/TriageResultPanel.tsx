"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  AlertOctagon,
  Flame,
  Check,
  Copy,
  Layers,
  FileCode,
  MessageSquare,
  Globe2,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { TriageResult } from "@/lib/types";
import { DiffViewer } from "./DiffViewer";
import { formatCurrency } from "@/lib/utils";

interface TriageResultPanelProps {
  result: TriageResult;
}

export const TriageResultPanel: React.FC<TriageResultPanelProps> = ({
  result,
}) => {
  const [activeTab, setActiveTab] = useState<"hotfix" | "slack" | "status">("hotfix");
  const [showLogCompare, setShowLogCompare] = useState<boolean>(false);
  const [copiedSlack, setCopiedSlack] = useState<boolean>(false);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);

  const handleCopySlack = () => {
    navigator.clipboard.writeText(result.communications.slack_update);
    setCopiedSlack(true);
    setTimeout(() => setCopiedSlack(false), 2000);
  };

  const handleCopyStatus = () => {
    navigator.clipboard.writeText(result.communications.public_status_notice);
    setCopiedStatus(true);
    setTimeout(() => setCopiedStatus(false), 2000);
  };

  const isVendor = result.classification === "VENDOR_OUTAGE";
  const burnRate = result.revenue_burn.burn_rate_per_minute;

  return (
    <div id="triage-result" className="space-y-4 animate-in fade-in duration-300">
      {/* 1. Top Alert Strip */}
      <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 sm:p-5 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Severity Pill */}
            <span
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
                result.severity === "P0" || result.severity === "P1"
                  ? "bg-red-500/10 border-red-500/40 text-red-400"
                  : result.severity === "P2"
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-400"
                  : "bg-zinc-800 border-zinc-700 text-zinc-300"
              }`}
            >
              {result.severity} CRITICAL
            </span>

            {/* Verdict Pill */}
            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-semibold border flex items-center gap-1.5 ${
                isVendor
                  ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
                  : "bg-red-500/10 border-red-500/40 text-red-300"
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              Verdict: {isVendor ? "Upstream Vendor Outage" : "Internal Code Bug"}
            </span>

            {/* Confidence */}
            <span className="text-xs font-mono text-zinc-400">
              ({Math.round(result.confidence_score * 100)}% confidence)
            </span>
          </div>

          {/* Real-Time Revenue Burn Ticker */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-mono">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="font-semibold">{formatCurrency(burnRate)}/min</span>
            <span className="text-amber-400/70">burn rate</span>
          </div>
        </div>

        {/* Title & Root Cause Summary */}
        <div className="space-y-2">
          <h2 className="text-lg sm:text-xl font-semibold text-white">
            {result.title}
          </h2>
          <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-300 leading-relaxed font-mono">
            <span className="text-zinc-500 font-semibold uppercase tracking-wider block mb-1">
              Root Cause Analysis (RCA):
            </span>
            {result.root_cause_analysis}
          </div>
        </div>

        {/* Blast Radius & Vendor Intelligence Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono pt-1">
          {/* Blast Radius */}
          <div className="p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/60 space-y-1.5">
            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-zinc-500" />
              Impacted Microservices ({result.blast_radius.affected_services.length}):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.blast_radius.affected_services.map((svc, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/60 text-[11px]"
                >
                  {svc}
                </span>
              ))}
            </div>
          </div>

          {/* Vendor Intel */}
          <div className="p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/60 space-y-1.5">
            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-sky-400" />
              Live Olostep Web Intelligence:
            </div>
            <div className="text-[11px] text-zinc-300 truncate">
              {result.vendor_evidence.vendor_name !== "None"
                ? `${result.vendor_evidence.vendor_name} Outage Detected: ${result.vendor_evidence.scraped_summary.slice(0, 90)}...`
                : "No external vendor outage detected (Internal defect)."}
            </div>
          </div>
        </div>

        {/* 2. Zero-Trust Proof Badge & Comparison Toggle */}
        <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Zero-Trust Verification: Secrets, JWTs & Emails Scrubbed Pre-LLM</span>
          </div>

          <button
            onClick={() => setShowLogCompare(!showLogCompare)}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <span>{showLogCompare ? "Hide" : "Audit"} Scrubbed Log</span>
            {showLogCompare ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Collapsible Scrubbed Log Viewer */}
        {showLogCompare && (
          <div className="mt-3 p-3.5 rounded-lg bg-black/80 border border-zinc-800 text-xs font-mono text-zinc-300 overflow-x-auto max-h-48 leading-relaxed">
            <div className="text-[11px] text-emerald-400/90 font-semibold mb-1">
              [SANITIZED LOG PAYLOAD TRANSMITTED TO GEMINI]
            </div>
            <pre className="whitespace-pre-wrap">{result.scrubbed_log}</pre>
          </div>
        )}
      </div>

      {/* 3. Tabbed Output Box */}
      <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] shadow-2xl overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-800 bg-zinc-900/60 font-mono text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab("hotfix")}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-all ${
              activeTab === "hotfix"
                ? "border-emerald-500 text-emerald-400 bg-zinc-900/90"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>RCA & Code Hotfix Diff</span>
          </button>

          <button
            onClick={() => setActiveTab("slack")}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-all ${
              activeTab === "slack"
                ? "border-emerald-500 text-emerald-400 bg-zinc-900/90"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Slack War-Room Update</span>
          </button>

          <button
            onClick={() => setActiveTab("status")}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-all ${
              activeTab === "status"
                ? "border-emerald-500 text-emerald-400 bg-zinc-900/90"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Globe2 className="w-4 h-4" />
            <span>Public Status Notice</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-5">
          {activeTab === "hotfix" && (
            <DiffViewer
              diff={result.hotfix.diff}
              rollbackCommand={result.hotfix.rollback_command}
            />
          )}

          {activeTab === "slack" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                <span>CTO / Incident Channel Formatted Payload</span>
                <button
                  onClick={handleCopySlack}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-200 transition-colors border border-zinc-700"
                >
                  {copiedSlack ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied Slack Markdown</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Slack Markdown</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 rounded-lg bg-black/60 border border-zinc-800 font-mono text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {result.communications.slack_update}
              </div>
            </div>
          )}

          {activeTab === "status" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                <span>Customer-Facing Statuspage Announcement</span>
                <button
                  onClick={handleCopyStatus}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-200 transition-colors border border-zinc-700"
                >
                  {copiedStatus ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied Status Notice</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Status Notice</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 rounded-lg bg-black/60 border border-zinc-800 font-mono text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {result.communications.public_status_notice}
              </div>
            </div>
          )}
        </div>

        {/* Sub-Minute Latency Footprint */}
        <div className="px-4 py-3 bg-zinc-900/40 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>AI Triage Latency: <strong className="text-white">{result.mttr_metrics.ai_triage_latency_seconds}s</strong> vs 42-min Human Baseline</span>
          </div>

          <div className="flex items-center gap-1.5 text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Estimated Revenue Saved: {formatCurrency(result.mttr_metrics.estimated_revenue_saved)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
