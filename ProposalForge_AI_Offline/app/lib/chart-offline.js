/* ProposalForge AI — 100% Offline Executive Canvas Chart Engine (MIT)
 * Supports bar, groupedBar, line, doughnut + HiDPI + offscreen PNG export
 */
(function (global) {
  function niceScale(maxVal) {
    if (!isFinite(maxVal) || maxVal <= 0) return { max: 10, step: 2 };
    const roughStep = maxVal / 4;
    const pow10 = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const frac = roughStep / pow10;
    const niceFrac = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
    const step = niceFrac * pow10;
    return { max: Math.ceil(maxVal / step) * step, step };
  }

  function formatTick(v) {
    if (Math.abs(v) >= 1000) return (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + 'k';
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  }

  function roundTopRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h);
    if (h <= 0) return;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  class OfflineChart {
    constructor(ctxOrCanvas, config) {
      this.canvas = ctxOrCanvas && ctxOrCanvas.canvas ? ctxOrCanvas.canvas : ctxOrCanvas;
      this.ctx = ctxOrCanvas && ctxOrCanvas.canvas ? ctxOrCanvas : this.canvas.getContext('2d');
      this.config = config || {};
      this._ro = null;
      this._destroyed = false;
      this.render();
      if (typeof ResizeObserver !== 'undefined' && this.canvas && this.canvas.parentElement) {
        const isHidden = this.canvas.classList && this.canvas.classList.contains('hidden');
        if (!isHidden) {
          this._ro = new ResizeObserver(() => { if (!this._destroyed) this.render(); });
          this._ro.observe(this.canvas.parentElement);
        }
      }
    }

    destroy() {
      this._destroyed = true;
      if (this._ro) { this._ro.disconnect(); this._ro = null; }
      if (this.ctx && this.canvas) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    render() {
      if (!this.canvas || !this.ctx) return;
      const ctx = this.ctx, cfg = this.config;
      const type = cfg.type || 'bar';
      const labels = (cfg.data && cfg.data.labels) || [];
      const datasets = (cfg.data && cfg.data.datasets) || [];
      const opts = cfg.options || {};
      const parent = this.canvas.parentElement;
      const isHidden = this.canvas.classList && this.canvas.classList.contains('hidden');
      let cssW = 600, cssH = 300, dpr = 1;

      if (!isHidden && parent && parent.clientWidth > 20 && parent.clientHeight > 20) {
        cssW = parent.clientWidth;
        cssH = parent.clientHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.round(cssW * dpr);
        this.canvas.height = Math.round(cssH * dpr);
        this.canvas.style.width = cssW + 'px';
        this.canvas.style.height = cssH + 'px';
      } else {
        cssW = this.canvas.width || 800;
        cssH = this.canvas.height || 420;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const legendColor = (opts.plugins && opts.plugins.legend && opts.plugins.legend.labels && opts.plugins.legend.labels.color) || '#1E293B';
      const tickColor = (opts.scales && opts.scales.x && opts.scales.x.ticks && opts.scales.x.ticks.color) || '#64748B';
      const gridColor = (opts.scales && opts.scales.y && opts.scales.y.grid && opts.scales.y.grid.color) || '#E2E8F0';
      const baseFontSize = isHidden ? 13 : 10;
      const fontFamily = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";

      if (type === 'doughnut') this._drawDoughnut(ctx, cssW, cssH, labels, datasets, legendColor, baseFontSize, fontFamily);
      else this._drawCartesian(ctx, type, cssW, cssH, labels, datasets, legendColor, tickColor, gridColor, baseFontSize, fontFamily);
      ctx.restore();
    }

    _drawLegend(ctx, items, cssW, topY, textColor, fontSize, fontFamily) {
      ctx.font = `600 ${fontSize}px ${fontFamily}`;
      const swatchW = fontSize + 2, gap = 14;
      let totalW = 0;
      const measured = items.map(it => {
        const w = swatchW + 5 + ctx.measureText(it.label).width;
        totalW += w + gap;
        return { ...it, w };
      });
      totalW -= gap;
      let x = Math.max(12, (cssW - totalW) / 2);
      measured.forEach(it => {
        if (x + it.w > cssW - 8) return;
        ctx.fillStyle = it.color;
        ctx.fillRect(x, topY - fontSize + 2, swatchW, fontSize - 1);
        ctx.fillStyle = textColor;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(it.label, x + swatchW + 5, topY);
        x += it.w + gap;
      });
    }

    _drawCartesian(ctx, type, cssW, cssH, labels, datasets, legendColor, tickColor, gridColor, fontSize, fontFamily) {
      const legendH = datasets.length > 0 ? fontSize + 18 : 8;
      const padLeft = Math.max(38, fontSize * 3.8), padRight = 14;
      const padTop = legendH + 8, padBottom = Math.max(26, fontSize * 2.5);
      const plotW = Math.max(40, cssW - padLeft - padRight);
      const plotH = Math.max(40, cssH - padTop - padBottom);

      if (datasets.length > 0) {
        this._drawLegend(ctx, datasets.map(ds => ({
          label: ds.label || 'Series',
          color: Array.isArray(ds.backgroundColor) ? ds.backgroundColor[0] : (ds.borderColor || ds.backgroundColor || '#2563EB')
        })), cssW, fontSize + 6, legendColor, fontSize, fontFamily);
      }

      let maxVal = 0;
      datasets.forEach(ds => (ds.data || []).forEach(v => { const n = Number(v) || 0; if (n > maxVal) maxVal = n; }));
      const { max, step } = niceScale(maxVal * 1.08);
      const tickCount = Math.max(1, Math.round(max / step));

      ctx.font = `500 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let i = 0; i <= tickCount; i++) {
        const val = i * step;
        const y = padTop + plotH - (val / max) * plotH;
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();
        ctx.fillStyle = tickColor;
        ctx.fillText(formatTick(val), padLeft - 7, y);
      }

      const nLabels = Math.max(1, labels.length);
      const catW = plotW / nLabels;

      if (type === 'bar') {
        const nSeries = Math.max(1, datasets.length);
        const groupW = catW * 0.72;
        const barGap = nSeries > 1 ? Math.min(4, groupW * 0.08) : 0;
        const barW = Math.max(4, (groupW - barGap * (nSeries - 1)) / nSeries);
        datasets.forEach((ds, si) => {
          const color = Array.isArray(ds.backgroundColor) ? ds.backgroundColor : [ds.backgroundColor || '#2563EB'];
          (ds.data || []).forEach((v, li) => {
            const h = (Math.max(0, Number(v) || 0) / max) * plotH;
            const gx = padLeft + li * catW + (catW - groupW) / 2;
            ctx.fillStyle = color[li % color.length];
            roundTopRect(ctx, gx + si * (barW + barGap), padTop + plotH - h, barW, h, ds.borderRadius || 4);
          });
        });
      } else if (type === 'line') {
        datasets.forEach(ds => {
          const stroke = ds.borderColor || (Array.isArray(ds.backgroundColor) ? ds.backgroundColor[0] : ds.backgroundColor) || '#2563EB';
          const pts = (ds.data || []).map((v, li) => ({
            x: padLeft + li * catW + catW / 2,
            y: padTop + plotH - (Math.max(0, Number(v) || 0) / max) * plotH
          }));
          if (!pts.length) return;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = ds.borderWidth || 2.5;
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            const cpx = (pts[i - 1].x + pts[i].x) / 2;
            ctx.bezierCurveTo(cpx, pts[i - 1].y, cpx, pts[i].y, pts[i].x, pts[i].y);
          }
          ctx.stroke();
          pts.forEach(p => {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 2;
            ctx.stroke();
          });
        });
      }

      ctx.fillStyle = tickColor;
      ctx.font = `500 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      labels.forEach((lbl, li) => {
        const cx = padLeft + li * catW + catW / 2;
        let txt = String(lbl);
        const maxChars = Math.max(6, Math.floor(catW / (fontSize * 0.58)));
        if (txt.length > maxChars) txt = txt.slice(0, maxChars - 1) + '…';
        ctx.fillText(txt, cx, padTop + plotH + 7);
      });
    }

    _drawDoughnut(ctx, cssW, cssH, labels, datasets, legendColor, fontSize, fontFamily) {
      const ds = datasets[0] || { data: [], backgroundColor: ['#0F2537', '#0D9488', '#3B82F6', '#D97706'] };
      const vals = (ds.data || []).map(v => Math.max(0, Number(v) || 0));
      const total = vals.reduce((a, b) => a + b, 0) || 1;
      const colors = Array.isArray(ds.backgroundColor) ? ds.backgroundColor : ['#0F2537', '#0D9488', '#3B82F6', '#D97706'];
      const legendW = Math.min(cssW * 0.44, 210);
      const chartAreaW = cssW - legendW;
      const radius = Math.max(24, Math.min(chartAreaW, cssH) * 0.40);
      const innerR = radius * 0.58;
      const cx = chartAreaW * 0.52, cy = cssH * 0.5;

      let startAngle = -Math.PI / 2;
      vals.forEach((v, i) => {
        const slice = (v / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
        ctx.arc(cx, cy, innerR, startAngle + slice, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        startAngle += slice;
      });

      ctx.fillStyle = legendColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.round(fontSize * 1.35)}px ${fontFamily}`;
      ctx.fillText(formatTick(total), cx, cy - fontSize * 0.35);
      ctx.font = `600 ${Math.max(9, fontSize - 1)}px ${fontFamily}`;
      ctx.globalAlpha = 0.7;
      ctx.fillText('TOTAL', cx, cy + fontSize * 0.85);
      ctx.globalAlpha = 1;

      const lx = chartAreaW + 8, lineH = fontSize + 12;
      const startY = Math.max(18, (cssH - labels.length * lineH) / 2 + fontSize / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      labels.forEach((lbl, i) => {
        const ly = startY + i * lineH;
        const pct = Math.round((vals[i] / total) * 100);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(lx, ly - 5, 10, 10);
        ctx.fillStyle = legendColor;
        ctx.font = `600 ${fontSize}px ${fontFamily}`;
        let txt = `${lbl} (${pct}%)`;
        const maxChars = Math.max(10, Math.floor((legendW - 22) / (fontSize * 0.56)));
        if (txt.length > maxChars) txt = txt.slice(0, maxChars - 1) + '…';
        ctx.fillText(txt, lx + 15, ly);
      });
    }
  }

  global.Chart = OfflineChart;
})(window);
