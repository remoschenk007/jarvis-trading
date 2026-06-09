/* ═══════════════════════════════════════════════════
   STATE.JS — Shared state via localStorage
   J.A.R.V.I.S. TRADING PRO
═══════════════════════════════════════════════════ */

const JARVIS = (() => {

  const KEY = 'jarvis_state';

  const DEFAULT = {
    portfolio: 200,
    cash: 200,
    positions: {},
    trades: [],
    equityHistory: [200],
    equityTimes: [Date.now()],
    autoOn: false,
    activeAlgo: null,
    todayStart: 200,
    tradesToday: 0,
    prices: {},
    cfg: {
      sl: 3, tp: 8, mp: 15, rp: 5,
      rlo: 30, rhi: 70, md: 20,
      trailing: false,
      mode: 'paper',
      key: '', sec: '',
      emergencyStop: 150,
      minConfidence: 50
    }
  };

  // ── LOAD / SAVE ──
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...DEFAULT };
      const saved = JSON.parse(raw);
      return { ...DEFAULT, ...saved, cfg: { ...DEFAULT.cfg, ...(saved.cfg || {}) } };
    } catch(e) {
      return { ...DEFAULT };
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch(e) {
      console.warn('State save failed:', e);
    }
  }

  function reset() {
    const fresh = { ...DEFAULT, prices: {}, equityHistory: [200], equityTimes: [Date.now()] };
    save(fresh);
    return fresh;
  }

  // ── PRICE DATA (sessionStorage - resets on tab close) ──
  const PRICE_KEY = 'jarvis_prices';

  function loadPrices() {
    try { return JSON.parse(sessionStorage.getItem(PRICE_KEY)) || {}; }
    catch(e) { return {}; }
  }

  function savePrices(priceData) {
    try { sessionStorage.setItem(PRICE_KEY, JSON.stringify(priceData)); }
    catch(e) {}
  }

  // ── STATS CALCULATOR ──
  function calcStats(state) {
    const sells = (state.trades || []).filter(t => t.side === 'SELL' && t.pnl !== undefined);
    if (!sells.length) return {
      wr: 0, sharpe: 0, sortino: 0, mdd: 0, pf: 0,
      exp: 0, calmar: 0, totalPnl: 0, best: 0, worst: 0,
      avgPnl: 0, wins: 0, losses: 0, totalTrades: state.trades?.length || 0
    };

    const wins   = sells.filter(t => t.pnl > 0);
    const losses = sells.filter(t => t.pnl <= 0);
    const wr     = wins.length / sells.length;
    const totalPnl   = sells.reduce((a, t) => a + t.pnl, 0);
    const grossWin   = wins.reduce((a, t) => a + t.pnl, 0);
    const grossLoss  = Math.abs(losses.reduce((a, t) => a + t.pnl, 0));
    const pf         = grossLoss > 0 ? grossWin / grossLoss : (grossWin > 0 ? 99 : 0);
    const avgPnl     = totalPnl / sells.length;
    const exp        = wr * (grossWin / Math.max(1, wins.length)) - (1 - wr) * (grossLoss / Math.max(1, losses.length));

    // Sharpe
    const eq = state.equityHistory || [200];
    const returns = eq.slice(1).map((v, i) => (v - eq[i]) / eq[i]);
    const avgR = returns.reduce((a, b) => a + b, 0) / Math.max(1, returns.length);
    const stdR = Math.sqrt(returns.reduce((a, b) => a + (b - avgR) ** 2, 0) / Math.max(1, returns.length));
    const sharpe = stdR > 0 ? +(avgR / stdR * Math.sqrt(252)).toFixed(2) : 0;

    // Sortino
    const downR   = returns.filter(r => r < 0);
    const downStd = downR.length ? Math.sqrt(downR.reduce((a, b) => a + b ** 2, 0) / downR.length) : stdR;
    const sortino = downStd > 0 ? +(avgR / downStd * Math.sqrt(252)).toFixed(2) : 0;

    // Max Drawdown
    let peak = eq[0], mdd = 0;
    eq.forEach(v => { if (v > peak) peak = v; const dd = (peak - v) / peak * 100; if (dd > mdd) mdd = dd; });

    // Calmar
    const annRet = (state.portfolio - 200) / 200 * 100;
    const calmar = mdd > 0 ? +(annRet / mdd).toFixed(2) : 0;

    const best  = Math.max(...sells.map(t => t.pnl));
    const worst = Math.min(...sells.map(t => t.pnl));

    return {
      wr, sharpe, sortino,
      mdd:      +mdd.toFixed(2),
      pf:       +pf.toFixed(2),
      exp:      +exp.toFixed(2),
      calmar,
      totalPnl: +totalPnl.toFixed(2),
      best:     +best.toFixed(2),
      worst:    +worst.toFixed(2),
      avgPnl:   +avgPnl.toFixed(2),
      wins:     wins.length,
      losses:   losses.length,
      totalTrades: state.trades?.length || 0
    };
  }

  // ── DOM HELPERS ──
  function el(id, val) {
    const e = document.getElementById(id);
    if (e) e.textContent = val;
  }

  function g(id) {
    return document.getElementById(id);
  }

  // ── TOPBAR / HEADER UPDATER ──
  function updateHeader(state) {
    const diff     = state.portfolio - 200;
    const pct      = diff / 200 * 100;
    const todayD   = state.portfolio - (state.todayStart || 200);
    const todayPct = todayD / (state.todayStart || 200) * 100;
    const stats    = calcStats(state);

    el('t-port',   'CHF ' + state.portfolio.toFixed(2));

    const de = g('t-day');
    if (de) {
      de.textContent = (todayPct >= 0 ? '+' : '') + todayPct.toFixed(2) + '%';
      de.className = 'tkv ' + (todayPct >= 0 ? 'g' : 'r');
    }

    const te = g('t-total');
    if (te) {
      te.textContent = (diff >= 0 ? '+' : '') + diff.toFixed(2) + ' CHF';
      te.className = 'tkv ' + (diff >= 0 ? 'g' : 'r');
    }

    el('t-wr',     stats.wr ? (Math.round(stats.wr * 100) + '%') : '—');
    el('t-sharpe', stats.sharpe || '—');
    el('t-mdd',    stats.mdd ? ('-' + stats.mdd + '%') : '—');
    el('t-trades', state.trades?.length || 0);
  }

  // ── TICKER ──
  const SYMS  = ['AAPL','TSLA','NVDA','MSFT','AMZN','META','GOOGL','SPY','QQQ'];
  const NAMES = { AAPL:'Apple',TSLA:'Tesla',NVDA:'Nvidia',MSFT:'Microsoft',AMZN:'Amazon',META:'Meta',GOOGL:'Alphabet',SPY:'S&P 500 ETF',QQQ:'Nasdaq ETF' };
  const BASE  = { AAPL:195,TSLA:248,NVDA:885,MSFT:422,AMZN:196,META:512,GOOGL:176,SPY:547,QQQ:468 };

  function buildTicker(prices, hist) {
    return SYMS.map(sym => {
      const price = prices[sym] || BASE[sym];
      const h     = hist[sym] || [];
      const prev  = h.length > 1 ? h[h.length - 2].c : price;
      const chg   = (price - prev) / prev * 100;
      return `<span class="tki"><span class="tks">${sym}</span><span class="tkp">$${price.toFixed(2)}</span><span class="${chg >= 0 ? 'tku' : 'tkd'}">${chg >= 0 ? '▲' : '▼'}${Math.abs(chg).toFixed(2)}%</span></span>`;
    }).join('');
  }

  function startTicker(prices, hist) {
    const t = g('ticker');
    if (!t) return;
    const content = buildTicker(prices, hist);
    t.innerHTML = content + content;
  }

  // ── NAV BUILDER ──
  const PAGES = [
    { id:'dashboard',   label:'DASHBOARD',   num:'01' },
    { id:'analytics',   label:'ANALYTICS',   num:'02' },
    { id:'trading',     label:'TRADING',     num:'03' },
    { id:'algorithmen', label:'ALGORITHMEN', num:'04' },
    { id:'ki',          label:'KI-GEHIRN',   num:'05' },
    { id:'research',    label:'RESEARCH',    num:'06' },
    { id:'log',         label:'TRADE LOG',   num:'07' },
    { id:'report',      label:'REPORT',      num:'08' },
    { id:'setup',       label:'SETUP',       num:'09' },
  ];

  function buildNav(currentPage) {
    const nav = g('nav');
    if (!nav) return;
    nav.innerHTML = PAGES.map(p => {
      const href = p.id === 'dashboard' ? 'index.html' : p.id + '.html';
      return `<button class="nb ${p.id === currentPage ? 'on' : ''}" onclick="window.location.href='${href}'">
        <span class="nn">${p.num}</span>${p.label}
      </button>`;
    }).join('');
  }

  function buildStrip(mode) {
    const strip = g('strip');
    if (!strip) return;
    strip.className = 'paper';
    const txt = g('stxt');
    if (mode === 'live') {
      strip.className = 'live';
      if (txt) txt.textContent = '⚠ LIVE TRADING — ECHTES GELD — RISIKO: REMO SCHENK';
    } else {
      if (txt) txt.textContent = 'PAPER TRADING — SIMULATION · KEIN ECHTES GELD · ALLE STATISTIKEN IN ECHTZEIT';
    }
  }

  function updateClock() {
    el('clk', new Date().toLocaleTimeString('de-CH') + ' ZH');
  }

  // ── EXPORT ──
  return {
    load, save, reset, calcStats,
    el, g, updateHeader, buildNav, buildStrip,
    updateClock, startTicker, buildTicker,
    SYMS, NAMES, BASE,
    loadPrices, savePrices
  };
})();
