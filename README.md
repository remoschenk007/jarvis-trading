# J.A.R.V.I.S. TRADING PRO
### Autonomous AI Trading System — by Remo Schenk

> *"Just A Rather Very Intelligent System"*  
> Vollautonomer Trading-Bot · Claude AI · Alpaca Markets · Paper → Live

---

## 🚀 SCHNELLSTART

### 1. Repo clonen / downloaden
```
git clone https://github.com/[DEIN-USERNAME]/jarvis-trading.git
```

### 2. index.html im Browser öffnen
Kein Server nötig — läuft direkt als statische HTML-Seite (GitHub Pages ready).

### 3. Alpaca Paper Trading Account
1. → [alpaca.markets](https://alpaca.markets) — kostenloses Konto
2. Paper Trading aktivieren
3. API Keys generieren (Settings → API Keys)

### 4. Setup konfigurieren
→ `setup.html` → API Keys eingeben → Risiko-Parameter setzen

### 5. Algorithmus wählen & loslegen
→ `algorithmen.html` → Strategie wählen  
→ `trading.html` → Auto-Trading aktivieren  
→ JARVIS handelt autonom

---

## 📁 DATEISTRUKTUR

```
jarvis-trading/
├── index.html          → Boot-Screen (Arc Reactor) + Dashboard
├── analytics.html      → Performance-Analytics (Sharpe, Sortino, DD...)
├── trading.html        → Live Chart + Order Entry + Auto-Engine
├── algorithmen.html    → Algo-Bibliothek + Monte Carlo Backtest
├── ki.html             → Claude AI Analyse + Entscheidungen
├── research.html       → Institutionelle Flows + Web Research
├── log.html            → Trade-Protokoll + CSV/JSON Export
├── report.html         → KI-generierte Performance-Reports
├── setup.html          → Konfiguration + Risiko-Management
│
├── js/
│   ├── state.js        → Shared State (localStorage)
│   ├── engine.js       → Trading Engine + Indikatoren + Execution
│   ├── ki.js           → Claude API Integration
│   └── charts.js       → Canvas Charts (Equity, Candle, DD, Dist)
│
└── css/
    └── jarvis.css      → Design System (Arc Reactor HUD Aesthetic)
```

---

## 🤖 ALGORITHMEN

| Strategie | Beschreibung | Ø Win Rate | Risiko |
|-----------|-------------|------------|--------|
| **MOMENTUM** | RSI + MACD Crossover → Trendfolge | 62% | MITTEL |
| **MEAN REVERSION** | RSI < 25 + BB Lower Band → Contra-Trend | 58% | NIEDRIG |
| **BREAKOUT** | 20-Tage-Hoch/Tief Durchbruch | 55% | HOCH |
| **KI-AUTONOM** | Claude AI entscheidet vollständig | Adaptiv | Adaptiv |

---

## 📊 PERFORMANCE METRIKEN

| Metrik | Gut | Sehr Gut | Exzellent |
|--------|-----|----------|-----------|
| Sharpe Ratio | > 1.0 | > 1.5 | > 2.0 |
| Win Rate | > 50% | > 60% | > 70% |
| Max Drawdown | < 15% | < 10% | < 5% |
| Profit Factor | > 1.25 | > 1.5 | > 2.0 |

---

## ⚡ FEATURES

### Trading Engine
- **9 Symbole**: AAPL, TSLA, NVDA, MSFT, AMZN, META, GOOGL, SPY, QQQ
- **Echtzeit-Simulation**: Candlestick + Volatilität pro Symbol
- **Indikatoren**: RSI(14), MACD, EMA20/50, Bollinger Bands
- **Risk Engine**: Stop Loss, Take Profit, Trailing Stop
- **Auto-Trading**: Autonomous scanning + execution

### KI Features (Claude API)
- Symbol-Analyse mit Kontext (RSI, MACD, BB, Position, Portfolio)
- Markt-Vollscan aller 9 Symbole
- Autonome Trade-Entscheidungen (JSON-strukturiert)
- Performance-Reports (6 Sektionen)
- Tages-Briefings
- Live-Readiness Check
- Web Research (web_search tool)
- Institutionelle Flow-Analyse

### Analytics
- Equity Curve (Canvas)
- Candlestick Chart + EMA20
- P&L Distribution Histogram
- Drawdown Chart
- 18 Performance-Metriken
- Algo-Performance-Breakdown
- Symbol Heatmap

---

## ⚠️ WICHTIG: ALPACA API & CORS

Browser-Requests zu `paper-api.alpaca.markets` werden durch **CORS blockiert** — das ist normal und erwartet.

**Paper Trading Simulation** funktioniert vollständig **ohne** API-Keys.  
**Live Alpaca Integration** benötigt einen Backend-Proxy (Node.js/Python).

---

## 🔐 PAPER → LIVE SWITCH

**Empfohlene Bedingungen für Live-Trading:**
- ≥ 90 Tage Paper Trading
- Sharpe Ratio > 1.0
- Win Rate > 55%
- Max Drawdown < 10%
- Profit Factor > 1.25
- ≥ 50 geschlossene Trades

Startkapital: **CHF 200** → konservative Positionsgrößen.

---

## 🎨 DESIGN SYSTEM

Arc Reactor / HUD-Ästhetik. Tony Stark wäre stolz.

- **Farben**: `#020408` BG · `#00d4ff` Cyan · `#00ff88` Grün · `#ff3355` Rot · `#f0a500` Gold
- **Fonts**: Orbitron (Headlines) · Share Tech Mono (Body)
- **Charts**: Pure Canvas — kein Chart.js, kein D3
- **State**: localStorage — persistent über alle Tabs

---

## 📜 TECH STACK

- **Frontend**: Vanilla HTML/CSS/JS — kein Framework
- **State**: localStorage (persistent) + sessionStorage (Preise)
- **KI**: Claude API (`claude-sonnet-4-20250514`)
- **Trading API**: Alpaca Markets (Paper + Live)
- **Charts**: Custom Canvas Renderer
- **Deployment**: GitHub Pages (statisch, kein Server)

---

*© 2026 REMO SCHENK — JARVIS TRADING PRO — ZÜRICH*  
*Kein Finanz-Advice. Paper Trading zuerst. Kapital kann verloren gehen.*
