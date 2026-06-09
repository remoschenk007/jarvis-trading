/* ═══════════════════════════════════════════════════
   KI.JS — JARVIS Natural Intelligence
   Lernt von Anfang an aus allen DB-Daten
   Kombiniert: Patterns + Sentiment + Institutional + Technisch
═══════════════════════════════════════════════════ */

const KI = (() => {

  const CLAUDE_PROXY = 'https://urkwpmcuonbjziiofgjg.supabase.co/functions/v1/jarvis-claude';
  const SUPABASE_URL = 'https://urkwpmcuonbjziiofgjg.supabase.co';

  // ── SUPABASE LESEN ──
  async function readDB(table, filter = '', limit = 10) {
    try {
      const key = localStorage.getItem('jarvis_supabase_key') || '';
      if (!key) return [];
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/${table}?${filter}&limit=${limit}&order=created_at.desc`,
        { headers: { 'apikey': key, 'Authorization': 'Bearer ' + key } }
      );
      return res.ok ? await res.json() : [];
    } catch(e) { return []; }
  }

  // ── KONTEXT AUS DB LADEN ──
  async function loadIntelligence() {
    const [sentiment, institutional, patterns, algoPerf, decisions] = await Promise.all([
      readDB('jarvis_sentiment', 'order=created_at.desc', 20),
      readDB('jarvis_institutional', 'jarvis_signal=in.(BULLISH,BEARISH)', 10),
      readDB('jarvis_patterns', 'active=eq.true&order=weight.desc', 15),
      readDB('jarvis_algo_performance', 'total_trades=gte.3&order=win_rate.desc', 5),
      readDB('jarvis_decisions', 'outcome=in.(WIN,LOSS)&order=created_at.desc', 20),
    ]);

    // Fear & Greed
    const fg = sentiment.find(s => s.sentiment_type === 'FEAR_GREED');
    const fed = sentiment.find(s => s.sentiment_type === 'FED');
    const news = sentiment.filter(s => s.sentiment_type === 'NEWS').slice(0, 5);
    const newsScore = news.length
      ? (news.reduce((a, n) => a + (n.sentiment_score || 0), 0) / news.length).toFixed(2)
      : 0;

    // Institutionelle Signale
    const bullishInst = institutional.filter(i => i.jarvis_signal === 'BULLISH');
    const bearishInst = institutional.filter(i => i.jarvis_signal === 'BEARISH');

    // Top Patterns
    const topPatterns = patterns.slice(0, 5).map(p =>
      `${p.pattern_name} (Weight: ${p.weight}, Win Rate: ${p.win_rate ? Math.round(p.win_rate * 100) + '%' : 'neu'})`
    );

    // Beste Algos aus DB
    const bestAlgo = algoPerf[0];

    // Letzte KI-Entscheidungen Outcome
    const wins = decisions.filter(d => d.outcome === 'WIN').length;
    const losses = decisions.filter(d => d.outcome === 'LOSS').length;

    return {
      fearGreed: fg ? { value: fg.fear_greed_value, label: fg.sentiment_label } : null,
      fedRate: fed ? fed.fed_rate : null,
      newsScore,
      bullishFunds: bullishInst.map(i => i.fund_name),
      bearishFunds: bearishInst.map(i => i.fund_name),
      topPatterns,
      bestAlgo: bestAlgo ? `${bestAlgo.algo_name} (${Math.round(bestAlgo.win_rate * 100)}% Win Rate, ${bestAlgo.total_trades} Trades)` : null,
      kiHistory: { wins, losses, total: wins + losses }
    };
  }

  // ── CLAUDE API CALL via Supabase Proxy ──
  async function call(prompt, sym = null, save = false) {
    try {
      const key = localStorage.getItem('jarvis_supabase_key') || '';
      const res = await fetch(CLAUDE_PROXY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + key,
          'apikey': key
        },
        body: JSON.stringify({
          prompt,
          symbol: sym,
          saveDecision: save,
          portfolioValue: 200
        })
      });
      const data = await res.json();
      return data.text || '—';
    } catch(e) {
      console.warn('Claude proxy failed:', e);
      return null;
    }
  }

  // ── INTELLIGENTE SYMBOL-ANALYSE ──
  async function analyzeSymbol(sym, ind, state) {
    const intel = await loadIntelligence();

    const prompt = `Du bist JARVIS, ein selbstlernender Trading-Bot. Analysiere auf Deutsch mit allen verfügbaren Daten:

═══ TECHNISCHE DATEN ═══
SYMBOL: ${sym} | PREIS: $${ind.price.toFixed(2)}
RSI(14): ${ind.rsi.toFixed(1)} | MACD: ${ind.macd.line?.toFixed(4) || ind.macd.toFixed(4)}
EMA20: $${ind.ema20.toFixed(2)} | BB Width: ${ind.bb.w.toFixed(1)}%
BB Upper: $${ind.bb.u.toFixed(2)} | BB Lower: $${ind.bb.l.toFixed(2)}

═══ MARKT-INTELLIGENZ AUS DATENBANK ═══
Fear & Greed Index: ${intel.fearGreed ? intel.fearGreed.value + ' (' + intel.fearGreed.label + ')' : 'nicht verfügbar'}
Fed Funds Rate: ${intel.fedRate ? intel.fedRate + '%' : 'nicht verfügbar'}
News Sentiment Score: ${intel.newsScore} (-1 bearish bis +1 bullish)

═══ INSTITUTIONELLE FLOWS ═══
BULLISH Fonds: ${intel.bullishFunds.length > 0 ? intel.bullishFunds.join(', ') : 'keine aktuell'}
BEARISH Fonds: ${intel.bearishFunds.length > 0 ? intel.bearishFunds.join(', ') : 'keine aktuell'}

═══ BEWÄHRTE PATTERNS (aus DB gelernt) ═══
${intel.topPatterns.length > 0 ? intel.topPatterns.join('\n') : 'Noch keine Pattern-Daten'}

═══ BESTER ALGORITHMUS (aus DB) ═══
${intel.bestAlgo || 'Noch keine Algo-Performance-Daten'}

═══ MEINE EIGENE KI-ENTSCHEIDUNGSHISTORIE ═══
Letzte Entscheidungen: ${intel.kiHistory.total} total | ${intel.kiHistory.wins} Wins | ${intel.kiHistory.losses} Losses
${intel.kiHistory.total > 0 ? 'Win Rate: ' + Math.round(intel.kiHistory.wins / intel.kiHistory.total * 100) + '%' : 'Noch keine History'}

═══ AKTUELLE POSITION ═══
${state.positions?.[sym] ? `OFFEN: ${state.positions[sym].qty.toFixed(4)}x @ $${state.positions[sym].avgPrice.toFixed(2)} (${((ind.price - state.positions[sym].avgPrice) / state.positions[sym].avgPrice * 100).toFixed(1)}%)` : 'KEINE POSITION'}
Portfolio: CHF ${state.portfolio?.toFixed(2)} | Cash: CHF ${state.cash?.toFixed(2)}
Stop Loss: -${state.cfg?.sl || 3}% | Take Profit: +${state.cfg?.tp || 8}%

Kombiniere ALLE Daten zu einer fundierten Entscheidung. Antworte in diesem Format:
SIGNAL: KAUFEN / HALTEN / VERKAUFEN
BEGRÜNDUNG: [Kombiniere technische + sentiment + institutionelle Daten]
KONFIDENZ: [0-100]%
RISIKO: NIEDRIG / MITTEL / HOCH
PREIS-ZIEL: $[Zielpreis]
LERNHINWEIS: [Was JARVIS aus dieser Situation lernen soll]`;

    return await call(prompt);
  }

  // ── INTELLIGENTER MARKT-SCAN ──
  async function marketScan(scanData, state) {
    const intel = await loadIntelligence();

    const prompt = `JARVIS intelligenter Markt-Vollscan. Alle Datenquellen kombiniert:

═══ TECHNISCHE SCAN-ERGEBNISSE ═══
${scanData.map(x =>
  `${x.sym}($${x.ind.price.toFixed(0)}): RSI=${x.ind.rsi.toFixed(0)}, MACD=${x.ind.macd.line > 0 ? '+' : '-'}${Math.abs(x.ind.macd.line).toFixed(3)}, SIGNAL=${x.sig}, CONF=${x.conf.toFixed(0)}%`
).join('\n')}

═══ MARKT-KONTEXT ═══
Fear & Greed: ${intel.fearGreed ? intel.fearGreed.value + ' — ' + intel.fearGreed.label : '—'}
Fed Rate: ${intel.fedRate || '—'}%
News Sentiment: ${intel.newsScore > 0 ? 'POSITIV' : 'NEGATIV'} (${intel.newsScore})

═══ SMART MONEY ═══
Bullish: ${intel.bullishFunds.join(', ') || 'keine'}
Bearish: ${intel.bearishFunds.join(', ') || 'keine'}

═══ TOP PATTERNS ═══
${intel.topPatterns.slice(0, 3).join('\n') || 'Noch keine'}

Portfolio: CHF ${state.portfolio?.toFixed(2)} | Offene Positionen: ${Object.keys(state.positions || {}).join(', ') || 'keine'}

Welche 2-3 Aktien haben das beste Setup wenn man ALLE Daten kombiniert?
Begründe mit technischen UND fundamentalen UND sentiment Daten. Auf Deutsch. Max 5 Sätze.`;

    return await call(prompt);
  }

  // ── AUTONOME TRADE-ENTSCHEIDUNG MIT VOLLEM KONTEXT ──
  async function autonomousDecision(scanData, state) {
    const intel = await loadIntelligence();
    const top3  = scanData.slice(0, 3);

    const prompt = `JARVIS AUTONOMER TRADE-ENTSCHEID — Kombiniere alle Datenquellen:

═══ TOP SIGNALE (Technisch) ═══
${top3.map(x =>
  `${x.sym}: RSI=${x.ind.rsi.toFixed(0)}, MACD=${x.ind.macd.line.toFixed(3)}, BB=${x.ind.bb.w.toFixed(1)}%, SIGNAL=${x.sig}, CONF=${x.conf.toFixed(0)}%`
).join('\n')}

═══ MARKT-INTELLIGENZ ═══
Fear & Greed: ${intel.fearGreed ? intel.fearGreed.value + ' (' + intel.fearGreed.label + ')' : '—'}
Fed Rate: ${intel.fedRate || '—'}% | News: ${intel.newsScore}
Bullish Funds: ${intel.bullishFunds.join(', ') || 'keine'}

═══ LERN-KONTEXT ═══
Bewährte Patterns: ${intel.topPatterns.slice(0, 2).join(' | ') || 'noch keine'}
Bester Algo: ${intel.bestAlgo || 'noch keine Daten'}
KI Win Rate: ${intel.kiHistory.total > 0 ? Math.round(intel.kiHistory.wins / intel.kiHistory.total * 100) + '%' : 'noch keine'}

Portfolio: CHF ${state.portfolio?.toFixed(2)} | Cash: CHF ${state.cash?.toFixed(2)}
Risiko/Trade: ${state.cfg?.rp || 5}% | SL: -${state.cfg?.sl || 3}% | TP: +${state.cfg?.tp || 8}%
Notfall-Stopp: CHF ${state.cfg?.emergencyStop || 150}

WICHTIG: Antworte NUR in diesem JSON-Format ohne weitere Erklärungen:
{"action":"BUY","symbol":"TICKER","reason":"kurze Begründung DE alle Quellen kombiniert","confidence":85,"pattern":"PATTERN_NAME"}`;

    const text = await call(prompt);
    try {
      const clean = text.replace(/```json?/g, '').replace(/```/g, '').trim();
      const start = clean.indexOf('{');
      const end   = clean.lastIndexOf('}');
      return JSON.parse(clean.substring(start, end + 1));
    } catch(e) {
      return { action: 'HOLD', symbol: top3[0]?.sym, reason: 'Kein klares Signal', confidence: 0, pattern: null };
    }
  }

  // ── PERFORMANCE REPORT MIT LERN-ANALYSE ──
  async function generateReport(state, stats) {
    const intel = await loadIntelligence();
    const pnl   = state.portfolio - 200;
    const pct   = (pnl / 200 * 100).toFixed(2);

    const prompt = `JARVIS Performance Report + Selbst-Analyse. Erstelle professionellen Report auf Deutsch.

═══ PORTFOLIO ═══
Start: CHF 200 | Aktuell: CHF ${state.portfolio?.toFixed(2)} | Return: ${pct}%
Win Rate: ${Math.round(stats.wr * 100)}% | Sharpe: ${stats.sharpe} | Max DD: -${stats.mdd}%
Profit Factor: ${stats.pf} | Expectancy: CHF ${stats.exp}/Trade | Total Trades: ${stats.totalTrades}

═══ WAS JARVIS GELERNT HAT ═══
Top Patterns (nach Performance): ${intel.topPatterns.join(', ') || 'noch keine'}
Bester Algo aus DB: ${intel.bestAlgo || 'noch keine Daten'}
KI Eigene Win Rate: ${intel.kiHistory.total > 0 ? Math.round(intel.kiHistory.wins / intel.kiHistory.total * 100) + '%' + ' (' + intel.kiHistory.total + ' Entscheidungen)' : 'noch keine'}

═══ MARKT-KONTEXT ═══
Fear & Greed: ${intel.fearGreed ? intel.fearGreed.value : '—'} | Fed: ${intel.fedRate || '—'}%
Smart Money: ${intel.bullishFunds.join(', ') || 'keine aktuellen Signale'}

Erstelle Report:
## EXECUTIVE SUMMARY
## PERFORMANCE ANALYSE
## WAS JARVIS GELERNT HAT (konkret aus den DB-Daten)
## RISIKO-BEWERTUNG
## SELBST-OPTIMIERUNG (welche Patterns/Algos anpassen?)
## LIVE-TRADING READINESS: JA / NEIN`;

    return await call(prompt);
  }

  // ── TAGES-BRIEFING ──
  async function dailyBrief(state, stats) {
    const intel = await loadIntelligence();
    const pnl   = state.portfolio - (state.todayStart || 200);

    const prompt = `JARVIS Tages-Briefing ${new Date().toLocaleDateString('de-CH')}.

Portfolio: CHF ${state.portfolio?.toFixed(2)} | Heute: CHF ${pnl.toFixed(2)}
Trades heute: ${state.tradesToday || 0} | Win Rate gesamt: ${Math.round(stats.wr * 100)}%

Markt-Kontext:
- Fear & Greed: ${intel.fearGreed ? intel.fearGreed.value + ' — ' + intel.fearGreed.label : '—'}
- Fed Rate: ${intel.fedRate || '—'}%
- Smart Money: ${intel.bullishFunds.length > 0 ? 'BULLISH (' + intel.bullishFunds.join(', ') + ')' : 'Neutral'}

Offene Positionen: ${Object.keys(state.positions || {}).map(sym => {
  const pos = state.positions[sym];
  const price = state.prices?.[sym] || 0;
  return `${sym} (${((price - pos.avgPrice) / pos.avgPrice * 100).toFixed(1)}%)`;
}).join(', ') || 'keine'}

Tages-Briefing auf Deutsch. Was lief, Marktlage, Empfehlung für heute. Max 150 Wörter.`;

    return await call(prompt);
  }

  // ── LIVE READINESS CHECK ──
  async function liveReadiness(state, stats) {
    const intel = await loadIntelligence();
    const pnl   = state.portfolio - 200;

    const prompt = `JARVIS Live-Trading Readiness Check.

METRIKEN:
- Return: ${((pnl / 200) * 100).toFixed(2)}%
- Win Rate: ${Math.round(stats.wr * 100)}% (Ziel: >55%)
- Sharpe: ${stats.sharpe} (Ziel: >1.0)
- Max DD: -${stats.mdd}% (Ziel: <10%)
- Profit Factor: ${stats.pf} (Ziel: >1.5)
- Total Trades: ${stats.totalTrades} (Ziel: >50)

LERN-STATUS:
- Patterns in DB: ${intel.topPatterns.length}
- KI Win Rate: ${intel.kiHistory.total > 0 ? Math.round(intel.kiHistory.wins / intel.kiHistory.total * 100) + '%' : 'keine Daten'}
- Bester Algo: ${intel.bestAlgo || 'noch keine Daten'}

Bewerte direkt:
1. BEREIT: JA / NEIN / NOCH NICHT
2. HAUPTRISIKEN
3. BEDINGUNGEN für Live-Switch
4. EMPFOHLENES Startkapital
5. ERSTE Live-Aktien (1-2 risikoarm)`;

    return await call(prompt);
  }

  // ── WEB RESEARCH ──
  async function webResearch(query) {
    const prompt = `Trading Research auf Deutsch: "${query}". Konkrete Infos, relevante Ticker, Trading-Implikationen. Max 150 Wörter.`;
    return await call(prompt);
  }

  // ── INSTITUTIONELLE ANALYSE ──
  async function institutionalAnalysis(state) {
    const intel = await loadIntelligence();

    const prompt = `JARVIS institutionelle Analyse für CHF ${state.portfolio?.toFixed(2)} Portfolio.

AKTUELLE INSTITUTIONELLE DATEN AUS DB:
Bullish Fonds: ${intel.bullishFunds.join(', ') || 'keine'}
Bearish Fonds: ${intel.bearishFunds.join(', ') || 'keine'}
Fear & Greed: ${intel.fearGreed ? intel.fearGreed.value : '—'}

Was bedeutet das für einen Kleinanleger mit CHF 200?
Welche 2-3 Ticker folgen dem institutionellen Momentum?
Konkret, auf Deutsch, 3-4 Sätze.`;

    return await call(prompt);
  }

  // ── SELBST-LERN ANALYSE (nach 100 Trades) ──
  async function selfLearnAnalysis(state, stats) {
    const intel = await loadIntelligence();

    const prompt = `JARVIS Selbst-Lern-Analyse nach ${stats.totalTrades} Trades.

MEINE EIGENE PERFORMANCE-HISTORY:
Win Rate: ${Math.round(stats.wr * 100)}%
Best Trade: +CHF ${stats.best}
Worst Trade: CHF ${stats.worst}
Ø Trade: CHF ${stats.avgPnl}

PATTERNS IN MEINER DB:
${intel.topPatterns.join('\n')}

ALGO-PERFORMANCE:
${intel.bestAlgo || 'keine Daten'}

KI-EIGENE ENTSCHEIDUNGEN:
${intel.kiHistory.wins} Wins, ${intel.kiHistory.losses} Losses

AUFGABE: Analysiere selbst was funktioniert hat und was nicht.
Schreibe konkrete Erkenntnisse die du in deine Patterns schreiben würdest.
Format: ENTDECKUNG 1: ... ENTDECKUNG 2: ... ENTDECKUNG 3: ...
Sei spezifisch. Das sind deine eigenen Lern-Erkenntnisse.`;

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
    institutionalAnalysis,
    selfLearnAnalysis,
    loadIntelligence
  };
})();
