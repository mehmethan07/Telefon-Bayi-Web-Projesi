/* Güven Teknoloji – saf SVG grafik modülü (kütüphanesiz).
 * API: GT.charts.bar(el, opts) / donut / line / render(el, chartObj)
 * opts / chartObj: { title, description, labels:[], values:[], demo:bool, type } */
(function (w) {
  'use strict';
  var GT = w.GT = w.GT || {};
  var esc = function (s) { return GT.util.esc(s); };
  var NS = 'http://www.w3.org/2000/svg';

  // Renkler CSS tokenlarından okunur (brand.css), yoksa varsayılan kullanılır.
  function palette() {
    var cs = w.getComputedStyle(document.documentElement);
    function tok(n, d) { var v = cs.getPropertyValue(n).trim(); return v || d; }
    return [
      tok('--gt-primary', '#0E2A47'), tok('--gt-accent', '#1F6FD1'), tok('--gt-highlight', '#E9A23B'),
      '#5B7C9D', '#8FB4E3', '#B8C4D2' // yumuşak tonlar
    ];
  }
  function fmtNum(n) {
    var p = (Math.round(n * 10) / 10).toString().split('.');
    return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '');
  }
  function cut(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  // Ortak kapsayıcı: başlık, açıklama, örnek veri etiketi, svg, legend
  function wrap(opts, svg, legendItems, ariaLabel) {
    var h = '<figure class="gt-chart">';
    if (opts.title) h += '<figcaption class="gt-chart-title">' + esc(opts.title) +
      (opts.demo ? ' <span class="gt-demo-label">Örnek veri</span>' : '') + '</figcaption>';
    h += '<div class="gt-chart-svg" role="img" aria-label="' + esc(ariaLabel) + '">' + svg + '</div>';
    h += '<ul class="gt-chart-legend">';
    legendItems.forEach(function (it) {
      h += '<li><span class="gt-chart-swatch" style="background:' + it.color + '"></span>' +
        '<span class="gt-chart-lbl">' + esc(it.label) + '</span> <strong>' + esc(it.value) + '</strong></li>';
    });
    h += '</ul>';
    if (opts.description) h += '<p class="gt-chart-desc">' + esc(opts.description) + '</p>';
    return h + '</figure>';
  }
  function ariaText(opts, labels, values, extra) {
    var parts = labels.map(function (l, i) { return l + ': ' + fmtNum(values[i]); });
    return (opts.title || 'Grafik') + (opts.demo ? ' (örnek veri)' : '') + '. ' + (extra || '') + parts.join('; ');
  }
  function empty(el, opts) {
    el.innerHTML = '<figure class="gt-chart"><figcaption class="gt-chart-title">' + esc(opts.title || '') +
      '</figcaption><p class="gt-chart-desc">Gösterilecek veri yok.</p></figure>';
  }
  function clean(opts) {
    var labels = (opts.labels || []).slice(), values = (opts.values || []).map(Number);
    return { labels: labels, values: values };
  }

  /* ---------- yatay çubuk grafik ---------- */
  function bar(el, opts) {
    var d = clean(opts), n = d.values.length;
    if (!n) return empty(el, opts);
    var col = palette(), W = 560, left = 150, right = 56, rowH = 34, top = 8, H = top * 2 + n * rowH;
    var max = Math.max.apply(null, d.values) || 1, bw = W - left - right;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
      '<title>' + esc(opts.title || 'Çubuk grafik') + '</title>';
    d.values.forEach(function (v, i) {
      var y = top + i * rowH, len = Math.max(2, (v / max) * bw);
      s += '<text x="' + (left - 10) + '" y="' + (y + 21) + '" text-anchor="end" font-size="12" fill="#475467">' + esc(cut(d.labels[i], 22)) + '</text>' +
        '<rect x="' + left + '" y="' + (y + 6) + '" width="' + bw + '" height="20" rx="4" fill="#F3F5F8"/>' +
        '<rect x="' + left + '" y="' + (y + 6) + '" width="' + len.toFixed(1) + '" height="20" rx="4" fill="' + col[1] + '"/>' +
        '<text x="' + (left + len + 8).toFixed(1) + '" y="' + (y + 21) + '" font-size="12" font-weight="600" fill="#101828">' + fmtNum(v) + '</text>';
    });
    s += '</svg>';
    var legend = d.values.map(function (v, i) { return { color: col[1], label: d.labels[i], value: fmtNum(v) }; });
    el.innerHTML = wrap(opts, s, legend, ariaText(opts, d.labels, d.values, 'Çubuk grafik. '));
  }

  /* ---------- halka (donut) grafik ---------- */
  function polar(cx, cy, r, a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function donut(el, opts) {
    var d = clean(opts), total = d.values.reduce(function (a, b) { return a + b; }, 0);
    if (!d.values.length || total <= 0) return empty(el, opts);
    var col = palette(), cx = 110, cy = 110, r = 80, sw = 34, a0 = -Math.PI / 2;
    var s = '<svg viewBox="0 0 220 220" width="100%" style="max-width:300px" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
      '<title>' + esc(opts.title || 'Halka grafik') + '</title>';
    var legend = [];
    d.values.forEach(function (v, i) {
      var c = col[i % col.length], pct = v / total;
      legend.push({ color: c, label: d.labels[i], value: fmtNum(v) + ' (%' + Math.round(pct * 100) + ')' });
      if (v <= 0) return;
      if (pct >= 0.9999) {
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '"/>';
        return;
      }
      var a1 = a0 + pct * 2 * Math.PI, p0 = polar(cx, cy, r, a0), p1 = polar(cx, cy, r, a1);
      s += '<path d="M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + (pct > 0.5 ? 1 : 0) + ' 1 ' +
        p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '"/>';
      a0 = a1;
    });
    s += '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="30" font-weight="700" fill="#0E2A47">' + fmtNum(total) + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 24) + '" text-anchor="middle" font-size="12" fill="#667085">toplam</text></svg>';
    el.innerHTML = wrap(opts, s, legend, ariaText(opts, d.labels, d.values, 'Halka grafik. '));
  }

  /* ---------- çizgi grafik ---------- */
  function line(el, opts) {
    var d = clean(opts), n = d.values.length;
    if (!n) return empty(el, opts);
    var col = palette(), W = 560, H = 280, L = 48, R = 20, T = 28, B = 40;
    var max = Math.max.apply(null, d.values), min = Math.min(0, Math.min.apply(null, d.values));
    if (max === min) max = min + 1;
    var step = (function () { var raw = (max - min) / 4, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; })();
    var top = Math.ceil(max / step) * step, iw = W - L - R, ih = H - T - B;
    function X(i) { return L + (n === 1 ? iw / 2 : (i * iw) / (n - 1)); }
    function Y(v) { return T + ih - ((v - min) / (top - min)) * ih; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' +
      '<title>' + esc(opts.title || 'Çizgi grafik') + '</title>';
    for (var g = min; g <= top + 0.0001; g += step) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(g).toFixed(1) + '" y2="' + Y(g).toFixed(1) + '" stroke="#E4E7EC"/>' +
        '<text x="' + (L - 8) + '" y="' + (Y(g) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#667085">' + fmtNum(g) + '</text>';
    }
    var pts = d.values.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); });
    s += '<polygon points="' + X(0).toFixed(1) + ',' + Y(min).toFixed(1) + ' ' + pts.join(' ') + ' ' + X(n - 1).toFixed(1) + ',' + Y(min).toFixed(1) + '" fill="' + col[1] + '" opacity=".08"/>';
    s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col[1] + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    d.values.forEach(function (v, i) {
      s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4.5" fill="#fff" stroke="' + col[0] + '" stroke-width="2.5"/>' +
        '<text x="' + X(i).toFixed(1) + '" y="' + (Y(v) - 11).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="#101828">' + fmtNum(v) + '</text>' +
        '<text x="' + X(i).toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="11" fill="#475467">' + esc(cut(d.labels[i], 9)) + '</text>';
    });
    s += '</svg>';
    var legend = d.values.map(function (v, i) { return { color: col[1], label: d.labels[i], value: fmtNum(v) }; });
    el.innerHTML = wrap(opts, s, legend, ariaText(opts, d.labels, d.values, 'Çizgi grafik. '));
  }

  GT.charts = {
    bar: bar, donut: donut, line: line,
    // chart.type'a göre uygun grafiği çizer (varsayılan: bar)
    render: function (el, chart) {
      if (!el || !chart) return;
      var fn = { bar: bar, donut: donut, line: line }[chart.type] || bar;
      fn(el, chart);
    }
  };
})(window);
