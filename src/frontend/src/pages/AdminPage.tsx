import { DataSource, createActor } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { COINS, NEWS, REVIEWS, SIGNALS } from "@/data/demo";
import type { AIConclusion, NewsImpact } from "@/data/demo";
import { useMarketData } from "@/hooks/useMarketData";
import { cn } from "@/lib/utils";
import { useDataSourceStore } from "@/store/datasource";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import {
  BarChart2,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  History,
  Loader2,
  Newspaper,
  Plus,
  RefreshCw,
  Save,
  Server,
  Settings,
  TrendingUp,
  User,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type AdminSection =
  | "datasource"
  | "overview"
  | "market"
  | "coins"
  | "news"
  | "ai"
  | "history"
  | "logs";

interface EditableNewsItem {
  id: string;
  title: string;
  summary: string;
  impact: NewsImpact;
  category: string;
  publishedAt: string;
  source: string;
}

interface EditableAIEntry {
  coinId: string;
  symbol: string;
  conclusion: AIConclusion;
  confidence: number;
  reasoning: string;
  updatedAt: string;
}

interface HistoryEntry {
  id: string;
  time: string;
  operator: string;
  action: string;
  target: string;
  status: "成功" | "失败" | "待审核";
}

// ─── Demo history data ────────────────────────────────────────────────────────

const DEMO_HISTORY: HistoryEntry[] = [
  {
    id: "h-001",
    time: "2024-01-15 14:32",
    operator: "Admin",
    action: "更新分析",
    target: "BTC 4h 周期 AI 结论",
    status: "成功",
  },
  {
    id: "h-002",
    time: "2024-01-15 13:15",
    operator: "Admin",
    action: "添加新闻",
    target: "美联储降息预期报道",
    status: "成功",
  },
  {
    id: "h-003",
    time: "2024-01-15 12:00",
    operator: "Admin",
    action: "更新分析",
    target: "AVAX 日线 AI 结论",
    status: "成功",
  },
  {
    id: "h-004",
    time: "2024-01-15 11:45",
    operator: "Admin",
    action: "编辑市场总结",
    target: "每日市场情绪",
    status: "成功",
  },
  {
    id: "h-005",
    time: "2024-01-15 10:20",
    operator: "Admin",
    action: "更新信号",
    target: "SOL 4h 信号",
    status: "成功",
  },
  {
    id: "h-006",
    time: "2024-01-14 22:00",
    operator: "Admin",
    action: "添加新闻",
    target: "币安监管调查报道",
    status: "成功",
  },
  {
    id: "h-007",
    time: "2024-01-14 20:15",
    operator: "Admin",
    action: "更新分析",
    target: "ETH 日线分析理由",
    status: "待审核",
  },
  {
    id: "h-008",
    time: "2024-01-14 18:00",
    operator: "Admin",
    action: "删除内容",
    target: "过期新闻条目",
    status: "成功",
  },
  {
    id: "h-009",
    time: "2024-01-14 16:30",
    operator: "Admin",
    action: "编辑市场总结",
    target: "AI 每日总结文本",
    status: "成功",
  },
  {
    id: "h-010",
    time: "2024-01-14 14:05",
    operator: "Admin",
    action: "更新分析",
    target: "BTC 1h 支撑压力位",
    status: "失败",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SavedMsg({
  section,
  saved,
}: { section: string; saved: string | null }) {
  if (saved !== section) return null;
  return (
    <span className="flex items-center gap-1.5 text-xs text-success">
      <CheckCircle2 className="w-3.5 h-3.5" />
      已保存
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sm font-semibold text-foreground mb-4">{children}</h2>
  );
}

// ─── Data Source Section ──────────────────────────────────────────────────────

const SOURCE_LABELS: Record<DataSource, string> = {
  [DataSource.CoinGecko]: "CoinGecko",
  [DataSource.Binance]: "Binance",
  [DataSource.OKX]: "OKX",
};

const SOURCE_DESCS: Record<DataSource, string> = {
  [DataSource.CoinGecko]: "综合数据聚合平台，覆盖主流资产，适合通用行情获取",
  [DataSource.Binance]: "全球最大加密货币交易所，实时数据响应速度快",
  [DataSource.OKX]: "头部衍生品交易所，行情深度好，适合合约分析",
};

function DataSourceSection() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const activeSource = useDataSourceStore((s) => s.activeSource);
  const lastSyncTime = useDataSourceStore((s) => s.lastSyncTime);
  const setActiveSource = useDataSourceStore((s) => s.setActiveSource);
  const { isLoading: isRefetching, refetch } = useMarketData();
  const [switching, setSwitching] = useState<DataSource | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const handleSelectSource = async (source: DataSource) => {
    if (source === activeSource) return;
    setSwitching(source);
    try {
      if (actor) {
        await actor.setActiveDataSource(source);
      }
      setActiveSource(source);
      queryClient.invalidateQueries({ queryKey: ["marketData"] });
      setSaved("datasource");
      setTimeout(() => setSaved(null), 2500);
    } catch (_err) {
      // Fallback: still update local state even if backend call fails
      setActiveSource(source);
      queryClient.invalidateQueries({ queryKey: ["marketData"] });
    } finally {
      setSwitching(null);
    }
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["marketData"] });
    refetch();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <SectionTitle>数据源管理</SectionTitle>
        <div className="flex items-center gap-2">
          <SavedMsg section="datasource" saved={saved} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefetching}
            className="text-xs h-7 gap-1.5"
            data-ocid="datasource-refresh-btn"
          >
            {isRefetching ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <RefreshCw className="w-3 h-3" />
            )}
            刷新数据
          </Button>
        </div>
      </div>

      {/* Active source badge */}
      <div className="flex items-center gap-3 p-3 rounded-md bg-secondary/60 border border-border/50">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[oklch(var(--success))] shadow-[0_0_6px_oklch(var(--success)/0.6)]" />
          <span className="text-xs text-muted-foreground">当前数据源</span>
        </div>
        <Badge
          variant="outline"
          className="border-info/30 text-info bg-info/10 text-xs font-mono"
          data-ocid="datasource-active-badge"
        >
          {SOURCE_LABELS[activeSource]}
        </Badge>
        {lastSyncTime && (
          <span className="ml-auto text-[10px] text-muted-foreground font-mono flex items-center gap-1">
            <Clock className="w-3 h-3" />
            上次同步：{lastSyncTime}
          </span>
        )}
      </div>

      {/* Source selector cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {(Object.values(DataSource) as DataSource[]).map((source) => {
          const isActive = activeSource === source;
          const isSwitchingThis = switching === source;
          return (
            <button
              key={source}
              type="button"
              onClick={() => handleSelectSource(source)}
              disabled={switching !== null}
              className={cn(
                "text-left p-4 rounded-lg border transition-smooth relative",
                isActive
                  ? "border-primary/40 bg-primary/8 shadow-[0_0_0_1px_oklch(var(--primary)/0.2)]"
                  : "border-border bg-secondary/40 hover:border-border/70 hover:bg-secondary/60",
              )}
              data-ocid={`datasource-select-${source.toLowerCase()}`}
            >
              {isActive && (
                <span className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-[oklch(var(--success))]" />
              )}
              <div className="flex items-center gap-2 mb-2">
                {isSwitchingThis ? (
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                ) : (
                  <Zap
                    className={cn(
                      "w-4 h-4",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "text-sm font-mono font-semibold",
                    isActive ? "text-primary" : "text-foreground",
                  )}
                >
                  {SOURCE_LABELS[source]}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {SOURCE_DESCS[source]}
              </p>
              {isActive && (
                <div className="mt-3 pt-2 border-t border-primary/20">
                  <span className="text-[10px] text-primary font-medium">
                    ✓ 当前使用中
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Info note */}
      <div className="p-3 rounded-md bg-secondary/40 border border-border/40">
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          切换数据源后系统将立即向所选接口发起请求，更新首页行情数据。数据源选择已持久化至本地存储。如行情接口请求失败，系统将展示上次成功获取的数据。
        </p>
      </div>
    </div>
  );
}

// ─── Overview Section ────────────────────────────────────────────────────────

function OverviewSection() {
  const activeSource = useDataSourceStore((s) => s.activeSource);
  const stats = [
    {
      label: "活跃信号",
      value: SIGNALS.length,
      sub: "条信号",
      icon: <TrendingUp className="w-4 h-4 text-info" />,
    },
    {
      label: "今日新闻",
      value: NEWS.length,
      sub: "条新闻",
      icon: <Newspaper className="w-4 h-4 text-warning" />,
    },
    {
      label: "复盘记录",
      value: REVIEWS.length,
      sub: "条记录",
      icon: <FileText className="w-4 h-4 text-success" />,
    },
    {
      label: "在线用户",
      value: 1,
      sub: "当前在线",
      icon: <User className="w-4 h-4 text-muted-foreground" />,
    },
  ];

  const recentActions = [
    { id: "ra-1", time: "14:32", text: "更新了 BTC 分析结论 → 轻仓试仓" },
    { id: "ra-2", time: "13:15", text: "添加了新闻「美联储降息预期」" },
    { id: "ra-3", time: "12:00", text: "更新了 AVAX 日线 AI 结论 → 做多" },
    { id: "ra-4", time: "11:45", text: "编辑了今日市场情绪总结" },
    { id: "ra-5", time: "10:20", text: "更新了 SOL 信号 → 观望" },
  ];

  const systemItems = [
    {
      label: "信号引擎",
      status: "正常运行",
      ok: true,
      icon: <Server className="w-3.5 h-3.5" />,
    },
    {
      label: "数据源",
      status: SOURCE_LABELS[activeSource],
      ok: true,
      icon: <Database className="w-3.5 h-3.5" />,
    },
    {
      label: "AI 分析",
      status: "正常运行",
      ok: true,
      icon: <BrainCircuit className="w-3.5 h-3.5" />,
    },
    {
      label: "后端连接",
      status: "已连接",
      ok: true,
      icon: <Wifi className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <Card key={s.label} className="card-elevated p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="section-label">{s.label}</span>
              {s.icon}
            </div>
            <div className="price-display text-2xl text-foreground">
              {s.value}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="card-elevated p-4">
          <SectionTitle>最近操作记录</SectionTitle>
          <div className="space-y-2">
            {recentActions.map((a) => (
              <div
                key={a.id}
                className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0"
              >
                <span className="font-mono text-xs text-muted-foreground w-10 shrink-0 pt-0.5">
                  {a.time}
                </span>
                <p className="text-xs text-foreground leading-relaxed">
                  {a.text}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-elevated p-4">
          <SectionTitle>系统状态</SectionTitle>
          <div className="space-y-3">
            {systemItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {item.icon}
                  {item.label}
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      item.ok
                        ? "bg-[oklch(var(--success))]"
                        : "bg-[oklch(var(--warning))]",
                    )}
                  />
                  <span
                    className={cn(
                      "text-xs font-mono",
                      item.ok ? "text-success" : "text-warning",
                    )}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-md bg-secondary border border-border/50">
            <p className="text-xs text-muted-foreground leading-relaxed">
              当前数据源：{SOURCE_LABELS[activeSource]}
              。可在数据源管理页切换行情接口。
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Market Summary Section ───────────────────────────────────────────────────

function MarketSection() {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [sentiment, setSentiment] = useState("偏多");
  const [judgment, setJudgment] = useState(
    "BTC 短期多头趋势延续，ETF 资金持续净流入为主要支撑。AVAX 三周期共振，短线机会最佳。ETH 相对弱势，等待企稳。建议保持适中仓位，控制风险。",
  );
  const [aiSummary, setAiSummary] = useState(
    "当前市场整体偏多，BTC ETF 资金持续净流入为主要支撑。BTC 短期目标 66,000，AVAX 趋势最强建议重点关注。ETH 相对弱势，需等待企稳信号。宏观环境有望改善，降息预期提升风险偏好，但需警惕消息扰动带来的短期波动。建议保持适中仓位，控制风险。",
  );

  const handleSave = () => {
    setSaved("market");
    setEditing(false);
    setTimeout(() => setSaved(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>市场总结管理</SectionTitle>
        {!editing ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(true)}
            className="text-xs h-7"
            data-ocid="market-edit-btn"
          >
            编辑
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <SavedMsg section="market" saved={saved} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing(false)}
              className="text-xs h-7 gap-1.5"
            >
              <X className="w-3 h-3" />
              取消
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              className="text-xs h-7 gap-1.5"
              data-ocid="market-save-btn"
            >
              <Save className="w-3 h-3" />
              保存
            </Button>
          </div>
        )}
      </div>

      <Card className="card-elevated p-5 space-y-5">
        <div>
          <Label className="section-label mb-2 block">市场情绪</Label>
          {editing ? (
            <select
              className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm text-foreground"
              value={sentiment}
              onChange={(e) => setSentiment(e.target.value)}
              data-ocid="market-sentiment-select"
            >
              {["偏多", "偏空", "中性", "极度贪婪", "极度恐慌"].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                className="border-warning/30 text-warning bg-warning/10 text-xs"
              >
                {sentiment}
              </Badge>
            </div>
          )}
        </div>

        <div>
          <Label className="section-label mb-2 block">整体判断</Label>
          {editing ? (
            <Textarea
              value={judgment}
              onChange={(e) => setJudgment(e.target.value)}
              className="bg-secondary border-border min-h-[80px] text-sm"
              data-ocid="market-judgment-input"
            />
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed bg-secondary/50 rounded-md p-3 border border-border/40">
              {judgment}
            </p>
          )}
        </div>

        <div>
          <Label className="section-label mb-2 block">AI 总结</Label>
          {editing ? (
            <Textarea
              value={aiSummary}
              onChange={(e) => setAiSummary(e.target.value)}
              className="bg-secondary border-border min-h-[100px] text-sm"
              data-ocid="market-ai-summary-input"
            />
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed bg-secondary/50 rounded-md p-3 border border-border/40">
              {aiSummary}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}

// ─── Coin Analysis Section ────────────────────────────────────────────────────

const INITIAL_COIN_DATA = COINS.map((c) => ({
  coinId: c.id,
  symbol: c.symbol,
  conclusion: c.aiConclusion,
  confidence: 72,
  reasoning: c.aiReason,
  operationSuggestion: c.operationSuggestion,
  riskNote: c.riskNote,
}));

function CoinsSection() {
  const [selectedCoin, setSelectedCoin] = useState("btc");
  const [coinData, setCoinData] = useState(INITIAL_COIN_DATA);
  const [saved, setSaved] = useState<string | null>(null);

  const current =
    coinData.find((c) => c.coinId === selectedCoin) ?? coinData[0];

  const update = (field: string, value: string | number) => {
    setCoinData((prev) =>
      prev.map((c) =>
        c.coinId === selectedCoin ? { ...c, [field]: value } : c,
      ),
    );
  };

  const handleSave = () => {
    setSaved("coins");
    setTimeout(() => setSaved(null), 2000);
  };

  return (
    <div className="space-y-4">
      <SectionTitle>币种分析管理</SectionTitle>

      <div className="flex items-center gap-2 flex-wrap">
        {COINS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCoin(c.id)}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-mono font-semibold transition-smooth border",
              selectedCoin === c.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-secondary text-muted-foreground border-border hover:border-border/80 hover:text-foreground",
            )}
            data-ocid={`coin-tab-${c.id}`}
          >
            {c.symbol}
          </button>
        ))}
      </div>

      <Card className="card-elevated p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="section-label mb-2 block">AI 结论</Label>
            <select
              className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm text-foreground"
              value={current.conclusion}
              onChange={(e) => update("conclusion", e.target.value)}
              data-ocid="coin-conclusion-select"
            >
              {(
                [
                  "做多",
                  "观望",
                  "轻仓试仓",
                  "减仓",
                  "止损观察",
                ] as AIConclusion[]
              ).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label className="section-label mb-2 block">置信度 (%)</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={current.confidence}
              onChange={(e) => update("confidence", Number(e.target.value))}
              className="bg-secondary border-border text-sm"
              data-ocid="coin-confidence-input"
            />
          </div>
        </div>

        <div>
          <Label className="section-label mb-2 block">分析理由</Label>
          <Textarea
            value={current.reasoning}
            onChange={(e) => update("reasoning", e.target.value)}
            className="bg-secondary border-border min-h-[80px] text-sm"
            data-ocid="coin-reasoning-input"
          />
        </div>
        <div>
          <Label className="section-label mb-2 block">操作建议</Label>
          <Textarea
            value={current.operationSuggestion}
            onChange={(e) => update("operationSuggestion", e.target.value)}
            className="bg-secondary border-border min-h-[60px] text-sm"
            data-ocid="coin-suggestion-input"
          />
        </div>
        <div>
          <Label className="section-label mb-2 block">风险提示</Label>
          <Textarea
            value={current.riskNote}
            onChange={(e) => update("riskNote", e.target.value)}
            className="bg-secondary border-border min-h-[60px] text-sm"
            data-ocid="coin-risk-input"
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Button
            type="button"
            onClick={handleSave}
            className="gap-1.5 text-xs h-8"
            data-ocid="coin-save-btn"
          >
            <Save className="w-3.5 h-3.5" />
            保存 {current.symbol} 分析
          </Button>
          <SavedMsg section="coins" saved={saved} />
        </div>
      </Card>
    </div>
  );
}

// ─── News Section ─────────────────────────────────────────────────────────────

const INITIAL_NEWS: EditableNewsItem[] = NEWS.map((n) => ({
  id: n.id,
  title: n.title,
  summary: n.summary,
  impact: n.impact,
  category: n.category,
  publishedAt: n.publishedAt,
  source: n.source,
}));

const BLANK_NEWS: EditableNewsItem = {
  id: "",
  title: "",
  summary: "",
  impact: "中性",
  category: "宏观经济",
  publishedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
  source: "",
};

function NewsSection() {
  const [newsList, setNewsList] = useState<EditableNewsItem[]>(INITIAL_NEWS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<EditableNewsItem>(BLANK_NEWS);
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const startEdit = (item: EditableNewsItem) => {
    setAdding(false);
    setEditingId(item.id);
    setEditDraft({ ...item });
  };
  const cancelEdit = () => {
    setEditingId(null);
    setAdding(false);
  };

  const saveEdit = () => {
    if (editingId) {
      setNewsList((prev) =>
        prev.map((n) => (n.id === editingId ? editDraft : n)),
      );
    } else if (adding) {
      setNewsList((prev) => [
        { ...editDraft, id: `news-${Date.now()}` },
        ...prev,
      ]);
    }
    setEditingId(null);
    setAdding(false);
    setSaved("news");
    setTimeout(() => setSaved(null), 2000);
  };

  const startAdd = () => {
    setEditingId(null);
    setAdding(true);
    setEditDraft({ ...BLANK_NEWS });
  };

  const CATEGORIES = [
    "宏观经济",
    "ETF/机构",
    "项目动态",
    "监管政策",
    "链上分析",
  ];
  const IMPACTS: NewsImpact[] = ["利多", "中性", "利空"];

  const impactClass = (impact: NewsImpact) =>
    impact === "利多"
      ? "border-success/30 text-success bg-success/10"
      : impact === "利空"
        ? "border-destructive/30 text-destructive bg-destructive/10"
        : "border-border text-muted-foreground";

  const EditForm = ({
    draft,
    setDraft,
  }: { draft: EditableNewsItem; setDraft: (d: EditableNewsItem) => void }) => (
    <div className="space-y-3 mt-3 p-4 rounded-md bg-secondary/50 border border-border/50">
      <div>
        <Label className="section-label mb-1.5 block">标题</Label>
        <Input
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className="bg-secondary border-border text-sm"
          data-ocid="news-title-input"
        />
      </div>
      <div>
        <Label className="section-label mb-1.5 block">摘要</Label>
        <Textarea
          value={draft.summary}
          onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
          className="bg-secondary border-border min-h-[70px] text-sm"
          data-ocid="news-summary-input"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="section-label mb-1.5 block">分类</Label>
          <select
            className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm text-foreground"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            data-ocid="news-category-select"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label className="section-label mb-1.5 block">市场影响</Label>
          <select
            className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm text-foreground"
            value={draft.impact}
            onChange={(e) =>
              setDraft({ ...draft, impact: e.target.value as NewsImpact })
            }
            data-ocid="news-impact-select"
          >
            {IMPACTS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-2 pt-1">
        <Button
          type="button"
          size="sm"
          onClick={saveEdit}
          className="text-xs h-7 gap-1.5"
          data-ocid="news-save-btn"
        >
          <Save className="w-3 h-3" />
          保存
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={cancelEdit}
          className="text-xs h-7 gap-1.5"
        >
          <X className="w-3 h-3" />
          取消
        </Button>
        <SavedMsg section="news" saved={saved} />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>新闻内容管理</SectionTitle>
        <Button
          type="button"
          size="sm"
          onClick={startAdd}
          className="text-xs h-7 gap-1.5"
          data-ocid="news-add-btn"
        >
          <Plus className="w-3 h-3" />
          添加新闻
        </Button>
      </div>

      {adding && (
        <Card className="card-elevated p-4">
          <p className="text-xs font-medium text-foreground">新建新闻条目</p>
          <EditForm draft={editDraft} setDraft={setEditDraft} />
        </Card>
      )}

      <Card className="card-elevated p-4">
        <div className="space-y-1">
          {newsList.map((item) => (
            <div key={item.id}>
              <div
                className="flex items-start justify-between gap-3 py-3 border-b border-border/30 last:border-0"
                data-ocid={`admin-news-row-${item.id}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] px-1.5 shrink-0",
                        impactClass(item.impact),
                      )}
                    >
                      {item.impact}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                      {item.category}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {item.publishedAt}
                    </span>
                  </div>
                  <p className="text-xs text-foreground line-clamp-1">
                    {item.title}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => startEdit(item)}
                  className="text-xs h-6 px-2 shrink-0"
                  data-ocid={`news-edit-${item.id}`}
                >
                  编辑
                </Button>
              </div>
              {editingId === item.id && (
                <EditForm draft={editDraft} setDraft={setEditDraft} />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── AI Conclusions Section ───────────────────────────────────────────────────

const AI_INITIAL: EditableAIEntry[] = COINS.map((c) => ({
  coinId: c.id,
  symbol: c.symbol,
  conclusion: c.aiConclusion,
  confidence: 72,
  reasoning: c.aiReason,
  updatedAt: "2024-01-15 14:32",
}));

const conclusionClass = (c: AIConclusion) => {
  if (c === "做多") return "border-success/30 text-success bg-success/10";
  if (c === "减仓" || c === "止损观察")
    return "border-destructive/30 text-destructive bg-destructive/10";
  if (c === "轻仓试仓") return "border-warning/30 text-warning bg-warning/10";
  return "border-border text-muted-foreground";
};

function AISection() {
  const [entries, setEntries] = useState<EditableAIEntry[]>(AI_INITIAL);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditableAIEntry | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const startEdit = (entry: EditableAIEntry) => {
    setEditingId(entry.coinId);
    setDraft({ ...entry });
  };

  const saveEdit = () => {
    if (!draft) return;
    setEntries((prev) =>
      prev.map((e) =>
        e.coinId === editingId
          ? {
              ...draft,
              updatedAt: new Date()
                .toISOString()
                .slice(0, 16)
                .replace("T", " "),
            }
          : e,
      ),
    );
    setEditingId(null);
    setDraft(null);
    setSaved("ai");
    setTimeout(() => setSaved(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>AI 结论管理</SectionTitle>
        <SavedMsg section="ai" saved={saved} />
      </div>

      <Card className="card-elevated overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="text-left px-4 py-2.5 section-label">币种</th>
              <th className="text-left px-4 py-2.5 section-label">结论</th>
              <th className="text-left px-4 py-2.5 section-label">置信度</th>
              <th className="text-left px-4 py-2.5 section-label hidden lg:table-cell">
                更新时间
              </th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <>
                <tr
                  key={entry.coinId}
                  className="border-b border-border/30 last:border-0 hover:bg-secondary/30 transition-smooth"
                  data-ocid={`ai-row-${entry.coinId}`}
                >
                  <td className="px-4 py-3 font-mono font-semibold text-foreground">
                    {entry.symbol}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        conclusionClass(entry.conclusion),
                      )}
                    >
                      {entry.conclusion}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[oklch(var(--info))]"
                          style={{ width: `${entry.confidence}%` }}
                        />
                      </div>
                      <span className="font-mono text-muted-foreground">
                        {entry.confidence}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-muted-foreground hidden lg:table-cell">
                    {entry.updatedAt}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(entry)}
                      className="text-xs h-6 px-2"
                      data-ocid={`ai-edit-${entry.coinId}`}
                    >
                      编辑
                    </Button>
                  </td>
                </tr>
                {editingId === entry.coinId && draft && (
                  <tr key={`${entry.coinId}-edit`} className="bg-secondary/30">
                    <td colSpan={5} className="px-4 py-4">
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="section-label mb-1.5 block">
                              AI 结论
                            </Label>
                            <select
                              className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm text-foreground"
                              value={draft.conclusion}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  conclusion: e.target.value as AIConclusion,
                                })
                              }
                              data-ocid="ai-conclusion-select"
                            >
                              {(
                                [
                                  "做多",
                                  "观望",
                                  "轻仓试仓",
                                  "减仓",
                                  "止损观察",
                                ] as AIConclusion[]
                              ).map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <Label className="section-label mb-1.5 block">
                              置信度 (%)
                            </Label>
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={draft.confidence}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  confidence: Number(e.target.value),
                                })
                              }
                              className="bg-secondary border-border text-sm"
                              data-ocid="ai-confidence-input"
                            />
                          </div>
                        </div>
                        <div>
                          <Label className="section-label mb-1.5 block">
                            分析理由
                          </Label>
                          <Textarea
                            value={draft.reasoning}
                            onChange={(e) =>
                              setDraft({ ...draft, reasoning: e.target.value })
                            }
                            className="bg-secondary border-border min-h-[70px] text-sm"
                            data-ocid="ai-reasoning-input"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={saveEdit}
                            className="text-xs h-7 gap-1.5"
                            data-ocid="ai-save-btn"
                          >
                            <Save className="w-3 h-3" />
                            保存
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingId(null);
                              setDraft(null);
                            }}
                            className="text-xs h-7 gap-1.5"
                          >
                            <X className="w-3 h-3" />
                            取消
                          </Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── Edit History Section ─────────────────────────────────────────────────────

const ACTION_TYPES = [
  "全部",
  "更新分析",
  "添加新闻",
  "编辑市场总结",
  "更新信号",
  "删除内容",
];

function HistorySection() {
  const [filterType, setFilterType] = useState("全部");
  const filtered =
    filterType === "全部"
      ? DEMO_HISTORY
      : DEMO_HISTORY.filter((h) => h.action === filterType);

  const statusClass = (s: HistoryEntry["status"]) =>
    s === "成功"
      ? "border-success/30 text-success bg-success/10"
      : s === "失败"
        ? "border-destructive/30 text-destructive bg-destructive/10"
        : "border-warning/30 text-warning bg-warning/10";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle>编辑历史</SectionTitle>
        <select
          className="bg-secondary border border-border rounded-md px-3 py-1.5 text-xs text-foreground"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          data-ocid="history-filter-select"
        >
          {ACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <Card className="card-elevated overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="text-left px-4 py-2.5 section-label">时间</th>
              <th className="text-left px-4 py-2.5 section-label">操作人</th>
              <th className="text-left px-4 py-2.5 section-label">操作类型</th>
              <th className="text-left px-4 py-2.5 section-label hidden lg:table-cell">
                修改内容
              </th>
              <th className="text-left px-4 py-2.5 section-label">状态</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border/30 last:border-0 hover:bg-secondary/30 transition-smooth"
                data-ocid={`history-row-${row.id}`}
              >
                <td className="px-4 py-3 font-mono text-muted-foreground">
                  {row.time}
                </td>
                <td className="px-4 py-3 text-foreground">{row.operator}</td>
                <td className="px-4 py-3 text-foreground">{row.action}</td>
                <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">
                  {row.target}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant="outline"
                    className={cn("text-[10px]", statusClass(row.status))}
                  >
                    {row.status}
                  </Badge>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-xs text-muted-foreground"
                >
                  暂无符合条件的记录
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── Operation Logs Section ───────────────────────────────────────────────────

function LogsSection() {
  const activeSource = useDataSourceStore((s) => s.activeSource);
  const lastSyncTime = useDataSourceStore((s) => s.lastSyncTime);

  const logs = [
    {
      id: "l-0",
      time: new Date().toLocaleTimeString("zh-CN"),
      level: "INFO",
      msg: `数据源已激活：${SOURCE_LABELS[activeSource]}${lastSyncTime ? `（上次同步 ${lastSyncTime}）` : ""}`,
    },
    {
      id: "l-1",
      time: "14:35:22",
      level: "INFO",
      msg: "管理员登录成功 [Demo Mode]",
    },
    {
      id: "l-2",
      time: "14:32:05",
      level: "INFO",
      msg: "币种分析已更新: BTC → 轻仓试仓 (置信度 72%)",
    },
    {
      id: "l-3",
      time: "13:15:48",
      level: "INFO",
      msg: "新闻条目已添加: ID news-001",
    },
    {
      id: "l-4",
      time: "12:00:11",
      level: "INFO",
      msg: "币种分析已更新: AVAX → 做多 (置信度 82%)",
    },
    {
      id: "l-5",
      time: "11:45:33",
      level: "INFO",
      msg: "市场总结已更新: 情绪 = 偏多",
    },
    {
      id: "l-6",
      time: "10:20:59",
      level: "WARN",
      msg: "SOL 信号更新: 方向 = 观望 (强度评分 35)",
    },
    {
      id: "l-7",
      time: "09:55:17",
      level: "INFO",
      msg: "系统初始化完成 [演示数据已加载]",
    },
    {
      id: "l-8",
      time: "09:55:02",
      level: "INFO",
      msg: "Demo环境启动 — 所有数据变更仅持久化至页面状态",
    },
  ];

  const levelClass = (l: string) =>
    l === "WARN"
      ? "text-warning"
      : l === "ERROR"
        ? "text-destructive"
        : "text-info";

  return (
    <div className="space-y-4">
      <SectionTitle>操作日志</SectionTitle>
      <Card className="card-elevated p-0 overflow-hidden">
        <div className="bg-secondary/50 border-b border-border px-4 py-2 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            系统日志 — {SOURCE_LABELS[activeSource]} 数据源
          </span>
        </div>
        <div className="p-4 font-mono text-xs space-y-1.5 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-3">
              <span className="text-muted-foreground shrink-0">{log.time}</span>
              <span
                className={cn(
                  "shrink-0 font-semibold w-10",
                  levelClass(log.level),
                )}
              >
                {log.level}
              </span>
              <span className="text-foreground/80">{log.msg}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Sidebar nav config ───────────────────────────────────────────────────────

interface NavItem {
  id: AdminSection;
  label: string;
  icon: React.ReactNode;
}

const CONTENT_NAV: NavItem[] = [
  {
    id: "datasource",
    label: "数据源管理",
    icon: <Database className="w-3.5 h-3.5" />,
  },
  {
    id: "overview",
    label: "数据概览",
    icon: <BarChart2 className="w-3.5 h-3.5" />,
  },
  {
    id: "market",
    label: "市场总结",
    icon: <TrendingUp className="w-3.5 h-3.5" />,
  },
  {
    id: "coins",
    label: "币种分析",
    icon: <BrainCircuit className="w-3.5 h-3.5" />,
  },
  {
    id: "news",
    label: "新闻内容",
    icon: <Newspaper className="w-3.5 h-3.5" />,
  },
  {
    id: "ai",
    label: "AI 结论",
    icon: <BrainCircuit className="w-3.5 h-3.5" />,
  },
];

const SYSTEM_NAV: NavItem[] = [
  {
    id: "history",
    label: "编辑历史",
    icon: <History className="w-3.5 h-3.5" />,
  },
  { id: "logs", label: "操作日志", icon: <FileText className="w-3.5 h-3.5" /> },
];

// ─── Main AdminPage ───────────────────────────────────────────────────────────

export function AdminPage() {
  const [section, setSection] = useState<AdminSection>("datasource");
  const activeSource = useDataSourceStore((s) => s.activeSource);

  const renderSection = () => {
    switch (section) {
      case "datasource":
        return <DataSourceSection />;
      case "overview":
        return <OverviewSection />;
      case "market":
        return <MarketSection />;
      case "coins":
        return <CoinsSection />;
      case "news":
        return <NewsSection />;
      case "ai":
        return <AISection />;
      case "history":
        return <HistorySection />;
      case "logs":
        return <LogsSection />;
    }
  };

  const NavButton = ({ item }: { item: NavItem }) => (
    <button
      key={item.id}
      type="button"
      onClick={() => setSection(item.id)}
      className={cn(
        "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs transition-smooth text-left",
        section === item.id
          ? "bg-primary/15 text-primary border border-primary/20"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent",
      )}
      data-ocid={`admin-nav-${item.id}`}
    >
      {item.icon}
      {item.label}
    </button>
  );

  return (
    <div className="max-w-[1300px]" data-ocid="admin-page">
      {/* Page header */}
      <div className="flex items-center gap-2 mb-5">
        <Settings className="w-4 h-4 text-muted-foreground" />
        <div>
          <h1 className="text-base font-display font-semibold text-foreground">
            后台管理
          </h1>
          <p className="text-xs text-muted-foreground">内容管理与系统配置</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs border-info/30 text-info bg-info/10 font-mono"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[oklch(var(--success))] mr-1.5 inline-block" />
            {SOURCE_LABELS[activeSource]}
          </Badge>
          <Badge
            variant="outline"
            className="text-xs border-destructive/40 text-destructive bg-destructive/10"
          >
            管理模式
          </Badge>
        </div>
      </div>

      <div className="flex gap-5">
        {/* Admin sidebar */}
        <aside className="w-[200px] shrink-0 space-y-4">
          <div>
            <p className="section-label px-1 mb-1.5">配置管理</p>
            <div className="space-y-0.5">
              {CONTENT_NAV.map((item) => (
                <NavButton key={item.id} item={item} />
              ))}
            </div>
          </div>
          <div>
            <p className="section-label px-1 mb-1.5">系统记录</p>
            <div className="space-y-0.5">
              {SYSTEM_NAV.map((item) => (
                <NavButton key={item.id} item={item} />
              ))}
            </div>
          </div>
          <div className="pt-2 border-t border-border/40">
            <div className="px-1 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[oklch(var(--success))]" />
                <span className="text-[10px] text-muted-foreground">
                  {SOURCE_LABELS[activeSource]}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                数据源已激活，切换后立即生效
              </p>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">{renderSection()}</main>
      </div>
    </div>
  );
}
