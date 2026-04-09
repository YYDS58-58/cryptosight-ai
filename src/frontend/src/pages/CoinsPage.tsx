import { DataSource } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { type AIConclusion, COINS, type Coin } from "@/data/demo";
import { useMarketData } from "@/hooks/useMarketData";
import { cn } from "@/lib/utils";
import { useDataSourceStore } from "@/store/datasource";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useState } from "react";

// ─── helpers ────────────────────────────────────────────────────────────────

function fmtLastUpdated(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleTimeString("zh-CN");
}

const DATA_SOURCE_LABELS: Record<string, string> = {
  [DataSource.CoinGecko]: "CoinGecko",
  [DataSource.Binance]: "Binance",
  [DataSource.OKX]: "OKX",
};

const CONCLUSION_META: Record<
  AIConclusion,
  { color: string; bg: string; border: string; dot: string }
> = {
  做多: {
    color: "text-success",
    bg: "bg-success/10",
    border: "border-success/30",
    dot: "bg-success",
  },
  观望: {
    color: "text-muted-foreground",
    bg: "bg-muted/40",
    border: "border-border",
    dot: "bg-muted-foreground",
  },
  轻仓试仓: {
    color: "text-info",
    bg: "bg-info/10",
    border: "border-info/30",
    dot: "bg-info",
  },
  减仓: {
    color: "text-warning",
    bg: "bg-warning/10",
    border: "border-warning/30",
    dot: "bg-warning",
  },
  止损观察: {
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/30",
    dot: "bg-destructive",
  },
};

const TREND_META_UP = {
  label: "上涨",
  color: "text-success",
  bg: "bg-success/10",
  border: "border-success/20",
  icon: <TrendingUp className="w-3 h-3" />,
};
const TREND_META_DOWN = {
  label: "下跌",
  color: "text-destructive",
  bg: "bg-destructive/10",
  border: "border-destructive/20",
  icon: <TrendingDown className="w-3 h-3" />,
};
const TREND_META_SIDE = {
  label: "盘整",
  color: "text-warning",
  bg: "bg-warning/10",
  border: "border-warning/20",
  icon: null,
};

function getTrendMeta(trend: string) {
  if (trend === "上涨") return TREND_META_UP;
  if (trend === "下跌") return TREND_META_DOWN;
  return TREND_META_SIDE;
}

// ─── sub-components ──────────────────────────────────────────────────────────

function TrendBadge({ trend }: { trend: string }) {
  const meta = getTrendMeta(trend);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border",
        meta.color,
        meta.bg,
        meta.border,
      )}
    >
      {meta.icon}
      {meta.label}
    </span>
  );
}

function ChartPlaceholder({ coin }: { coin: Coin }) {
  const heights = [
    42, 45, 40, 48, 52, 49, 55, 58, 53, 61, 64, 60, 67, 70, 66, 72, 68, 75, 71,
    78, 74, 80, 77, 83,
  ];

  const dateLabels = [
    "01/09",
    "01/10",
    "01/11",
    "01/12",
    "01/13",
    "01/14",
    "01/15",
  ];
  const priceRange = coin.resistance2 - coin.support2;
  const midPrice = (coin.resistance1 + coin.support1) / 2;

  return (
    <Card className="card-elevated overflow-hidden">
      <CardHeader className="px-5 py-3 border-b border-border/40 flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-foreground">
          价格走势图
        </CardTitle>
        <div className="flex items-center gap-3">
          {(["1H", "4H", "1D", "1W"] as const).map((tf, i) => (
            <button
              type="button"
              key={tf}
              className={cn(
                "text-xs px-2 py-0.5 rounded transition-smooth",
                i === 1
                  ? "bg-info/15 text-info"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tf}
            </button>
          ))}
          <Badge variant="outline" className="text-xs font-mono">
            {coin.symbol}/USDT
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="relative h-64 bg-secondary/20 overflow-hidden">
          {[0, 25, 50, 75, 100].map((pct) => (
            <div
              key={pct}
              className="absolute left-0 right-0 border-t border-border/20"
              style={{ top: `${pct}%` }}
            />
          ))}

          <div className="absolute inset-x-8 bottom-8 top-6 flex items-end gap-0.5">
            {heights.map((h, i) => {
              const barIsUp = i === 0 || h >= heights[i - 1];
              return (
                <div
                  key={`bar-${coin.id}-${i}`}
                  className="flex-1 flex flex-col items-center gap-0 relative"
                  style={{ height: "100%" }}
                >
                  <div
                    className={cn(
                      "w-px mx-auto",
                      barIsUp ? "bg-success/40" : "bg-destructive/40",
                    )}
                    style={{ height: `${100 - h - (barIsUp ? 4 : 0)}%` }}
                  />
                  <div
                    className={cn(
                      "w-full rounded-sm",
                      barIsUp ? "bg-success/70" : "bg-destructive/70",
                    )}
                    style={{ height: `${Math.max(h, 4)}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="absolute left-0 inset-y-6 w-8 flex flex-col justify-between">
            {[coin.resistance2, midPrice, coin.support2].map((p) => (
              <span
                key={p}
                className="text-[9px] text-muted-foreground/60 font-mono leading-none px-1"
              >
                {p >= 1000 ? `${(p / 1000).toFixed(0)}k` : p.toFixed(0)}
              </span>
            ))}
          </div>

          <div className="absolute bottom-0 inset-x-8 h-7 flex items-center justify-between">
            {dateLabels.map((d) => (
              <span
                key={d}
                className="text-[9px] text-muted-foreground/50 font-mono"
              >
                {d}
              </span>
            ))}
          </div>

          <div
            className="absolute left-8 right-0 border-t border-dashed border-success/30 flex items-center"
            style={{
              bottom: `${8 + ((coin.support1 - coin.support2) / priceRange) * 220}px`,
            }}
          >
            <span className="text-[9px] text-success/60 font-mono ml-1">
              支撑 {coin.support1.toLocaleString()}
            </span>
          </div>
          <div
            className="absolute left-8 right-0 border-t border-dashed border-destructive/30 flex items-center"
            style={{
              bottom: `${8 + ((coin.resistance1 - coin.support2) / priceRange) * 180}px`,
            }}
          >
            <span className="text-[9px] text-destructive/60 font-mono ml-1">
              压力 {coin.resistance1.toLocaleString()}
            </span>
          </div>

          <div className="absolute top-3 right-3 bg-card/80 backdrop-blur-sm border border-border/40 rounded px-2 py-1">
            <p className="text-[9px] text-muted-foreground/60">
              图表演示 — 实时数据接入后展示
            </p>
          </div>

          <div
            className={cn(
              "absolute right-0 flex items-center gap-1 rounded-l px-1.5 py-0.5",
              coin.changePercent24h >= 0
                ? "bg-success text-success-foreground"
                : "bg-destructive text-destructive-foreground",
            )}
            style={{ bottom: "38%" }}
          >
            <span className="text-[10px] font-mono font-bold">
              $
              {coin.price.toLocaleString("en-US", { minimumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function IndicatorCard({
  label,
  value,
  summary,
  status,
}: {
  label: string;
  value: string | number;
  summary: string;
  status: "bullish" | "bearish" | "neutral";
}) {
  return (
    <div
      className={cn(
        "p-3 rounded border",
        status === "bullish"
          ? "bg-success/5 border-success/20"
          : status === "bearish"
            ? "bg-destructive/5 border-destructive/20"
            : "bg-secondary/30 border-border/40",
      )}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-foreground font-mono">
          {label}
        </span>
        <span
          className={cn(
            "text-xs font-mono font-bold",
            status === "bullish"
              ? "text-success"
              : status === "bearish"
                ? "text-destructive"
                : "text-muted-foreground",
          )}
        >
          {value}
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        {summary}
      </p>
    </div>
  );
}

function KeyLevelsSection({
  coin,
  livePrice,
}: { coin: Coin; livePrice: number }) {
  const levels = [
    {
      label: "压力位 2",
      value: coin.resistance2,
      type: "resistance2" as const,
    },
    {
      label: "压力位 1",
      value: coin.resistance1,
      type: "resistance1" as const,
    },
    { label: "当前价格", value: livePrice, type: "current" as const },
    { label: "支撑位 1", value: coin.support1, type: "support1" as const },
    { label: "支撑位 2", value: coin.support2, type: "support2" as const },
  ];

  return (
    <div className="space-y-1.5">
      {levels.map((lvl) => (
        <div
          key={lvl.type}
          className={cn(
            "flex items-center justify-between px-3 py-2 rounded",
            lvl.type === "current"
              ? "bg-secondary/50 border border-border/60"
              : lvl.type === "resistance1" || lvl.type === "resistance2"
                ? "bg-destructive/5"
                : "bg-success/5",
          )}
        >
          <span className="text-xs text-muted-foreground">{lvl.label}</span>
          <span
            className={cn(
              "font-mono text-sm font-semibold",
              lvl.type === "current"
                ? "text-foreground text-base"
                : lvl.type === "resistance1" || lvl.type === "resistance2"
                  ? "text-destructive"
                  : "text-success",
            )}
          >
            $
            {lvl.value.toLocaleString("en-US", {
              minimumFractionDigits: lvl.value < 100 ? 2 : 0,
            })}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Price card with live data ────────────────────────────────────────────────

interface PriceCardProps {
  coin: Coin;
  livePrice: number;
  liveChange: number;
  lastUpdated: bigint | null;
  isLoading: boolean;
  isError: boolean;
  activeSource: DataSource;
}

function PriceCard({
  coin,
  livePrice,
  liveChange,
  lastUpdated,
  isLoading,
  isError,
  activeSource,
}: PriceCardProps) {
  const isUp = liveChange >= 0;
  const sourceLabel = DATA_SOURCE_LABELS[activeSource] ?? String(activeSource);

  return (
    <Card className="card-elevated">
      <CardHeader className="px-5 py-3 border-b border-border/40 space-y-0">
        <CardTitle className="text-sm font-medium text-foreground">
          <span className="font-mono font-bold text-foreground text-base mr-2">
            {coin.symbol}
          </span>
          {coin.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        {/* Large price */}
        <div>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-5 w-28" />
            </div>
          ) : isError ? (
            <>
              <div className="font-mono text-3xl font-bold text-foreground">
                $
                {coin.price.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <WifiOff className="w-3 h-3 text-destructive" />
                <span className="text-[11px] text-destructive">
                  API 暂不可用，显示演示数据
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="font-mono text-3xl font-bold text-foreground">
                $
                {livePrice.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div
                className={cn(
                  "flex items-center gap-1 mt-1 text-sm font-medium",
                  isUp ? "text-success" : "text-destructive",
                )}
              >
                {isUp ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
                {isUp ? "+" : ""}
                {liveChange.toFixed(2)}% · 24h 变动
              </div>
              {/* Data source label */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <Wifi className="w-3 h-3 text-success" />
                <span className="text-[11px] text-success font-medium">
                  {sourceLabel} 实时数据
                </span>
                {lastUpdated !== null && (
                  <span className="text-[11px] text-muted-foreground font-mono">
                    · {fmtLastUpdated(lastUpdated)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-secondary/30 rounded p-2.5">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">
              市值
            </div>
            <div className="font-mono text-foreground font-semibold text-sm">
              {coin.marketCap}
            </div>
          </div>
          <div className="bg-secondary/30 rounded p-2.5">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">
              24h 成交量
            </div>
            <div className="font-mono text-foreground font-semibold text-sm">
              {coin.volume24h}
            </div>
          </div>
        </div>

        {/* Key levels */}
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-2">
            关键价位
          </div>
          <KeyLevelsSection coin={coin} livePrice={livePrice} />
        </div>
      </CardContent>
    </Card>
  );
}

// ─── main component ──────────────────────────────────────────────────────────

export function CoinsPage() {
  const [activeCoin, setActiveCoin] = useState(COINS[0].id);
  const coin = COINS.find((c) => c.id === activeCoin) ?? COINS[0];

  const { data: liveData, isLoading, isError } = useMarketData();
  const activeSource = useDataSourceStore((s) => s.activeSource);

  // Find live data for this coin
  const liveCoin = liveData?.find(
    (d) => d.symbol.toUpperCase() === coin.symbol.toUpperCase(),
  );

  const livePrice = liveCoin ? liveCoin.price : coin.price;
  const liveChange = liveCoin ? liveCoin.change24h : coin.changePercent24h;
  const lastUpdated = liveCoin ? liveCoin.lastUpdated : null;

  const meta = CONCLUSION_META[coin.aiConclusion];

  // RSI status inference
  const rsiStatus =
    coin.rsiValue >= 70
      ? "bearish"
      : coin.rsiValue <= 40
        ? "bullish"
        : "neutral";
  const macdStatus = coin.macdSummary.includes("金叉")
    ? "bullish"
    : coin.macdSummary.includes("死叉")
      ? "bearish"
      : "neutral";
  const bollStatus = coin.bollSummary.includes("上轨")
    ? "bullish"
    : coin.bollSummary.includes("下轨")
      ? "neutral"
      : "neutral";

  const opPoints = coin.operationSuggestion.split("，").filter(Boolean);

  return (
    <div className="space-y-4 max-w-[1400px]" data-ocid="coins-page">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground">
            币种分析
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            短中线视角 · 1H / 4H / 1D 三周期综合研判
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          更新: 2024-01-15 14:35
        </Badge>
      </div>

      {/* Coin tabs */}
      <div className="flex gap-2 flex-wrap" data-ocid="coin-tabs">
        {COINS.map((c) => {
          // Use live data for tab badges if available
          const tabLive = liveData?.find(
            (d) => d.symbol.toUpperCase() === c.symbol.toUpperCase(),
          );
          const tabPrice = tabLive ? tabLive.price : c.price;
          const tabChange = tabLive ? tabLive.change24h : c.changePercent24h;
          const tabUp = tabChange >= 0;
          return (
            <button
              type="button"
              key={c.id}
              onClick={() => setActiveCoin(c.id)}
              data-ocid={`coin-tab-${c.id}`}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded border transition-smooth text-left",
                activeCoin === c.id
                  ? "bg-info/10 border-info/40 text-info"
                  : "border-border/60 text-muted-foreground hover:text-foreground hover:border-border",
              )}
            >
              <span className="font-mono font-bold text-sm">{c.symbol}</span>
              <span className="text-xs opacity-70 hidden sm:inline">
                {c.name}
              </span>
              {isLoading ? (
                <Skeleton className="h-4 w-16 hidden md:block" />
              ) : (
                <span className="font-mono text-xs hidden md:inline">
                  $
                  {tabPrice.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </span>
              )}
              <span
                className={cn(
                  "font-mono text-xs",
                  tabUp ? "text-success" : "text-destructive",
                )}
              >
                {tabUp ? "+" : ""}
                {tabChange.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* ── LEFT COLUMN (60%) ── */}
        <div className="xl:col-span-3 space-y-4">
          {/* Chart */}
          <ChartPlaceholder coin={coin} />

          {/* Technical Indicators Panel */}
          <Card className="card-elevated">
            <CardHeader className="px-5 py-3 border-b border-border/40 space-y-0">
              <CardTitle className="text-sm font-medium text-foreground">
                技术指标摘要
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <IndicatorCard
                label="RSI"
                value={coin.rsiValue}
                summary={coin.rsiSummary.replace(/^RSI \d+ — /, "")}
                status={rsiStatus}
              />
              <IndicatorCard
                label="MACD"
                value={
                  macdStatus === "bullish"
                    ? "金叉"
                    : macdStatus === "bearish"
                      ? "死叉"
                      : "中性"
                }
                summary={coin.macdSummary}
                status={macdStatus}
              />
              <IndicatorCard
                label="BOLL"
                value={
                  coin.bollSummary.includes("上轨")
                    ? "上轨"
                    : coin.bollSummary.includes("下轨")
                      ? "下轨"
                      : "中轨"
                }
                summary={coin.bollSummary}
                status={bollStatus}
              />
            </CardContent>
          </Card>
        </div>

        {/* ── RIGHT COLUMN (40%) ── */}
        <div className="xl:col-span-2 space-y-4">
          {/* Price Info Card — uses live data */}
          <PriceCard
            coin={coin}
            livePrice={livePrice}
            liveChange={liveChange}
            lastUpdated={lastUpdated}
            isLoading={isLoading}
            isError={isError}
            activeSource={activeSource}
          />

          {/* Trend Analysis */}
          <Card className="card-elevated">
            <CardHeader className="px-5 py-3 border-b border-border/40 space-y-0">
              <CardTitle className="text-sm font-medium text-foreground">
                周期趋势判断
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              {(
                [
                  { label: "1 小时", value: coin.trend1h, period: "1H" },
                  { label: "4 小时", value: coin.trend4h, period: "4H" },
                  { label: "日线", value: coin.trend1d, period: "1D" },
                ] as const
              ).map((row) => {
                const trendMeta = getTrendMeta(row.value);
                return (
                  <div
                    key={row.period}
                    className="flex items-center justify-between py-2 border-b border-border/20 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-block w-1.5 h-1.5 rounded-full",
                          trendMeta.color.replace("text-", "bg-").split(" ")[0],
                        )}
                      />
                      <span className="text-xs text-muted-foreground">
                        {row.label}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-mono py-0 px-1.5"
                      >
                        {row.period}
                      </Badge>
                    </div>
                    <TrendBadge trend={row.value} />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* AI Conclusion Card */}
          <Card
            className={cn("card-elevated border-2", meta.border)}
            data-ocid="ai-conclusion-card"
          >
            <CardHeader className="px-5 py-3 border-b border-border/40 space-y-0">
              <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-info" />
                AI 分析结论
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div
                className={cn(
                  "flex items-center justify-center rounded-lg px-4 py-4 border",
                  meta.bg,
                  meta.border,
                )}
              >
                <span
                  className={cn(
                    "text-2xl font-bold tracking-wide font-display",
                    meta.color,
                  )}
                >
                  {coin.aiConclusion}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">
                    信号置信度
                  </span>
                  <span
                    className={cn(
                      "text-xs font-mono font-semibold",
                      meta.color,
                    )}
                  >
                    {coin.aiConclusion === "做多"
                      ? "74"
                      : coin.aiConclusion === "观望"
                        ? "58"
                        : coin.aiConclusion === "轻仓试仓"
                          ? "65"
                          : coin.aiConclusion === "减仓"
                            ? "70"
                            : "68"}
                    %
                  </span>
                </div>
                <Progress
                  value={
                    coin.aiConclusion === "做多"
                      ? 74
                      : coin.aiConclusion === "观望"
                        ? 58
                        : coin.aiConclusion === "轻仓试仓"
                          ? 65
                          : coin.aiConclusion === "减仓"
                            ? 70
                            : 68
                  }
                  className="h-1.5"
                />
              </div>

              <div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1.5">
                  分析依据
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {coin.aiReason}
                </p>
              </div>

              <div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wide mb-2">
                  操作建议
                </div>
                <ul className="space-y-1.5">
                  {opPoints.slice(0, 4).map((point, i) => (
                    <li
                      key={`op-${coin.id}-${i}`}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <ChevronRight
                        className={cn("w-3 h-3 mt-0.5 shrink-0", meta.color)}
                      />
                      {point.replace(/[。]$/, "")}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Risk Module */}
          <Card
            className="card-elevated border-warning/20"
            data-ocid="risk-module"
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-warning">
                      风险说明
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[10px] border-warning/30 text-warning"
                    >
                      {coin.sentiment === "偏多"
                        ? "中等风险"
                        : coin.sentiment === "偏空"
                          ? "较高风险"
                          : "中性风险"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {coin.riskNote}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
                    <CheckCircle2 className="w-3 h-3 text-muted-foreground/50" />
                    本分析仅供参考，不构成投资建议，交易风险自担
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
