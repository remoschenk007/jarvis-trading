/* ═══════════════════════════════════════════════════
   KI.JS — Claude AI Integration
   Analysis · Market Scan · Autonomous Decisions
═══════════════════════════════════════════════════ */

const KI = (() => {

  const API = 'https://api.anthropic.com/v1/messages';
  const MODEL = 'claude-sonnet-4-20250514';

  async function call(prompt, useSearch = false) {
    const body = {
      model: MODEL,
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    };
    if (useSearch) {
      body.tools = [{ type: 'web_search_20250305', name: 'web_search' }];
    }
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    return data.content?.filter(b => b.type === 'text').map(b => b.text).join('\n') || '—';
  }

  // ── SINGLE SYMBOL ANALYSIS ──
  async function analyzeSymbol(sym, ind, state) {
    const pos = state.positions[sym];
    const prompt = `Du bist JARVIS, autonomer Trading-Bot. Analysiere präzise auf Deutsch:

SYMBOL: ${sym} | PREIS: $${ind.price.toFixed(2)}
RSI(14): ${ind.rsi.toFixed(1)} | MACD LINE: ${ind.macd.line.toFixed(4)} | MACD HIST: ${ind.macd.hist.toFixed(4)}
EMA20: $${ind.ema20.toFixed(2)} | EMA50: $${ind.ema50.toFixed(2)}
BOLLINGER: Upper $${ind.bb.u.toFixed(2)} / Lower $${ind.bb.l.toFixed(2)} / Width ${ind.bb.w.toFixed(1)}%
OFFENE POSITION: ${pos ? pos.qty.toFixed(4) + 'x @ $' + pos.avgPrice.toFixed(2) + ' (' + ((ind.price - pos.avgPrice) / pos.avgPrice * 100).toFixed(1) + '%)' : 'KEINE'}
PORTFOLIO: CHF ${state.portfolio.toFixed(2)} | CASH: CHF ${state.cash.toFixed(2)}
STOP LOSS: -${state.cfg.sl}% | TAKE PROFIT: +${state.cfg.tp}%

Antworte in diesem Format (genau so):
SIGNAL: KAUFEN / HALTEN / VERKAUFEN
BEGRÜNDUNG: [2 präzise Sätze]
KONFIDENZ: [0-100]%
RISIKO: NIEDRIG / MITTEL / HOCH
PREIS-ZIEL: $[Zielpreis innerhalb 30 Tage]`;
    return await call(prompt);
  }

  // ── FULL MARKET SCAN ──
  async function marketScan(scanData, state) {
    const lines = scanData.map(x =>
      `${x.sym}($${x.ind.price.toFixed(0)}): RSI=${x.ind.rsi.toFixed(0)}, MACD=${x.ind.macd.line > 0 ? '+' : '-'}${Math.abs(x.ind.macd.line).toFixed(3)}, SIGNAL=${x.sig}, CONF=${x.conf.toFixed(0)}%`
    ).join('\n');

    const prompt = `JARVIS Markt-Vollscan. Ergebnisse:
${lines}

Portfolio: CHF ${state.portfolio.toFixed(2)} | Cash: CHF ${state.cash.toFixed(2)}
Offene Positionen: ${Object.keys(state.positions).join(', ') || 'keine'}
Aktiver Algo: ${state.activeAlgo || 'keiner'}

Welche 2-3 Aktien haben das stärkste Setup? Warum? Konkrete Begründung auf Deutsch. Max 4 Sätze.`;
    return await call(prompt);
  }

  // ── AUTONOMOUS TRADE DECISION ──
  async function autonomousDecision(scanData, state) {
    const top3 = scanData.slice(0, 3);
    const prompt = `JARVIS autonomer Trade-Entscheid. Du MUSST eine Entscheidung treffen:

TOP SIGNALE:
${top3.map(x => `${x.sym}: RSI=${x.ind.rsi.toFixed(0)}, MACD=${x.ind.macd.line.toFixed(3)}, BB-WIDTH=${x.ind.bb.w.toFixed(1)}%, SIGNAL=${x.sig}, KONFIDENZ=${x.conf.toFixed(0)}%`).join('\n')}

Portfolio: CHF ${state.portfolio.toFixed(2)} | Cash: CHF ${state.cash.toFixed(2)}
Risiko/Trade: ${state.cfg.rp}% | Stop Loss: -${state.cfg.sl}% | Take Profit: +${state.cfg.tp}%
Offene Pos: ${Object.keys(state.positions).join(', ') || 'keine'}

Antworte NUR in diesem JSON-Format:
{"action":"BUY"/"SELL"/"HOLD","symbol":"TICKER","reason":"kurze Begründung DE","confidence":85}`;

    const text = await call(prompt);
    try {
      const clean = text.replace(/```json?/g, '').replace(/```/g, '').trim();
      const start = clean.indexOf('{');
      const end   = clean.lastIndexOf('}');
      return JSON.parse(clean.substring(start, end + 1));
    } catch(e) {
      return { action: 'HOLD', symbol: top3[0]?.sym, reason: 'Parse-Fehler — kein Trade', confidence: 0 };
    }
  }

  // ── PERFORMANCE REPORT ──
  async function generateReport(state, stats) {
    const pnl  = state.portfolio - 200;
    const pct  = (pnl / 200 * 100).toFixed(2);
    const prompt = `Du bist JARVIS Trading Intelligence. Erstelle einen professionellen Performance-Report auf Deutsch.

═══ PORTFOLIO DATEN ═══
Startkapital:    CHF 200.00
Aktueller Wert:  CHF ${state.portfolio.toFixed(2)}
Gesamt Return:   ${pct}%
Gesamt P&L:      CHF ${pnl.toFixed(2)}
Modus:           ${state.cfg.mode === 'live' ? 'LIVE TRADING' : 'PAPER TRADING'}

═══ PERFORMANCE METRIKEN ═══
Win Rate:        ${Math.round(stats.wr * 100)}%
Total Trades:    ${stats.totalTrades}
Wins / Losses:   ${stats.wins} / ${stats.losses}
Sharpe Ratio:    ${stats.sharpe}
Sortino Ratio:   ${stats.sortino}
Max Drawdown:    -${stats.mdd}%
Profit Factor:   ${stats.pf}
Calmar Ratio:    ${stats.calmar}
Expectancy:      CHF ${stats.exp} / Trade
Best Trade:      +CHF ${stats.best}
Worst Trade:     CHF ${stats.worst}
Ø Trade P&L:    CHF ${stats.avgPnl}

═══ SYSTEM ═══
Aktiver Algorithmus: ${state.activeAlgo || 'keiner'}
Offene Positionen:   ${Object.keys(state.positions).length}

Erstelle Report mit diesen Abschnitten:
## EXECUTIVE SUMMARY
## PERFORMANCE ANALYSE (Stärken & Schwächen)
## RISIKO-BEWERTUNG (Sharpe, Sortino, DD, Calmar interpretieren)
## ALGORITHMUS-BEWERTUNG
## KONKRETE EMPFEHLUNGEN
## BEREITSCHAFT FÜR LIVE-TRADING: JA / NEIN (mit Begründung und Bedingungen)

Sei direkt, ehrlich, professionell. Kein Sugarcoating.`;
    return await call(prompt);
  }

  // ── DAILY BRIEFING ──
  async function dailyBrief(state, stats) {
    const pnl = state.portfolio - state.todayStart;
    const prompt = `JARVIS Tages-Briefing. Datum: ${new Date().toLocaleDateString('de-CH')}.

Portfolio: CHF ${state.portfolio.toFixed(2)} | Heute P&L: CHF ${pnl.toFixed(2)}
Trades heute: ${state.tradesToday} | Win Rate gesamt: ${Math.round(stats.wr * 100)}%
Offene Positionen: ${Object.keys(state.positions).map(sym => {
  const pos = state.positions[sym];
  const price = state.prices[sym] || 0;
  return `${sym} (${((price - pos.avgPrice) / pos.avgPrice * 100).toFixed(1)}%)`;
}).join(', ') || 'keine'}
Aktiver Algo: ${state.activeAlgo || 'keiner'}

Tages-Briefing auf Deutsch: Was lief heute, Bewertung der offenen Positionen, Empfehlung für heute/morgen. Max 200 Wörter. Konkret und direkt.`;
    return await call(prompt);
  }

  // ── LIVE READINESS CHECK ──
  async function liveReadiness(state, stats) {
    const pnl = state.portfolio - 200;
    const prompt = `JARVIS bewertet: Ist Remo Schenk bereit für LIVE TRADING mit CHF 200 echtem Geld?

AKTUELLE STATS:
- Paper Return: ${((pnl / 200) * 100).toFixed(2)}%
- Win Rate: ${Math.round(stats.wr * 100)}%
- Sharpe: ${stats.sharpe} (Benchmark: >1.0 gut, >1.5 sehr gut)
- Sortino: ${stats.sortino}
- Max DD: -${stats.mdd}% (Benchmark: <10% konservativ)
- Profit Factor: ${stats.pf} (Benchmark: >1.5 gut)
- Calmar: ${stats.calmar} (Benchmark: >1.0)
- Expectancy: CHF ${stats.exp}/Trade
- Total Trades: ${stats.totalTrades}
- Algo: ${state.activeAlgo || 'keiner'}

Bewerte direkt und ehrlich:
1. BEREIT: JA / NEIN / NOCH NICHT
2. HAUPTRISIKEN für diesen spezifischen Account
3. BEDINGUNGEN für Live-Switch (was muss noch passieren)
4. EMPFOHLENES Live-Startkapital (CHF 200 oder mehr?)
5. WELCHE AKTIEN zuerst für Live (1-2 risikoarme)

Direkt und ehrlich. Kein Marketing.`;
    return await call(prompt);
  }

  // ── WEB RESEARCH ──
  async function webResearch(query) {
    const prompt = `Trading Research Aufgabe auf Deutsch. Query: "${query}"
Antworte: konkrete Informationen, relevante Ticker, Trading-Implikationen. Max 150 Wörter. Keine Einleitung.`;
    return await call(prompt, true);
  }

  // ── INSTITUTIONAL ANALYSIS ──
  async function institutionalAnalysis(state) {
    const prompt = `JARVIS Institutionelle Analyse für Kleinanleger (CHF ${state.portfolio.toFixed(2)} Portfolio):

BEKANNTE INSTITUTIONELLE DATEN Q1 2026:
- BlackRock: Nvidia +42% QoQ aufgestockt, Apple + Microsoft Kernpositionen, Energie reduziert
- Vanguard: QQQ +$8.2B, SPY +$6.1B Nettozuflüsse, Large-Cap Tech bevorzugt
- State Street: KI-Sektor übergewichtet, Consumer Staples als Hedge aufgebaut

Was bedeutet das konkret für einen Kleinanleger?
Welche 2-3 Aktien folgen dem institutionellen Momentum?
Soll Remo diese Strategie in seinem ${state.cfg.rp}%-Risiko-Setup anwenden?

Antwort auf Deutsch. 3-4 konkrete Sätze mit Tickers.`;
    return await call(prompt);
  }

  return {
    analyzeSymbol,
    marketScan,
    autonomousDecision,
    generateReport,
    dailyBrief,
    liveReadiness,
    webResearch,
    institutionalAnalysis
  };
})();
