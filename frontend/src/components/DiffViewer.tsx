import React from "react";
import { Check, Copy } from "lucide-react";

interface DiffViewerProps {
  diff: string;
  rollbackCommand?: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  diff,
  rollbackCommand,
}) => {
  const [copiedDiff, setCopiedDiff] = React.useState(false);
  const [copiedRollback, setCopiedRollback] = React.useState(false);

  const handleCopyDiff = () => {
    navigator.clipboard.writeText(diff);
    setCopiedDiff(true);
    setTimeout(() => setCopiedDiff(false), 2000);
  };

  const handleCopyRollback = () => {
    if (!rollbackCommand) return;
    navigator.clipboard.writeText(rollbackCommand);
    setCopiedRollback(true);
    setTimeout(() => setCopiedRollback(false), 2000);
  };

  const lines = (diff || "").split("\n");

  return (
    <div className="space-y-4">
      {/* Unified Diff Box */}
      <div className="rounded-lg border border-zinc-800 bg-[#0c0c0e] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900/80 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/30 border border-red-500/50" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/30 border border-amber-500/50" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/30 border border-emerald-500/50" />
            <span className="ml-2 text-xs font-mono text-zinc-400">
              hotfix.patch (Unified Git Diff)
            </span>
          </div>
          <button
            onClick={handleCopyDiff}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-300 transition-colors"
          >
            {copiedDiff ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Diff</span>
              </>
            )}
          </button>
        </div>

        <div className="p-4 font-mono text-xs overflow-x-auto leading-relaxed max-h-96">
          {lines.map((line, idx) => {
            const isAdded = line.startsWith("+") && !line.startsWith("+++");
            const isRemoved = line.startsWith("-") && !line.startsWith("---");
            const isHeader =
              line.startsWith("---") ||
              line.startsWith("+++") ||
              line.startsWith("@@");

            return (
              <div
                key={idx}
                className={`px-2 py-0.5 rounded flex items-start gap-3 ${
                  isAdded
                    ? "bg-emerald-950/40 text-emerald-400 border-l-2 border-emerald-500"
                    : isRemoved
                    ? "bg-red-950/40 text-red-400 border-l-2 border-red-500"
                    : isHeader
                    ? "text-sky-400 font-semibold"
                    : "text-zinc-400"
                }`}
              >
                <span className="select-none text-zinc-600 text-right w-6 inline-block shrink-0">
                  {idx + 1}
                </span>
                <span className="whitespace-pre">{line || " "}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Copyable Rollback Command */}
      {rollbackCommand && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Instant Rollback Command
            </div>
            <code className="text-xs font-mono text-amber-200/90 break-all bg-black/40 px-2 py-1 rounded block">
              {rollbackCommand}
            </code>
          </div>
          <button
            onClick={handleCopyRollback}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-zinc-200 transition-colors border border-zinc-700"
          >
            {copiedRollback ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Command</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
