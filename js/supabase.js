/* ═══════════════════════════════════════════════════
   SUPABASE.JS — JARVIS Trading Pro
   Persistente Datenbankanbindung
   Project: urkwpmcuonbjziiofgjg.supabase.co
═══════════════════════════════════════════════════ */

const JARVIS_DB = (() => {

  const URL = 'https://urkwpmcuonbjziiofgjg.supabase.co';

  // Key wird vom User im Setup eingetragen
  function getKey() {
    return localStorage.getItem('jarvis_supabase_key') || '';
  }

  function headers() {
    return {
      'Content-Type': 'application/json',
      'apikey': getKey(),
      'Authorization': 'Bearer ' + getKey()
    };
  }

  // ── GENERIC HELPERS ──
  async function insert(table, data) {
    try {
      const res = await fetch(`${URL}/rest/v1/${table}`, {
        method: 'POST',
        headers: { ...headers(), 'Prefer': 'return=minimal' },
        body: JSON.stringify(data)
      });
      return res.ok;
    } catch(e) {
      console.warn('DB insert failed:', table, e);
      return false;
    }
  }

  async function select(table, filter = '', limit = 100) {
    try {
      const res = await fetch(`${URL}/rest/v1/${table}?${filter}&limit=${limit}&order=created_at.desc`, {
        headers: headers()
      });
      return res.ok ? await res.json() : [];
    } catch(e) {
      console.warn('DB select failed:', table, e);
      return [];
    }
  }

  async function update(table, filter, data) {
    try {
      const res = await fetch(`${URL}/rest/v1/${table}?${filter}`, {
        method: 'PATCH',
        headers: { ...headers(), 'Prefer': 'return=minimal' },
        body: JSON.stringify(data)
      });
      return res.ok;
    } catch(e) {
      console.warn('DB update failed:', table, e);
      return false;
    }
  }

  // ── TRADES ──
  async function saveTrade(trade, state) {
    return await insert('jarvis_trades', {
      sym:                trade.sym,
      side:               trade.side,
      qty:                trade.qty,
      price:              trade.price,
      pnl:                trade.pnl || 0,
      algo:               trade.src || state.activeAlgo,
      src:                trade.src,
      portfolio_after:    state.portfolio,
      cash_after:         state.cash,
      rsi_at_entry:       trade.rsi,
      macd_at_entry:      trade.macd,
      confidence:         trade.confidence,
      ki_reason:          trade.reason,
      exit_reason:        trade.exitReason,
      mode:               state.cfg?.mode || 'paper',
      pattern:            trade.pattern
    });
  }

  async function getTrades(limit = 200) {
    return await select('jarvis_trades', '', limit);
  }

  // ── SNAPSHOTS ──
  async function saveSnapshot(state, stats) {
    const posVal = Object.keys(state.positions || {}).reduce((a, sym) => {
      return a + (state.positions[sym].qty * (state.prices?.[sym] || 0));
    }, 0);

    return await insert('jarvis_snapshots', {
      portfolio_value:  state.portfolio,
      cash:             state.cash,
      invested:         posVal,
      positions:        state.positions,
      daily_pnl:        state.portfolio - (state.todayStart || 200),
      daily_pnl_pct:    ((state.portfolio - (state.todayStart || 200)) / (state.todayStart || 200) * 100),
      daily_trades:     state.tradesToday || 0,
      total_return_pct: ((state.portfolio - 200) / 200 * 100),
      sharpe_ratio:     stats.sharpe,
      sortino_ratio:    stats.sortino,
      max_drawdown_pct: stats.mdd,
      win_rate:         stats.wr,
      profit_factor:    stats.pf,
      calmar_ratio:     stats.calmar,
      expectancy:       stats.exp,
      auto_trading_on:  state.autoOn,
      active_algo:      state.activeAlgo,
      mode:             state.cfg?.mode || 'paper'
    });
  }

  // ── KI DECISIONS ──
  async function saveDecision(decision, state) {
    return await insert('jarvis_decisions', {
      sym:              decision.symbol,
      portfolio_at_time: state.portfolio,
      action:           decision.action,
      reason:           decision.reason,
      confidence:       decision.confidence,
      executed:         decision.action !== 'HOLD',
      model:            'claude-sonnet-4-20250514'
    });
  }

  async function updateDecisionOutcome(id, pnl) {
    return await update('jarvis_decisions', `id=eq.${id}`, {
      outcome:     pnl > 0 ? 'WIN' : pnl < 0 ? 'LOSS' : 'BREAKEVEN',
      pnl_result:  pnl
    });
  }

  // ── REPORTS ──
  async function saveReport(type, content, state, stats) {
    return await insert('jarvis_reports', {
      report_type:      type,
      content:          content,
      portfolio_value:  state.portfolio,
      daily_pnl:        state.portfolio - (state.todayStart || 200),
      total_return_pct: ((state.portfolio - 200) / 200 * 100),
      win_rate:         stats.wr,
      sharpe_ratio:     stats.sharpe
    });
  }

  // ── MARKET DATA ──
  async function saveMarketData(sym, price, indicators) {
    return await insert('jarvis_market_data', {
      sym,
      close:       price,
      rsi_14:      indicators.rsi,
      macd_line:   indicators.macd?.line,
      macd_hist:   indicators.macd?.hist,
      ema_20:      indicators.ema20,
      ema_50:      indicators.ema50,
      bb_upper:    indicators.bb?.u,
      bb_lower:    indicators.bb?.l,
      bb_width:    indicators.bb?.w,
      source:      'simulation'
    });
  }

  // ── SENTIMENT ──
  async function saveSentiment(type, data) {
    return await insert('jarvis_sentiment', {
      sentiment_type:    type,
      sym:               data.sym,
      headline:          data.headline,
      summary:           data.summary,
      sentiment_score:   data.score,
      sentiment_label:   data.label,
      fear_greed_value:  data.fearGreed,
      source_name:       data.source,
      market_impact:     data.impact || 'MEDIUM'
    });
  }

  // ── PATTERNS ──
  async function updatePattern(name, won, pnl) {
    // Erst holen
    const rows = await select('jarvis_patterns', `pattern_name=eq.${encodeURIComponent(name)}`, 1);
    if (!rows.length) return;
    const p = rows[0];
    const newOcc  = (p.occurrences || 0) + 1;
    const newWins = (p.wins || 0) + (won ? 1 : 0);
    const newPnl  = (p.total_pnl || 0) + pnl;
    const newWr   = newWins / newOcc;
    const newAvg  = newPnl / newOcc;
    // Gewicht automatisch anpassen
    const newWeight = Math.max(0.1, Math.min(4.0, 1.0 + (newWr - 0.5) * 3));
    return await update('jarvis_patterns', `pattern_name=eq.${encodeURIComponent(name)}`, {
      occurrences:   newOcc,
      wins:          newWins,
      total_pnl:     +newPnl.toFixed(2),
      avg_pnl:       +newAvg.toFixed(2),
      win_rate:      +newWr.toFixed(3),
      weight:        +newWeight.toFixed(2),
      last_triggered: new Date().toISOString(),
      updated_at:    new Date().toISOString()
    });
  }

  async function getTopPatterns() {
    return await select('jarvis_patterns', 'active=eq.true&occurrences=gte.3&order=weight.desc', 10);
  }

  // ── ALGO PERFORMANCE ──
  async function updateAlgoPerformance(algo, won, pnl, sym) {
    const rows = await select('jarvis_algo_performance', `algo_name=eq.${algo}`, 1);
    if (!rows.length) {
      return await insert('jarvis_algo_performance', { algo_name: algo, sym, total_trades: 1, wins: won ? 1 : 0, losses: won ? 0 : 1, total_pnl: pnl, win_rate: won ? 1 : 0 });
    }
    const a = rows[0];
    const t = (a.total_trades || 0) + 1;
    const w = (a.wins || 0) + (won ? 1 : 0);
    const tp = (a.total_pnl || 0) + pnl;
    const wr = w / t;
    const newWeight = Math.max(0.1, Math.min(3.0, 0.5 + wr * 2));
    return await update('jarvis_algo_performance', `algo_name=eq.${algo}`, {
      total_trades: t, wins: w, losses: t - w,
      total_pnl: +tp.toFixed(2),
      win_rate: +wr.toFixed(3),
      weight: +newWeight.toFixed(2),
      recommended: wr > 0.6 && t >= 10,
      updated_at: new Date().toISOString()
    });
  }

  // ── RISK LOG ──
  async function logRisk(rule, severity, state, action) {
    return await insert('jarvis_risk_log', {
      rule_triggered:    rule,
      severity:          severity,
      portfolio_at_time: state.portfolio,
      positions_at_time: state.positions,
      action_taken:      action
    });
  }

  // ── INSTITUTIONAL DATA ──
  async function getInstitutionalSignals() {
    return await select('jarvis_institutional', 'jarvis_signal=in.(BULLISH,BEARISH)&order=signal_weight.desc', 20);
  }

  // ── VIEWS ──
  async function getPerformanceView() {
    return await select('v_jarvis_performance', '', 1);
  }

  async function getBestAlgos() {
    return await select('v_jarvis_best_algos', '', 10);
  }

  // ── CONNECTION TEST ──
  async function testConnection() {
    try {
      const res = await fetch(`${URL}/rest/v1/jarvis_risk_log?limit=1`, {
        headers: headers()
      });
      return res.ok;
    } catch(e) {
      return false;
    }
  }

  // ── EXPORT ──
  return {
    // Core
    saveTrade, getTrades,
    saveSnapshot,
    saveDecision, updateDecisionOutcome,
    saveReport,
    saveMarketData,
    saveSentiment,
    // Learning
    updatePattern, getTopPatterns,
    updateAlgoPerformance,
    // Risk
    logRisk,
    // Institutional
    getInstitutionalSignals,
    // Views
    getPerformanceView, getBestAlgos,
    // Utils
    testConnection,
    getKey,
    URL
  };
})();
