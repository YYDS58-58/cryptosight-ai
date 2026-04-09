import { DataSource } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AI_SUMMARY,
  COINS,
  type Coin,
  MARKET_OVERVIEW,
  NEWS,
  type NewsImpact,
  SIGNALS,
  type SignalDirection,
  TODAY_ALERTS,
  type TrendDirection,
} from "@/data/demo";
import { useMarketData } from "@/hooks/useMarketData";
import { cn } from "@/lib/utils";
import { useDataSourceStore } from "@/store/datasource";
import {
  AlertTriangle,
  Bot,
  ExternalLink,
  Info,
  RefreshCw,
  TrendingUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Link } from "react-router-dom";

// ─── helpers ─────────────────────────────────────────────────────────────────

function fmtPrice(n: number) {
  if (n >= 1000)
    return n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  if (n >= 1)
    return n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });
  return n.toFixed(4);
}

function fmtLastUpdated(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleTimeString("zh-CN");
}

const DATA_SOURCE_LABELS: Record<string, string> = {
  [DataSource.CoinGecko]: "CoinGecko",
  [DataSource.Binance]: "Binance",
  [DataSource.OKX]: "OKX",
};

function ChangeChip({ pct }: { pct: number }) {
  const pos = pct >= 0;
  return (
    <span
      className={cn(
        "font-mono text-xs font-medium",
        pos ? "text-success" : "text-destructive",
      )}
    >
      {pos ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
    </span>
  );
}

function TrendPill({ trend }: { trend: TrendDirection }) {
  return (
    <span
      className={cn(
        "inline-block px-1.5 py-0.5 rounded text-[10px] font-medium leading-none",
        trend === "上涨"
          ? "bg-success/10 text-success"
          : trend === "下跌"
            ? "bg-destructive/10 text-destructive"
            : "bg-warning/10 text-warning",
      )}
    >
      {trend}
    </span>
  );
}

function SignalPill({ dir }: { dir: SignalDirection }) {
  return (
    <span
      className={cn(
        "inline-block px-1.5 py-0.5 rounded text-[10px] font-medium border leading-none",
        dir === "做多"
          ? "bg-success/10 text-success border-success/30"
          : dir === "做空"
            ? "bg-destructive/10 text-destructive border-destructive/30"
            : dir === "减仓"
              ? "bg-muted text-muted-foreground border-border"
              : "bg-warning/10 text-warning border-warning/30",
      )}
    >
      {dir}
    </span>
  );
}

function ImpactPill({ impact }: { impact: NewsImpact }) {
  return (
    <span
      className={cn(
        "inline-block px-1.5 py-0.5 rounded text-[10px] font-medium border leading-none flex-shrink-0",
        impact === "利多"
          ? "bg-success/10 text-success border-success/30"
          : impact === "利空"
            ? "bg-destructive/10 text-destructive border-destructive/30"
            : "bg-muted text-muted-foreground border-border",
      )}
    >
      {impact}
    </span>
  );
}

// Simple SVG sparkline
const SPARKLINES: Record<string, number[]> = {
  btc: [63200, 63800, 63500, 64100, 63900, 64600, 64830],
  eth: [3520, 3490, 3460, 3480, 3420, 3390, 3413],
  avax: [36.1, 36.8, 37.5, 37.2, 38.0, 38.5, 38.76],
  sol: [152, 150, 149, 151, 148, 147, 148.35],
};

function Sparkline({ id, positive }: { id: string; positive: boolean }) {
  const vals = SPARKLINES[id];
  if (!vals || vals.length < 2) return null;
  const W = 72;
  const H = 24;
  const mn = Math.min(...vals);
  const mx = Math.max(...vals);
  const rng = mx - mn || 1;
  const pts = vals
    .map(
      (v, i) =>
        `${(i / (vals.length - 1)) * W},${H - ((v - mn) / rng) * (H - 2) - 1}`,
    )
    .join(" ");
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className="overflow-visible shrink-0"
      aria-label="价格走势图"
      role="img"
    >
      <polyline
        points={pts}
        fill="none"
        stroke={
          positive ? "oklch(var(--success))" : "oklch(var(--destructive))"
        }
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Data source banner ───────────────────────────────────────────────────────

interface LiveDataBannerProps {
  isLoading: boolean;
  isError: boolean;
  lastUpdated: bigint | null;
  activeSource: DataSource;
  refetch: () => void;
}

function LiveDataBanner({
  isLoading,
  isError,
  lastUpdated,
  activeSource,
  refetch,
}: LiveDataBannerProps) {
  const sourceLabel = DATA_SOURCE_LABELS[activeSource] ?? String(activeSource);

  if (isLoading) {
    return (
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded border bg-muted/30 border-border/40"
        data-ocid="data-source-banner"
      >
        <RefreshCw className="w-3 h-3 text-muted-foreground animate-spin" />
        <span className="text-[11px] text-muted-foreground">
          正在拉取 {sourceLabel} 实时数据…
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded border bg-destructive/5 border-destructive/20"
        data-ocid="data-source-banner"
      >
        <WifiOff className="w-3 h-3 text-destructive" />
        <span className="text-[11px] text-destructive">
          {sourceLabel} 接口暂不可用，显示本地演示数据
        </span>
        <button
          type="button"
          onClick={refetch}
          className="ml-auto text-[11px] text-muted-foreground hover:text-foreground transition-colors underline"
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded border bg-success/5 border-success/20"
      data-ocid="data-source-banner"
    >
      <Wifi className="w-3 h-3 text-success" />
      <span className="text-[11px] text-success font-medium">
        {sourceLabel} 实时数据
      </span>
      {lastUpdated !== null && (
        <>
          <span className="text-[11px] text-muted-foreground/60">·</span>
          <span className="text-[11px] text-muted-foreground font-mono">
            更新于 {fmtLastUpdated(lastUpdated)}
          </span>
        </>
      )}
    </div>
  );
}

// ─── Price overview cards (row 1) ────────────────────────────────────────────

interface LiveCoinPrice {
  symbol: string;
  price: number;
  change24h: number;
  lastUpdated: bigint;
}

interface CoinCardProps {
  coin: Coin;
  liveData: LiveCoinPrice | undefined;
  isLoading: boolean;
  isError: boolean;
}

function CoinCard({ coin, liveData, isLoading, isError }: CoinCardProps) {
  const price = liveData ? liveData.price : coin.price;
  const changePct = liveData ? liveData.change24h : coin.changePercent24h;
  const pos = changePct >= 0;

  return (
    <Link to="/coins" data-ocid={`coin-card-${coin.id}`}>
      <Card className="card-elevated hover:border-border/80 transition-smooth cursor-pointer">
        <CardContent className="p-4 space-y-2.5">
          <div className="flex items-start justify-between">
            <div>
              <span className="font-display font-bold text-sm text-foreground">
                {coin.symbol}
              </span>
              <span className="ml-1.5 text-xs text-muted-foreground">
                {coin.name}
              </span>
            </div>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded border font-medium",
                coin.sentiment === "偏多"
                  ? "bg-success/10 text-success border-success/30"
                  : coin.sentiment === "偏空"
                    ? "bg-destructive/10 text-destructive border-destructive/30"
                    : "bg-warning/10 text-warning border-warning/30",
              )}
            >
              {coin.sentiment}
            </span>
          </div>

          {/* Price area */}
          {isLoading ? (
            <div className="space-y-1.5">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-4 w-16" />
            </div>
          ) : isError ? (
            <div className="space-y-1">
              <div className="price-display text-xl text-foreground">
                ${fmtPrice(coin.price)}
              </div>
              <span className="text-[10px] text-destructive">API 暂不可用</span>
            </div>
          ) : (
            <div className="price-display text-xl text-foreground">
              ${fmtPrice(price)}
            </div>
          )}

          <div className="flex items-center justify-between">
            {isLoading ? (
              <Skeleton className="h-3.5 w-16" />
            ) : (
              <ChangeChip pct={changePct} />
            )}
            <Sparkline id={coin.id} positive={pos} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// ─── Hot coins table (row 2 col 1) ───────────────────────────────────────────

interface HotCoinsTableProps {
  liveMap: Map<string, LiveCoinPrice>;
  isLoading: boolean;
  isError: boolean;
}

function HotCoinsTable({ liveMap, isLoading, isError }: HotCoinsTableProps) {
  return (
    <Card className="card-elevated" data-ocid="hot-coins-table">
      <CardHeader className="py-3 px-4 border-b border-border">
        <CardTitle className="text-sm font-semibold">热门币种</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/60 text-muted-foreground">
              <th className="text-left px-4 py-2 text-[11px] font-medium">
                币种
              </th>
              <th className="text-right px-3 py-2 text-[11px] font-medium">
                价格
              </th>
              <th className="text-right px-3 py-2 text-[11px] font-medium">
                24H 涨跌
              </th>
              <th className="text-center px-2 py-2 text-[11px] font-medium">
                1H
              </th>
              <th className="text-center px-2 py-2 text-[11px] font-medium">
                4H
              </th>
              <th className="text-center px-2 py-2 text-[11px] font-medium">
                1D
              </th>
              <th className="text-center px-3 py-2 text-[11px] font-medium">
                信号
              </th>
            </tr>
          </thead>
          <tbody>
            {COINS.map((coin) => {
              const live = liveMap.get(coin.symbol.toUpperCase());
              const price = live ? live.price : coin.price;
              const changePct = live ? live.change24h : coin.changePercent24h;
              const sig =
                SIGNALS.find(
                  (s) => s.coinSymbol === coin.symbol && s.timeframe === "4h",
                ) ?? SIGNALS.find((s) => s.coinSymbol === coin.symbol);
              return (
                <tr
                  key={coin.id}
                  className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-smooth"
                >
                  <td className="px-4 py-2.5">
                    <span className="font-semibold text-sm text-foreground">
                      {coin.symbol}
                    </span>
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {coin.name}
                    </span>
                  </td>
                  <td className="text-right px-3 py-2.5 font-mono text-sm text-foreground">
                    {isLoading ? (
                      <Skeleton className="h-4 w-20 ml-auto" />
                    ) : (
                      `$${fmtPrice(price)}`
                    )}
                  </td>
                  <td className="text-right px-3 py-2.5">
                    {isLoading ? (
                      <Skeleton className="h-4 w-14 ml-auto" />
                    ) : isError && !live ? (
                      <span className="text-[10px] text-destructive">—</span>
                    ) : (
                      <ChangeChip pct={changePct} />
                    )}
                  </td>
                  <td className="text-center px-2 py-2.5">
                    <TrendPill trend={coin.trend1h} />
                  </td>
                  <td className="text-center px-2 py-2.5">
                    <TrendPill trend={coin.trend4h} />
                  </td>
                  <td className="text-center px-2 py-2.5">
                    <TrendPill trend={coin.trend1d} />
                  </td>
                  <td className="text-center px-3 py-2.5">
                    {sig ? (
                      <SignalPill dir={sig.direction} />
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

// ─── Alerts + AI Summary (row 2 col 2) ──────────────────────────────────────

function AlertIcon({ level }: { level: "warning" | "info" | "success" }) {
  if (level === "warning")
    return <AlertTriangle className="w-3 h-3 text-warning shrink-0 mt-0.5" />;
  if (level === "success")
    return <TrendingUp className="w-3 h-3 text-success shrink-0 mt-0.5" />;
  return <Info className="w-3 h-3 text-info shrink-0 mt-0.5" />;
}

function TodayAlerts() {
  return (
    <Card className="card-elevated" data-ocid="today-alerts">
      <CardHeader className="py-3 px-4 border-b border-border">
        <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-warning" />
          今日重点提醒
          <span className="ml-auto text-[10px] font-normal text-muted-foreground section-label">
            {TODAY_ALERTS.length} 条
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 py-3 space-y-2.5">
        {TODAY_ALERTS.map((a) => (
          <div key={a.id} className="flex items-start gap-2">
            <AlertIcon level={a.level} />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {a.content}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function AISummary() {
  return (
    <Card className="card-elevated" data-ocid="ai-summary">
      <CardHeader className="py-3 px-4 border-b border-border">
        <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
          <Bot className="w-3.5 h-3.5 text-info" />
          AI 一句话总结
          <Badge
            variant="outline"
            className="ml-auto text-[10px] border-info/30 text-info bg-info/10"
          >
            AI 生成
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 py-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          {AI_SUMMARY}
        </p>
      </CardContent>
    </Card>
  );
}

// ─── Recent signals (row 3 col 1) ────────────────────────────────────────────

function RecentSignals() {
  const recent = SIGNALS.slice(0, 5);
  return (
    <Card className="card-elevated" data-ocid="recent-signals">
      <CardHeader className="py-3 px-4 border-b border-border flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold">最近信号动态</CardTitle>
        <Link
          to="/signals"
          className="flex items-center gap-1 text-xs text-info hover:text-info/80 transition-colors"
          data-ocid="signals-view-all"
        >
          查看全部 <ExternalLink className="w-3 h-3" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {recent.map((sig) => (
          <div
            key={sig.id}
            className="flex items-center gap-3 px-4 py-2.5 border-b border-border/30 last:border-0 hover:bg-muted/20 transition-smooth"
            data-ocid={`signal-row-${sig.id}`}
          >
            <span className="font-mono text-sm font-bold text-foreground w-9 shrink-0">
              {sig.coinSymbol}
            </span>
            <SignalPill dir={sig.direction} />
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <div className="h-1.5 flex-1 rounded-full bg-secondary overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full",
                    sig.strength === "强"
                      ? "bg-[oklch(var(--success))]"
                      : sig.strength === "中"
                        ? "bg-[oklch(var(--warning))]"
                        : "bg-muted-foreground",
                  )}
                  style={{ width: `${sig.strengthScore}%` }}
                />
              </div>
              <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                {sig.strengthScore}
              </span>
            </div>
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0 shrink-0"
            >
              {sig.timeframe}
            </Badge>
            <span className="text-[10px] text-muted-foreground font-mono shrink-0">
              {sig.updatedAt.split(" ")[1]}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ─── Risk warning + recent news (row 3 col 2) ────────────────────────────────

function RiskWarning() {
  return (
    <Card className="card-elevated border-warning/20" data-ocid="risk-warning">
      <CardHeader className="py-3 px-4 border-b border-border flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-warning" />
          风险提示
        </CardTitle>
        <span className="text-[10px] px-2 py-0.5 rounded border bg-warning/10 text-warning border-warning/30 font-medium">
          中风险
        </span>
      </CardHeader>
      <CardContent className="px-4 py-3 space-y-1.5">
        {[
          "BTC 22:00 美国 PPI 数据，持仓注意规避消息风险",
          "ETH 日线趋势偏空，多头需等 4h 企稳确认再入场",
          "恐贪指数 68（贪婪），警惕短期过热回调风险",
          "建议总仓位控制在 50% 以内，预留流动性",
        ].map((text) => (
          <div
            key={text}
            className="flex items-start gap-2 text-xs text-muted-foreground"
          >
            <span className="text-warning shrink-0 mt-px">•</span>
            <span>{text}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function RecentNews() {
  const recent = NEWS.slice(0, 3);
  return (
    <Card className="card-elevated" data-ocid="recent-news">
      <CardHeader className="py-3 px-4 border-b border-border flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold">最新新闻</CardTitle>
        <Link
          to="/news"
          className="flex items-center gap-1 text-xs text-info hover:text-info/80 transition-colors"
          data-ocid="news-view-all"
        >
          查看全部 <ExternalLink className="w-3 h-3" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {recent.map((item) => (
          <div
            key={item.id}
            className="px-4 py-2.5 border-b border-border/30 last:border-0"
            data-ocid={`news-row-${item.id}`}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="text-xs text-foreground font-medium leading-snug line-clamp-2 flex-1">
                {item.title}
              </p>
              <ImpactPill impact={item.impact} />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
              <span>{item.publishedAt.split(" ")[1]}</span>
              <span>·</span>
              <span>{item.category}</span>
              <span>·</span>
              <span>{item.source}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ─── Market stat bar ─────────────────────────────────────────────────────────

function MarketStatBar() {
  const {
    fearGreedIndex,
    fearGreedLabel,
    totalMarketCap,
    totalVolume24h,
    btcDominance,
    marketStatus,
    lastUpdate,
  } = MARKET_OVERVIEW;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span>
        总市值{" "}
        <span className="font-mono text-foreground">{totalMarketCap}</span>
      </span>
      <span className="opacity-30">|</span>
      <span>
        24H 成交额{" "}
        <span className="font-mono text-foreground">{totalVolume24h}</span>
      </span>
      <span className="opacity-30">|</span>
      <span>
        BTC 占比{" "}
        <span className="font-mono text-foreground">{btcDominance}</span>
      </span>
      <span className="opacity-30">|</span>
      <span>
        恐贪指数{" "}
        <span
          className={cn(
            "font-mono font-medium",
            fearGreedIndex >= 60 ? "text-warning" : "text-success",
          )}
        >
          {fearGreedIndex} {fearGreedLabel}
        </span>
      </span>
      <span className="opacity-30">|</span>
      <span>
        市场状态{" "}
        <span className="text-success font-medium">{marketStatus}</span>
      </span>
      <span className="ml-auto opacity-50">更新于 {lastUpdate}</span>
    </div>
  );
}

// ─── Dashboard page ───────────────────────────────────────────────────────────

export function Dashboard() {
  const { data: liveData, isLoading, isError, refetch } = useMarketData();
  const activeSource = useDataSourceStore((s) => s.activeSource);

  // Build a symbol → live price map (upper-case keys for easy lookup)
  const liveMap = new Map<string, LiveCoinPrice>();
  if (liveData) {
    for (const item of liveData) {
      liveMap.set(item.symbol.toUpperCase(), item);
    }
  }

  // Last updated timestamp from first coin with data
  const firstLive = liveData?.[0];
  const lastUpdated = firstLive ? firstLive.lastUpdated : null;

  return (
    <div className="space-y-4 p-4 max-w-[1600px]" data-ocid="dashboard">
      {/* Market stat bar */}
      <div className="bg-card border border-border rounded px-4 py-2">
        <MarketStatBar />
      </div>

      {/* Live data source banner */}
      <LiveDataBanner
        isLoading={isLoading}
        isError={isError}
        lastUpdated={lastUpdated}
        activeSource={activeSource}
        refetch={refetch}
      />

      {/* Row 1: Coin price cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {COINS.map((coin) => (
          <CoinCard
            key={coin.id}
            coin={coin}
            liveData={liveMap.get(coin.symbol.toUpperCase())}
            isLoading={isLoading}
            isError={isError}
          />
        ))}
      </div>

      {/* Row 2: Hot coins table | alerts + AI summary */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-3">
        <HotCoinsTable
          liveMap={liveMap}
          isLoading={isLoading}
          isError={isError}
        />
        <div className="space-y-3">
          <TodayAlerts />
          <AISummary />
        </div>
      </div>

      {/* Row 3: Recent signals | risk warning + news */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-3">
        <RecentSignals />
        <div className="space-y-3">
          <RiskWarning />
          <RecentNews />
        </div>
      </div>
    </div>
  );
}
