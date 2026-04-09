import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NEWS, type NewsImpact, type NewsItem } from "@/data/demo";
import { cn } from "@/lib/utils";
import {
  BrainCircuit,
  Calendar,
  ChevronDown,
  ChevronUp,
  Hash,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  "全部",
  "宏观经济",
  "ETF/机构",
  "项目动态",
  "监管政策",
  "链上分析",
];

const CATEGORY_COLORS: Record<string, string> = {
  宏观经济: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "ETF/机构": "bg-purple-500/15 text-purple-400 border-purple-500/30",
  项目动态: "bg-teal-500/15 text-teal-400 border-teal-500/30",
  监管政策: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  链上分析: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
};

const IMPACT_STYLES: Record<NewsImpact, string> = {
  利多: "bg-success/15 text-success border-success/30",
  利空: "bg-destructive/15 text-destructive border-destructive/30",
  中性: "bg-muted text-muted-foreground border-border",
};

const HOT_TAGS = [
  "比特币ETF",
  "美联储利率",
  "以太坊升级",
  "监管政策",
  "机构采购",
  "Layer2",
  "DeFi",
  "NFT市场",
  "链上数据",
  "宏观经济",
];

const KEY_EVENTS = [
  { time: "08:30", title: "美国CPI通胀数据公布", impact: "高" },
  { time: "14:00", title: "以太坊开发者ACD会议", impact: "低" },
  { time: "20:00", title: "美联储官员鲍威尔讲话", impact: "高" },
  { time: "23:00", title: "BTC期权周度结算", impact: "中" },
];

const RISK_CALENDAR = [
  { date: "01-22", event: "美联储FOMC会议", impact: "高" },
  { date: "02-02", event: "美国非农就业数据", impact: "高" },
  { date: "02-08", event: "BTC期权月度到期", impact: "中" },
  { date: "02-15", event: "以太坊现货ETF审批截止", impact: "中" },
];

// ─── Sub-components ────────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: string }) {
  const style =
    CATEGORY_COLORS[category] ??
    "bg-secondary text-muted-foreground border-border";
  return (
    <Badge
      variant="outline"
      className={cn("text-[10px] shrink-0 border", style)}
    >
      {category}
    </Badge>
  );
}

function ImpactBadge({ impact }: { impact: NewsImpact }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] font-semibold shrink-0 border",
        IMPACT_STYLES[impact],
      )}
    >
      {impact}
    </Badge>
  );
}

function ImpactDot({ impact }: { impact: string }) {
  return (
    <span
      className={cn(
        "w-2 h-2 rounded-full shrink-0 mt-1",
        impact === "高"
          ? "bg-destructive"
          : impact === "中"
            ? "bg-warning"
            : "bg-success",
      )}
    />
  );
}

function RiskBadge({ risk }: { risk: string }) {
  return (
    <span
      className={cn(
        "text-[10px] px-1.5 py-0.5 rounded border shrink-0",
        risk === "高"
          ? "border-destructive/40 text-destructive"
          : risk === "中"
            ? "border-warning/40 text-warning"
            : "border-success/40 text-success",
      )}
    >
      {risk}
    </span>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card
      className="card-elevated hover:border-border/60 transition-smooth"
      data-ocid={`news-card-${item.id}`}
    >
      <CardContent className="p-4">
        {/* Top row: category + impact + time */}
        <div className="flex items-center gap-2 mb-2.5">
          <CategoryBadge category={item.category} />
          <ImpactBadge impact={item.impact} />
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">
              {item.source}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {item.publishedAt}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-foreground leading-snug mb-2">
          {item.title}
        </h3>

        {/* Summary */}
        <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-3">
          {item.summary}
        </p>

        {/* AI 解读 — always visible */}
        <div className="rounded border-l-2 border-info bg-info/5 px-3 py-2.5 mb-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <BrainCircuit className="w-3.5 h-3.5 text-info" />
            <span className="text-[10px] font-semibold text-info uppercase tracking-widest">
              AI 解读
            </span>
          </div>
          <p
            className={cn(
              "text-xs text-muted-foreground leading-relaxed",
              !expanded && "line-clamp-2",
            )}
          >
            {item.aiInterpretation}
          </p>
        </div>

        {/* Footer: tags + expand */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1 min-w-0">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground border border-border/40"
              >
                #{tag}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs text-info hover:text-info/70 transition-smooth shrink-0"
            data-ocid={`news-expand-${item.id}`}
            aria-label={expanded ? "收起详情" : "展开详情"}
          >
            {expanded ? (
              <>
                <span>收起</span>
                <ChevronUp className="w-3 h-3" />
              </>
            ) : (
              <>
                <span>展开</span>
                <ChevronDown className="w-3 h-3" />
              </>
            )}
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export function NewsPage() {
  const [category, setCategory] = useState("全部");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const filtered = NEWS.filter((n) => {
    if (category !== "全部" && n.category !== category) return false;
    if (
      activeTag &&
      !n.tags.some((t) => t.includes(activeTag) || activeTag.includes(t))
    )
      return false;
    return true;
  });

  return (
    <div className="space-y-5 max-w-[1600px]" data-ocid="news-page">
      {/* Page Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground">
            新闻解读
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            市场资讯 · AI 自动解读 · 影响评级
          </p>
        </div>
        <span className="section-label">{filtered.length} 条资讯</span>
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5 items-start">
        {/* ── Left: Main Content ── */}
        <div className="space-y-4">
          {/* Category Filter Tabs */}
          <Card className="card-elevated p-1">
            <div className="flex items-center gap-1 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  data-ocid={`filter-cat-${cat}`}
                  className={cn(
                    "px-3 py-1.5 text-xs rounded transition-smooth font-medium",
                    category === cat
                      ? "bg-info/15 text-info border border-info/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent",
                  )}
                >
                  {cat}
                  {cat !== "全部" && (
                    <span className="ml-1.5 text-[10px] opacity-60">
                      {NEWS.filter((n) => n.category === cat).length}
                    </span>
                  )}
                </button>
              ))}
              {activeTag && (
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="ml-auto text-[10px] px-2 py-1 rounded bg-info/10 text-info border border-info/30 hover:bg-info/20 transition-smooth"
                >
                  #{activeTag} ×
                </button>
              )}
            </div>
          </Card>

          {/* News List */}
          {filtered.length === 0 ? (
            <Card
              className="card-elevated p-16 text-center"
              data-ocid="news-empty"
            >
              <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-sm text-muted-foreground">
                暂无符合条件的资讯
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("全部");
                  setActiveTag(null);
                }}
                className="mt-3 text-xs text-info hover:underline"
              >
                清除筛选
              </button>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* ── Right: Sidebar ── */}
        <div className="space-y-4">
          {/* 热点标签 */}
          <Card className="card-elevated">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                <Hash className="w-3.5 h-3.5" />
                热点标签
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="flex flex-wrap gap-1.5">
                {HOT_TAGS.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                    data-ocid={`tag-${tag}`}
                    className={cn(
                      "text-xs px-2.5 py-1 rounded border transition-smooth",
                      activeTag === tag
                        ? "bg-info/15 text-info border-info/40"
                        : "bg-secondary text-muted-foreground border-border/50 hover:text-foreground hover:border-border",
                    )}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 今日关键事件 */}
          <Card className="card-elevated">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                今日关键事件
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-2">
                {KEY_EVENTS.map((ev) => (
                  <div
                    key={ev.title}
                    className="flex items-start gap-2.5 py-1.5 border-b border-border/30 last:border-0"
                  >
                    <ImpactDot impact={ev.impact} />
                    <span className="font-mono text-[10px] text-muted-foreground shrink-0 mt-0.5 w-9">
                      {ev.time}
                    </span>
                    <p className="text-xs text-foreground flex-1 leading-snug min-w-0">
                      {ev.title}
                    </p>
                    <RiskBadge risk={ev.impact} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 风险日历 */}
          <Card className="card-elevated border-warning/20">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-warning">
                <Calendar className="w-3.5 h-3.5" />
                风险日历
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="w-full">
                <div className="grid grid-cols-[60px_1fr_36px] gap-x-2 mb-1.5">
                  <span className="section-label">日期</span>
                  <span className="section-label">事件</span>
                  <span className="section-label text-right">风险</span>
                </div>
                <div className="space-y-0">
                  {RISK_CALENDAR.map((row) => (
                    <div
                      key={row.event}
                      className="grid grid-cols-[60px_1fr_36px] gap-x-2 py-1.5 border-b border-border/25 last:border-0 items-start"
                    >
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {row.date}
                      </span>
                      <span className="text-xs text-foreground leading-snug">
                        {row.event}
                      </span>
                      <div className="flex justify-end">
                        <RiskBadge risk={row.impact} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-3 leading-relaxed border-t border-border/30 pt-3">
                重大事件前后建议降低仓位，做好风险对冲。
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
