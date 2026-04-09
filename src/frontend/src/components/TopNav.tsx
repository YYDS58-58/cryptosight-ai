import { MARKET_OVERVIEW } from "@/data/demo";
import { cn } from "@/lib/utils";
import { Activity, Clock } from "lucide-react";

interface TopNavProps {
  className?: string;
}

export function TopNav({ className }: TopNavProps) {
  const statusColor =
    MARKET_OVERVIEW.marketStatus === "偏多"
      ? "text-success"
      : MARKET_OVERVIEW.marketStatus === "偏空"
        ? "text-destructive"
        : "text-warning";

  return (
    <header
      className={cn(
        "flex items-center justify-between px-4 h-12 bg-card border-b border-border shrink-0",
        className,
      )}
      data-ocid="top-nav"
    >
      {/* Left — breadcrumb / page context */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="section-label">加密货币分析平台</span>
          <span className="text-border">|</span>
          <span className="section-label text-muted-foreground/60">
            专业交易研究
          </span>
        </div>
      </div>

      {/* Right — status bar */}
      <div className="flex items-center gap-4">
        {/* Market status */}
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">市场状态:</span>
          <span className={cn("text-xs font-medium", statusColor)}>
            {MARKET_OVERVIEW.marketStatus}
          </span>
        </div>

        {/* Fear & greed */}
        <div className="hidden sm:flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">恐贪指数:</span>
          <span
            className={cn(
              "text-xs font-mono font-semibold",
              MARKET_OVERVIEW.fearGreedIndex >= 70
                ? "text-destructive"
                : MARKET_OVERVIEW.fearGreedIndex >= 50
                  ? "text-warning"
                  : "text-success",
            )}
          >
            {MARKET_OVERVIEW.fearGreedIndex}
          </span>
          <span className="text-xs text-muted-foreground">
            ({MARKET_OVERVIEW.fearGreedLabel})
          </span>
        </div>

        {/* Divider */}
        <div className="w-px h-4 bg-border" />

        {/* Last update */}
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-mono">
            {MARKET_OVERVIEW.lastUpdate}
          </span>
          <span className="flex items-center gap-1 text-xs text-success">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[oklch(var(--success))] animate-pulse" />
            实时
          </span>
        </div>
      </div>
    </header>
  );
}
