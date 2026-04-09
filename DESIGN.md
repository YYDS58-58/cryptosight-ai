# Design Brief: AI Trading Analysis Terminal

## Overview
Professional dark-mode cryptocurrency trading dashboard with real-time AI signals, technical analysis, and market news. Bloomberg Terminal aesthetic — minimal, high-contrast, information-dense.

## Tone & Differentiation
Industrial minimalism: no gradients (except chart colors), no decorative elements. Price indicators color-coded inline (green up, red down). Technical data prioritized over visual polish. Professional Chinese labels throughout. Fast interaction, clear hierarchy.

## Color Palette (Dark Mode)

| Token           | OKLCH Values      | Purpose                          |
|-----------------|-------------------|----------------------------------|
| Background      | 0.12 0 0          | Deep charcoal, minimal eye strain |
| Card/Surface    | 0.16 0 0          | Elevated content areas           |
| Border          | 0.25 0 0          | Subtle dividers                  |
| Text            | 0.93 0 0          | Off-white foreground             |
| Primary (UI)    | 0.72 0.13 265     | Cool blue, trust & analytics     |
| Success (Up)    | 0.55 0.28 140     | Trading green, price increase    |
| Destructive     | 0.45 0.30 20      | Trading red, price decrease      |
| Warning         | 0.67 0.28 76      | Orange, caution/alert            |
| Chart-1 to 5    | Trading colors    | Multi-series data visualization  |

## Typography

| Role    | Font         | Usage                         |
|---------|--------------|-------------------------------|
| Display | GeneralSans  | Navigation, section headers   |
| Body    | DMSans       | Labels, descriptions, content |
| Mono    | GeistMono    | Prices, numbers, indicators   |

## Structural Zones

| Zone     | Treatment                                    | Purpose              |
|----------|----------------------------------------------|----------------------|
| Header   | bg-card, border-b, 64px height               | Top navigation       |
| Sidebar  | bg-card, border-r, left nav                  | Main navigation      |
| Content  | bg-background, card-grid                     | Primary data display |
| Cards    | bg-card, border (subtle), no drop shadow     | Data containers      |

## Component Patterns
- Price cards: monospace data, inline ↑/↓ with semantic color
- Signal badges: AI conclusions (做多/做空/观望/减仓) in semantic colors
- Impact ratings: 利多/中性/利空 with color coding
- Technical indicators: minimal bars (RSI/MACD/BOLL) inlined, text secondary
- Status pills: risk levels (低风险/中风险/高风险) semantic colors
- Data tables: zebra striping via `bg-muted/20`, hover via `bg-muted/40`

## Elevation & Depth
No drop shadows on cards. Elevation via border + background contrast only. Header/sidebar use 1px border separator. Hover states: background shift + subtle scale (1.01x).

## Spacing & Rhythm
- Grid gap: 1rem between cards (desktop), 0.75rem (tablet)
- Content padding: 1.5rem
- Card padding: 1rem
- Section margins: 1.5rem vertical
- Breakpoints: md (768px) tablet, lg (1024px) desktop

## Motion
- Page transitions: fade 200ms
- Hover (buttons/rows): scale 1.01x + bg shift, 150ms ease
- Data updates: subtle pulse on price change, 400ms duration
- No entrance animations except fade

## Constraints
- No full-page gradients
- No excessive blur or glassmorphism
- No emoji or decorative icons (use semantic colors instead)
- Min contrast ratio 7:1 for text on background
- No auto-play video or audio
- Mobile: touch-friendly hit zones (44px min), single-column below sm

## Signature Detail
Real-time price tickers use inline trading colors (green/red) with monospace font — creates "terminal feel" without decorative elements. AI signal direction badges (做多/做空) rendered in semantic color pills with clear hierarchy.
