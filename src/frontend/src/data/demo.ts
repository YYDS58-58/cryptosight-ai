// ============================================================
// Demo data module — realistic crypto trading data
// All prices reflect approximate market values: BTC ~$65k, ETH ~$3.4k
// ============================================================

export type TrendDirection = "上涨" | "下跌" | "盘整";
export type SignalDirection = "做多" | "做空" | "观望" | "减仓";
export type SignalStrength = "强" | "中" | "弱";
export type RiskLevel = "高" | "中" | "低";
export type NewsImpact = "利多" | "中性" | "利空";
export type AIConclusion = "做多" | "观望" | "轻仓试仓" | "减仓" | "止损观察";

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume24h: string;
  marketCap: string;
  trend1h: TrendDirection;
  trend4h: TrendDirection;
  trend1d: TrendDirection;
  support1: number;
  support2: number;
  resistance1: number;
  resistance2: number;
  rsiValue: number;
  rsiSummary: string;
  macdSummary: string;
  bollSummary: string;
  aiConclusion: AIConclusion;
  aiReason: string;
  operationSuggestion: string;
  riskNote: string;
  sentiment: "偏多" | "偏空" | "中性";
}

export interface Signal {
  id: string;
  coinSymbol: string;
  coinName: string;
  price: number;
  direction: SignalDirection;
  strength: SignalStrength;
  strengthScore: number;
  timeframe: string;
  updatedAt: string;
  reason: string;
  riskLevel: RiskLevel;
}

export interface NewsItem {
  id: string;
  title: string;
  publishedAt: string;
  category: string;
  summary: string;
  aiInterpretation: string;
  impact: NewsImpact;
  source: string;
  tags: string[];
}

export type ReviewValidity = "判断正确" | "判断错误" | "部分正确";

export interface ReviewEntry {
  id: string;
  date: string;
  mainJudgment: string;
  actualResult: string;
  isCorrect: boolean;
  validity: ReviewValidity;
  errorReason?: string;
  improvement?: string;
  relatedCoins: string[];
  timeframes: string[];
}

export interface StrategyModule {
  id: string;
  title: string;
  description: string;
  rules: string[];
  icon: string;
}

// ============================================================
// COINS
// ============================================================
export const COINS: Coin[] = [
  {
    id: "btc",
    symbol: "BTC",
    name: "比特币",
    price: 64830.5,
    change24h: 1420.3,
    changePercent24h: 2.24,
    volume24h: "$38.4B",
    marketCap: "$1.27T",
    trend1h: "上涨",
    trend4h: "上涨",
    trend1d: "盘整",
    support1: 62500,
    support2: 60800,
    resistance1: 66200,
    resistance2: 68500,
    rsiValue: 58,
    rsiSummary: "RSI 58 — 偏多动能，未超买，仍有上涨空间",
    macdSummary: "MACD 金叉形成，柱状图由负转正，多头信号确认",
    bollSummary: "价格位于布林带中轨上方，带宽收窄，关注突破方向",
    aiConclusion: "轻仓试仓",
    aiReason:
      "1h/4h 双周期多头排列，MACD 金叉确认，但日线仍在震荡区间。建议轻仓参与，等待日线趋势明确后加仓。",
    operationSuggestion:
      "可在 63,000-63,500 区间轻仓做多，目标位 66,200，止损设在 61,800 以下收盘。",
    riskNote:
      "若跌破 62,500 支撑，信号失效，需立即止损。市场整体波动率偏高，仓位控制在总资金 10% 以内。",
    sentiment: "偏多",
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "以太坊",
    price: 3412.8,
    change24h: -85.4,
    changePercent24h: -2.44,
    volume24h: "$18.2B",
    marketCap: "$410.5B",
    trend1h: "下跌",
    trend4h: "盘整",
    trend1d: "下跌",
    support1: 3300,
    support2: 3180,
    resistance1: 3520,
    resistance2: 3680,
    rsiValue: 44,
    rsiSummary: "RSI 44 — 接近超卖区域，空头力量减弱，关注企稳信号",
    macdSummary: "MACD 死叉，柱状图持续为负，空头主导，动能尚未反转",
    bollSummary: "价格跌至布林带下轨附近，短期超卖风险，反弹概率提升",
    aiConclusion: "观望",
    aiReason:
      "日线趋势偏空，1h 级别出现弱反弹信号但不确定。建议等待 4h 级别企稳确认后再入场，当前不宜追空。",
    operationSuggestion:
      "暂时观望，若 4h 收盘企稳于 3,380 以上可轻仓做多，目标 3,520，止损 3,280。",
    riskNote:
      "若跌破 3,300 关键支撑，下一目标位 3,180。以太坊与大盘相关性高，关注 BTC 走势影响。",
    sentiment: "偏空",
  },
  {
    id: "avax",
    symbol: "AVAX",
    name: "雪崩协议",
    price: 38.76,
    change24h: 1.24,
    changePercent24h: 3.31,
    volume24h: "$720M",
    marketCap: "$15.8B",
    trend1h: "上涨",
    trend4h: "上涨",
    trend1d: "上涨",
    support1: 36.5,
    support2: 34.8,
    resistance1: 40.2,
    resistance2: 43.5,
    rsiValue: 62,
    rsiSummary: "RSI 62 — 多头强势，动能充足，注意 70 以上超买警戒",
    macdSummary: "MACD 多头趋势延续，快线持续位于慢线上方，柱状图扩张",
    bollSummary: "价格沿布林带上轨运行，强势上涨格局，注意回踩中轨支撑",
    aiConclusion: "做多",
    aiReason:
      "三周期多头共振，日线趋势清晰向上。AVAX 近期生态活跃度提升，资金流入明显。当前为趋势跟随做多机会。",
    operationSuggestion:
      "可在回踩 37.5-38.0 时加仓做多，目标位 40.2，次目标 43.5。止损设在 36.2 以下。",
    riskNote:
      "警惕大盘回调连带影响，若 BTC 大幅下跌，AVAX 跌幅通常被放大。注意仓位管理。",
    sentiment: "偏多",
  },
  {
    id: "sol",
    symbol: "SOL",
    name: "Solana",
    price: 148.35,
    change24h: -3.2,
    changePercent24h: -2.11,
    volume24h: "$3.1B",
    marketCap: "$68.4B",
    trend1h: "下跌",
    trend4h: "盘整",
    trend1d: "盘整",
    support1: 145.0,
    support2: 138.5,
    resistance1: 155.0,
    resistance2: 162.0,
    rsiValue: 49,
    rsiSummary: "RSI 49 — 中性区间，多空力量均衡，等待方向选择",
    macdSummary: "MACD 处于零轴附近，信号不明朗，建议等待方向确认",
    bollSummary: "价格在布林带中轨附近震荡，带宽略有扩张，关注方向突破",
    aiConclusion: "观望",
    aiReason:
      "日线和 4h 均处于震荡格局，方向尚不明确。SOL 生态活跃但短期获利了结压力存在，建议等待突破确认再操作。",
    operationSuggestion:
      "150 以上有效突破可轻仓追多，目标 155，止损 147。跌破 145 则考虑空单机会。",
    riskNote:
      "SOL 波动率较高，单次价格波动可能达到 5-8%。建议降低仓位，控制单次风险敞口。",
    sentiment: "中性",
  },
];

// ============================================================
// SIGNALS
// ============================================================
export const SIGNALS: Signal[] = [
  {
    id: "sig-001",
    coinSymbol: "BTC",
    coinName: "比特币",
    price: 64830.5,
    direction: "做多",
    strength: "中",
    strengthScore: 68,
    timeframe: "4h",
    updatedAt: "2024-01-15 14:32",
    reason: "MACD 金叉 + 1h/4h 多头排列，价格突破短期压力位 64,500",
    riskLevel: "中",
  },
  {
    id: "sig-002",
    coinSymbol: "ETH",
    coinName: "以太坊",
    price: 3412.8,
    direction: "观望",
    strength: "弱",
    strengthScore: 35,
    timeframe: "1d",
    updatedAt: "2024-01-15 13:15",
    reason: "日线趋势偏空，但短期超卖，方向不明，等待企稳信号",
    riskLevel: "高",
  },
  {
    id: "sig-003",
    coinSymbol: "AVAX",
    coinName: "雪崩协议",
    price: 38.76,
    direction: "做多",
    strength: "强",
    strengthScore: 82,
    timeframe: "1d",
    updatedAt: "2024-01-15 12:00",
    reason: "三周期多头共振，日线趋势明确，生态资金持续流入",
    riskLevel: "低",
  },
  {
    id: "sig-004",
    coinSymbol: "SOL",
    coinName: "Solana",
    price: 148.35,
    direction: "观望",
    strength: "弱",
    strengthScore: 42,
    timeframe: "4h",
    updatedAt: "2024-01-15 11:45",
    reason: "震荡格局，方向不明。等待 150 有效突破或 145 跌破后再操作",
    riskLevel: "中",
  },
  {
    id: "sig-005",
    coinSymbol: "BTC",
    coinName: "比特币",
    price: 63200.0,
    direction: "减仓",
    strength: "中",
    strengthScore: 58,
    timeframe: "1h",
    updatedAt: "2024-01-15 09:30",
    reason: "1h 级别 RSI 超买 (78)，短期获利回吐压力，建议减轻仓位",
    riskLevel: "中",
  },
  {
    id: "sig-006",
    coinSymbol: "ETH",
    coinName: "以太坊",
    price: 3550.0,
    direction: "做空",
    strength: "中",
    strengthScore: 61,
    timeframe: "4h",
    updatedAt: "2024-01-14 22:00",
    reason: "4h 双顶形态形成，MACD 顶背离，下跌信号确认",
    riskLevel: "中",
  },
  {
    id: "sig-007",
    coinSymbol: "AVAX",
    coinName: "雪崩协议",
    price: 36.2,
    direction: "做多",
    strength: "强",
    strengthScore: 78,
    timeframe: "1h",
    updatedAt: "2024-01-14 18:20",
    reason: "1h 回踩布林中轨获支撑，RSI 从超卖反弹，短线做多机会",
    riskLevel: "低",
  },
  {
    id: "sig-008",
    coinSymbol: "SOL",
    coinName: "Solana",
    price: 152.8,
    direction: "做多",
    strength: "中",
    strengthScore: 65,
    timeframe: "1h",
    updatedAt: "2024-01-14 15:10",
    reason: "1h 突破震荡区间上沿，量能配合，短线多头信号",
    riskLevel: "中",
  },
];

// ============================================================
// NEWS
// ============================================================
export const NEWS: NewsItem[] = [
  {
    id: "news-001",
    title: "美联储官员暗示今年可能降息三次，加密市场反应积极",
    publishedAt: "2024-01-15 10:30",
    category: "宏观经济",
    summary:
      "美联储官员在最新讲话中暗示，若通胀数据持续改善，今年或将进行三次降息操作。此消息引发风险资产普涨。",
    aiInterpretation:
      "降息预期强化属于利多信号。历史数据显示，降息周期开启后比特币往往在 3-6 个月内出现显著涨幅。短期内市场情绪转暖，但需警惕预期过热后的获利回吐。",
    impact: "利多",
    source: "Bloomberg",
    tags: ["美联储", "降息", "宏观"],
  },
  {
    id: "news-002",
    title: "贝莱德比特币现货ETF本周净流入超12亿美元，创单周新高",
    publishedAt: "2024-01-15 09:15",
    category: "ETF/机构",
    summary:
      "贝莱德 iShares 比特币现货 ETF (IBIT) 本周净流入资金达 12.3 亿美元，为上市以来单周最高纪录，累计资产管理规模突破 300 亿美元。",
    aiInterpretation:
      "ETF 资金大幅净流入是近期比特币强势的核心驱动因素。机构资金的持续入场为市场提供了强力支撑，当前做多逻辑仍然成立。需关注后续资金流向是否持续。",
    impact: "利多",
    source: "CoinDesk",
    tags: ["ETF", "贝莱德", "机构资金"],
  },
  {
    id: "news-003",
    title: "以太坊开发者确认Pectra升级将于Q2主网上线",
    publishedAt: "2024-01-15 08:00",
    category: "项目动态",
    summary:
      "以太坊核心开发团队在最新 ACD 会议上确认，Pectra 升级已完成测试网验证，计划于今年第二季度在主网上线，将引入多项性能改进和账户抽象功能。",
    aiInterpretation:
      "Pectra 升级是以太坊 2024 年最重要的技术里程碑。账户抽象功能落地有望带动 DApp 生态扩张，中长线属于利多消息。短期内市场可能已部分提前消化此预期。",
    impact: "利多",
    source: "Ethereum Foundation",
    tags: ["以太坊", "Pectra", "升级"],
  },
  {
    id: "news-004",
    title: "币安因合规问题被德国监管机构调查，市场短暂波动",
    publishedAt: "2024-01-14 20:45",
    category: "监管政策",
    summary:
      "德国联邦金融监管局(BaFin)宣布对币安德国业务展开调查，涉及反洗钱合规问题。消息公布后加密市场出现短暂下跌，随后回稳。",
    aiInterpretation:
      "单一交易所的监管问题对整体市场影响有限，属于短期扰动因素。但监管不确定性是加密市场长期存在的尾部风险，需持续关注全球主要监管机构的态度变化。",
    impact: "中性",
    source: "Reuters",
    tags: ["监管", "币安", "德国"],
  },
  {
    id: "news-005",
    title: "链上数据显示比特币长期持有者筹码分布出现减少迹象",
    publishedAt: "2024-01-14 16:00",
    category: "链上分析",
    summary:
      "Glassnode 最新报告显示，持有 BTC 超过 1 年的长期持有者 (LTH) 地址数量较峰值下降 3.2%，表明部分长期筹码在价格高位存在获利了结行为。",
    aiInterpretation:
      "LTH 筹码减少通常出现在牛市中后期，属于潜在的顶部预警信号，但幅度较小尚不构成主要风险。需结合短期持有者 (STH) 成本基础和 SOPR 指标综合判断趋势健康度。",
    impact: "中性",
    source: "Glassnode",
    tags: ["链上数据", "BTC", "长期持有者"],
  },
];

// ============================================================
// REVIEW ENTRIES
// ============================================================
export const REVIEWS: ReviewEntry[] = [
  {
    id: "rev-001",
    date: "2024-01-15",
    mainJudgment:
      "BTC 日线多头趋势延续，预计在 63,000-64,000 区间获得支撑后继续上涨，目标 66,000。ETH 相对弱势，建议轻仓或观望。",
    actualResult:
      "BTC 最低触及 63,200 后反弹至 64,800，走势符合预判。ETH 继续回调至 3,380，偏空判断基本准确。",
    isCorrect: true,
    validity: "判断正确",
    improvement:
      "ETH 回调幅度比预期大，下次对 ETH 下跌空间估算应更保守。支撑位研判可参考更多链上数据辅助验证。",
    relatedCoins: ["BTC", "ETH"],
    timeframes: ["4h", "1d"],
  },
  {
    id: "rev-002",
    date: "2024-01-14",
    mainJudgment:
      "AVAX 突破 35 美元阻力位，预计短期可达 38-39 美元区间。SOL 震荡整理，等待方向。",
    actualResult:
      "AVAX 成功突破并继续上涨至 38.5 美元，判断准确。SOL 意外跌至 147，震荡判断方向判断偏差。",
    isCorrect: true,
    validity: "部分正确",
    errorReason:
      "SOL 低估了 ETH 带动的整体拖累效应，仅分析 SOL 自身技术面，忽略了板块联动性。",
    improvement:
      "分析 ALT 时需同时评估 BTC/ETH 整体走势对板块的影响，避免孤立看某个币种。",
    relatedCoins: ["AVAX", "SOL"],
    timeframes: ["1h", "4h"],
  },
  {
    id: "rev-003",
    date: "2024-01-13",
    mainJudgment:
      "市场整体偏谨慎，BTC 在 62,000-63,000 区间震荡，短期无明确方向，建议轻仓观望。",
    actualResult:
      "BTC 当天在 62,500-63,800 区间震荡，未能形成有效突破，判断基本准确。但当日 AVAX 意外拉升 4%，机会未能把握。",
    isCorrect: true,
    validity: "部分正确",
    errorReason:
      "AVAX 的独立行情是由生态利好消息驱动，纯技术分析未能预判。需加强对项目基本面动态的跟踪。",
    improvement:
      "建立主流 ALT 的消息监控机制，将基本面事件纳入分析框架，不能仅依赖技术面判断。",
    relatedCoins: ["BTC", "AVAX"],
    timeframes: ["4h", "1d"],
  },
  {
    id: "rev-004",
    date: "2024-01-12",
    mainJudgment:
      "ETH 出现 4h 级别顶背离信号，预计将从 3,550 回调至 3,350-3,380 支撑区。BTC 同步看回调。",
    actualResult:
      "ETH 当日从 3,560 直接跌至 3,310，超过预判跌幅近 40 美元。BTC 跌至 62,000，同方向判断正确但幅度低估。",
    isCorrect: false,
    validity: "判断错误",
    errorReason:
      "对空头力量的强度判断严重不足。4h 顶背离叠加日线破位时，跌幅往往超出技术面预估。高估了 3,350 支撑的有效性。",
    improvement:
      "顶背离信号出现后，止损目标位应向下调整 20-30 美元以应对超预期下跌。同时需关注重要支撑前后的订单薄厚度。",
    relatedCoins: ["ETH", "BTC"],
    timeframes: ["1h", "4h", "1d"],
  },
];

// ============================================================
// STRATEGY MODULES
// ============================================================
export const STRATEGY_MODULES: StrategyModule[] = [
  {
    id: "str-001",
    title: "趋势判断规则",
    description:
      "采用多周期联合研判方法，以日线为主趋势方向，4h 为次级趋势，1h 为入场时机。",
    rules: [
      "日线 MA20 与 MA60 形成金叉，且价格在 MA20 上方，判定为多头趋势",
      "日线 MA20 与 MA60 形成死叉，且价格在 MA20 下方，判定为空头趋势",
      "价格在 MA20 与 MA60 之间，判定为震荡趋势",
      "多头趋势下只做多，空头趋势下只做空，震荡趋势下轻仓或观望",
      "三个周期趋势方向一致时，信号强度最高",
    ],
    icon: "TrendingUp",
  },
  {
    id: "str-002",
    title: "开仓条件",
    description: "开仓需同时满足趋势、动量和价格位置三个条件，三者共振时入场。",
    rules: [
      "日线趋势方向明确（多头或空头），非震荡市",
      "4h MACD 信号与日线趋势方向一致（金叉配合多头，死叉配合空头）",
      "1h 价格回踩支撑/压力位后有明确反弹/反压迹象",
      "RSI 不处于超买（70+）区域做多，不处于超卖（30-）区域做空",
      "入场前确认近期无重大消息事件（非农、FOMC 等），避免消息冲击",
    ],
    icon: "Target",
  },
  {
    id: "str-003",
    title: "加仓条件",
    description: "盈利后的加仓操作，只在趋势加速阶段执行，严格控制仓位上限。",
    rules: [
      "首仓盈利超过 3% 后，可考虑加仓",
      "加仓前确认趋势仍然有效，未出现反转信号",
      "总仓位不超过单品种 25%（总资金），加仓不超过首仓的 50%",
      "加仓价格必须高于（做多）或低于（做空）首仓成本",
      "加仓后重新计算止损位，维持风险敞口不变",
    ],
    icon: "Plus",
  },
  {
    id: "str-004",
    title: "减仓条件",
    description: "到达目标位或出现弱化信号时，分批减仓，锁定利润。",
    rules: [
      "价格到达第一目标位后，减仓 30-50%，将止损移至成本价",
      "RSI 进入超买（做多）或超卖（做空）区域时，减仓 30%",
      "MACD 出现顶/底背离迹象时，减仓 50%",
      "单日波动超过 5% 且趋势信号减弱时，主动减仓",
      "持仓超过 5 天未到达目标位，评估是否继续持有",
    ],
    icon: "Minus",
  },
  {
    id: "str-005",
    title: "止损规则",
    description: "止损是交易系统的核心防线，必须机械执行，不得主观犹豫。",
    rules: [
      "入场前必须设置止损位，止损位设在关键支撑/压力位之外",
      "单笔交易最大亏损不超过总资金的 2%",
      "止损触发后立即平仓，不得修改止损位扩大亏损",
      "日内止损超过 4% 时，当日停止交易",
      "连续 3 笔止损后，降低仓位 50% 并重新评估策略",
    ],
    icon: "Shield",
  },
  {
    id: "str-006",
    title: "不交易条件",
    description: "识别高风险环境，主动回避不利市场状态，保存资金。",
    rules: [
      "市场处于明显震荡状态（日线在均线附近反复穿越）时，不开新仓",
      "重大宏观事件前后 24 小时（FOMC、非农、CPI 等）不开新仓",
      "BTC 主导的暴跌行情（1h 跌幅超过 5%）中不追空，等待企稳",
      "个人状态不佳（情绪化、疲劳）时不交易",
      "连续 3 笔止损后的当日，不再开新仓",
    ],
    icon: "XCircle",
  },
  {
    id: "str-007",
    title: "风险控制原则",
    description: "整体风险管理框架，保护账户安全是第一优先级。",
    rules: [
      "单品种最大仓位不超过总资金 20%",
      "总开仓仓位不超过总资金 60%，保留 40% 流动性",
      "月度最大亏损上限为总资金 10%，触达后停止当月交易",
      "不使用超过 5 倍杠杆，主要在 2-3 倍操作",
      "定期复盘，每周统计胜率和盈亏比，低于 45% 胜率时停止交易检讨策略",
    ],
    icon: "BarChart2",
  },
];

// ============================================================
// MARKET OVERVIEW (for Dashboard)
// ============================================================
export const MARKET_OVERVIEW = {
  fearGreedIndex: 68,
  fearGreedLabel: "贪婪",
  totalMarketCap: "$2.41T",
  totalVolume24h: "$89.5B",
  btcDominance: "52.7%",
  marketStatus: "偏多",
  lastUpdate: "2024-01-15 14:35",
};

export const TODAY_ALERTS = [
  {
    id: "alert-001",
    level: "warning" as const,
    content: "BTC 今晚 22:00 有美国 PPI 数据公布，注意规避消息风险",
  },
  {
    id: "alert-002",
    level: "info" as const,
    content: "ETH Pectra 升级测试网将于本周完成最终审计，关注进展",
  },
  {
    id: "alert-003",
    level: "success" as const,
    content: "AVAX 三周期多头共振，短线做多机会确认，参考信号 sig-003",
  },
];

export const AI_SUMMARY =
  "当前市场整体偏多，BTC ETF 资金持续净流入为主要支撑。BTC 短期目标 66,000，AVAX 趋势最强建议重点关注。ETH 相对弱势，需等待企稳信号。宏观环境有望改善，降息预期提升风险偏好，但需警惕消息扰动带来的短期波动。建议保持适中仓位，控制风险。";
