/* Güven Teknoloji – ziyaretçi sayfaları (vanilla JS, senkron).
 * body[data-page] değerine göre ilgili sayfa çizilir. Tüm veri GT.store.get üzerinden okunur
 * (yönetim panelindeki değişiklikler böylece görünür). jQuery/Bootstrap gerektiren işler
 * (modal) yalnızca tıklama / load anında çağrılır. */
(function (w, d) {
  'use strict';
  // Yerel saatle 'YYYY-MM-DDTHH:MM' (mesaj tarihleri UTC'ye kaymasın)
  function localIso() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); }

  var GT = w.GT = w.GT || {};
  var esc = GT.util.esc, fmt = GT.fmt;

  var GROUPS = [['telefon', 'Akıllı Telefonlar'], ['aksesuar', 'Telefon Aksesuarları'], ['teknoloji', 'Akıllı Teknoloji Ürünleri']];
  var STOCK = { stokta: ['Stokta', 'success'], sinirli: ['Sınırlı stok', 'warning'], sorunuz: ['Stok için sorunuz', 'muted'] };
  var ATT = { pdf: ['PDF', 'icon-file'], word: ['Word', 'icon-file'], image: ['Resim', 'icon-image'] };

  /* ---------- yardımcılar ---------- */
  function $(id) { return d.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function telHref(p) { return 'tel:' + String(p || '').replace(/[^\d+]/g, ''); }
  function safeUrl(u) { u = String(u || ''); return /^\s*javascript:/i.test(u) ? '' : u; }
  function settings() { return GT.store.get('settings') || {}; }
  function list(key) { return GT.store.get(key) || []; }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function productUrl(p) { return 'urun.html?id=' + encodeURIComponent(p.id); }
  function norm(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function paragraphs(text) {
    return String(text || '').split(/\n{2,}/).map(function (t) {
      return '<p>' + esc(t.trim()).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }
  function dateRange(a, b) { return fmt.date(a) + ' – ' + fmt.date(b); }
  function byDateDesc(a, b) { return String(b.date).localeCompare(String(a.date)) || String(a.title).localeCompare(String(b.title), 'tr'); }
  function setMeta(title, desc) {
    d.title = title + ' | Güven Teknoloji';
    [['meta[name="description"]', desc], ['meta[property="og:title"]', title + ' | Güven Teknoloji'],
      ['meta[property="og:description"]', desc]].forEach(function (m) {
      var el = d.querySelector(m[0]); if (el && m[1]) el.setAttribute('content', m[1]);
    });
  }
  function replaceUrl(qsStr) {
    try { w.history.replaceState(null, '', w.location.pathname + (qsStr ? '?' + qsStr : '') + w.location.hash); } catch (e) { /* file:// vb. */ }
  }
  function countByCat(prods) {
    var m = {}; prods.forEach(function (p) { m[p.categoryId] = (m[p.categoryId] || 0) + 1; }); return m;
  }

  /* ---------- ürün kartı (.gt-card) ---------- */
  // Ürün kartı – şablon (Shop) düzeni: fotoğraf ağırlıklı; üzerine gelince koyu örtü + göz/bilgi ikonları,
  // altında ortalı büyük harfli ad ve fiyat. Önceki sade karta dönmek için 'gt-card--sablon' sınıfını kaldırmak yeter.
  function cardHtml(p, cats) {
    var url = productUrl(p), price = fmt.price(p.price), cat = byId(cats || list('categories'), p.categoryId);
    var ask = 'iletisim.html?konu=' + encodeURIComponent(p.name);
    return '<article class="gt-card gt-card--sablon">' +
      '<div class="gt-card-media">' +
      '<a class="gt-card-imglink" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy"></a>' +
      '<div class="gt-card-overlay">' +
      '<a class="gt-card-icon" href="' + url + '" title="Detayları İncele" aria-label="' + esc(p.name) + ' – detayları incele"><i class="icon-eye" aria-hidden="true"></i></a>' +
      '<a class="gt-card-icon" href="' + ask + '" title="Mağazaya Sor" aria-label="' + esc(p.name) + ' – mağazaya sor"><i class="icon-info" aria-hidden="true"></i></a>' +
      '</div></div>' +
      '<div class="gt-card-body"><span class="gt-card-brand">' + esc(p.brand) + '</span>' +
      '<h3 class="gt-card-name"><a href="' + url + '">' + esc(p.name) + '</a></h3>' +
      (cat ? '<span class="gt-card-cat">' + esc(cat.name) + '</span>' : '') +
      '<div class="gt-card-price' + (price ? '' : ' is-note') + '">' + esc(fmt.productPrice(p)) + '</div></div></article>';
  }

  /* ---------- duyuru modalı ---------- */
  var annReturnFocus = null, annDeepLink = false;
  function ensureModal() {
    if ($('gt-ann-modal')) return;
    var m = d.createElement('div');
    m.className = 'modal fade'; m.id = 'gt-ann-modal'; m.tabIndex = -1; m.setAttribute('role', 'dialog');
    m.setAttribute('aria-labelledby', 'gt-ann-title');
    m.innerHTML = '<div class="modal-dialog modal-lg" role="document"><div class="modal-content">' +
      '<div class="modal-header"><button type="button" class="close" data-dismiss="modal" aria-label="Kapat"><span aria-hidden="true">&times;</span></button>' +
      '<h2 class="modal-title" id="gt-ann-title"></h2></div>' +
      '<div class="modal-body"><p class="gt-modal-meta" id="gt-ann-meta"></p><img class="gt-modal-img" id="gt-ann-img" alt="" hidden>' +
      '<div id="gt-ann-content"></div><div id="gt-ann-attach"></div></div>' +
      '<div class="modal-footer"><button type="button" class="btn btn-outline" data-dismiss="modal">Kapat</button></div>' +
      '</div></div>';
    d.body.appendChild(m);
  }
  function attachHtml(atts) {
    if (!atts || !atts.length) return '';
    var h = '<h3 class="gt-attach-title">Ekler</h3><ul class="gt-attach-list">';
    atts.forEach(function (a) {
      var t = ATT[a.type] || ATT.pdf, u = safeUrl(a.url);
      if (!u) return;
      h += '<li><span class="gt-attach-name"><i class="' + t[1] + '" aria-hidden="true"></i> ' + esc(a.name || 'Ek dosya') +
        ' <span class="gt-badge gt-badge-muted">' + t[0] + '</span></span>' +
        '<span class="gt-attach-actions"><a class="gt-attach-open" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Yeni sekmede aç<span class="sr-only"> – ' + esc(a.name || '') + '</span></a>' +
        '<a href="' + esc(u) + '" download="' + esc(a.name || 'ek') + '">İndir<span class="sr-only"> – ' + esc(a.name || '') + '</span></a></span></li>';
    });
    return h + '</ul>';
  }
  function openAnnouncement(id, trigger) {
    var a = byId(list('announcements'), id);
    if (!a || !w.jQuery) return;
    ensureModal();
    $('gt-ann-title').textContent = a.title;
    $('gt-ann-meta').textContent = fmt.date(a.date);
    var img = $('gt-ann-img');
    if (a.image) { img.src = a.image; img.alt = a.title; img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); }
    $('gt-ann-content').innerHTML = paragraphs(a.content || a.summary);
    $('gt-ann-attach').innerHTML = attachHtml(a.attachments);
    annReturnFocus = trigger || d.activeElement;
    var $m = w.jQuery('#gt-ann-modal');
    $m.off('hidden.bs.modal.gt').on('hidden.bs.modal.gt', function () {
      if (annDeepLink) replaceUrl('');
      if (annReturnFocus && annReturnFocus.focus && d.body.contains(annReturnFocus)) annReturnFocus.focus();
    });
    if (annDeepLink) replaceUrl('id=' + encodeURIComponent(id));
    $m.modal('show');
  }
  // data:… ekleri Chrome'da yeni sekmede açılmaz; blob URL'ye çevir
  function openDataUrl(href) {
    try {
      var parts = href.split(','), mime = (/data:([^;,]+)/.exec(parts[0]) || [])[1] || 'application/octet-stream';
      var bin = /;base64/.test(parts[0]) ? atob(parts[1]) : decodeURIComponent(parts[1]), arr = new Uint8Array(bin.length), i;
      for (i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      w.open(URL.createObjectURL(new Blob([arr], { type: mime })), '_blank', 'noopener');
      return true;
    } catch (e) { return false; }
  }
  function bindAnnouncementClicks() {
    d.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-ann]') : null;
      if (t && !e.ctrlKey && !e.metaKey && !e.shiftKey && w.jQuery) {
        e.preventDefault(); openAnnouncement(t.getAttribute('data-ann'), t); return;
      }
      var o = e.target.closest ? e.target.closest('.gt-attach-open') : null;
      if (o && /^data:/i.test(o.getAttribute('href')) && openDataUrl(o.getAttribute('href'))) e.preventDefault();
    });
  }
  function annListRow(a) {
    var url = 'duyurular.html?id=' + encodeURIComponent(a.id);
    var n = (a.attachments || []).length;
    return '<article class="gt-ann-row">' +
      '<time class="gt-ann-date" datetime="' + esc(a.date) + '">' + esc(fmt.date(a.date)) + '</time>' +
      '<div class="gt-ann-text"><h3><a href="' + url + '" data-ann="' + esc(a.id) + '">' + esc(a.title) + '</a></h3>' +
      '<p>' + esc(a.summary) + '</p>' +
      (n ? '<span class="gt-ann-attach"><i class="icon-paper-clip" aria-hidden="true"></i> ' + n + ' ek dosya</span>' : '') +
      '</div></article>';
  }

  /* ---------- ortak CTA ---------- */
  function renderCta() {
    var host = $('gt-cta'); if (!host) return;
    var s = settings();
    host.innerHTML = '<section class="gt-cta" aria-labelledby="gt-cta-title"><div class="container"><div class="gt-cta-inner">' +
      '<div><h2 id="gt-cta-title">Ürün danışmanlığı için bize ulaşın</h2>' +
      '<p>Doğru ürünü birlikte seçelim. Güncel stok ve fiyat bilgisi için mağazamızı arayabilir veya yazabilirsiniz.</p></div>' +
      '<div class="gt-cta-actions"><a class="btn btn-primary" href="' + esc(telHref(s.phone)) + '">Ara: ' + esc(s.phone || '') + '</a>' +
      '<a class="btn btn-outline" href="iletisim.html">İletişim Sayfası</a></div></div></div></section>';
  }

  /* ---------- sayaç + grafik ---------- */
  function resolvedStats() { return GT.stats.resolve(GT.store.get('stats'), list('products'), list('categories')); }
  function countersHtml(counters) {
    var h = '<div class="gt-counters">';
    (counters || []).forEach(function (c) {
      var icon = /^icon-[a-z0-9-]+$/.test(c.icon || '') ? c.icon : 'icon-star';
      var needBadge = c.demo && !/örnek/i.test(c.label);
      h += '<div class="feature-center gt-counter-item animate-box" data-animate-effect="fadeIn">' +
        '<span class="icon"><i class="' + icon + '" aria-hidden="true"></i></span>' +
        '<span class="gt-counter-num"><span class="counter js-counter" data-from="0" data-to="' + (Number(c.value) || 0) +
        '" data-speed="2000" data-refresh-interval="40">0</span>' + esc(c.suffix || '') + '</span>' +
        '<span class="counter-label">' + esc(c.label) + '</span>' +
        (needBadge ? ' <span class="gt-demo-label">Örnek veri</span>' : '') + '</div>';
    });
    return h + '</div>';
  }
  function renderCharts(host, charts) {
    host.innerHTML = '';
    charts.forEach(function (c) {
      var cell = d.createElement('div'); cell.className = 'gt-chart-cell';
      host.appendChild(cell); GT.charts.render(cell, c);
    });
  }

  /* ---------- ANA SAYFA ---------- */
  function renderHero() {
    var host = $('gt-hero-slides'); if (!host) return;
    var prods = list('products'), slides = list('sliders').filter(function (s) { return s.active; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var items = slides.map(function (s) {
      var p = byId(prods, s.productId);
      return { title: s.title, subtitle: s.subtitle, image: s.image || (p && p.image) || '', p: p };
    });
    // en az 3 slayt: eksikse öne çıkan ürünlerden tamamla
    if (items.length < 3) {
      var used = {}; items.forEach(function (i) { if (i.p) used[i.p.id] = 1; });
      prods.filter(function (p) { return p.featured && !used[p.id]; }).slice(0, 3 - items.length).forEach(function (p) {
        items.push({ title: p.model || p.name, subtitle: p.name, image: p.image, p: p });
      });
    }
    // Şablon (Shop) slider düzeni: solda yarı saydam metin kutusu, sağda kendi kolonunda ürün görseli.
    // Görsel li arka planı değil, ayrı kolonda <img>: metin alanına taşamaz, kırpılmaz.
    var aside = $('fh5co-hero'); if (aside) aside.className += ' js-fullheight gt-hero-sablon';
    host.innerHTML = items.map(function (it) {
      var url = it.p ? productUrl(it.p) : 'urunler.html', price = it.p ? fmt.productPrice(it.p) : '';
      return '<li role="group" aria-label="' + esc(it.title) + '"><div class="container"><div class="row gt-hero-row">' +
        '<div class="col-sm-6 slider-text"><div class="slider-text-inner"><div class="desc">' +
        (price ? '<span class="price">' + esc(price) + '</span>' : '') +
        '<h2>' + esc(it.title) + '</h2><p>' + esc(it.subtitle) + '</p>' +
        '<p><a href="' + url + '" class="btn btn-primary btn-outline btn-lg gt-slide-link" aria-label="Ürünü İncele: ' + esc(it.title) + '">Ürünü İncele</a></p>' +
        '</div></div></div>' +
        '<div class="col-sm-6 gt-hero-figure"><a href="' + url + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + esc(it.image) + '" alt="" onload="GT.app.heroFit(this)"></a></div>' +
        '</div></div></li>';
    }).join('');
  }
  // Optik denge: geniş görseller (kulaklık) daha alçak, dar görseller (telefon) daha yüksek çizilir;
  // böylece slaytlar arasında ürünler benzer görsel alan kaplar. Oran korunur (object-fit: contain).
  function heroFit(img) {
    var r = img.naturalWidth / img.naturalHeight || 1;
    img.style.setProperty('--gt-k', Math.max(0.6, Math.min(1, 0.85 / Math.sqrt(r))).toFixed(3));
  }
  function fixSlider() {
    // main.js flexslider'ı başlattıktan sonra (load): ok/nokta erişilebilirliği
    var prev = d.querySelector('#fh5co-hero .flex-prev'), next = d.querySelector('#fh5co-hero .flex-next');
    if (prev) prev.setAttribute('aria-label', 'Önceki ürün');
    if (next) next.setAttribute('aria-label', 'Sonraki ürün');
    all('#fh5co-hero .flex-control-nav a').forEach(function (a, i) {
      a.setAttribute('role', 'button'); a.setAttribute('tabindex', '0'); a.setAttribute('aria-label', (i + 1) + '. ürüne git');
      a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a.click(); } });
    });
  }
  function renderHome() {
    var cats = list('categories'), prods = list('products');
    renderHero();
    w.addEventListener('load', fixSlider);

    // öne çıkanlar (en az 6)
    var feat = prods.filter(function (p) { return p.featured; });
    if (feat.length < 6) {
      prods.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).forEach(function (p) {
        if (feat.length < 6 && feat.indexOf(p) < 0) feat.push(p);
      });
    }
    $('gt-featured').innerHTML = feat.slice(0, 8).map(function (p) { return cardHtml(p, cats); }).join('');

    // kategoriler
    var cnt = countByCat(prods);
    $('gt-cat-list').innerHTML = cats.map(function (c) {
      var n = cnt[c.id] || 0;
      return '<a class="gt-cat-row' + (n ? '' : ' is-empty') + '" href="urunler.html?kategori=' + encodeURIComponent(c.id) + '">' +
        '<span class="gt-cat-main"><strong>' + esc(c.name) + '</strong>' + (n ? '<span class="gt-cat-desc">' + esc(c.description) + '</span>' : '') + '</span>' +
        '<span class="gt-cat-meta">' + (n ? n + ' ürün' : 'Yakında – mağazamıza danışın') + '</span></a>';
    }).join('');

    // kampanyalar
    var camps = list('campaigns').filter(function (c) { return c.active; });
    $('gt-home-campaigns').innerHTML = camps.length ? camps.slice(0, 3).map(function (c) {
      return '<article class="gt-camp-card"><div class="gt-camp-media"><img src="' + esc(c.image) + '" alt="' + esc(c.title) + '" loading="lazy"></div>' +
        '<div class="gt-camp-body"><span class="gt-badge gt-badge-highlight">' + esc(dateRange(c.startDate, c.endDate)) + '</span>' +
        '<h3>' + esc(c.title) + '</h3><p>' + esc(c.description) + '</p>' +
        '<a class="gt-card-link" href="kampanyalar.html#' + esc(c.id) + '">Kampanyayı Gör</a></div></article>';
    }).join('') : '<p class="gt-empty">Şu an aktif kampanya bulunmuyor. Güncel fırsatlar için mağazamıza danışın.</p>';

    // duyurular
    $('gt-home-ann').innerHTML = list('announcements').sort(byDateDesc).slice(0, 5).map(annListRow).join('');

    // sayılarla önizleme
    var st = resolvedStats();
    $('gt-home-counters').innerHTML = countersHtml(st.counters);
    renderCharts($('gt-home-charts'), st.charts.slice(0, 2));
  }

  /* ---------- ÜRÜNLER ---------- */
  function renderProducts() {
    var root = $('gt-products'); if (!root) return;
    var cats = list('categories'), prods = list('products');
    var st = { q: GT.util.qs('q') || '', kategori: GT.util.qs('kategori') || '', grup: GT.util.qs('grup') || '', sirala: GT.util.qs('sirala') || 'onerilen' };
    var catById = {}; cats.forEach(function (c) { catById[c.id] = c; });
    if (!catById[st.kategori]) st.kategori = '';
    if (!GROUPS.some(function (g) { return g[0] === st.grup; })) st.grup = '';
    if (st.kategori) st.grup = '';
    if (['onerilen', 'fiyat-artan', 'fiyat-azalan', 'isim'].indexOf(st.sirala) < 0) st.sirala = 'onerilen';
    var cnt = countByCat(prods);

    root.innerHTML =
      '<form class="gt-filters" role="search" aria-label="Ürün arama ve filtreleme" novalidate>' +
      '<div class="gt-filter-field gt-filter-search"><label for="f-q">Ürün ara</label>' +
      '<input class="form-control" type="search" id="f-q" name="q" placeholder="Marka, model veya ürün adı" autocomplete="off"></div>' +
      '<div class="gt-filter-field"><label for="f-cat">Kategori</label><select class="form-control" id="f-cat"></select></div>' +
      '<div class="gt-filter-field"><label for="f-sort">Sıralama</label><select class="form-control" id="f-sort">' +
      '<option value="onerilen">Önerilen</option><option value="fiyat-artan">Fiyat: Düşükten yükseğe</option>' +
      '<option value="fiyat-azalan">Fiyat: Yüksekten düşüğe</option><option value="isim">İsim: A-Z</option></select></div></form>' +
      '<div class="gt-groups" role="group" aria-label="Ürün grubu"></div>' +
      '<p class="gt-result-count" id="f-count" role="status" aria-live="polite"></p>' +
      '<div id="f-results"></div>';
    var qEl = $('f-q'), catEl = $('f-cat'), sortEl = $('f-sort'), grpEl = root.querySelector('.gt-groups');
    qEl.value = st.q; sortEl.value = st.sirala;

    function drawGroups() {
      grpEl.innerHTML = [['', 'Tümü']].concat(GROUPS).map(function (g) {
        return '<button type="button" class="gt-chip" data-g="' + g[0] + '" aria-pressed="' + (st.grup === g[0] && !st.kategori ? 'true' : 'false') + '">' + esc(g[1]) + '</button>';
      }).join('');
    }
    function drawCats() {
      var opts = '<option value="">Tüm kategoriler</option>';
      cats.forEach(function (c) {
        if (st.grup && c.group !== st.grup) return;
        opts += '<option value="' + esc(c.id) + '">' + esc(c.name) + ' (' + (cnt[c.id] || 0) + ')</option>';
      });
      catEl.innerHTML = opts; catEl.value = st.kategori;
    }
    function run() {
      var tokens = norm(st.q).split(/\s+/).filter(Boolean);
      var res = prods.filter(function (p) {
        var c = catById[p.categoryId];
        if (st.grup && (!c || c.group !== st.grup)) return false;
        if (st.kategori && p.categoryId !== st.kategori) return false;
        if (tokens.length) {
          var hay = norm([p.name, p.brand, p.model, p.variant, c && c.name].join(' '));
          return tokens.every(function (t) { return hay.indexOf(t) >= 0; });
        }
        return true;
      });
      var hasP = function (p) { return p.price !== null && p.price !== undefined && p.price !== '' && !isNaN(Number(p.price)); };
      res.sort(function (a, b) {
        if (st.sirala === 'isim') return String(a.name).localeCompare(String(b.name), 'tr');
        if (st.sirala === 'fiyat-artan' || st.sirala === 'fiyat-azalan') {
          if (!hasP(a) && !hasP(b)) return 0;
          if (!hasP(a)) return 1; if (!hasP(b)) return -1;
          return st.sirala === 'fiyat-artan' ? a.price - b.price : b.price - a.price;
        }
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.createdAt).localeCompare(String(a.createdAt));
      });
      $('f-count').textContent = res.length ? res.length + ' ürün listeleniyor' : 'Sonuç bulunamadı';
      var box = $('f-results');
      if (res.length) { box.innerHTML = '<div class="gt-grid">' + res.map(function (p) { return cardHtml(p, cats); }).join('') + '</div>'; }
      else {
        var emptyCat = st.kategori && !cnt[st.kategori] && !tokens.length;
        box.innerHTML = '<div class="gt-empty-state"><h2>' + (emptyCat ? 'Bu kategoride şu an listelenen ürün yok' : 'Aramanıza uygun ürün bulunamadı') + '</h2>' +
          '<p>' + (emptyCat ? 'Güncel seçenekler için mağazamıza danışabilirsiniz.' : 'Arama sözcüğünü değiştirmeyi veya filtreleri temizlemeyi deneyin.') + '</p>' +
          '<p><button type="button" class="btn btn-primary btn-outline" id="f-clear">Filtreleri Temizle</button> ' +
          '<a class="btn btn-outline" href="iletisim.html">Mağazaya Sor</a></p></div>';
        $('f-clear').addEventListener('click', function () {
          st.q = ''; st.kategori = ''; st.grup = ''; st.sirala = 'onerilen'; qEl.value = ''; sortEl.value = 'onerilen';
          drawGroups(); drawCats(); run(); qEl.focus();
        });
      }
      var p = [];
      if (st.q) p.push('q=' + encodeURIComponent(st.q));
      if (st.kategori) p.push('kategori=' + encodeURIComponent(st.kategori));
      else if (st.grup) p.push('grup=' + encodeURIComponent(st.grup));
      if (st.sirala !== 'onerilen') p.push('sirala=' + st.sirala);
      replaceUrl(p.join('&'));
    }
    drawGroups(); drawCats(); run();
    root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
    qEl.addEventListener('input', function () { st.q = qEl.value; run(); });
    sortEl.addEventListener('change', function () { st.sirala = sortEl.value; run(); });
    catEl.addEventListener('change', function () { st.kategori = catEl.value; if (st.kategori) st.grup = ''; drawGroups(); run(); });
    grpEl.addEventListener('click', function (e) {
      var b = e.target.closest('.gt-chip'); if (!b) return;
      st.grup = b.getAttribute('data-g'); st.kategori = ''; drawGroups(); drawCats(); run();
    });
  }

  /* ---------- ÜRÜN DETAY ---------- */
  function renderProduct() {
    var host = $('gt-product'); if (!host) return;
    var id = GT.util.qs('id'), prods = list('products'), cats = list('categories'), s = settings();
    var p = id ? byId(prods, id) : null;
    if (!p) {
      setMeta('Ürün bulunamadı', 'İstenen ürün bulunamadı.');
      host.innerHTML = '<div class="gt-empty-state"><h2>Ürün bulunamadı</h2><p>Aradığınız ürün kaldırılmış veya bağlantı hatalı olabilir.</p>' +
        '<p><a class="btn btn-primary" href="urunler.html">Tüm Ürünlere Dön</a></p></div>';
      return;
    }
    var cat = byId(cats, p.categoryId), price = fmt.price(p.price), st = STOCK[p.stock] || STOCK.sorunuz;
    setMeta(p.name, (p.description || p.name).slice(0, 160));
    var imgs = [p.image].concat((p.gallery || []).filter(Boolean));
    var thumbs = imgs.length > 1 ? '<ul class="gt-thumbs">' + imgs.map(function (src, i) {
      return '<li><button type="button" data-src="' + esc(src) + '" aria-label="Görsel ' + (i + 1) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '"><img src="' + esc(src) + '" alt="' + esc(p.name) + ' – görsel ' + (i + 1) + '"></button></li>';
    }).join('') + '</ul>' : '';
    var specs = (p.specs || []).length ? '<table class="gt-specs"><caption class="sr-only">Teknik özellikler</caption><tbody>' + p.specs.map(function (x) {
      return '<tr><th scope="row">' + esc(x.k) + '</th><td>' + esc(x.v) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p>Bu ürün için kayıtlı teknik özellik bulunmuyor.</p>';
    var hours = (s.hours || []).map(function (x) { return '<li><strong>' + esc(x.days) + ':</strong> ' + esc(x.time) + '</li>'; }).join('');

    host.innerHTML =
      '<nav aria-label="Konum" class="gt-breadcrumb"><ol><li><a href="index.html">Ana Sayfa</a></li><li><a href="urunler.html">Ürünlerimiz</a></li>' +
      (cat ? '<li><a href="urunler.html?kategori=' + encodeURIComponent(cat.id) + '">' + esc(cat.name) + '</a></li>' : '') +
      '<li aria-current="page">' + esc(p.name) + '</li></ol></nav>' +
      '<div class="row gt-product-top"><div class="col-md-6"><div class="gt-gallery"><div class="gt-gallery-main"><img id="gt-main-img" src="' + esc(p.image) + '" alt="' + esc(p.name) + '"></div>' + thumbs + '</div></div>' +
      '<div class="col-md-6 gt-product-info"><span class="gt-card-brand">' + esc(p.brand) + '</span>' +
      '<h2 class="gt-product-title">' + esc(p.name) + '</h2>' +
      '<p class="gt-product-model">Model: ' + esc(p.model) + (p.variant ? ' · ' + esc(p.variant) : '') + '</p>' +
      '<div class="gt-product-price' + (price ? '' : ' is-note') + '">' + esc(fmt.productPrice(p)) +
      (p.oldPrice ? ' <s class="gt-old-price">' + esc(fmt.price(p.oldPrice)) + '</s>' : '') + '</div>' +
      '<p><span class="gt-badge gt-badge-' + st[1] + '">' + st[0] + ' (demo)</span></p>' +
      '<p class="gt-product-short">' + esc(p.description) + '</p>' +
      '<div class="gt-product-actions"><a class="btn btn-primary" href="iletisim.html?konu=' + encodeURIComponent(p.name) + '">Mağazaya Sor</a>' +
      '<a class="btn btn-outline" href="' + esc(telHref(s.phone)) + '">Ara: ' + esc(s.phone || '') + '</a></div></div></div>' +
      '<div class="gt-tabs-wrap"><div class="fh5co-tabs"><ul class="fh5co-tab-nav" role="tablist">' +
      '<li class="active"><a href="#aciklama" data-tab="1">Açıklama</a></li>' +
      '<li><a href="#ozellikler" data-tab="2">Teknik Özellikler</a></li>' +
      '<li><a href="#magaza" data-tab="3">Mağaza Bilgisi</a></li></ul>' +
      '<div class="fh5co-tab-content-wrap">' +
      '<div class="fh5co-tab-content tab-content active" data-tab-content="1"><h3>Ürün açıklaması</h3>' + paragraphs(p.description) +
      '<p class="gt-note">Ayrıntılı teknik özellikler için mağazamıza danışın.</p></div>' +
      '<div class="fh5co-tab-content tab-content" data-tab-content="2"><h3>Teknik özellikler</h3>' + specs +
      '<p class="gt-note">Ayrıntılı teknik özellikler için mağazamıza danışın.</p></div>' +
      '<div class="fh5co-tab-content tab-content" data-tab-content="3"><h3>Mağaza bilgisi</h3>' +
      '<p>' + esc(s.address || '') + '</p><ul class="gt-plain-list"><li><strong>Telefon:</strong> <a href="' + esc(telHref(s.phone)) + '">' + esc(s.phone || '') + '</a></li>' + hours + '</ul>' +
      '<p>Stok ve fiyat bilgisi mağaza koşullarına göre değişebilir; stok durumu bu sitede örnek (demo) olarak gösterilmektedir.</p>' +
      '<p><a class="btn btn-outline" href="iletisim.html">İletişim Sayfası</a></p></div>' +
      '</div></div></div>';

    // galeri
    var mainImg = $('gt-main-img');
    all('.gt-thumbs button', host).forEach(function (b) {
      b.addEventListener('click', function () {
        mainImg.src = b.getAttribute('data-src');
        all('.gt-thumbs button', host).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    // sekme erişilebilirliği (template main.js sınıfları yönetir)
    all('.fh5co-tab-nav a', host).forEach(function (a) {
      a.addEventListener('click', function () {
        all('.fh5co-tab-nav a', host).forEach(function (x) { x.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
      });
    });
    all('.fh5co-tab-nav li.active a', host).forEach(function (a) { a.setAttribute('aria-current', 'true'); });

    // benzer ürünler
    var rel = prods.filter(function (x) { return x.categoryId === p.categoryId && x.id !== p.id; }).slice(0, 4);
    var rs = $('gt-related');
    if (rs) {
      if (rel.length) $('gt-related-grid').innerHTML = rel.map(function (x) { return cardHtml(x, cats); }).join('');
      else rs.hidden = true;
    }
  }

  /* ---------- DUYURULAR ---------- */
  function renderAnnouncements() {
    var host = $('gt-ann-list'); if (!host) return;
    var items = list('announcements').sort(byDateDesc);
    host.innerHTML = items.length ? items.map(function (a) {
      var url = 'duyurular.html?id=' + encodeURIComponent(a.id), atts = a.attachments || [];
      return '<article class="gt-ann-card">' +
        (a.image ? '<a class="gt-ann-img" href="' + url + '" data-ann="' + esc(a.id) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(a.image) + '" alt="' + esc(a.title) + '" loading="lazy"></a>' : '') +
        '<div class="gt-ann-body"><time class="gt-ann-date" datetime="' + esc(a.date) + '">' + esc(fmt.date(a.date)) + '</time>' +
        '<h2><a href="' + url + '" data-ann="' + esc(a.id) + '">' + esc(a.title) + '</a></h2><p>' + esc(a.summary) + '</p>' +
        (atts.length ? '<span class="gt-ann-attach"><i class="icon-paper-clip" aria-hidden="true"></i> ' +
          atts.map(function (x) { return (ATT[x.type] || ATT.pdf)[0] + ' eki'; }).join(', ') + '</span> ' : '') +
        '<a class="gt-card-link" href="' + url + '" data-ann="' + esc(a.id) + '">Duyuruyu Oku</a></div></article>';
    }).join('') : '<p class="gt-empty">Henüz duyuru bulunmuyor.</p>';
    annDeepLink = true;
    var id = GT.util.qs('id');
    if (id) w.addEventListener('load', function () { openAnnouncement(id, null); });
  }

  /* ---------- KAMPANYALAR ---------- */
  function renderCampaigns() {
    var act = $('gt-camp-active'), pas = $('gt-camp-passive'); if (!act) return;
    var camps = list('campaigns'), prods = list('products'), cats = list('categories');
    function one(c, passive) {
      var ps = (c.productIds || []).map(function (id) { return byId(prods, id); }).filter(Boolean);
      return '<article class="gt-campaign' + (passive ? ' is-passive' : '') + '" id="' + esc(c.id) + '">' +
        '<div class="row"><div class="col-md-4"><div class="gt-camp-media"><img src="' + esc(c.image) + '" alt="' + esc(c.title) + '" loading="lazy"></div></div>' +
        '<div class="col-md-8"><p class="gt-camp-dates"><span class="gt-badge ' + (passive ? 'gt-badge-muted' : 'gt-badge-highlight') + '">' +
        (passive ? 'Sona erdi · ' : '') + esc(dateRange(c.startDate, c.endDate)) + '</span></p>' +
        '<h3>' + esc(c.title) + '</h3><p>' + esc(c.description) + '</p></div></div>' +
        (ps.length ? '<h4 class="gt-sub-title">Kampanyaya dahil ürünler</h4><div class="gt-grid">' + ps.map(function (p) { return cardHtml(p, cats); }).join('') + '</div>' : '') +
        '</article>';
    }
    var a = camps.filter(function (c) { return c.active; }), p = camps.filter(function (c) { return !c.active; });
    act.innerHTML = a.length ? a.map(function (c) { return one(c, false); }).join('') :
      '<p class="gt-empty">Şu an aktif kampanya bulunmuyor. Güncel fırsatlar için mağazamıza danışın.</p>';
    if (p.length) pas.innerHTML = '<div class="gt-section-head gt-head-left"><h2>Sona eren kampanyalar</h2></div>' + p.map(function (c) { return one(c, true); }).join('');
    else pas.hidden = true;
    // bağlantıyla gelinen kampanyaya kaydır (içerik sonradan çizildiği için)
    if (w.location.hash.length > 1) {
      w.addEventListener('load', function () {
        var t = d.getElementById(decodeURIComponent(w.location.hash.slice(1)));
        if (t) t.scrollIntoView();
      });
    }
  }

  /* ---------- SAYILARLA ---------- */
  function renderStats() {
    var c = $('gt-stats-counters'), g = $('gt-stats-charts'); if (!c) return;
    var st = resolvedStats();
    c.innerHTML = countersHtml(st.counters);
    renderCharts(g, st.charts);
    var n = $('gt-stats-note');
    if (n) {
      var autos = st.charts.filter(function (x) { return x.source && x.source !== 'manual'; }).map(function (x) { return '“' + x.title + '”'; });
      n.innerHTML = '<strong>Veri notu:</strong> “Örnek veri” etiketli sayaç ve grafikler demo amaçlıdır; gerçek işletme verisi değildir. ' +
        (autos.length ? esc(autos.join(', ')) + ' güncel ürün kataloğundan otomatik hesaplanır.' : '');
    }
  }

  /* ---------- BİRİMLER ---------- */
  function renderUnits() {
    var cats = list('categories');
    all('[data-cats]').forEach(function (ul) {
      ul.innerHTML = ul.getAttribute('data-cats').split(',').map(function (id) {
        var c = byId(cats, id.trim()); if (!c) return '';
        return '<li><a href="urunler.html?kategori=' + encodeURIComponent(c.id) + '">' + esc(c.name) + '</a></li>';
      }).join('');
    });
  }

  /* ---------- İLETİŞİM ---------- */
  function renderContact() {
    var s = settings();
    var info = $('gt-contact-info');
    if (info) {
      info.innerHTML = '<dl class="gt-contact-list"><dt>Adres</dt><dd>' + esc(s.address || '') + '</dd>' +
        '<dt>Telefon</dt><dd><a href="' + esc(telHref(s.phone)) + '">' + esc(s.phone || '') + '</a></dd>' +
        '<dt>E-posta</dt><dd><a href="mailto:' + esc(s.email || '') + '">' + esc(s.email || '') + '</a></dd>' +
        '<dt>Çalışma saatleri</dt><dd>' + (s.hours || []).map(function (x) { return esc(x.days) + ': <strong>' + esc(x.time) + '</strong>'; }).join('<br>') + '</dd></dl>' +
        (s.demo ? '<p class="gt-note">Adres, telefon ve e-posta bilgileri örnek (demo) değerlerdir.</p>' : '');
    }
    var map = $('gt-map');
    if (map) {
      map.innerHTML = '<iframe title="' + esc((s.siteName || 'Güven Teknoloji') + ' konumu – Google Haritalar') + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" ' +
        'src="https://maps.google.com/maps?q=' + encodeURIComponent(s.mapQuery || s.address || '') + '&z=14&output=embed"></iframe>';
    }
    var form = $('gt-msg-form'); if (!form) return;
    var cs = s.csEmail || s.email || '';
    all('.gt-cs-email').forEach(function (e) { e.textContent = cs; });
    var konu = GT.util.qs('konu');
    if (konu) { $('m-title').value = konu.slice(0, 120); $('m-type').value = 'Bilgi'; }

    var RULES = {
      'm-name': function (v) { return v.length >= 3 ? '' : 'Ad Soyad en az 3 karakter olmalıdır.'; },
      'm-email': function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Geçerli bir e-posta adresi girin (örn. ad@ornek.com).'; },
      'm-type': function (v) { return ['Şikayet', 'Öneri', 'Bilgi'].indexOf(v) >= 0 ? '' : 'Lütfen konu türünü seçin.'; },
      'm-title': function (v) { return v.length >= 5 ? '' : 'Başlık en az 5 karakter olmalıdır.'; },
      'm-msg': function (v) { return v.length >= 20 ? '' : 'Mesaj en az 20 karakter olmalıdır (şu an ' + v.length + ').'; }
    };
    function check(id) {
      var el = $(id), err = $(id + '-err'), msg = RULES[id](el.value.trim());
      err.textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      el.parentNode.classList.toggle('has-error', !!msg);
      return !msg;
    }
    Object.keys(RULES).forEach(function (id) {
      $(id).addEventListener('blur', function () { check(id); });
      $(id).addEventListener('input', function () { if ($(id).getAttribute('aria-invalid') === 'true') check(id); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(RULES).forEach(function (id) { if (!check(id) && !first) first = id; });
      if (first) { $(first).focus(); return; }
      var rec = {
        id: GT.store.uid('msg'), date: localIso(), createdAt: localIso(), read: false, name: $('m-name').value.trim(), email: $('m-email').value.trim(),
        type: $('m-type').value, title: $('m-title').value.trim(), message: $('m-msg').value.trim(), to: cs, status: 'yeni'
      };
      var arr = GT.store.get('messages'); if (!Array.isArray(arr)) arr = [];
      arr.push(rec); GT.store.set('messages', arr);
      var body = 'Ad Soyad: ' + rec.name + '\r\nE-posta: ' + rec.email + '\r\nKonu türü: ' + rec.type + '\r\n\r\n' + rec.message;
      $('gt-msg-summary').innerHTML = '<dl class="gt-summary"><dt>Konu türü</dt><dd>' + esc(rec.type) + '</dd><dt>Başlık</dt><dd>' + esc(rec.title) + '</dd>' +
        '<dt>Gönderen</dt><dd>' + esc(rec.name) + ' (' + esc(rec.email) + ')</dd><dt>Alıcı</dt><dd>Müşteri ilişkileri temsilcisi – ' + esc(cs) + '</dd>' +
        '<dt>Kayıt no</dt><dd>' + esc(rec.id) + '</dd></dl>';
      $('gt-msg-mailto').setAttribute('href', 'mailto:' + cs + '?subject=' + encodeURIComponent('[' + rec.type + '] ' + rec.title) + '&body=' + encodeURIComponent(body));
      form.reset(); form.hidden = true;
      var ok = $('gt-msg-success'); ok.hidden = false; $('gt-msg-success-title').focus();
    });
    $('gt-msg-again').addEventListener('click', function () {
      $('gt-msg-success').hidden = true; form.hidden = false;
      Object.keys(RULES).forEach(function (id) { $(id + '-err').textContent = ''; $(id).setAttribute('aria-invalid', 'false'); $(id).parentNode.classList.remove('has-error'); });
      $('m-name').focus();
    });
  }

  /* ---------- başlatma ---------- */
  GT.app = { heroFit: heroFit, cardHtml: cardHtml, openAnnouncement: openAnnouncement, renderCharts: renderCharts };
  var PAGES = { home: renderHome, products: renderProducts, product: renderProduct, announcements: renderAnnouncements,
    campaigns: renderCampaigns, stats: renderStats, contact: renderContact, units: renderUnits };
  var page = d.body.getAttribute('data-page');
  if (PAGES[page]) PAGES[page]();
  if (page === 'home' || page === 'announcements') { ensureModal(); bindAnnouncementClicks(); }
  if (page !== 'contact') renderCta();
  // Waypoints, ilk ekranda zaten görünen .animate-box ve sayaçları tetiklemez (kaydırma olmadan içerik gizli kalır): load sonrası elle göster
  w.addEventListener('load', function () {
    setTimeout(function () {
      var vh = w.innerHeight || 800;
      all('.animate-box').forEach(function (el) {
        if (el.classList.contains('animated-fast') || el.getBoundingClientRect().top >= vh * 0.85) return;
        el.classList.add(el.getAttribute('data-animate-effect') === 'fadeIn' ? 'fadeIn' : 'fadeInUp', 'animated-fast');
      });
      var c = $('fh5co-counter');
      if (c && w.jQuery && !c.classList.contains('animated') && c.getBoundingClientRect().top < vh * 0.9) {
        c.classList.add('animated');
        setTimeout(function () { w.jQuery('.js-counter').countTo({ formatter: function (v, o) { return v.toFixed(o.decimals); } }); }, 400);
      }
    }, 400);
  });
  // main.js'in eklediği mobil menü düğmesi: erişilebilir ad + # olmayan href
  w.addEventListener('load', function () {
    var t = d.querySelector('.js-fh5co-nav-toggle');
    if (t) { t.setAttribute('href', '#fh5co-offcanvas'); t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Menüyü aç veya kapat'); }
  });
})(window, document);
