import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { REVIEWS, type ReviewEntry, type ReviewValidity } from "@/data/demo";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Circle,
  Filter,
  Lightbulb,
  MinusCircle,
  Plus,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";

// ─── Validity badge ────────────────────────────────────────────────────────────

function ValidityBadge({ validity }: { validity: ReviewValidity }) {
  if (validity === "判断正确") {
    return (
      <Badge className="border-success/30 bg-success/10 text-success text-[10px] font-medium border">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        判断正确
      </Badge>
    );
  }
  if (validity === "判断错误") {
    return (
      <Badge className="border-destructive/30 bg-destructive/10 text-destructive text-[10px] font-medium border">
        <XCircle className="w-3 h-3 mr-1" />
        判断错误
      </Badge>
    );
  }
  return (
    <Badge className="border-warning/30 bg-warning/10 text-warning text-[10px] font-medium border">
      <MinusCircle className="w-3 h-3 mr-1" />
      部分正确
    </Badge>
  );
}

// ─── Timeline dot ──────────────────────────────────────────────────────────────

function TimelineDot({ validity }: { validity: ReviewValidity }) {
  if (validity === "判断正确")
    return (
      <div className="w-3 h-3 rounded-full bg-[oklch(var(--success))] border-2 border-card shrink-0" />
    );
  if (validity === "判断错误")
    return (
      <div className="w-3 h-3 rounded-full bg-[oklch(var(--destructive))] border-2 border-card shrink-0" />
    );
  return (
    <div className="w-3 h-3 rounded-full bg-[oklch(var(--warning))] border-2 border-card shrink-0" />
  );
}

// ─── Review card ───────────────────────────────────────────────────────────────

function ReviewCard({ entry }: { entry: ReviewEntry }) {
  return (
    <Card
      className="card-elevated overflow-hidden"
      data-ocid={`review-card-${entry.id}`}
    >
      {/* Card header */}
      <CardHeader className="px-4 py-3 border-b border-border/40 flex-row items-center justify-between gap-3 space-y-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-sm font-semibold text-foreground shrink-0">
            {entry.date}
          </span>
          <ValidityBadge validity={entry.validity} />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {entry.timeframes.map((tf) => (
            <span
              key={tf}
              className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-mono"
            >
              {tf}
            </span>
          ))}
          {entry.relatedCoins.map((c) => (
            <span
              key={c}
              className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono font-medium"
            >
              {c}
            </span>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {/* Main judgment — quoted */}
        <div>
          <div className="section-label mb-2">当日主要判断</div>
          <blockquote className="border-l-2 border-primary/40 pl-3 italic text-sm text-muted-foreground leading-relaxed">
            {entry.mainJudgment}
          </blockquote>
        </div>

        {/* Actual result */}
        <div>
          <div className="section-label mb-2 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3" />
            实际走势结果
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed">
            {entry.actualResult}
          </p>
        </div>

        {/* Error analysis — only if not fully correct */}
        {entry.errorReason && entry.validity !== "判断正确" && (
          <div className="rounded border border-destructive/20 bg-destructive/5 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0 mt-0.5" />
              <div>
                <div className="section-label text-warning mb-1.5">
                  错误分析
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {entry.errorReason}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Improvement */}
        {entry.improvement && (
          <div className="rounded border border-info/20 bg-info/5 p-3">
            <div className="flex items-start gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-info shrink-0 mt-0.5" />
              <div>
                <div className="section-label text-info mb-1.5">改进建议</div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {entry.improvement}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Stat chip ─────────────────────────────────────────────────────────────────

function StatChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: "success" | "destructive" | "warning";
}) {
  const colorClass =
    accent === "success"
      ? "text-success"
      : accent === "destructive"
        ? "text-destructive"
        : accent === "warning"
          ? "text-warning"
          : "text-foreground";
  return (
    <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-md bg-card border border-border">
      <span className="section-label">{label}</span>
      <span className={cn("price-display text-lg leading-none", colorClass)}>
        {value}
      </span>
    </div>
  );
}

// ─── Add review form ───────────────────────────────────────────────────────────

function AddReviewForm() {
  const [validity, setValidity] = useState<ReviewValidity>("判断正确");
  const validityOptions: ReviewValidity[] = [
    "判断正确",
    "部分正确",
    "判断错误",
  ];

  return (
    <Card className="card-elevated" data-ocid="review-add-form">
      <CardHeader className="px-4 py-3 border-b border-border/40 flex-row items-center gap-2 space-y-0">
        <Plus className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">
          新建复盘记录
        </span>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Date */}
          <div className="space-y-1.5">
            <Label className="section-label">复盘日期</Label>
            <input
              type="date"
              className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              data-ocid="review-form-date"
            />
          </div>

          {/* Validity radio */}
          <div className="space-y-1.5">
            <Label className="section-label">判断是否有效</Label>
            <div
              className="flex items-center gap-2 pt-0.5"
              data-ocid="review-form-validity"
            >
              {validityOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setValidity(opt)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-smooth",
                    validity === opt
                      ? opt === "判断正确"
                        ? "border-success/40 bg-success/10 text-success"
                        : opt === "判断错误"
                          ? "border-destructive/40 bg-destructive/10 text-destructive"
                          : "border-warning/40 bg-warning/10 text-warning"
                      : "border-border bg-transparent text-muted-foreground hover:border-border/80",
                  )}
                >
                  <Circle
                    className={cn(
                      "w-3 h-3 shrink-0",
                      validity === opt ? "fill-current" : "fill-none",
                    )}
                  />
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main judgment */}
        <div className="space-y-1.5">
          <Label className="section-label">当日主要判断</Label>
          <Textarea
            placeholder="记录今日对市场走势的主要判断，包括方向、目标位、依据等..."
            className="resize-none h-20 text-sm"
            data-ocid="review-form-judgment"
          />
        </div>

        {/* Actual result */}
        <div className="space-y-1.5">
          <Label className="section-label">实际走势结果</Label>
          <Textarea
            placeholder="记录市场的实际走势，对比预判进行说明..."
            className="resize-none h-20 text-sm"
            data-ocid="review-form-result"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Error reason */}
          <div className="space-y-1.5">
            <Label className="section-label">错误分析</Label>
            <Textarea
              placeholder="分析判断偏差的原因（判断正确可留空）..."
              className="resize-none h-24 text-sm"
              data-ocid="review-form-error"
            />
          </div>

          {/* Improvement */}
          <div className="space-y-1.5">
            <Label className="section-label">改进建议</Label>
            <Textarea
              placeholder="下次如何改进分析方法或执行纪律..."
              className="resize-none h-24 text-sm"
              data-ocid="review-form-improvement"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button className="h-9 px-5 text-sm" data-ocid="review-form-submit">
            保存复盘
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────

type SortOrder = "newest" | "oldest";
type FilterType = "all" | ReviewValidity;

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "判断正确", label: "判断正确" },
  { value: "判断错误", label: "判断错误" },
  { value: "部分正确", label: "部分正确" },
];

export function ReviewPage() {
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [filter, setFilter] = useState<FilterType>("all");

  const totalCount = REVIEWS.length;
  const correctCount = REVIEWS.filter((r) => r.validity === "判断正确").length;
  const correctRate = Math.round((correctCount / totalCount) * 100);
  const thisMonthCount = REVIEWS.filter((r) =>
    r.date.startsWith("2024-01"),
  ).length;

  const filtered = useMemo(() => {
    const base =
      filter === "all" ? REVIEWS : REVIEWS.filter((r) => r.validity === filter);
    return [...base].sort((a, b) =>
      sortOrder === "newest"
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date),
    );
  }, [filter, sortOrder]);

  return (
    <div className="space-y-5 max-w-[900px]" data-ocid="review-page">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground">
            每日复盘
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            交易判断记录与验证 · 持续迭代改进
          </p>
        </div>
        <Button
          size="sm"
          className="shrink-0 h-8 gap-1.5 text-xs"
          data-ocid="review-new-btn"
          onClick={() =>
            document
              .getElementById("add-review-form")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          <Plus className="w-3.5 h-3.5" />
          新建复盘
        </Button>
      </div>

      {/* Stats bar */}
      <div className="flex flex-wrap gap-2.5">
        <StatChip label="复盘总数" value={totalCount} />
        <StatChip
          label="判断正确率"
          value={`${correctRate}%`}
          accent="success"
        />
        <StatChip label="本月记录" value={thisMonthCount} />
      </div>

      {/* Sort / filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>排序：</span>
        </div>
        {(["newest", "oldest"] as SortOrder[]).map((order) => (
          <button
            key={order}
            type="button"
            onClick={() => setSortOrder(order)}
            data-ocid={`review-sort-${order}`}
            className={cn(
              "text-xs px-2.5 py-1 rounded border transition-smooth",
              sortOrder === order
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border bg-transparent text-muted-foreground hover:border-border/80",
            )}
          >
            {order === "newest" ? "最新优先" : "最早优先"}
          </button>
        ))}

        <div className="w-px h-4 bg-border mx-1" />

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Filter className="w-3.5 h-3.5" />
          <span>筛选：</span>
        </div>
        {FILTER_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            data-ocid={`review-filter-${value}`}
            className={cn(
              "text-xs px-2.5 py-1 rounded border transition-smooth",
              filter === value
                ? value === "判断正确"
                  ? "border-success/40 bg-success/10 text-success"
                  : value === "判断错误"
                    ? "border-destructive/40 bg-destructive/10 text-destructive"
                    : value === "部分正确"
                      ? "border-warning/40 bg-warning/10 text-warning"
                      : "border-primary/50 bg-primary/10 text-primary"
                : "border-border bg-transparent text-muted-foreground hover:border-border/80",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Timeline */}
      {filtered.length > 0 ? (
        <div className="relative pl-8">
          {/* Vertical line */}
          <div className="absolute left-3.5 top-2 bottom-6 w-0.5 bg-border" />

          <div className="space-y-4">
            {filtered.map((entry) => (
              <div key={entry.id} className="relative">
                {/* Timeline dot + date marker */}
                <div className="absolute -left-[18px] top-3.5 flex items-center gap-2">
                  <TimelineDot validity={entry.validity} />
                </div>
                <ReviewCard entry={entry} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <Card
          className="card-elevated p-12 text-center"
          data-ocid="review-empty"
        >
          <CheckCircle2 className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground mb-1">
            暂无符合条件的复盘记录
          </p>
          <p className="text-xs text-muted-foreground/60">
            尝试调整筛选条件，或新建一条复盘
          </p>
        </Card>
      )}

      {/* Add review form */}
      <div id="add-review-form" className="pt-2">
        <AddReviewForm />
      </div>
    </div>
  );
}
