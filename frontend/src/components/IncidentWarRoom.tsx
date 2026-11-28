"use client";

import React, { useState } from "react";
import { Terminal, Send, RotateCcw, AlertTriangle, CheckCircle2, Loader2, ShieldCheck, Globe, ShieldAlert, Cpu } from "lucide-react";
import { PresetButtons, CRASH_PRESETS, CrashPreset } from "./PresetButtons";
import { TriageRequest, TriageResult } from "@/lib/types";
import { triggerTriage } from "@/lib/api";

interface IncidentWarRoomProps {
  onTriageComplete: (result: TriageResult) => void;
}

export const IncidentWarRoom: React.FC<IncidentWarRoomProps> = ({
  onTriageComplete,
}) => {
  const [rawLog, setRawLog] = useState<string>(CRASH_PRESETS[0].rawLog);
  const [serviceName, setServiceName] = useState<string>(CRASH_PRESETS[0].service);
  const [vendorHint, setVendorHint] = useState<string>(CRASH_PRESETS[0].vendorHint || "");
  const [affectedUsers, setAffectedUsers] = useState<number>(CRASH_PRESETS[0].affectedUsers);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const TRIAGE_STEPS = [
    {
      label: "1. Scrubbing secrets & PII (Zero-Trust regex pipeline)...",
      icon: ShieldCheck,
      color: "text-emerald-400",
    },
    {
      label: "2. Checking live vendor status via Olostep API...",
      icon: Globe,
      color: "text-sky-400",
    },
    {
      label: "3. Running 5-layer prompt-injection defense shield...",
      icon: ShieldAlert,
      color: "text-amber-400",
    },
    {
      label: "4. Synthesizing RCA, Code Hotfix & Rollback via Gemini...",
      icon: Cpu,
      color: "text-purple-400",
    },
  ];

  const handleSelectPreset = (preset: CrashPreset) => {
    setRawLog(preset.rawLog);
    setServiceName(preset.service);
    setVendorHint(preset.vendorHint || "");
    setAffectedUsers(preset.affectedUsers);
    setError(null);
  };

  const handleRunTriage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!rawLog.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setActiveStep(0);

    // Multi-step progress animation while awaiting backend response
    const stepInterval = setInterval(() => {
      setActiveStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 700);

    try {
      const payload: TriageRequest = {
        raw_log: rawLog,
        service_name: serviceName || "core-service",
        environment: "production",
        vendor_hint: vendorHint || undefined,
        affected_users_estimate: affectedUsers || 0,
      };

      const result = await triggerTriage(payload);
      clearInterval(stepInterval);
      setActiveStep(4);
      onTriageComplete(result);
    } catch (err: unknown) {
      clearInterval(stepInterval);
      const msg = err instanceof Error ? err.message : "Failed to triage incident.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="war-room" className="space-y-6">
      {/* 1-Click Crash Simulators */}
      <PresetButtons onSelect={handleSelectPreset} disabled={isLoading} />

      {/* Terminal Ingestion Card */}
      <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e] shadow-2xl overflow-hidden">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/80 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/40 border border-red-500/60" />
            <span className="w-3 h-3 rounded-full bg-amber-500/40 border border-amber-500/60" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/40 border border-emerald-500/60" />
            <span className="ml-2 text-xs font-mono text-zinc-400 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-zinc-400" />
              stdin://raw_error_log.trace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => setRawLog("")}
              className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Clear Log
            </button>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleRunTriage} className="p-4 sm:p-5 space-y-4">
          <div className="relative">
            <textarea
              rows={8}
              value={rawLog}
              disabled={isLoading}
              onChange={(e) => setRawLog(e.target.value)}
              placeholder="Paste unformatted production error log, stack trace, or webhook alert here..."
              className="w-full rounded-lg bg-black/60 border border-zinc-800/80 p-3.5 font-mono text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all resize-y"
              required
            />
            <div className="absolute right-3 bottom-3 text-[10px] font-mono text-zinc-500 pointer-events-none">
              {rawLog.length} chars
            </div>
          </div>

          {/* Service & Configuration Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Target Service / Repo:
              </label>
              <input
                type="text"
                disabled={isLoading}
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                placeholder="e.g. payments-worker"
                className="w-full bg-zinc-900/60 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-zinc-600"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Vendor Hint (Optional):
              </label>
              <input
                type="text"
                disabled={isLoading}
                value={vendorHint}
                onChange={(e) => setVendorHint(e.target.value)}
                placeholder="e.g. stripe, aws, openai"
                className="w-full bg-zinc-900/60 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-zinc-600"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Est. Active Users Impacted:
              </label>
              <input
                type="number"
                disabled={isLoading}
                value={affectedUsers}
                onChange={(e) => setAffectedUsers(parseInt(e.target.value) || 0)}
                placeholder="e.g. 1420"
                className="w-full bg-zinc-900/60 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-zinc-600"
              />
            </div>
          </div>

          {/* Action Trigger Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] font-mono text-zinc-500">
              * Local scrubber strips JWTs, passwords & API keys before transmission.
            </div>

            <button
              type="submit"
              disabled={isLoading || !rawLog.trim()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold font-mono text-xs transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Autonomous Triage in Progress...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Execute 3 AM Autonomous Triage</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Multi-Step Live AI Triage Loader */}
        {isLoading && (
          <div className="p-4 bg-zinc-950/90 border-t border-zinc-800 space-y-2.5 transition-all">
            <div className="text-xs font-mono text-zinc-400 font-semibold mb-2">
              Autonomous Pipeline Execution:
            </div>
            <div className="space-y-2">
              {TRIAGE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isFinished = activeStep > idx;
                const isCurrent = activeStep === idx;

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2.5 text-xs font-mono transition-opacity ${
                      isFinished
                        ? "text-emerald-400 opacity-100"
                        : isCurrent
                        ? "text-zinc-200 font-semibold opacity-100"
                        : "text-zinc-600 opacity-50"
                    }`}
                  >
                    {isFinished ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                    ) : (
                      <Icon className="w-4 h-4 text-zinc-600 shrink-0" />
                    )}
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Error Notice */}
        {error && (
          <div className="p-4 bg-red-950/40 border-t border-red-500/30 flex items-start gap-3 text-xs font-mono text-red-300">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-red-200">Triage Pipeline Error</div>
              <p className="text-red-300/80">{error}</p>
              <button
                type="button"
                onClick={() => handleRunTriage()}
                className="inline-flex items-center gap-1.5 text-[11px] text-red-400 underline hover:text-red-300 mt-1"
              >
                <RotateCcw className="w-3 h-3" /> Retry Triage
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
