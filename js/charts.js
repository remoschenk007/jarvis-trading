/* ═══════════════════════════════════════════════════
   CHARTS.JS — Canvas Chart Library
   Equity · Candlestick · Distribution · Drawdown
═══════════════════════════════════════════════════ */

const CHARTS = (() => {

  // ── EQUITY CURVE ──
  function drawEquity(canvasId, equityHistory, startCapital = 200) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.width  = canvas.parentElement.offsetWidth - 2;
    canvas.height = canvas.parentElement.offsetHeight - 2 || 190;
    const ctx = canvas.getContext('2d');
    const data = equityHistory;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (data.length < 2) return;

    const mn    = Math.min(...data) * .999;
    const mx    = Math.max(...data) * 1.001;
    const range = mx - mn || 1;
    const pad   = { t: 14, b: 18, l: 5, r: 50 };
    const up    = data[data.length - 1] >= startCapital;
    const color = up ? '#00ff88' : '#ff3355';

    // Grid lines
    ctx.strokeStyle = 'rgba(13,45,66,.7)';
    ctx.lineWidth   = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (H - pad.t - pad.b) * (i / 4);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      const p = mx - range * (i / 4);
      ctx.fillStyle = 'rgba(58,106,138,.7)';
      ctx.font = '7px Share Tech Mono';
      ctx.fillText(p.toFixed(2), W - pad.r + 3, y + 3);
    }

    // Start capital baseline
    const baseY = pad.t + (H - pad.t - pad.b) * (1 - (startCapital - mn) / range);
    ctx.beginPath(); ctx.moveTo(pad.l, baseY); ctx.lineTo(W - pad.r, baseY);
    ctx.strokeStyle = 'rgba(240,165,0,.4)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.stroke(); ctx.setLineDash([]);

    // Gradient area
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = pad.l + (W - pad.l - pad.r) * i / (data.length - 1);
      const y = pad.t + (H - pad.t - pad.b) * (1 - (v - mn) / range);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, up ? 'rgba(0,255,136,.2)' : 'rgba(255,51,85,.2)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.lineTo(W - pad.r, H - pad.b); ctx.lineTo(pad.l, H - pad.b);
    ctx.closePath(); ctx.fillStyle = grad; ctx.fill();

    // Line
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = pad.l + (W - pad.l - pad.r) * i / (data.length - 1);
      const y = pad.t + (H - pad.t - pad.b) * (1 - (v - mn) / range);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.shadowColor = color; ctx.shadowBlur = 7;
    ctx.stroke(); ctx.shadowBlur = 0;

    // Current value label
    ctx.fillStyle = color; ctx.font = '8px Share Tech Mono';
    ctx.fillText('CHF ' + data[data.length - 1].toFixed(2), W - pad.r + 3, 12);
  }

  // ── CANDLESTICK CHART ──
  function drawCandles(canvasId, candleData, positions, sym) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.width  = canvas.parentElement.offsetWidth - 2;
    canvas.height = canvas.parentElement.offsetHeight - 2 || 250;
    const ctx    = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 0, W, H);

    const display = candleData.slice(-60);
    if (!display.length) return;

    const prices = display.flatMap(c => [c.h, c.l]);
    const mn     = Math.min(...prices);
    const mx     = Math.max(...prices);
    const range  = mx - mn || 1;
    const pad    = { t: 8, b: 16, l: 4, r: 52 };
    const cw     = (W - pad.l - pad.r) / display.length;
    const toY    = v => pad.t + (H - pad.t - pad.b) * (1 - (v - mn) / range);

    // Grid
    ctx.strokeStyle = 'rgba(13,45,66,.6)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = pad.t + (H - pad.t - pad.b) * (i / 5);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillStyle = 'rgba(58,106,138,.7)'; ctx.font = '7px Share Tech Mono';
      ctx.fillText('$' + (mx - range * (i / 5)).toFixed(0), W - pad.r + 3, y + 3);
    }

    // EMA20 line
    const cl = display.map(c => c.c);
    const ema20vals = cl.map((_, i) => {
      const k = 2 / (Math.min(20, i + 1) + 1);
      let e = cl[0];
      for (let j = 1; j <= i; j++) e = cl[j] * k + e * (1 - k);
      return e;
    });
    ctx.beginPath();
    ema20vals.forEach((v, i) => {
      const x = pad.l + i * cw + cw / 2;
      const y = toY(v);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = 'rgba(240,165,0,.5)'; ctx.lineWidth = 1; ctx.stroke();

    // Candles
    display.forEach((c, i) => {
      const x   = pad.l + i * cw;
      const bw  = Math.max(1, cw * .75);
      const bull = c.c >= c.o;
      const col  = bull ? '#00ff88' : '#ff3355';

      ctx.strokeStyle = col; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + bw / 2, toY(c.h));
      ctx.lineTo(x + bw / 2, toY(c.l));
      ctx.stroke();

      const oy = toY(Math.max(c.o, c.c));
      const cy = toY(Math.min(c.o, c.c));
      ctx.fillStyle = bull ? 'rgba(0,255,136,.8)' : 'rgba(255,51,85,.8)';
      ctx.fillRect(x + cw * .1, oy, bw, Math.max(1, cy - oy));
    });

    // Entry price line for open position
    if (positions && positions[sym]) {
      const pos = positions[sym];
      const y   = toY(pos.avgPrice);
      ctx.strokeStyle = 'var(--gold,#f0a500)'; ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(240,165,0,.9)'; ctx.font = '7px Share Tech Mono';
      ctx.fillText('EK $' + pos.avgPrice.toFixed(2), pad.l + 3, y - 3);
    }
  }

  // ── P&L DISTRIBUTION HISTOGRAM ──
  function drawDistribution(canvasId, trades) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.width  = canvas.parentElement.offsetWidth - 2;
    canvas.height = canvas.parentElement.offsetHeight - 2 || 150;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const pnls = trades.filter(t => t.side === 'SELL').map(t => t.pnl);
    if (!pnls.length) {
      ctx.fillStyle = '#3a6a8a'; ctx.font = '9px Share Tech Mono';
      ctx.fillText('KEINE TRADES', W / 2 - 35, H / 2);
      return;
    }

    const mn    = Math.min(...pnls);
    const mx    = Math.max(...pnls);
    const range = mx - mn || 1;
    const bins  = 15;
    const hist  = new Array(bins).fill(0);
    pnls.forEach(p => {
      const bi = Math.min(bins - 1, Math.floor((p - mn) / range * bins));
      hist[bi]++;
    });

    const maxH = Math.max(...hist);
    const bw   = (W - 20) / bins;
    hist.forEach((h, i) => {
      const x   = 10 + i * bw;
      const bh  = (h / maxH) * (H - 30);
      const y   = H - 15 - bh;
      const mid = mn + range * i / bins;
      ctx.fillStyle = mid >= 0 ? 'rgba(0,255,136,.6)' : 'rgba(255,51,85,.6)';
      ctx.fillRect(x, y, bw - 1, bh);
    });

    ctx.fillStyle = 'rgba(74,106,138,.7)'; ctx.font = '7px Share Tech Mono';
    ctx.fillText(mn.toFixed(1), 10, H - 3);
    ctx.fillText(mx.toFixed(1), W - 30, H - 3);
    ctx.fillText('P&L DISTRIBUTION (CHF)', 10, 11);

    // Zero line
    const zeroX = 10 + ((0 - mn) / range * (W - 20));
    if (zeroX > 10 && zeroX < W - 10) {
      ctx.strokeStyle = 'rgba(240,165,0,.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(zeroX, 0); ctx.lineTo(zeroX, H - 15); ctx.stroke();
    }
  }

  // ── DRAWDOWN CHART ──
  function drawDrawdown(canvasId, equityHistory) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.width  = canvas.parentElement.offsetWidth - 2;
    canvas.height = canvas.parentElement.offsetHeight - 2 || 150;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (equityHistory.length < 2) {
      ctx.fillStyle = '#3a6a8a'; ctx.font = '9px Share Tech Mono';
      ctx.fillText('WARTE AUF DATEN', W / 2 - 45, H / 2);
      return;
    }

    const dds = [];
    let peak = equityHistory[0];
    equityHistory.forEach(v => {
      if (v > peak) peak = v;
      dds.push((v - peak) / peak * 100);
    });
    const maxDD = Math.abs(Math.min(...dds));

    ctx.fillStyle = 'rgba(255,51,85,.06)'; ctx.fillRect(5, 0, W - 10, H - 15);

    ctx.beginPath();
    dds.forEach((d, i) => {
      const x = 5 + (W - 10) * i / (dds.length - 1 || 1);
      const y = (H - 15) * (maxDD > 0 ? Math.abs(d) / maxDD : 0);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 1.5; ctx.stroke();

    // Fill
    ctx.lineTo(W - 5, H - 15); ctx.lineTo(5, H - 15); ctx.closePath();
    ctx.fillStyle = 'rgba(255,51,85,.1)'; ctx.fill();

    ctx.fillStyle = 'rgba(74,106,138,.8)'; ctx.font = '7px Share Tech Mono';
    ctx.fillText('DRAWDOWN — MAX: -' + maxDD.toFixed(1) + '%', 8, 11);
  }

  // ── MINI SPARKLINE ──
  function drawSparkline(canvasId, data, color = '#00d4ff') {
    const canvas = document.getElementById(canvasId);
    if (!canvas || data.length < 2) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const mn = Math.min(...data), mx = Math.max(...data), range = mx - mn || 1;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = W * i / (data.length - 1);
      const y = H - H * (v - mn) / range;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  }

  return {
    drawEquity,
    drawCandles,
    drawDistribution,
    drawDrawdown,
    drawSparkline
  };
})();
