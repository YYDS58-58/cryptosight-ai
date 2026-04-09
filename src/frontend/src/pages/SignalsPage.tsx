import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SIGNALS, type Signal, type SignalDirection } from "@/data/demo";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, RefreshCw, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

// ── Filter options ────────────────────────────────────────────
const COIN_OPTIONS = ["全部币种", "BTC", "ETH", "AVAX", "SOL"] as const;
const DIRECTION_OPTIONS = ["全部方向", "做多", "做空", "观望", "减仓"] as const;
const TIMEFRAME_OPTIONS = ["全部周期", "1h", "4h", "1d"] as const;

// ── Styling helpers ───────────────────────────────────────────
function getDirectionClass(direction: SignalDirection) {
  const map: Record<SignalDirection, string> = {
    做多: "bg-success/15 border-success/30 text-success",
    做空: "bg-destructive/10 border-destructive/30 text-destructive",
    观望: "bg-warning/10 border-warning/30 text-warning",
    减仓: "bg-orange-500/15 border-orange-500/30 text-orange-400",
  };
  return map[direction];
}

function getRiskClass(level: Signal["riskLevel"]) {
  const map: Record<Signal["riskLevel"], string> = {
    高: "bg-destructive/10 border-destructive/30 text-destructive",
    中: "bg-warning/10 border-warning/30 text-warning",
    低: "bg-success/10 border-success/30 text-success",
  };
  return map[level];
}

function getStrengthBarClass(score: number) {
  if (score >= 70) return "bg-success";
  if (score >= 40) return "bg-warning";
  return "bg-destructive";
}

// ── Sub-components ────────────────────────────────────────────
function DirectionBadge({ direction }: { direction: SignalDirection }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-semibold px-2.5 py-0.5",
        getDirectionClass(direction),
      )}
    >
      {direction}
    </Badge>
  );
}

function RiskBadge({ level }: { level: Signal["riskLevel"] }) {
  return (
    <Badge
      variant="outline"
      className={cn("text-xs px-2 py-0.5", getRiskClass(level))}
    >
      {level}险
    </Badge>
  );
}

function StrengthBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2 min-w-[100px]">
      <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            getStrengthBarClass(score),
          )}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs font-mono text-muted-foreground w-7 text-right">
        {score}%
      </span>
    </div>
  );
}

function TimeframeBadge({ tf }: { tf: string }) {
  const upper = tf.toUpperCase();
  return (
    <Badge
      variant="outline"
      className="text-xs border-border text-muted-foreground font-mono px-2 py-0.5"
    >
      {upper}
    </Badge>
  );
}

// ── Stat card ─────────────────────────────────────────────────
function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-2.5 rounded border border-border bg-secondary/40">
      <span className="section-label">{label}</span>
      <span
        className={cn(
          "text-xl font-mono font-bold",
          accent ?? "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}

// ── Expandable row detail ─────────────────────────────────────
function RowDetail({ signal }: { signal: Signal }) {
  const actionText =
    signal.direction === "做多"
      ? `在当前价 $${signal.price.toLocaleString()} 附近建仓，设置合理止损`
      : signal.direction === "做空"
        ? "短线做空，严格控制仓位，随时准备止损"
        : signal.direction === "减仓"
          ? "逐步减轻现有多仓，保留核心底仓"
          : "保持观望，等待更明确的突破或企稳信号";
  const posLimit =
    signal.riskLevel === "高"
      ? "5%"
      : signal.riskLevel === "中"
        ? "10%"
        : "15%";
  const suggestions = [
    actionText,
    `风险等级 ${signal.riskLevel}，建议仓位不超过总资金的 ${posLimit}`,
    `参考周期：${signal.timeframe.toUpperCase()}，信号强度 ${signal.strengthScore}%`,
  ];

  return (
    <td colSpan={8} className="px-0 pb-0">
      <div
        className="mx-4 mb-3 mt-0 rounded border border-border/40 bg-secondary/30 p-4 grid grid-cols-2 gap-6"
        data-ocid={`signal-detail-${signal.id}`}
      >
        <div>
          <div className="section-label mb-2">理由摘要</div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {signal.reason}
          </p>
        </div>
        <div>
          <div className="section-label mb-2">操作建议</div>
          <ul className="space-y-1.5">
            {suggestions.map((s, i) => (
              <li
                key={`${signal.id}-sug-${i}`}
                className="flex items-start gap-2 text-xs text-muted-foreground"
              >
                <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-info/60 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </td>
  );
}

// ── Coin dot color ────────────────────────────────────────────
const coinDotColor: Record<string, string> = {
  BTC: "bg-warning",
  ETH: "bg-info",
  AVAX: "bg-destructive",
  SOL: "bg-success",
};

// ── Main page ─────────────────────────────────────────────────
export function SignalsPage() {
  const [coin, setCoin] = useState<string>("全部币种");
  const [direction, setDirection] = useState<string>("全部方向");
  const [timeframe, setTimeframe] = useState<string>("全部周期");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return SIGNALS.filter((s) => {
      if (coin !== "全部币种" && s.coinSymbol !== coin) return false;
      if (direction !== "全部方向" && s.direction !== direction) return false;
      if (timeframe !== "全部周期" && s.timeframe !== timeframe) return false;
      return true;
    });
  }, [coin, direction, timeframe]);

  const stats = useMemo(() => {
    const counts = { long: 0, short: 0, watch: 0, reduce: 0 };
    for (const s of SIGNALS) {
      if (s.direction === "做多") counts.long++;
      else if (s.direction === "做空") counts.short++;
      else if (s.direction === "观望") counts.watch++;
      else if (s.direction === "减仓") counts.reduce++;
    }
    return counts;
  }, []);

  function reset() {
    setCoin("全部币种");
    setDirection("全部方向");
    setTimeframe("全部周期");
    setExpandedId(null);
  }

  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-5 max-w-[1400px]" data-ocid="signals-page">
      {/* ── Page header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground tracking-tight">
            AI 信号中心
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            实时交易信号监控 · 基于多周期分析
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw className="w-3 h-3" />
          <span>最近更新 14:32</span>
        </div>
      </div>

      {/* ── Stats row ── */}
      <div className="flex flex-wrap gap-3" data-ocid="signals-stats">
        <StatCard label="信号总数" value={SIGNALS.length} />
        <StatCard label="做多" value={stats.long} accent="text-success" />
        <StatCard label="做空" value={stats.short} accent="text-destructive" />
        <StatCard label="观望" value={stats.watch} accent="text-warning" />
        <StatCard label="减仓" value={stats.reduce} accent="text-orange-400" />
      </div>

      {/* ── Filter bar ── */}
      <Card className="card-elevated" data-ocid="signals-filter-bar">
        <CardContent className="py-3 px-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="section-label shrink-0">筛选：</span>

            {/* Coin filter */}
            <select
              value={coin}
              onChange={(e) => setCoin(e.target.value)}
              data-ocid="filter-coin"
              className="h-7 px-2.5 text-xs rounded border border-border bg-secondary text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
            >
              {COIN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {/* Direction filter */}
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              data-ocid="filter-direction"
              className="h-7 px-2.5 text-xs rounded border border-border bg-secondary text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
            >
              {DIRECTION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {/* Timeframe filter */}
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              data-ocid="filter-timeframe"
              className="h-7 px-2.5 text-xs rounded border border-border bg-secondary text-foreground focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
            >
              {TIMEFRAME_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {/* Reset */}
            <Button
              variant="ghost"
              size="sm"
              onClick={reset}
              data-ocid="filter-reset"
              className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              重置
            </Button>

            {/* Result count */}
            <span className="ml-auto text-xs text-muted-foreground">
              显示{" "}
              <span className="text-foreground font-mono font-medium">
                {filtered.length}
              </span>
              {" / "}
              <span className="font-mono">{SIGNALS.length}</span> 条
            </span>
          </div>
        </CardContent>
      </Card>

      {/* ── Signal table ── */}
      {filtered.length === 0 ? (
        <Card
          className="card-elevated p-12 text-center"
          data-ocid="signals-empty"
        >
          <p className="text-sm text-muted-foreground">暂无符合条件的信号</p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 text-xs text-info hover:text-info/80 transition-smooth"
            data-ocid="signals-empty-reset"
          >
            重置筛选条件
          </button>
        </Card>
      ) : (
        <Card
          className="card-elevated overflow-hidden"
          data-ocid="signals-table"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left px-4 py-3">
                    <span className="section-label">币种</span>
                  </th>
                  <th className="text-right px-4 py-3">
                    <span className="section-label">当前价格</span>
                  </th>
                  <th className="text-center px-4 py-3">
                    <span className="section-label">信号方向</span>
                  </th>
                  <th className="text-left px-4 py-3 min-w-[140px]">
                    <span className="section-label">信号强度</span>
                  </th>
                  <th className="text-center px-4 py-3">
                    <span className="section-label">时间周期</span>
                  </th>
                  <th className="text-left px-4 py-3">
                    <span className="section-label">更新时间</span>
                  </th>
                  <th className="text-center px-4 py-3">
                    <span className="section-label">风险等级</span>
                  </th>
                  <th className="text-center px-4 py-3">
                    <span className="section-label">操作</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sig) => {
                  const isExpanded = expandedId === sig.id;
                  return (
                    <>
                      <tr
                        key={sig.id}
                        data-ocid={`signal-row-${sig.id}`}
                        className={cn(
                          "border-b border-border/40 transition-smooth",
                          isExpanded
                            ? "bg-secondary/30"
                            : "hover:bg-secondary/20",
                        )}
                      >
                        {/* Coin */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "w-2 h-2 rounded-full shrink-0",
                                coinDotColor[sig.coinSymbol] ??
                                  "bg-muted-foreground",
                              )}
                            />
                            <span className="font-mono font-bold text-foreground">
                              {sig.coinSymbol}
                            </span>
                            <span className="text-xs text-muted-foreground hidden sm:inline">
                              {sig.coinName}
                            </span>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="px-4 py-3 text-right">
                          <span className="price-display text-foreground text-sm">
                            $
                            {sig.price.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </td>

                        {/* Direction */}
                        <td className="px-4 py-3 text-center">
                          <DirectionBadge direction={sig.direction} />
                        </td>

                        {/* Strength */}
                        <td className="px-4 py-3">
                          <StrengthBar score={sig.strengthScore} />
                        </td>

                        {/* Timeframe */}
                        <td className="px-4 py-3 text-center">
                          <TimeframeBadge tf={sig.timeframe} />
                        </td>

                        {/* Updated at */}
                        <td className="px-4 py-3">
                          <span className="text-xs font-mono text-muted-foreground">
                            {sig.updatedAt}
                          </span>
                        </td>

                        {/* Risk */}
                        <td className="px-4 py-3 text-center">
                          <RiskBadge level={sig.riskLevel} />
                        </td>

                        {/* Expand button */}
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleExpand(sig.id)}
                            data-ocid={`signal-expand-${sig.id}`}
                            className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border transition-smooth",
                              isExpanded
                                ? "border-info/40 bg-info/10 text-info"
                                : "border-border text-muted-foreground hover:text-foreground hover:border-border/80",
                            )}
                          >
                            详情
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded detail row */}
                      {isExpanded && (
                        <tr
                          key={`${sig.id}-detail`}
                          className="bg-secondary/10"
                          data-ocid={`signal-expanded-${sig.id}`}
                        >
                          <RowDetail signal={sig} />
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ── Signal cards (alternative view) ── */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-foreground">信号卡片视图</h2>
          <span className="section-label">横向滚动浏览</span>
        </div>
        <div
          className="flex gap-3 overflow-x-auto pb-2"
          data-ocid="signal-cards-scroll"
          style={{ scrollbarWidth: "thin" }}
        >
          {filtered.map((sig) => (
            <SignalCard key={sig.id} signal={sig} />
          ))}
          {filtered.length === 0 && (
            <p className="text-xs text-muted-foreground py-6 px-2">
              无符合条件的信号
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Signal card component ─────────────────────────────────────
function SignalCard({ signal }: { signal: Signal }) {
  return (
    <Card
      className="card-elevated shrink-0 w-64 hover:border-border/70 transition-smooth"
      data-ocid={`signal-card-${signal.id}`}
    >
      <CardHeader className="pb-2 pt-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "w-2 h-2 rounded-full shrink-0",
                coinDotColor[signal.coinSymbol] ?? "bg-muted-foreground",
              )}
            />
            <CardTitle className="text-sm font-mono font-bold">
              {signal.coinSymbol}
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              {signal.coinName}
            </span>
          </div>
          <DirectionBadge direction={signal.direction} />
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-3">
        {/* Price + Risk */}
        <div className="flex items-center justify-between">
          <div>
            <div className="section-label mb-0.5">当前价格</div>
            <span className="price-display text-sm text-foreground">
              $
              {signal.price.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className="text-right">
            <div className="section-label mb-0.5">风险</div>
            <RiskBadge level={signal.riskLevel} />
          </div>
        </div>

        {/* Strength + Timeframe */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="section-label">信号强度</div>
            <TimeframeBadge tf={signal.timeframe} />
          </div>
          <StrengthBar score={signal.strengthScore} />
        </div>

        {/* Reason snippet */}
        <div className="pt-1 border-t border-border/30">
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {signal.reason}
          </p>
        </div>

        {/* Updated */}
        <div className="section-label">{signal.updatedAt}</div>
      </CardContent>
    </Card>
  );
}
