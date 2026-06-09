# J.A.R.V.I.S. TRADING PRO — MASTERPLAN
### Version 2.0 — Stand: 8. Juni 2026 — Remo Schenk, Zürich

---

## VISION
Vollautonomes KI-Trading-System das passives Einkommen generiert.
CHF 200 Startkapital → konstantes Wachstum → passives Einkommen im Ausland.
JARVIS handelt, lernt, verbessert sich — Remo schaut einmal täglich rein.

## ZIEL
CHF 200 → CHF 250–300 in den ersten Monaten.
Danach: 5–8% monatliches Wachstum konstant.
Live-Schaltung wenn: Sharpe > 1.0, Win Rate > 55%, kein negativer Monat über 90 Tage.

---

## WAS HEUTE GEBAUT WURDE ✓

### GitHub
- Repo: github.com/remoschenk007/jarvis-trading
- Live: remoschenk007.github.io/jarvis-trading
- 15 Dateien: 9 HTML + 4 JS + 1 CSS + README

### Frontend — 9 Seiten
01 DASHBOARD    — KPIs, Equity Kurve, Score Ring, Watchlist
02 ANALYTICS    — 18 Metriken, Charts, Heatmap, Algo-Breakdown
03 TRADING      — Candlestick Chart, Order Entry, Auto-Engine
04 ALGORITHMEN  — 4 Algos, Monte Carlo Backtest, Live Scanner
05 KI-GEHIRN    — Claude AI Analyse, Sentiment, Entscheidungen
06 RESEARCH     — Institutionelle Flows, BlackRock, Web Research
07 TRADE LOG    — Alle Trades, CSV/JSON Export
08 REPORT       — KI-generierte Performance Reports
09 SETUP        — API Config, Risk Management, Supabase Key

### JS Module
- state.js    — Shared State via localStorage
- engine.js   — Trading Engine + Indikatoren + Emergency Stop
- ki.js       — Claude API Integration
- charts.js   — Canvas Charts (Equity, Candle, DD, Distribution)
- supabase.js — Persistente DB Anbindung

### Supabase — jarvis-trading (urkwpmcuonbjziiofgjg.supabase.co)
11 TABELLEN:
- jarvis_trades          — Jeder Trade mit vollem Kontext
- jarvis_snapshots       — Tägliche Portfolio-Snapshots
- jarvis_market_data     — Preise + Indikatoren
- jarvis_institutional   — BlackRock, Berkshire, Congress
- jarvis_sentiment       — Fear & Greed, Fed, News
- jarvis_patterns        — Selbstlernende Pattern-Gewichtung
- jarvis_algo_performance— Algo-Performance pro Strategie
- jarvis_decisions       — Jede KI-Entscheidung protokolliert
- jarvis_reports         — Tägliche KI-Reports
- jarvis_research        — Howard Marks, Dalio, Buffett Letters
- jarvis_risk_log        — Alle Sicherheitsregel-Auslösungen

4 VIEWS (fertige Auswertungen):
- v_jarvis_performance
- v_jarvis_top_patterns
- v_jarvis_best_algos
- v_jarvis_institutional_signals

8 BASIS-PATTERNS bereits eingebaut:
RSI_OVERSOLD_BOUNCE, MACD_BULLISH_CROSS, BB_LOWER_TOUCH,
INSTITUTIONAL_FLOW_BULL, BREAKOUT_20D_HIGH, FEAR_GREED_EXTREME_FEAR,
DALIO_ALL_WEATHER, EARNINGS_BEAT_MOMENTUM

### Edge Function — jarvis-sentiment (LIVE ✓)
URL: urkwpmcuonbjziiofgjg.supabase.co/functions/v1/jarvis-sentiment
8 Datenquellen:
1. Fear & Greed Index (CNN)
2. FRED Federal Reserve — Zinsen live
3. SEC EDGAR — BlackRock 13F Filings
4. SEC EDGAR — Berkshire Hathaway 13F Filings
5. Quiver Quantitative — Congress Trades (NVDA, AAPL, MSFT)
6. Alpha Vantage — News Sentiment
7. Finnhub — Earnings Calendar
8. Alpha Vantage — RSI Marktdaten

Secrets hinterlegt: ALPHA_VANTAGE_KEY, FINNHUB_KEY, QUIVER_KEY
→ Aktuell "demo" — echte Keys kommen in nächster Session

### Algorithmen (4 Strategien)
- MOMENTUM     — RSI + MACD Crossover, 62% Win Rate
- MEAN REV.    — RSI < 25 + BB Lower, 58% Win Rate
- BREAKOUT     — 20-Tage-Hoch/Tief, 55% Win Rate
- KI-AUTONOM   — Claude entscheidet alles, adaptiv

### Sicherheitsregeln (nicht deaktivierbar)
- Max 15% Kapital pro Position
- Stop Loss immer gesetzt
- Notfall-Stopp bei CHF 150 → alles stoppt, alles liquidiert
- Max 10 Trades pro Tag
- Kein Margin, kein Hebel, nur Cash

---

## WAS NOCH FEHLT — NÄCHSTE SCHRITTE

### SOFORT (nächste Session)

**1. Echte API Keys holen — alle kostenlos**
- alphavantage.co/support/#api-key → 25 calls/Tag gratis
- finnhub.io/register               → 60 calls/Minute gratis
- quiverquant.com/api               → Congress Trading gratis

→ In Supabase Secrets ersetzen: ALPHA_VANTAGE_KEY, FINNHUB_KEY, QUIVER_KEY

**2. Alpaca Paper Trading Account**
- alpaca.markets → kostenlos registrieren
- Paper Trading aktivieren
- API Key ID + Secret generieren
- In JARVIS Setup → Alpaca API eintragen

**3. Automatischer Scheduler**
- Supabase pg_cron Extension aktivieren
- jarvis-sentiment täglich 07:00 Uhr automatisch aufrufen
- Tägliche Snapshots automatisch speichern

### PHASE 2 — Alpaca Integration

**Supabase Edge Function: jarvis-alpaca**
- Proxy für alle Alpaca API Calls (löst CORS)
- /account — Portfolio-Sync
- /positions — Positions-Sync
- /orders — Trade-Ausführung
- Paper → Live Switch sicher über Backend

### PHASE 3 — Selbstlernen ausbauen

**Nach 200 Trades:**
- Pattern-Analyse: welche Muster haben > 60% Win Rate?
- Algo-Gewichtung automatisch anpassen
- Schlechte Algos deaktivieren
- Gute Algos stärker gewichten

**KI-Entscheidungs-Loop:**
1. JARVIS scannt Markt
2. Zieht aktuelle Patterns aus DB
3. Berücksichtigt institutional Flows
4. Berücksichtigt Fear & Greed
5. Claude trifft Entscheidung
6. Trade wird ausgeführt
7. Outcome in DB → Pattern lernt

### PHASE 4 — Mehr Datenquellen

**Bereits geplant, noch nicht gebaut:**
- Reddit WallStreetBets Sentiment (kostenlos, kein Key)
- Google Trends für Aktien-Recherchen
- Howard Marks Memos (oaktreecapital.com) → KI analysiert
- Berkshire Letters (berkshirehathaway.com) → KI analysiert
- Options Put/Call Ratio → institutionelles Sentiment
- Earnings Call Transcripts → Fundamentaldaten
- Patent Filings → Innovationsindikator

### PHASE 5 — Live-Schaltung

**Bedingungen (alle müssen erfüllt sein):**
- 90 Tage Paper Trading abgeschlossen
- Sharpe Ratio > 1.0
- Win Rate > 55%
- Kein Monat negativ
- Max Drawdown < 10%
- Profit Factor > 1.25
- Min 50 geschlossene Trades

**Live-Setup:**
- Alpaca Live Account (minimale Einlage CHF 200)
- Cash-Only Modus — kein Margin
- Supabase Edge Function als sicherer Proxy
- Erste Live-Trades: SPY + AAPL (geringste Volatilität)
- Position Size: max 10% pro Trade im ersten Monat

---

## TECHNISCHER STACK

```
Browser (GitHub Pages)
    ↓
Supabase Edge Functions (Proxy, kein CORS)
    ↓
Alpaca Markets API (Paper + Live)
    ↓
Supabase PostgreSQL (Trades, Patterns, Sentiment)
    ↑
Alpha Vantage, Finnhub, SEC EDGAR, Quiver (täglich)
    ↑
Claude AI (Analyse + Entscheidungen)
```

## DATEN-ARCHITEKTUR

```
QUELLE                  → TABELLE               → VERWENDUNG
─────────────────────────────────────────────────────────────
Alpaca API              → jarvis_trades          → Trade-Ausführung
Alpha Vantage RSI       → jarvis_market_data     → Technische Signale
Alpha Vantage News      → jarvis_sentiment       → News-Sentiment
Finnhub Earnings        → jarvis_sentiment       → Earnings-Signale
SEC EDGAR BlackRock     → jarvis_institutional   → Smart Money Signal
SEC EDGAR Berkshire     → jarvis_institutional   → Buffett-Signal
Quiver Congress         → jarvis_institutional   → Insider-Signal
FRED Federal Reserve    → jarvis_sentiment       → Makro-Signal
Fear & Greed (CNN)      → jarvis_sentiment       → Market-Mood
Howard Marks Memos      → jarvis_research        → Qualitative Analyse
Ray Dalio Principles    → jarvis_research        → Makro-Framework
Trades + Outcomes       → jarvis_patterns        → Selbstlernen
Algo-Performance        → jarvis_algo_performance→ Gewichtung
Claude AI Decisions     → jarvis_decisions       → KI-Protokoll
```

---

## WICHTIGE LINKS & CREDENTIALS

- GitHub:    github.com/remoschenk007/jarvis-trading
- Live URL:  remoschenk007.github.io/jarvis-trading
- Supabase:  urkwpmcuonbjziiofgjg.supabase.co (jarvis-trading Projekt)
- Supabase Key: in iPhone Notizen gespeichert
- Region:    eu-central-1 (Frankfurt)

**Noch zu holen:**
- Alpaca Paper API Key (alpaca.markets)
- Alpha Vantage Key (alphavantage.co) → ersetze "demo"
- Finnhub Key (finnhub.io) → ersetze "demo"
- Quiver Key (quiverquant.com) → ersetze "demo"

---

## PHILOSOPHIE

**Ray Dalio:** System bauen das in jeder Markt-Saison überlebt.
**Howard Marks:** Marktzyklen verstehen, nicht timen.
**Warren Buffett:** Qualität über Quantität. Wenige, gute Entscheidungen.
**JARVIS:** Kombiniert alle drei. Handelt mit Disziplin, lernt aus Fehlern.

# J.A.R.V.I.S. TRADING PRO — MASTERPLAN
### Version 3.0 — Stand: 9. Juni 2026 — Remo Schenk, Zürich

---

## VISION
Vollautonomes selbstlernendes KI-Trading-System das passives Einkommen generiert.
CHF 200 Startkapital → konstantes Wachstum → passives Einkommen im Ausland.
JARVIS handelt, lernt aus allen Datenquellen, verbessert sich täglich — Remo schaut einmal täglich rein.

## ZIEL
CHF 200 → CHF 250–300 in den ersten Monaten.
Danach: 5–8% monatliches Wachstum konstant.
Live-Schaltung wenn: Sharpe > 1.0, Win Rate > 55%, kein negativer Monat über 90 Tage.

---

## KOMPLETT GEBAUT & LIVE ✓

### GitHub
- Repo: github.com/remoschenk007/jarvis-trading
- Live: remoschenk007.github.io/jarvis-trading
- 16 Dateien: 9 HTML + 5 JS + 1 CSS + README + MASTERPLAN

### Frontend — 9 Seiten
01 DASHBOARD    — KPIs, Equity Kurve, Score Ring, Watchlist mit Live-Signalen
02 ANALYTICS    — 18 Metriken, Charts, Symbol-Heatmap, Algo-Breakdown
03 TRADING      — Candlestick Chart, Order Entry, Auto-Engine (20 Trades/Tag)
04 ALGORITHMEN  — 4 Algos, Monte Carlo Backtest, Live Scanner
05 KI-GEHIRN    — Claude AI Analyse, Sentiment, Entscheidungen, Autonomie-Log
06 RESEARCH     — Institutionelle Flows, BlackRock, Web Research
07 TRADE LOG    — Alle Trades, CSV/JSON Export
08 REPORT       — KI-generierte Performance Reports
09 SETUP        — Supabase Key, Alpaca API, Risk Management

### JS Module (5 Files)
- state.js    — Shared State via localStorage (Max 20 Trades/Tag, 5% Position)
- engine.js   — Trading Engine + Indikatoren + Emergency Stop CHF 150
- ki.js       — Natural Intelligence — liest DB vor jeder Entscheidung
- charts.js   — Canvas Charts (Equity, Candle, DD, Distribution)
- supabase.js — Persistente DB Anbindung, Trade-Logging, Pattern-Learning

### Supabase — jarvis-trading
Project: urkwpmcuonbjziiofgjg.supabase.co
Region: eu-central-1 (Frankfurt)

11 TABELLEN:
- jarvis_trades           — Jeder Trade mit RSI/MACD/BB Kontext beim Einstieg
- jarvis_snapshots        — Tägliche Portfolio-Snapshots
- jarvis_market_data      — Preise + Indikatoren von Alpha Vantage
- jarvis_institutional    — BlackRock, Berkshire, Blackstone, Vanguard, Congress
- jarvis_sentiment        — Fear & Greed, Fed, News, Earnings
- jarvis_patterns         — Selbstlernende Pattern-Gewichtung (8 Basis-Patterns)
- jarvis_algo_performance — Algo-Performance, automatische Gewichtung
- jarvis_decisions        — Jede Claude-KI-Entscheidung protokolliert
- jarvis_reports          — Tägliche KI-Reports
- jarvis_research         — Howard Marks, Dalio, Buffett Letters
- jarvis_risk_log         — Alle Sicherheitsregel-Auslösungen

4 VIEWS: v_jarvis_performance, v_jarvis_top_patterns, v_jarvis_best_algos, v_jarvis_institutional_signals

8 BASIS-PATTERNS in DB:
RSI_OVERSOLD_BOUNCE, MACD_BULLISH_CROSS, BB_LOWER_TOUCH,
INSTITUTIONAL_FLOW_BULL, BREAKOUT_20D_HIGH, FEAR_GREED_EXTREME_FEAR,
DALIO_ALL_WEATHER, EARNINGS_BEAT_MOMENTUM

### Edge Functions (2 deployed)

**jarvis-sentiment** — Täglicher Daten-Feed (läuft täglich 07:00 Uhr automatisch)
9 Datenquellen:
1. Fear & Greed Index (CNN)
2. FRED Federal Reserve — Zinsen live
3. SEC EDGAR — BlackRock 13F ($10T AUM)
4. SEC EDGAR — Berkshire Hathaway 13F (Warren Buffett)
5. SEC EDGAR — Blackstone 13F ($1T AUM, Private Equity)
6. SEC EDGAR — Vanguard 13F ($8T AUM)
7. Alpha Vantage — News Sentiment (echter Key)
8. Finnhub — Earnings Calendar (echter Key)
9. Alpha Vantage RSI — Technische Marktdaten

**jarvis-claude** — Sicherer Claude API Proxy
- Anthropic Key liegt sicher in Supabase, nie im Browser
- Empfängt Prompts vom Frontend
- Ruft Claude Sonnet 4 auf
- Speichert Entscheidungen in jarvis_decisions
- JWT Verify: OFF (kein Auth nötig)

### Automatischer Scheduler
- pg_cron aktiv
- jarvis-sentiment läuft täglich 07:00 Uhr automatisch
- JARVIS wacht jeden Morgen mit frischen Marktdaten auf

### Sicherheitsregeln (nicht deaktivierbar)
- Notfall-Stopp bei CHF 150 → alles stoppt, alles liquidiert
- Max 20 Trades pro Tag
- Max 15% Kapital pro Position
- 5% des Cash pro Trade
- Confidence ab 50%
- Kein Margin, kein Hebel, nur Cash
- Stop Loss immer gesetzt

### Natural Intelligence — Wie JARVIS entscheidet
Vor jeder Entscheidung liest JARVIS automatisch:
1. Fear & Greed aktuell aus DB
2. Fed Rate aus DB
3. News Sentiment Score aus DB
4. Bullish/Bearish Fonds (BlackRock, Berkshire, Blackstone, Vanguard)
5. Top Patterns nach Win Rate aus DB
6. Bester Algo aus DB
7. Eigene KI Win/Loss History aus DB

Claude kombiniert ALLES zu einer fundierten Entscheidung.
Nicht Regeln befolgen — echtes Denken mit Kontext.

### Algorithmen (4 Strategien)
- MOMENTUM     — RSI + MACD Crossover, 62% Win Rate
- MEAN REV.    — RSI < 25 + BB Lower, 58% Win Rate
- BREAKOUT     — 20-Tage-Hoch/Tief, 55% Win Rate
- KI-AUTONOM   — Claude entscheidet mit vollem DB-Kontext

---

## API KEYS STATUS

| Service | Key | Status |
|---------|-----|--------|
| Supabase Publishable | In JARVIS Setup | ✓ AKTIV |
| Alpha Vantage | 79K5GEWP20KI5O41 | ✓ AKTIV |
| Finnhub | In Supabase Secrets | ✓ AKTIV |
| Anthropic Claude | In Supabase Secrets | ✓ AKTIV ($5 Guthaben) |
| Quiver Quantitative | — | ✗ $30/Monat — später |
| Alpaca Paper Trading | — | ✗ Passport nötig |

---

## NOCH OFFEN

### Sofort wenn Passport verfügbar
**Alpaca Paper Account vervollständigen:**
- app.alpaca.markets → Individual Account → Passport Upload
- API Keys generieren
- In JARVIS Setup → Alpaca API Key + Secret eintragen
- Dann hat JARVIS echte Marktpreise statt Simulation

### Wenn JARVIS profitabel (nach 90 Tagen)
- Quiver Quantitative — $30/Monat — Congress Trading Daten
- Anthropic Credits aufstocken ($20)
- Live-Trading Konto bei IBKR eröffnen

---

## ROADMAP

### Phase 1 — Paper Trading (JETZT)
JARVIS handelt mit simulierten CHF 200. Lernt täglich.
Dauer: 90 Tage minimum.
Ziel: Sharpe > 1.0, Win Rate > 55%.

### Phase 2 — Selbstlern-Analyse (nach 100 Trades)
selfLearnAnalysis() aktiviert sich automatisch.
JARVIS schreibt eigene Erkenntnisse in jarvis_patterns.
Algo-Gewichtungen passen sich automatisch an.

### Phase 3 — Mehr Datenquellen
- Reddit WallStreetBets Sentiment
- Howard Marks Memos (KI liest und analysiert)
- Google Trends für Aktien
- Options Put/Call Ratio

### Phase 4 — Live-Schaltung
Wenn alle Bedingungen erfüllt:
- 90 Tage Paper Trading abgeschlossen
- Sharpe > 1.0 | Win Rate > 55% | Max DD < 10%
- Min 50 geschlossene Trades | Profit Factor > 1.25
IBKR Konto eröffnen → CHF 200 einzahlen → JARVIS live schalten.
Erste Live-Aktien: SPY + AAPL (geringste Volatilität).

---

## PHILOSOPHIE

Ray Dalio: System bauen das in jeder Markt-Saison überlebt.
Howard Marks: Marktzyklen verstehen, nicht timen.
Warren Buffett: Qualität über Quantität.
Vertica AG (Klaus Wagner): "Flat is a position — kein Edge = kein Trade."
JARVIS: Kombiniert alle vier. Handelt mit Disziplin, lernt aus Fehlern, denkt mit Kontext.

Mehr Trades = mehr Daten = schnelleres Lernen.
Kleine Positionen = kein einzelner Trade kann schaden.
Natural Intelligence = aus eigener Geschichte lernen.

---

## WICHTIGE LINKS

- JARVIS Live: remoschenk007.github.io/jarvis-trading
- GitHub: github.com/remoschenk007/jarvis-trading
- Supabase: supabase.com → jarvis-trading Organisation
- Anthropic Console: console.anthropic.com
- Alpaca: app.alpaca.markets (Paper Trading)

---

*© 2026 REMO SCHENK — JARVIS TRADING PRO — ZÜRICH*
*Paper Trading zuerst. Kapital kann verloren gehen. Kein Finanz-Advice.*

---

*© 2026 REMO SCHENK — JARVIS TRADING PRO — ZÜRICH*
*Paper Trading zuerst. Kapital kann verloren gehen. Kein Finanz-Advice.*
