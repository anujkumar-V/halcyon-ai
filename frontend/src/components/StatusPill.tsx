import React from "react";
import { cn } from "@/lib/utils";

interface StatusPillProps {
  status: "healthy" | "degraded" | "loading" | "error";
  label?: string;
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({
  status,
  label,
  className,
}) => {
  const getStyles = () => {
    switch (status) {
      case "healthy":
        return {
          container: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
          dot: "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]",
          defaultText: "API Online (WAL Mode)",
        };
      case "degraded":
        return {
          container: "bg-amber-500/10 border-amber-500/30 text-amber-400",
          dot: "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]",
          defaultText: "Degraded Connection",
        };
      case "loading":
        return {
          container: "bg-zinc-800 border-zinc-700 text-zinc-400",
          dot: "bg-zinc-400 animate-ping",
          defaultText: "Checking Pulse...",
        };
      case "error":
      default:
        return {
          container: "bg-red-500/10 border-red-500/30 text-red-400",
          dot: "bg-red-400 shadow-[0_0_8px_rgba(239,68,68,0.5)]",
          defaultText: "Backend Offline",
        };
    }
  };

  const style = getStyles();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono font-medium backdrop-blur-md transition-all",
        style.container,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
      <span>{label || style.defaultText}</span>
    </div>
  );
};
