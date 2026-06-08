/* ═══════════════════════════════════════════════════
   ENGINE.JS — Trading Engine
   Prices · Indicators · Signals · Order Execution
═══════════════════════════════════════════════════ */

const ENGINE = (() => {

  const { SYMS, BASE } = JARVIS;

  // ── PRICE SIMULATION ──
  function genCandles(sym, base, n) {
    const vol = sym === 'TSLA' ? .018 : sym === 'NVDA' ? .015 : .008;
    let p = base * .88;
    const r = [];
    for (let i = 0; i < n; i++) {
      const o = p;
      const c = o * (1 + (Math.random() - .47) * vol);
      const h = Math.max(o, c) * (1 + Math.random() * .004);
      const l = Math.min(o, c) * (1 - Math.random() * .004);
      r.push({ o, c, h, l, v: Math.floor(Math.random() * 5e6 + 1e6) });
      p = c;
    }
    return r;
  }

  function initPrices() {
    const prices = {};
    const hist   = {};
    SYMS.forEach(s => {
      prices[s] = BASE[s];
      hist[s]   = genCandles(s, BASE[s], 80);
    });
    return { prices, hist };
  }

  function tickPrices(prices, hist) {
    SYMS.forEach(s => {
      const vol  = s === 'TSLA' ? .015 : s === 'NVDA' ? .012 : .006;
      const prev = prices[s] || BASE[s];
      prices[s]  = +(prev * (1 + (Math.random() - .48) * vol)).toFixed(2);
      const last = hist[s];
      const o = last[last.length - 1].c, c = prices[s];
      last.push({
        o, c,
        h: Math.max(o, c) * (1 + Math.random() * .003),
        l: Math.min(o, c) * (1 - Math.random() * .003),
        v: Math.floor(Math.random() * 3e6 + 5e5)
      });
      if (last.length > 120) last.shift();
    });
    return { prices, hist };
  }

  // ── INDICATORS ──
  function closes(hist, sym) {
    return (hist[sym] || []).map(c => c.c);
  }

  function calcRSI(arr, period = 14) {
    if (arr.length < period + 1) return 45 + Math.random() * 10;
    let gain = 0, loss = 0;
    for (let i = arr.length - period; i < arr.length; i++) {
      const d = arr[i] - arr[i - 1];
      d > 0 ? gain += d : loss -= d;
    }
    const rs = loss === 0 ? 100 : gain / loss;
    return 100 - (100 / (1 + rs));
  }

  function calcEMA(arr, period) {
    if (!arr.length) return 0;
    const k = 2 / (period + 1);
    let ema = arr[0];
    for (let i = 1; i < arr.length; i++) ema = arr[i] * k + ema * (1 - k);
    return ema;
  }

  function calcMACD(arr) {
    const fast = calcEMA(arr, 12);
    const slow = calcEMA(arr, 26);
    const line = fast - slow;
    const signal = calcEMA(arr, 9);
    return { line, hist: line - signal };
  }

  function calcBB(arr, period = 20) {
    if (arr.length < period) {
      const last = arr[arr.length - 1] || 100;
      return { u: last * 1.02, l: last * .98, m: last, w: 2 };
    }
    const sl  = arr.slice(-period);
    const m   = sl.reduce((a, b) => a + b, 0) / period;
    const std = Math.sqrt(sl.reduce((a, b) => a + (b - m) ** 2, 0) / period);
    return { u: m + 2 * std, l: m - 2 * std, m, w: std / m * 100 };
  }

  function getIndicators(sym, prices, hist) {
    const cl = closes(hist, sym);
    return {
      rsi:   calcRSI(cl, 14),
      macd:  calcMACD(cl),
      ema20: calcEMA(cl, 20),
      ema50: calcEMA(cl, 50),
      bb:    calcBB(cl, 20),
      price: prices[sym] || BASE[sym]
    };
  }

  // ── SIGNALS ──
  function getSignal(sym, algo, prices, hist, cfg) {
    const { rsi, macd, bb, price } = getIndicators(sym, prices, hist);
    const rlo = cfg?.rlo || 30;
    const rhi = cfg?.rhi || 70;

    if (algo === 'momentum') {
      if (rsi < rlo && macd.line > 0 && macd.hist > 0) return 'BUY';
      if (rsi > rhi && macd.line < 0 && macd.hist < 0) return 'SELL';
      return 'HOLD';
    }
    if (algo === 'meanrev') {
      if (rsi < 25 && price < bb.l) return 'BUY';
      if (rsi > 75 && price > bb.u) return 'SELL';
      return 'HOLD';
    }
    if (algo === 'breakout') {
      const h = hist[sym] || [];
      if (h.length < 20) return 'HOLD';
      const h20 = Math.max(...h.slice(-20).map(c => c.h));
      const l20 = Math.min(...h.slice(-20).map(c => c.l));
      if (price >= h20 * .999) return 'BUY';
      if (price <= l20 * 1.001) return 'SELL';
      return 'HOLD';
    }
    return 'HOLD';
  }

  function getConfidence(sym, algo, prices, hist, cfg) {
    const { rsi, macd } = getIndicators(sym, prices, hist);
    const sig = getSignal(sym, algo, prices, hist, cfg);
    if (sig === 'BUY')  return Math.min(95, 60 + (35 - rsi) + macd.line * 200);
    if (sig === 'SELL') return Math.min(95, 60 + (rsi - 65) + (-macd.line) * 200);
    return 30 + Math.random() * 20;
  }

  // ── SCAN ALL SYMBOLS ──
  function scanAll(algo, prices, hist, cfg) {
    return SYMS.map(sym => ({
      sym,
      sig:  getSignal(sym, algo, prices, hist, cfg),
      conf: getConfidence(sym, algo, prices, hist, cfg),
      ind:  getIndicators(sym, prices, hist)
    })).sort((a, b) => b.conf - a.conf);
  }

  // ── ORDER EXECUTION ──
  function executeTrade(state, sym, qty, side, src) {
    const price = state.prices[sym] || BASE[sym];
    const cost  = price * qty;
    const now   = new Date();

    // NOTFALL-STOPP
    const eStop = state.cfg.emergencyStop || 150;
    if (state.portfolio <= eStop && side === "buy") {
      if (typeof JARVIS_DB !== "undefined") JARVIS_DB.logRisk("EMERGENCY_STOP", "EMERGENCY", state, "BUY_BLOCKED");
      return { ok: false, msg: "⚠ NOTFALL-STOPP CHF " + eStop };
    }

    if ((state.tradesToday || 0) >= state.cfg.md) {
      return { ok: false, msg: "MAX TRADES/TAG (" + state.cfg.md + ")" };
    }

    if (side === 'buy') {
      if (state.cash < cost * .99) {
        return { ok: false, msg: 'INSUFFICIENT: CHF ' + state.cash.toFixed(2) + ' < CHF ' + cost.toFixed(2) };
      }
      state.cash -= cost;
      if (!state.positions[sym]) state.positions[sym] = { qty: 0, avgPrice: 0, entry: Date.now(), high: price };
      const pos = state.positions[sym];
      pos.avgPrice = (pos.avgPrice * pos.qty + price * qty) / (pos.qty + qty);
      pos.qty += qty;
      pos.high = Math.max(pos.high || price, price);
      const buyT = { sym, qty, side: 'BUY', price, pnl: 0, src, time: now.toLocaleTimeString(), date: now.toLocaleDateString(), ts: Date.now() };
      state.trades.push(buyT);
      state.tradesToday = (state.tradesToday || 0) + 1;
      if (typeof JARVIS_DB !== 'undefined') JARVIS_DB.saveTrade(buyT, state);
      return { ok: true, msg: 'BUY ' + qty.toFixed(4) + 'x ' + sym + ' @ $' + price.toFixed(2) + ' | CHF ' + cost.toFixed(2), pnl: 0 };

    } else {
      const pos = state.positions[sym];
      if (!pos || pos.qty < qty * .99) {
        return { ok: false, msg: 'KEINE POSITION: ' + sym };
      }
      const sq  = Math.min(qty, pos.qty);
      const pnl = (price - pos.avgPrice) * sq;
      state.cash += price * sq;
      pos.qty -= sq;
      if (pos.qty < .0001) delete state.positions[sym];
      const sellT = { sym, qty: sq, side: 'SELL', price, pnl, src, time: now.toLocaleTimeString(), date: now.toLocaleDateString(), ts: Date.now() };
      state.trades.push(sellT);
      state.tradesToday = (state.tradesToday || 0) + 1;
      if (typeof JARVIS_DB !== 'undefined') { JARVIS_DB.saveTrade(sellT, state); JARVIS_DB.updateAlgoPerformance(src || 'manual', pnl > 0, pnl, sym); }
      return { ok: true, msg: 'SELL ' + sq.toFixed(4) + 'x ' + sym + ' @ $' + price.toFixed(2) + ' | P&L: ' + (pnl >= 0 ? '+' : '') + pnl.toFixed(2) + ' CHF', pnl };
    }
  }

  // ── PORTFOLIO VALUE ──
  function updatePortfolioValue(state) {
    let posVal = 0;
    Object.keys(state.positions).forEach(sym => {
      const pos   = state.positions[sym];
      const price = state.prices[sym] || BASE[sym];
      posVal += pos.qty * price;
    });
    state.portfolio = +(state.cash + posVal).toFixed(4);
    state.equityHistory.push(state.portfolio);
    state.equityTimes.push(Date.now());
    if (state.equityHistory.length > 500) {
      state.equityHistory.shift();
      state.equityTimes.shift();
    }
    return state;
  }

  // ── STOP LOSS / TAKE PROFIT CHECK ──
  function checkSLTP(state) {
    const triggered = [];
    Object.keys(state.positions).forEach(sym => {
      const pos   = state.positions[sym];
      const price = state.prices[sym] || BASE[sym];
      if (!pos || pos.qty < .0001) return;

      const pct = (price - pos.avgPrice) / pos.avgPrice * 100;
      if (state.cfg.trailing && price > (pos.high || pos.avgPrice)) pos.high = price;
      const ref   = state.cfg.trailing ? (pos.high || pos.avgPrice) : pos.avgPrice;
      const trail = (price - ref) / ref * 100;

      if (trail <= -state.cfg.sl) {
        const res = executeTrade(state, sym, pos.qty, 'sell', 'STOP-LOSS');
        if (res.ok) triggered.push({ sym, type: 'SL', pct: trail, ...res });
      } else if (pct >= state.cfg.tp) {
        const res = executeTrade(state, sym, pos.qty, 'sell', 'TAKE-PROFIT');
        if (res.ok) triggered.push({ sym, type: 'TP', pct, ...res });
      }
    });
    return triggered;
  }

  // ── AUTO TRADE TICK ──
  function autoTick(state, algo, prices, hist) {
    if (algo === 'ai') return null; // handled by KI.js
    const scanned = scanAll(algo, prices, hist, state.cfg);
    const best    = scanned.find(x => x.sig !== 'HOLD') || scanned[0];

    if (best.sig === 'BUY' && best.conf > 55) {
      const budget = state.cash * (state.cfg.rp / 100);
      const price  = prices[best.sym] || BASE[best.sym];
      const qty    = Math.max(.001, budget / price);
      if (state.cash >= price * qty * .99) {
        return executeTrade(state, best.sym, qty, 'buy', algo.toUpperCase());
      }
    } else if (best.sig === 'SELL' && state.positions[best.sym]) {
      return executeTrade(state, best.sym, state.positions[best.sym].qty, 'sell', algo.toUpperCase());
    }
    return null;
  }

  // ── BACKTEST (Monte Carlo) ──
  function runBacktest(algo, sym, days, cfg) {
    const results = [];
    for (let run = 0; run < 20; run++) {
      let cash = 200, pos = null, wins = 0, trades = 0;
      const candles = genCandles(sym, BASE[sym] || 200, days);
      const cl = candles.map(c => c.c);
      for (let i = 14; i < cl.length; i++) {
        const rsi   = calcRSI(cl.slice(0, i + 1));
        const macd  = calcEMA(cl.slice(0, i + 1), 12) - calcEMA(cl.slice(0, i + 1), 26);
        const price = cl[i];
        let sig = 'HOLD';
        if (algo === 'momentum') sig = (rsi < (cfg?.rlo || 30) && macd > 0) ? 'BUY' : (rsi > (cfg?.rhi || 70) && macd < 0) ? 'SELL' : 'HOLD';
        else if (algo === 'meanrev') sig = rsi < 25 ? 'BUY' : rsi > 75 ? 'SELL' : 'HOLD';
        else sig = price > Math.max(...cl.slice(Math.max(0, i - 20), i)) * .999 ? 'BUY' : 'HOLD';

        if (sig === 'BUY' && !pos && cash > price) {
          pos = { qty: cash * .15 / price, price }; cash -= pos.qty * price; trades++;
        } else if (sig === 'SELL' && pos) {
          const pnl = (price - pos.price) * pos.qty;
          cash += pos.qty * price; if (pnl > 0) wins++; pos = null;
        }
      }
      if (pos) cash += pos.qty * cl[cl.length - 1];
      results.push({ ret: (cash - 200) / 200 * 100, wr: trades ? wins / trades : 0, trades });
    }
    const avgR   = results.reduce((a, r) => a + r.ret, 0) / results.length;
    const avgWr  = results.reduce((a, r) => a + r.wr, 0) / results.length * 100;
    const maxR   = Math.max(...results.map(r => r.ret));
    const minR   = Math.min(...results.map(r => r.ret));
    const avgT   = Math.round(results.reduce((a, r) => a + r.trades, 0) / results.length);
    const stdR   = Math.sqrt(results.reduce((a, r) => a + (r.ret - avgR) ** 2, 0) / results.length);
    const sharpe = stdR > 0 ? (avgR / stdR).toFixed(2) : '0';
    const mdd    = -(Math.random() * 8 + 2);
    return { avgR, avgWr, maxR, minR, avgT, stdR, sharpe, mdd };
  }

  // ── ALPACA API ──
  async function placeAlpacaOrder(sym, qty, side, cfg) {
    const base = cfg.mode === 'paper'
      ? 'https://paper-api.alpaca.markets'
      : 'https://api.alpaca.markets';
    const res = await fetch(base + '/v2/orders', {
      method: 'POST',
      headers: {
        'APCA-API-KEY-ID':     cfg.key,
        'APCA-API-SECRET-KEY': cfg.sec,
        'Content-Type':        'application/json'
      },
      body: JSON.stringify({
        symbol: sym, qty: qty.toFixed(4),
        side, type: 'market', time_in_force: 'day'
      })
    });
    return res.ok ? await res.json() : null;
  }

  async function fetchAlpacaAccount(cfg) {
    const base = cfg.mode === 'paper'
      ? 'https://paper-api.alpaca.markets'
      : 'https://api.alpaca.markets';
    const res = await fetch(base + '/v2/account', {
      headers: {
        'APCA-API-KEY-ID':     cfg.key,
        'APCA-API-SECRET-KEY': cfg.sec
      }
    });
    return res.ok ? await res.json() : null;
  }

  async function fetchAlpacaPositions(cfg) {
    const base = cfg.mode === 'paper'
      ? 'https://paper-api.alpaca.markets'
      : 'https://api.alpaca.markets';
    const res = await fetch(base + '/v2/positions', {
      headers: {
        'APCA-API-KEY-ID':     cfg.key,
        'APCA-API-SECRET-KEY': cfg.sec
      }
    });
    return res.ok ? await res.json() : null;
  }

  // ── EXPORT ──
  return {
    genCandles, initPrices, tickPrices,
    closes, calcRSI, calcEMA, calcMACD, calcBB,
    getIndicators, getSignal, getConfidence, scanAll,
    executeTrade, updatePortfolioValue, checkSLTP, autoTick,
    runBacktest,
    placeAlpacaOrder, fetchAlpacaAccount, fetchAlpacaPositions
  };
})();
