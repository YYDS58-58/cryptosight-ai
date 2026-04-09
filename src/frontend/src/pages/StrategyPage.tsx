import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STRATEGY_MODULES } from "@/data/demo";
import { cn } from "@/lib/utils";
import {
  Ban,
  BarChart2,
  CheckCircle2,
  Minus,
  Plus,
  Shield,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// ── icon resolver ─────────────────────────────────────────────
const ICON_MAP: Record<string, LucideIcon> = {
  TrendingUp,
  Target,
  Plus,
  Minus,
  Shield,
  Ban,
  XCircle,
  BarChart2,
};

// ── color config per module id ────────────────────────────────
interface ModuleStyle {
  borderClass: string;
  badgeClass: string;
  iconClass: string;
  label: string;
}

const MODULE_STYLES: Record<string, ModuleStyle> = {
  "str-001": {
    borderClass: "border-l-4",
    badgeClass: "bg-success/10 text-success border-success/30",
    iconClass: "text-success",
    label: "趋势",
  },
  "str-002": {
    borderClass: "border-l-4",
    badgeClass: "bg-success/10 text-success border-success/30",
    iconClass: "text-success",
    label: "开仓",
  },
  "str-003": {
    borderClass: "border-l-4",
    badgeClass: "bg-info/10 text-info border-info/30",
    iconClass: "text-info",
    label: "加仓",
  },
  "str-004": {
    borderClass: "border-l-4",
    badgeClass: "bg-warning/10 text-warning border-warning/30",
    iconClass: "text-warning",
    label: "减仓",
  },
  "str-005": {
    borderClass: "border-l-4",
    badgeClass:
      "bg-destructive/10 text-destructive-foreground border-destructive/30",
    iconClass: "text-destructive-foreground",
    label: "止损",
  },
  "str-006": {
    borderClass: "border-l-4",
    badgeClass: "bg-muted text-muted-foreground border-border",
    iconClass: "text-muted-foreground",
    label: "禁入",
  },
  "str-007": {
    borderClass: "border-l-4",
    badgeClass: "bg-info/10 text-info border-info/30",
    iconClass: "text-info",
    label: "风控",
  },
};

// left border colors per id (inline style needed for dynamic oklch values)
const BORDER_COLORS: Record<string, string> = {
  "str-001": "oklch(var(--success))",
  "str-002": "oklch(var(--success))",
  "str-003": "oklch(var(--info))",
  "str-004": "oklch(var(--warning))",
  "str-005": "oklch(var(--destructive))",
  "str-006": "oklch(var(--muted-foreground) / 0.5)",
  "str-007": "oklch(var(--info))",
};

const KEY_METRICS = [
  { label: "胜率", value: "68%" },
  { label: "平均盈亏比", value: "1.8" },
  { label: "最大回撤", value: "12%" },
  { label: "适用周期", value: "1H / 4H / 1D" },
];

const CHECKLIST = [
  "多周期趋势方向已确认（1H / 4H / 1D 一致）",
  "价格位于关键支撑 / 压力区域附近（2% 误差内）",
  "RSI 未处于极端区域（多 <75，空 >25）",
  "MACD 信号与趋势方向一致",
  "已确认近期无重大宏观数据发布",
  "止损位已设置，风险不超过账户净值 2%",
];

// ── Module card ───────────────────────────────────────────────
function ModuleCard({ module }: { module: (typeof STRATEGY_MODULES)[number] }) {
  const style = MODULE_STYLES[module.id] ?? MODULE_STYLES["str-001"];
  const borderColor = BORDER_COLORS[module.id] ?? BORDER_COLORS["str-001"];
  const IconComp = ICON_MAP[module.icon] ?? BarChart2;

  return (
    <Card
      className={cn("card-elevated flex flex-col gap-0", style.borderClass)}
      style={{ borderLeftColor: borderColor }}
      data-ocid={`strategy-module-${module.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <IconComp className={cn("h-4 w-4 shrink-0", style.iconClass)} />
            <CardTitle className="text-sm font-semibold">
              {module.title}
            </CardTitle>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] px-1.5 py-0 leading-4",
                style.badgeClass,
              )}
            >
              {style.label}
            </Badge>
            <span className="text-[10px] text-muted-foreground font-mono whitespace-nowrap">
              {module.rules.length} 条规则
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-1">
          {module.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0">
        <ul className="space-y-2">
          {module.rules.map((rule, i) => (
            <li
              key={rule}
              className="flex items-start gap-2 text-xs leading-snug"
            >
              <span
                className={cn(
                  "font-mono shrink-0 mt-px font-semibold text-[10px]",
                  style.iconClass,
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-foreground/80">{rule}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────
export function StrategyPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1400px]" data-ocid="strategy-page">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">策略库</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            系统化交易规则 · 纪律执行标准
          </p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <div>最后更新：2024-01-15</div>
          <div className="mt-0.5 text-muted-foreground/60">
            版本 v2.1 · 已验证 186 笔
          </div>
        </div>
      </div>

      {/* Strategy Overview Card */}
      <Card className="card-elevated" data-ocid="strategy-overview">
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">
                趋势跟踪交易系统 v2.1
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-2xl">
                以多周期趋势共振为核心，结合关键价位、动量指标与严格风控纪律，
                识别高概率顺势交易机会，以稳定盈亏比实现长期正期望值。
              </p>
            </div>
            <Badge
              variant="outline"
              className="bg-success/10 text-success border-success/30 shrink-0"
            >
              运行中
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {KEY_METRICS.map((m) => (
              <div
                key={m.label}
                className="bg-muted/40 rounded-md px-4 py-3 text-center"
              >
                <div className="price-display text-lg text-foreground">
                  {m.value}
                </div>
                <div className="section-label mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Module Grid */}
      <div>
        <p className="section-label mb-3">策略模块</p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {STRATEGY_MODULES.map((mod) => (
            <ModuleCard key={mod.id} module={mod} />
          ))}
        </div>
      </div>

      {/* Quick Reference Checklist */}
      <Card className="card-elevated" data-ocid="strategy-checklist">
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <CardTitle className="text-sm font-semibold">
              入场前检查清单
            </CardTitle>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            所有条目确认通过后方可入场，任一未满足则等待或放弃本次机会。
          </p>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CHECKLIST.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-success" />
                <span className="text-xs text-foreground/85 leading-snug">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
