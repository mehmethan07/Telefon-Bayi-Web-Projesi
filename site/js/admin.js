/* Güven Teknoloji – yönetim paneli (demo, sunucusuz; veri GT.store üzerinden LocalStorage'a yazılır).
 * Hash yönlendirme: #dashboard #urunler #kategoriler #duyurular #kampanyalar #slider #istatistikler #mesajlar #ayarlar */
(function (w, d) {
  'use strict';
  var GT = w.GT, esc = GT.util.esc, store = GT.store;
  var MSG_KEY = 'gt_v1_messages';
  var LS_LIMIT = 5 * 1024 * 1024; // ~5 MB (yaklaşık kota tahmini)
  var FILE_LIMIT = 1.5 * 1024 * 1024;

  /* =============== yardımcılar =============== */
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function get(k) { return store.get(k); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var t = new Date(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
  function slug(s) {
    var m = { 'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'Ö': 'o', 'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u' };
    return String(s || '').replace(/[çÇğĞıİöÖşŞüÜ]/g, function (c) { return m[c]; }).toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  }
  function uniqueId(base, list) {
    base = base || 'kayit';
    var ids = list.map(function (x) { return x.id; });
    if (ids.indexOf(base) === -1) return base;
    var id; do { id = base + '-' + store.uid('x').slice(2, 8); } while (ids.indexOf(id) !== -1);
    return id;
  }
  function imgSrc(p) {
    if (!p) return '';
    return /^(data:|https?:|\/\/|\/)/i.test(p) ? p : '../' + p;
  }
  function isData(p) { return /^data:/i.test(p || ''); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function num(v) { return Number(String(v).replace(',', '.')); }
  function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }
  function isUrl(s) { return /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}$/i.test(s); }
  function download(name, text, mime) {
    var b = new Blob([text], { type: mime || 'application/json' }), a = d.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; d.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function fmtDate(s) { return s ? GT.fmt.date(s) : '–'; }
  function campState(c) {
    var t = today();
    if (!c.active) return ['Pasif', 'is-off'];
    if (c.endDate && c.endDate < t) return ['Süresi doldu', 'is-off'];
    if (c.startDate && c.startDate > t) return ['Yaklaşan', 'is-new'];
    return ['Aktif', 'is-ok'];
  }
  function isCampActive(c) { return campState(c)[0] === 'Aktif'; }
  var STOCK = { stokta: 'Stokta', sinirli: 'Sınırlı stok', sorunuz: 'Stok için sorunuz' };
  var GROUP = { telefon: 'Telefon', aksesuar: 'Aksesuar', teknoloji: 'Teknoloji' };
  var TYPE = { bar: 'Çubuk', donut: 'Halka', line: 'Çizgi' };

  /* ---- mesajlar (ziyaretçi formu yazar; panel yalnızca okur / durum günceller) ---- */
  function getMsgs() {
    try { var a = JSON.parse(w.localStorage.getItem(MSG_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function setMsgs(a) {
    try { w.localStorage.setItem(MSG_KEY, JSON.stringify(a)); return true; }
    catch (e) { toast('Mesaj listesi kaydedilemedi (depolama).', 'error'); return false; }
  }
  function updateBadge() {
    var n = getMsgs().filter(function (m) { return !m.read; }).length, b = $('#adm-msg-badge');
    if (!b) return;
    b.textContent = n; b.hidden = !n;
    b.setAttribute('aria-label', n + ' okunmamış mesaj');
  }

  /* ---- bildirim ---- */
  function toast(msg, type, ms) {
    var box = $('#adm-toasts'), el = d.createElement('div');
    type = type || 'success';
    el.className = 'adm-toast is-' + type;
    if (type === 'error') el.setAttribute('role', 'alert');
    el.innerHTML = '<div class="adm-toast-msg">' + esc(msg) + '</div><button type="button" aria-label="Bildirimi kapat">&times;</button>';
    box.appendChild(el);
    function rm() { if (el.parentNode) el.parentNode.removeChild(el); }
    el.querySelector('button').addEventListener('click', rm);
    setTimeout(rm, ms || (type === 'error' || type === 'warning' ? 8000 : 4500));
  }
  function save(key, val) {
    if (store.set(key, val)) return true;
    toast('Kaydedilemedi: tarayıcı depolama kotası doldu. Büyük görselleri/ekleri silin veya Genel Ayarlar bölümünden veriyi dışa aktarıp sıfırlayın.', 'error');
    return false;
  }

  /* ---- form alanı üreticileri ---- */
  function fg(label, name, control, o) {
    o = o || {};
    return '<div class="form-group' + (o.full ? ' is-full' : '') + '" data-f="' + name + '">' +
      (label ? '<label class="control-label" for="f-' + name + '">' + esc(label) + (o.req ? ' <span class="adm-req" aria-hidden="true">*</span><span class="sr-only"> (zorunlu)</span>' : '') + '</label>' : '') +
      control + (o.help ? '<span class="adm-help" id="h-' + name + '">' + esc(o.help) + '</span>' : '') +
      '<span class="help-block adm-err" id="e-' + name + '" role="alert" hidden></span></div>';
  }
  function inp(name, val, attrs) {
    return '<input class="form-control" id="f-' + name + '" name="' + name + '" value="' + esc(val == null ? '' : val) + '" ' + (attrs || '') + '>';
  }
  function txt(name, val, rows) {
    return '<textarea class="form-control" id="f-' + name + '" name="' + name + '" rows="' + (rows || 4) + '">' + esc(val == null ? '' : val) + '</textarea>';
  }
  function sel(name, opts, cur, attrs) {
    return '<select class="form-control" id="f-' + name + '" name="' + name + '" ' + (attrs || '') + '>' +
      opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function chk(name, label, on, attrs) {
    return '<div class="checkbox adm-switch"><label><input type="checkbox" id="f-' + name + '" name="' + name + '"' + (on ? ' checked' : '') + ' ' + (attrs || '') + '> ' + esc(label) + '</label></div>';
  }
  // görsel alanı: gizli input (değer) + dosya + yol metni
  function imgField(name, val, label, extra) {
    return '<div class="form-group is-full" data-f="' + name + '"><label class="control-label" for="f-' + name + '">' + esc(label || 'Görsel') + '</label>' +
      '<div class="adm-img" data-imgfield><img class="adm-img-prev" src="' + esc(imgSrc(val)) + '" alt="Seçili görselin önizlemesi"' + (val ? '' : ' hidden') + '>' +
      '<div class="adm-img-ctl"><input type="file" class="form-control" id="f-' + name + '" accept="image/*" aria-describedby="h-' + name + '">' +
      '<input type="hidden" name="' + name + '" value="' + esc(val || '') + '">' +
      '<input type="text" class="form-control" data-imgpath aria-label="Görsel yolu (isteğe bağlı), örn. images/urunler/ornek.jpg" placeholder="veya mevcut yol: images/urunler/ornek.jpg" value="' + esc(isData(val) ? '' : (val || '')) + '">' +
      '<span class="adm-help" id="h-' + name + '" data-imgstat>' + (isData(val) ? 'Yüklenen görsel kullanılıyor.' : 'Dosya seçin (en fazla 800 px, JPEG olarak küçültülür) ya da site köküne göre yol yazın.') + '</span>' +
      (extra || '') + '</div></div><span class="help-block adm-err" id="e-' + name + '" role="alert" hidden></span></div>';
  }
  function setImg(wrap, value, status) {
    var hid = $('input[type=hidden]', wrap), path = $('[data-imgpath]', wrap), prev = $('.adm-img-prev', wrap);
    hid.value = value || '';
    path.value = isData(value) ? '' : (value || '');
    if (value) { prev.src = imgSrc(value); prev.hidden = false; } else { prev.removeAttribute('src'); prev.hidden = true; }
    var st = $('[data-imgstat]', wrap);
    if (st && status) st.textContent = status;
  }
  function readImage(file) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type)) return rej(new Error('Yalnızca görsel dosyası seçin.'));
      var fr = new FileReader();
      fr.onerror = function () { rej(new Error('Dosya okunamadı.')); };
      fr.onload = function () {
        if (file.type === 'image/svg+xml') {
          return file.size > 300 * 1024 ? rej(new Error('SVG dosyası en fazla 300 KB olabilir.')) : res(fr.result);
        }
        var img = new Image();
        img.onerror = function () { rej(new Error('Görsel açılamadı.')); };
        img.onload = function () {
          var s = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight)), c = d.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.85));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function readDataUrl(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader(); fr.onerror = function () { rej(new Error('Dosya okunamadı.')); };
      fr.onload = function () { res(fr.result); }; fr.readAsDataURL(file);
    });
  }

  /* ---- doğrulama hataları ---- */
  function clearErrs(root) {
    $$('.has-error', root).forEach(function (g) { g.classList.remove('has-error'); });
    $$('.adm-err', root).forEach(function (e) { e.hidden = true; e.textContent = ''; });
    $$('[aria-invalid]', root).forEach(function (c) { c.removeAttribute('aria-invalid'); });
  }
  function applyErrs(root, errs) {
    clearErrs(root);
    var first = null;
    errs.forEach(function (e) {
      var g = $('[data-f="' + e[0] + '"]', root); if (!g) return;
      g.classList.add('has-error');
      var m = $('.adm-err', g); if (m) { m.textContent = e[1]; m.hidden = false; }
      var c = $('input:not([type=hidden]),select,textarea', g);
      if (c) { c.setAttribute('aria-invalid', 'true'); if (m) c.setAttribute('aria-describedby', m.id); }
      if (!first && c) first = c;
    });
    if (first) first.focus();
    return !errs.length;
  }

  /* ---- modal ---- */
  var cur = null, lastFocus = null;
  function openForm(o) {
    cur = o; lastFocus = d.activeElement;
    $('#adm-modal-title').textContent = o.title;
    $('#adm-modal-body').innerHTML = o.body;
    $('#adm-modal-ok').textContent = o.okText || 'Kaydet';
    $('#adm-modal-ok').hidden = !!o.noSubmit;
    $('#adm-modal-cancel').textContent = o.cancelText || 'Vazgeç';
    $('#adm-modal .modal-dialog').className = 'modal-dialog' + (o.size === 'sm' ? '' : ' modal-lg');
    w.jQuery('#adm-modal').modal('show');
    if (o.onOpen) o.onOpen($('#adm-modal-body'));
  }
  function closeForm() { w.jQuery('#adm-modal').modal('hide'); }
  var confirmCb = null;
  function confirmBox(o) {
    $('#adm-confirm-title').textContent = o.title;
    $('#adm-confirm-body').innerHTML = o.body;
    var ok = $('#adm-confirm-ok');
    ok.textContent = o.okText || 'Sil';
    ok.className = 'btn ' + (o.okClass || 'btn-danger');
    confirmCb = o.onOk; lastFocus = d.activeElement;
    w.jQuery('#adm-confirm').modal('show');
  }

  /* ---- yinelenen satırlar (özellik, çalışma saati, grafik verisi) ---- */
  var RM = '<button type="button" class="btn btn-outline btn-sm" data-rm-row aria-label="Satırı sil">&times;</button>';
  var rowTpl = {
    spec: function (k, v) {
      return '<div class="adm-row"><input class="form-control" data-c="k" aria-label="Özellik adı" placeholder="Özellik (örn. Renk)" value="' + esc(k || '') + '">' +
        '<input class="form-control" data-c="v" aria-label="Özellik değeri" placeholder="Değer (örn. Siyah)" value="' + esc(v || '') + '">' + RM + '</div>';
    },
    hour: function (a, b) {
      return '<div class="adm-row"><input class="form-control" data-c="days" aria-label="Günler" placeholder="Günler (örn. Pazartesi – Cumartesi)" value="' + esc(a || '') + '">' +
        '<input class="form-control" data-c="time" aria-label="Saat aralığı" placeholder="Saat (örn. 09:30 – 20:00)" value="' + esc(b || '') + '">' + RM + '</div>';
    },
    chart: function (l, v) {
      return '<div class="adm-row"><input class="form-control" data-c="l" aria-label="Etiket" placeholder="Etiket" value="' + esc(l == null ? '' : l) + '">' +
        '<input class="form-control" data-c="v" type="number" step="any" aria-label="Değer" placeholder="Değer" value="' + esc(v == null ? '' : v) + '">' + RM + '</div>';
    }
  };
  function rowsOf(root, name) {
    return $$('[data-rows="' + name + '"] .adm-row', root).map(function (r) {
      var o = {}; $$('[data-c]', r).forEach(function (i) { o[i.getAttribute('data-c')] = i.value.trim(); }); o.el = r; return o;
    });
  }

  /* =============== yönlendirme =============== */
  var views = {}, ORDER = ['dashboard', 'urunler', 'kategoriler', 'duyurular', 'kampanyalar', 'slider', 'istatistikler', 'mesajlar', 'ayarlar'];
  var curRoute = null;
  function route() {
    var r = (w.location.hash || '').replace('#', '');
    if (ORDER.indexOf(r) === -1) { if (r) { w.location.replace('#dashboard'); return; } r = 'dashboard'; }
    curRoute = r;
    var v = views[r], el = $('#adm-content');
    $('#adm-title').textContent = v.title;
    d.title = v.title + ' – Yönetim Paneli – Güven Teknoloji';
    $$('#adm-nav a').forEach(function (a) {
      var on = a.getAttribute('data-route') === r;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    v.render(el);
    updateBadge();
    closeSidebar();
    $('#adm-title').focus({ preventScroll: true });
    w.scrollTo(0, 0);
  }
  function rerender() { var y = w.pageYOffset; views[curRoute].render($('#adm-content')); updateBadge(); w.scrollTo(0, y); }

  /* ---- kenar çubuğu (mobil) ---- */
  function openSidebar() {
    $('#adm-sidebar').classList.add('is-open'); $('#adm-backdrop').classList.add('is-open');
    $('#adm-menu-btn').setAttribute('aria-expanded', 'true');
    var a = $('#adm-nav a.is-active') || $('#adm-nav a'); if (a) a.focus();
  }
  function closeSidebar(focusBtn) {
    var sb = $('#adm-sidebar'), was = sb.classList.contains('is-open');
    sb.classList.remove('is-open'); $('#adm-backdrop').classList.remove('is-open');
    $('#adm-menu-btn').setAttribute('aria-expanded', 'false');
    if (was && focusBtn) $('#adm-menu-btn').focus();
  }

  /* =============== ortak bileşenler =============== */
  function tableWrap(inner, label) { return '<div class="adm-table-wrap" tabindex="0" role="region" aria-label="' + esc(label) + '">' + inner + '</div>'; }
  function thumb(src, wide) { return src ? '<img class="adm-thumb' + (wide ? ' is-wide' : '') + '" src="' + esc(imgSrc(src)) + '" alt="" loading="lazy">' : '<span class="adm-thumb"></span>'; }
  function btn(act, id, label, cls, extra) {
    return '<button type="button" class="btn btn-sm ' + (cls || 'btn-outline') + '" data-act="' + act + '" data-id="' + esc(id) + '"' + (extra || '') + '>' + label + '</button>';
  }
  function actionsCell(id, name) {
    return '<td class="adm-actions">' + btn('edit', id, 'Düzenle<span class="sr-only"> ' + esc(name) + '</span>') +
      btn('del', id, 'Sil<span class="sr-only"> ' + esc(name) + '</span>', 'btn-danger') + '</td>';
  }
  function head(title, addLabel, extra) {
    return '<div class="adm-card-head"><h2>' + esc(title) + '</h2><div>' + (extra || '') +
      (addLabel ? '<button type="button" class="btn btn-primary" data-act="add">+ ' + esc(addLabel) + '</button>' : '') + '</div></div>';
  }
  function removeRef(list, id) { return list.filter(function (x) { return x.id !== id; }); }

  /* =============== KONTROL PANELİ =============== */
  views.dashboard = {
    title: 'Kontrol paneli',
    render: function (el) {
      var prods = get('products'), cats = get('categories'), anns = get('announcements'), camps = get('campaigns'), sls = get('sliders');
      var unread = getMsgs().filter(function (m) { return !m.read; }).length;
      var kp = [['Toplam ürün', prods.length], ['Toplam kategori', cats.length], ['Toplam duyuru', anns.length],
        ['Aktif kampanya', camps.filter(isCampActive).length], ['Aktif slider', sls.filter(function (s) { return s.active; }).length],
        ['Okunmamış mesaj', unread]];
      var recentP = prods.map(function (p, i) { return [p, i]; }).sort(function (a, b) {
        return (b[0].createdAt || '').localeCompare(a[0].createdAt || '') || b[1] - a[1];
      }).slice(0, 5).map(function (x) { return x[0]; });
      var recentA = anns.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).slice(0, 5);
      var h = '<div class="adm-kpis">' + kp.map(function (k, i) {
        return '<div class="adm-kpi' + (i === 5 && unread ? ' is-alert' : '') + '"><strong>' + k[1] + '</strong><span>' + k[0] + '</span></div>';
      }).join('') + '</div>';
      h += '<div class="row"><div class="col-md-6"><section class="adm-card"><h2>Son eklenen ürünler</h2>' +
        (recentP.length ? '<ul class="adm-mini-list">' + recentP.map(function (p) {
          return '<li>' + thumb(p.image) + '<div class="adm-mini-txt"><strong>' + esc(p.name) + '</strong><small>' + esc(p.brand) + ' · ' + fmtDate(p.createdAt) + '</small></div></li>';
        }).join('') + '</ul>' : '<p class="adm-empty">Henüz ürün yok.</p>') + '</section></div>';
      h += '<div class="col-md-6"><section class="adm-card"><h2>Son duyurular</h2>' +
        (recentA.length ? '<ul class="adm-mini-list">' + recentA.map(function (a) {
          return '<li>' + thumb(a.image, true) + '<div class="adm-mini-txt"><strong>' + esc(a.title) + '</strong><small>' + fmtDate(a.date) + '</small></div></li>';
        }).join('') + '</ul>' : '<p class="adm-empty">Henüz duyuru yok.</p>') + '</section></div></div>';
      h += '<section class="adm-card adm-charts"><h2>Grafikler</h2><div class="row"><div class="col-md-6" id="dc1"></div><div class="col-md-6" id="dc2"></div><div class="col-md-12" id="dc3"></div></div></section>';
      el.innerHTML = h;
      var st = GT.stats.resolve(get('stats'), prods, cats), ch = st.charts || [];
      function find(fn) { for (var i = 0; i < ch.length; i++) if (fn(ch[i])) return ch[i]; return null; }
      var c1 = find(function (c) { return c.source === 'auto-category'; }), c2 = find(function (c) { return c.source === 'auto-brand'; }),
        c3 = find(function (c) { return c.id === 'ch-ziyaretci'; }) || find(function (c) { return c.type === 'line'; });
      [[c1, 'dc1'], [c2, 'dc2'], [c3, 'dc3']].forEach(function (x) {
        if (x[0]) GT.charts.render($('#' + x[1]), x[0]); else $('#' + x[1]).innerHTML = '';
      });
    }
  };

  /* =============== ÜRÜNLER =============== */
  var pFilter = { q: '', cat: '' };
  function productRows() {
    var cats = get('categories'), q = pFilter.q.toLowerCase();
    var list = get('products').filter(function (p) {
      if (pFilter.cat && p.categoryId !== pFilter.cat) return false;
      return !q || (p.name + ' ' + p.brand + ' ' + (p.model || '')).toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) return '<tr><td colspan="7" class="adm-empty">Kayıt bulunamadı.</td></tr>';
    return list.map(function (p) {
      var c = byId(cats, p.categoryId);
      return '<tr><td>' + thumb(p.image) + '</td><td class="adm-name"><strong>' + esc(p.name) + '</strong><small>' + esc(p.brand) + (p.variant ? ' · ' + esc(p.variant) : '') + '</small></td>' +
        '<td>' + esc(c ? c.name : '(kategori yok)') + '</td><td>' + esc(GT.fmt.productPrice(p)) + '</td>' +
        '<td><span class="adm-pill ' + (p.stock === 'stokta' ? 'is-ok' : p.stock === 'sinirli' ? 'is-warn' : '') + '">' + esc(STOCK[p.stock] || p.stock) + '</span></td>' +
        '<td>' + (p.featured ? '<span class="adm-pill is-new">Öne çıkan</span>' : '–') + '</td>' + actionsCell(p.id, p.name) + '</tr>';
    }).join('');
  }
  views.urunler = {
    title: 'Ürünler',
    render: function (el) {
      var cats = get('categories');
      el.innerHTML = '<section class="adm-card">' + head('Ürün listesi', 'Yeni ürün') +
        '<div class="adm-toolbar"><div class="form-group"><label for="p-q">Ara</label><input type="search" class="form-control" id="p-q" placeholder="Ad, marka veya model" value="' + esc(pFilter.q) + '"></div>' +
        '<div class="form-group"><label for="f-p-cat">Kategori</label>' + sel('p-cat', [['', 'Tüm kategoriler']].concat(cats.map(function (c) { return [c.id, c.name]; })), pFilter.cat).replace(' name="p-cat"', '') + '</div></div>' +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col"><span class="sr-only">Görsel</span></th><th scope="col">Ürün</th><th scope="col">Kategori</th><th scope="col">Fiyat</th><th scope="col">Stok</th><th scope="col">Öne çıkan</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody id="p-rows">' + productRows() + '</tbody></table>', 'Ürün tablosu') + '</section>';
    },
    input: function (e) {
      if (e.target.id === 'p-q') pFilter.q = e.target.value;
      else if (e.target.id === 'f-p-cat') pFilter.cat = e.target.value; else return;
      $('#p-rows').innerHTML = productRows();
    },
    actions: {
      add: function () { productForm(null); },
      edit: function (id) { productForm(id); },
      del: function (id) {
        var p = byId(get('products'), id); if (!p) return;
        confirmBox({
          title: 'Ürünü sil', body: '<p><strong>' + esc(p.name) + '</strong> ürünü silinecek. Bu işlem geri alınamaz.</p><p class="adm-lead">Ürün kampanyalardan çıkarılır; bağlı olduğu slider pasif yapılır.</p>',
          onOk: function () {
            var sls = get('sliders'), camps = get('campaigns'), deact = 0;
            sls.forEach(function (s) { if (s.productId === id) { s.productId = ''; if (s.active) deact++; s.active = false; } });
            camps.forEach(function (c) { c.productIds = (c.productIds || []).filter(function (x) { return x !== id; }); });
            if (!save('products', removeRef(get('products'), id))) return false;
            save('sliders', sls); save('campaigns', camps);
            toast('Ürün silindi.' + (deact ? ' Bağlı ' + deact + ' slider pasif yapıldı.' : '')); rerender();
          }
        });
      }
    }
  };
  function productForm(id) {
    var cats = get('categories'), edit = id ? byId(get('products'), id) : null;
    var p = edit || { name: '', brand: '', model: '', categoryId: '', variant: '', price: null, priceNote: '', image: '', description: '', specs: [], stock: 'stokta', featured: false };
    var body = '<div class="adm-formgrid">' +
      fg('Ürün adı', 'name', inp('name', p.name, 'maxlength="140"'), { req: true, full: true }) +
      fg('Marka', 'brand', inp('brand', p.brand, 'maxlength="60"'), { req: true }) +
      fg('Model', 'model', inp('model', p.model, 'maxlength="80"')) +
      fg('Kategori', 'categoryId', sel('categoryId', [['', 'Seçin…']].concat(cats.map(function (c) { return [c.id, c.name]; })), p.categoryId), { req: true }) +
      fg('Varyant', 'variant', inp('variant', p.variant, 'maxlength="80" placeholder="örn. 256 GB, Siyah"')) +
      fg('Fiyat (TL)', 'price', inp('price', p.price == null ? '' : p.price, 'inputmode="decimal"'), { help: 'Boş bırakılırsa "Mağazadan fiyat alınız" gösterilir.' }) +
      fg('Fiyat notu', 'priceNote', inp('priceNote', p.priceNote, 'maxlength="100"')) +
      fg('Stok durumu', 'stock', sel('stock', [['stokta', 'Stokta'], ['sinirli', 'Sınırlı stok'], ['sorunuz', 'Stok için sorunuz']], p.stock), { req: true }) +
      '<div class="form-group" data-f="featured"><label class="control-label">Vitrin</label>' + chk('featured', 'Öne çıkan ürün', p.featured) + '</div>' +
      imgField('image', p.image, 'Görsel') +
      fg('Açıklama', 'description', txt('description', p.description, 4), { full: true }) +
      '<div class="is-full"><fieldset><legend>Teknik özellikler</legend><div class="adm-rows" data-rows="spec">' +
      (p.specs || []).map(function (s) { return rowTpl.spec(s.k, s.v); }).join('') + '</div>' +
      '<div class="form-group" data-f="specs" style="margin:0"><button type="button" class="btn btn-outline btn-sm" data-add-row="spec">+ Özellik ekle</button><span class="help-block adm-err" id="e-specs" role="alert" hidden></span></div></fieldset></div></div>';
    openForm({
      title: edit ? 'Ürünü düzenle' : 'Yeni ürün', body: body,
      onSubmit: function (root) {
        var f = formVals(root), errs = [];
        if (!f.name.trim()) errs.push(['name', 'Ürün adı zorunludur.']);
        if (!f.brand.trim()) errs.push(['brand', 'Marka zorunludur.']);
        if (!f.categoryId) errs.push(['categoryId', 'Bir kategori seçin.']);
        var price = null, raw = f.price.trim();
        if (raw !== '') { price = num(raw); if (isNaN(price) || price < 0) { errs.push(['price', 'Fiyat 0 veya daha büyük bir sayı olmalıdır.']); price = null; } }
        if (!f.image) errs.push(['image', 'Bir görsel yükleyin veya görsel yolu girin.']);
        var specs = [];
        rowsOf(root, 'spec').forEach(function (r) {
          r.el.classList.remove('is-error');
          if (!r.k && !r.v) return;
          if (!r.k) { r.el.classList.add('is-error'); errs.push(['specs', 'Değeri olan her özelliğin bir adı olmalıdır.']); return; }
          specs.push({ k: r.k, v: r.v });
        });
        if (!applyErrs(root, errs)) return false;
        var list = get('products');
        var o = edit ? byId(list, edit.id) : { id: uniqueId(slug(f.name) || 'urun', list), oldPrice: null, gallery: [], createdAt: today() };
        o.name = f.name.trim(); o.brand = f.brand.trim(); o.model = f.model.trim(); o.categoryId = f.categoryId;
        o.variant = f.variant.trim(); o.price = price;
        o.priceNote = price === null ? (f.priceNote.trim() || 'Mağazadan fiyat alınız') : f.priceNote.trim();
        o.image = f.image; o.description = f.description.trim(); o.specs = specs; o.stock = f.stock; o.featured = !!f.featured;
        if (!edit) list.push(o);
        if (!save('products', list)) return false;
        toast(edit ? 'Ürün güncellendi.' : 'Ürün eklendi.'); rerender(); return true;
      }
    });
  }
  // modal / form içindeki alanları nesneye topla (name'e göre)
  function formVals(root) {
    var o = {};
    $$('[name]', root).forEach(function (e) {
      if (e.type === 'checkbox') o[e.name] = e.checked; else if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.value;
    });
    return o;
  }

  /* =============== KATEGORİLER =============== */
  views.kategoriler = {
    title: 'Kategoriler',
    render: function (el) {
      var cats = get('categories'), prods = get('products');
      el.innerHTML = '<section class="adm-card">' + head('Kategori listesi', 'Yeni kategori') +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col"><span class="sr-only">Görsel</span></th><th scope="col">Ad</th><th scope="col">Kod</th><th scope="col">Grup</th><th scope="col">Ürün</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          (cats.length ? cats.map(function (c) {
            var n = prods.filter(function (p) { return p.categoryId === c.id; }).length;
            return '<tr><td>' + thumb(c.image, true) + '</td><td class="adm-name"><strong>' + esc(c.name) + '</strong><small>' + esc(c.description || '') + '</small></td><td><code>' + esc(c.id) + '</code></td><td>' + esc(GROUP[c.group] || c.group) + '</td><td>' + n + '</td>' + actionsCell(c.id, c.name) + '</tr>';
          }).join('') : '<tr><td colspan="6" class="adm-empty">Kategori yok.</td></tr>') + '</tbody></table>', 'Kategori tablosu') + '</section>';
    },
    actions: {
      add: function () { categoryForm(null); },
      edit: function (id) { categoryForm(id); },
      del: function (id) {
        var cats = get('categories'), c = byId(cats, id); if (!c) return;
        var n = get('products').filter(function (p) { return p.categoryId === id; });
        if (!n.length) {
          return confirmBox({ title: 'Kategoriyi sil', body: '<p><strong>' + esc(c.name) + '</strong> kategorisi silinecek. Bu işlem geri alınamaz.</p>',
            onOk: function () { if (!save('categories', removeRef(cats, id))) return false; toast('Kategori silindi.'); rerender(); } });
        }
        var others = cats.filter(function (x) { return x.id !== id; });
        confirmBox({
          title: 'Kategori silinemez', okText: others.length ? 'Ürünleri taşı ve sil' : 'Tamam', okClass: 'btn-primary',
          body: '<div class="adm-note is-warn" role="alert"><strong>' + esc(c.name) + '</strong> kategorisinde <strong>' + n.length + '</strong> ürün var; ürünü olan kategori doğrudan silinemez.</div>' +
            (others.length ? '<div class="form-group"><label for="f-reassign">Ürünleri şu kategoriye taşı ve kategoriyi sil:</label>' + sel('reassign', others.map(function (x) { return [x.id, x.name]; }), others[0].id).replace(' name="reassign"', '') + '</div>' : '<p>Önce başka bir kategori ekleyin.</p>'),
          onOk: function () {
            if (!others.length) return;
            var to = $('#f-reassign').value, prods = get('products');
            prods.forEach(function (p) { if (p.categoryId === id) p.categoryId = to; });
            if (!save('products', prods)) return false;
            if (!save('categories', removeRef(cats, id))) return false;
            toast(n.length + ' ürün taşındı, kategori silindi.'); rerender();
          }
        });
      }
    }
  };
  function categoryForm(id) {
    var edit = id ? byId(get('categories'), id) : null;
    var c = edit || { name: '', id: '', group: 'telefon', description: '', image: '' };
    var body = '<div class="adm-formgrid">' +
      fg('Kategori adı', 'name', inp('name', c.name, 'maxlength="80"'), { req: true }) +
      fg('Kod (adres için)', 'id', inp('id', c.id, edit ? 'readonly' : 'maxlength="60"'), { req: true, help: edit ? 'Kod, ürün bağlantıları bozulmasın diye değiştirilemez.' : 'Küçük harf, rakam ve tire. Boş bırakırsanız addan üretilir.' }) +
      fg('Grup', 'group', sel('group', [['telefon', 'Telefon'], ['aksesuar', 'Aksesuar'], ['teknoloji', 'Teknoloji']], c.group), { req: true }) +
      fg('Açıklama', 'description', txt('description', c.description, 3), { full: true }) +
      imgField('image', c.image, 'Görsel (isteğe bağlı)') + '</div>';
    openForm({
      title: edit ? 'Kategoriyi düzenle' : 'Yeni kategori', body: body,
      onOpen: function (root) {
        if (edit) return;
        var idf = $('#f-id', root), touched = false;
        idf.addEventListener('input', function () { touched = true; });
        $('#f-name', root).addEventListener('input', function (e) { if (!touched) idf.value = slug(e.target.value); });
      },
      onSubmit: function (root) {
        var f = formVals(root), errs = [], list = get('categories');
        if (!f.name.trim()) errs.push(['name', 'Kategori adı zorunludur.']);
        var nid = edit ? edit.id : (f.id.trim() || slug(f.name));
        if (!edit) {
          if (!nid) errs.push(['id', 'Kod üretilemedi; elle girin.']);
          else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nid)) errs.push(['id', 'Kod yalnızca küçük harf, rakam ve tire içerebilir.']);
          else if (byId(list, nid)) errs.push(['id', 'Bu kod başka bir kategoride kullanılıyor.']);
        }
        if (!applyErrs(root, errs)) return false;
        var o = edit ? byId(list, edit.id) : { id: nid };
        o.name = f.name.trim(); o.group = f.group; o.description = f.description.trim(); o.image = f.image || o.image || 'images/brand/mark.svg';
        if (!edit) list.push(o);
        if (!save('categories', list)) return false;
        toast(edit ? 'Kategori güncellendi.' : 'Kategori eklendi.'); rerender(); return true;
      }
    });
  }

  /* =============== DUYURULAR =============== */
  views.duyurular = {
    title: 'Duyurular',
    render: function (el) {
      var list = get('announcements').map(function (a, i) { return [a, i]; }).sort(function (a, b) {
        return (b[0].date || '').localeCompare(a[0].date || '') || b[1] - a[1];
      }).map(function (x) { return x[0]; });
      el.innerHTML = '<section class="adm-card">' + head('Duyuru listesi (en yeni üstte)', 'Yeni duyuru') +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col"><span class="sr-only">Görsel</span></th><th scope="col">Başlık</th><th scope="col">Tarih</th><th scope="col">Ekler</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          (list.length ? list.map(function (a) {
            return '<tr><td>' + thumb(a.image, true) + '</td><td class="adm-name"><strong>' + esc(a.title) + '</strong><small>' + esc(a.summary || '') + '</small></td><td>' + fmtDate(a.date) + '</td><td>' + ((a.attachments || []).length || '–') + '</td>' + actionsCell(a.id, a.title) + '</tr>';
          }).join('') : '<tr><td colspan="5" class="adm-empty">Duyuru yok.</td></tr>') + '</tbody></table>', 'Duyuru tablosu') + '</section>';
    },
    actions: {
      add: function () { announcementForm(null); },
      edit: function (id) { announcementForm(id); },
      del: function (id) {
        var a = byId(get('announcements'), id); if (!a) return;
        confirmBox({ title: 'Duyuruyu sil', body: '<p><strong>' + esc(a.title) + '</strong> duyurusu ve ekleri silinecek. Bu işlem geri alınamaz.</p>',
          onOk: function () { if (!save('announcements', removeRef(get('announcements'), id))) return false; toast('Duyuru silindi.'); rerender(); } });
      }
    }
  };
  var ATT_LABEL = { pdf: 'PDF', word: 'Word', image: 'Resim' };
  function attType(f) {
    var n = f.name.toLowerCase();
    if (/\.pdf$/.test(n) || f.type === 'application/pdf') return 'pdf';
    if (/\.docx?$/.test(n)) return 'word';
    if (/^image\//.test(f.type) || /\.(jpe?g|png|gif|webp)$/.test(n)) return 'image';
    return null;
  }
  function announcementForm(id) {
    var edit = id ? byId(get('announcements'), id) : null;
    var a = edit || { title: '', date: today(), summary: '', content: '', image: '', attachments: [] };
    var atts = (a.attachments || []).map(function (x) { return { type: x.type, name: x.name, url: x.url }; });
    var body = '<div class="adm-formgrid">' +
      fg('Başlık', 'title', inp('title', a.title, 'maxlength="140"'), { req: true, full: true }) +
      fg('Tarih', 'date', inp('date', a.date, 'type="date"'), { req: true }) +
      '<div></div>' +
      fg('Özet', 'summary', txt('summary', a.summary, 2), { req: true, full: true }) +
      fg('İçerik', 'content', txt('content', a.content, 6), { req: true, full: true }) +
      imgField('image', a.image, 'Görsel (isteğe bağlı)') +
      '<div class="is-full"><fieldset><legend>Ekler (PDF, Word, resim)</legend>' +
      '<div class="form-group" data-f="attfile" style="margin-bottom:8px"><label class="control-label" for="f-attfile">Dosya ekle</label><input type="file" class="form-control" id="f-attfile" multiple accept=".pdf,.doc,.docx,image/*" aria-describedby="h-attfile">' +
      '<span class="adm-help" id="h-attfile">En fazla 1,5 MB dosyaların içeriği saklanır; daha büyük dosyalarda yalnızca ad kaydedilir (demo).</span></div>' +
      '<ul class="adm-att-list" id="att-list" aria-live="polite"></ul></fieldset></div></div>';
    function drawAtts(root) {
      $('#att-list', root).innerHTML = atts.length ? atts.map(function (x, i) {
        return '<li><span class="adm-pill">' + ATT_LABEL[x.type] + '</span><span class="adm-att-name">' + esc(x.name) + (x.url ? '' : ' <em>(içerik saklanmadı)</em>') + '</span>' +
          '<button type="button" class="btn btn-outline btn-sm" data-att-rm="' + i + '" aria-label="' + esc(x.name) + ' ekini kaldır">Kaldır</button></li>';
      }).join('') : '<li class="adm-help">Ek yok.</li>';
    }
    openForm({
      title: edit ? 'Duyuruyu düzenle' : 'Yeni duyuru', body: body,
      onOpen: function (root) {
        drawAtts(root);
        $('#att-list', root).addEventListener('click', function (e) {
          var b = e.target.closest('[data-att-rm]'); if (!b) return;
          atts.splice(+b.getAttribute('data-att-rm'), 1); drawAtts(root); $('#f-attfile', root).focus();
        });
        $('#f-attfile', root).addEventListener('change', function (e) {
          var inpt = e.target, files = Array.prototype.slice.call(inpt.files);
          files.reduce(function (pr, f) {
            return pr.then(function () {
              var t = attType(f);
              if (!t) { toast('"' + f.name + '" desteklenmiyor (yalnızca PDF, Word ve resim).', 'error'); return; }
              if (f.size > FILE_LIMIT) {
                atts.push({ type: t, name: f.name, url: '' });
                toast('"' + f.name + '" 1,5 MB üzerinde: demo: dosya içeriği saklanmadı (yalnızca ad kaydedildi).', 'warning');
                return;
              }
              return readDataUrl(f).then(function (u) { atts.push({ type: t, name: f.name, url: u }); }, function (er) { toast(er.message, 'error'); });
            });
          }, Promise.resolve()).then(function () { drawAtts(root); inpt.value = ''; });
        });
      },
      onSubmit: function (root) {
        var f = formVals(root), errs = [];
        if (!f.title.trim()) errs.push(['title', 'Başlık zorunludur.']);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) errs.push(['date', 'Geçerli bir tarih seçin.']);
        if (!f.summary.trim()) errs.push(['summary', 'Özet zorunludur.']);
        if (!f.content.trim()) errs.push(['content', 'İçerik zorunludur.']);
        if (!applyErrs(root, errs)) return false;
        var list = get('announcements');
        var o = edit ? byId(list, edit.id) : { id: uniqueId('an-' + (slug(f.title).slice(0, 30) || 'duyuru'), list) };
        o.title = f.title.trim(); o.date = f.date; o.summary = f.summary.trim(); o.content = f.content.trim();
        o.image = f.image || o.image || 'images/brand/mark.svg'; o.attachments = atts;
        if (!edit) list.push(o);
        if (!save('announcements', list)) return false;
        toast(edit ? 'Duyuru güncellendi.' : 'Duyuru eklendi.'); rerender(); return true;
      }
    });
  }

  /* =============== KAMPANYALAR =============== */
  views.kampanyalar = {
    title: 'Kampanyalar',
    render: function (el) {
      var list = get('campaigns');
      el.innerHTML = '<section class="adm-card">' + head('Kampanya listesi', 'Yeni kampanya') +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col"><span class="sr-only">Görsel</span></th><th scope="col">Kampanya</th><th scope="col">Tarih aralığı</th><th scope="col">Durum</th><th scope="col">Ürün</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          (list.length ? list.map(function (c) {
            var s = campState(c);
            return '<tr><td>' + thumb(c.image, true) + '</td><td class="adm-name"><strong>' + esc(c.title) + '</strong></td><td>' + fmtDate(c.startDate) + ' – ' + fmtDate(c.endDate) + '</td><td><span class="adm-pill ' + s[1] + '">' + s[0] + '</span></td><td>' + (c.productIds || []).length + '</td>' + actionsCell(c.id, c.title) + '</tr>';
          }).join('') : '<tr><td colspan="6" class="adm-empty">Kampanya yok.</td></tr>') + '</tbody></table>', 'Kampanya tablosu') + '</section>';
    },
    actions: {
      add: function () { campaignForm(null); },
      edit: function (id) { campaignForm(id); },
      del: function (id) {
        var c = byId(get('campaigns'), id); if (!c) return;
        confirmBox({ title: 'Kampanyayı sil', body: '<p><strong>' + esc(c.title) + '</strong> kampanyası silinecek. Bu işlem geri alınamaz.</p>',
          onOk: function () { if (!save('campaigns', removeRef(get('campaigns'), id))) return false; toast('Kampanya silindi.'); rerender(); } });
      }
    }
  };
  function campaignForm(id) {
    var edit = id ? byId(get('campaigns'), id) : null, prods = get('products');
    var c = edit || { title: '', description: '', image: '', startDate: today(), endDate: '', active: true, productIds: [] };
    var body = '<div class="adm-formgrid">' +
      fg('Kampanya başlığı', 'title', inp('title', c.title, 'maxlength="140"'), { req: true, full: true }) +
      fg('Açıklama', 'description', txt('description', c.description, 3), { req: true, full: true }) +
      fg('Başlangıç tarihi', 'startDate', inp('startDate', c.startDate, 'type="date"'), { req: true }) +
      fg('Bitiş tarihi', 'endDate', inp('endDate', c.endDate, 'type="date"'), { req: true }) +
      '<div class="form-group is-full" data-f="active">' + chk('active', 'Kampanya aktif (sitede gösterilir)', c.active) + '</div>' +
      imgField('image', c.image, 'Görsel (boşsa ilk ürünün görseli kullanılır)') +
      '<div class="form-group is-full" data-f="productIds"><label class="control-label" id="l-prods">İlgili ürünler</label>' +
      '<div class="adm-checklist" role="group" aria-labelledby="l-prods">' + (prods.length ? prods.map(function (p) {
        return '<label><input type="checkbox" name="prod" value="' + esc(p.id) + '"' + ((c.productIds || []).indexOf(p.id) !== -1 ? ' checked' : '') + '> ' + esc(p.name) + '</label>';
      }).join('') : '<em>Ürün yok.</em>') + '</div><span class="help-block adm-err" id="e-productIds" role="alert" hidden></span></div></div>';
    openForm({
      title: edit ? 'Kampanyayı düzenle' : 'Yeni kampanya', body: body,
      onSubmit: function (root) {
        var f = formVals(root), errs = [];
        if (!f.title.trim()) errs.push(['title', 'Başlık zorunludur.']);
        if (!f.description.trim()) errs.push(['description', 'Açıklama zorunludur.']);
        if (!f.startDate) errs.push(['startDate', 'Başlangıç tarihi zorunludur.']);
        if (!f.endDate) errs.push(['endDate', 'Bitiş tarihi zorunludur.']);
        else if (f.startDate && f.endDate < f.startDate) errs.push(['endDate', 'Bitiş tarihi başlangıç tarihinden önce olamaz.']);
        if (!applyErrs(root, errs)) return false;
        var ids = $$('input[name=prod]:checked', root).map(function (x) { return x.value; });
        var list = get('campaigns');
        var o = edit ? byId(list, edit.id) : { id: uniqueId('kp-' + (slug(f.title).slice(0, 30) || 'kampanya'), list) };
        var first = ids.length ? byId(prods, ids[0]) : null;
        o.title = f.title.trim(); o.description = f.description.trim(); o.startDate = f.startDate; o.endDate = f.endDate;
        o.active = !!f.active; o.productIds = ids;
        o.image = f.image || o.image || (first && first.image) || 'images/brand/mark.svg';
        if (!edit) list.push(o);
        if (!save('campaigns', list)) return false;
        toast(edit ? 'Kampanya güncellendi.' : 'Kampanya eklendi.'); rerender(); return true;
      }
    });
  }

  /* =============== SLIDER =============== */
  function sortedSliders() {
    return get('sliders').map(function (s, i) { return [s, i]; }).sort(function (a, b) { return (a[0].order || 0) - (b[0].order || 0) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  }
  function activeCount() { return get('sliders').filter(function (s) { return s.active; }).length; }
  views.slider = {
    title: 'Slider',
    render: function (el) {
      var list = sortedSliders(), prods = get('products');
      var warn = activeCount() < 3 ? '<div class="adm-note is-warn" role="alert"><strong>Uyarı:</strong> Ana sayfa slider\'ında en az 3 aktif öğe bulunmalıdır (ödev isteri). Şu an ' + activeCount() + ' aktif öğe var.</div>' : '';
      el.innerHTML = '<section class="adm-card">' + head('Slider öğeleri', 'Yeni slider') + warn +
        '<p class="adm-lead">Sıra, ana sayfadaki gösterim sırasıdır. Yukarı/aşağı düğmeleriyle değiştirin.</p>' +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col">Sıra</th><th scope="col"><span class="sr-only">Görsel</span></th><th scope="col">Başlık</th><th scope="col">Bağlı ürün</th><th scope="col">Aktif</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          (list.length ? list.map(function (s, i) {
            var p = byId(prods, s.productId);
            return '<tr><td style="white-space:nowrap">' + (i + 1) + ' ' +
              btn('up', s.id, '&uarr;<span class="sr-only"> ' + esc(s.title) + ' yukarı taşı</span>', 'btn-outline', i === 0 ? ' disabled' : '') +
              btn('down', s.id, '&darr;<span class="sr-only"> ' + esc(s.title) + ' aşağı taşı</span>', 'btn-outline', i === list.length - 1 ? ' disabled' : '') + '</td>' +
              '<td>' + thumb(s.image, true) + '</td><td class="adm-name"><strong>' + esc(s.title) + '</strong><small>' + esc(s.subtitle || '') + '</small></td>' +
              '<td>' + (p ? esc(p.name) : '<span class="adm-pill is-warn">Ürün seçilmemiş</span>') + '</td>' +
              '<td><label class="adm-switch"><input type="checkbox" data-act="toggle" data-id="' + esc(s.id) + '"' + (s.active ? ' checked' : '') + '> <span class="sr-only">' + esc(s.title) + ' aktif</span><span aria-hidden="true">' + (s.active ? 'Aktif' : 'Pasif') + '</span></label></td>' +
              actionsCell(s.id, s.title) + '</tr>';
          }).join('') : '<tr><td colspan="6" class="adm-empty">Slider öğesi yok.</td></tr>') + '</tbody></table>', 'Slider tablosu') + '</section>';
    },
    change: function (e) {
      var t = e.target; if (t.getAttribute('data-act') !== 'toggle') return;
      var list = get('sliders'), s = byId(list, t.getAttribute('data-id')); if (!s) return;
      s.active = t.checked;
      if (!save('sliders', list)) { t.checked = !t.checked; return; }
      toast('Slider ' + (s.active ? 'aktif' : 'pasif') + ' yapıldı.');
      if (activeCount() < 3) toast('Uyarı: en az 3 aktif slider gerekir (şu an ' + activeCount() + ').', 'warning');
      var id = s.id; rerender(); var n = $('[data-act=toggle][data-id="' + id + '"]'); if (n) n.focus();
    },
    actions: {
      add: function () { sliderForm(null); },
      edit: function (id) { sliderForm(id); },
      up: function (id) { moveSlider(id, -1); },
      down: function (id) { moveSlider(id, 1); },
      del: function (id) {
        var s = byId(get('sliders'), id); if (!s) return;
        confirmBox({ title: 'Slider öğesini sil', body: '<p><strong>' + esc(s.title) + '</strong> slider öğesi silinecek.' + (activeCount() - (s.active ? 1 : 0) < 3 ? ' <br><strong>Uyarı:</strong> silindikten sonra 3\'ten az aktif slider kalacak.' : '') + '</p>',
          onOk: function () {
            var rest = removeRef(sortedSliders(), id); rest.forEach(function (x, i) { x.order = i + 1; });
            if (!save('sliders', rest)) return false; toast('Slider öğesi silindi.'); rerender();
          } });
      }
    }
  };
  function moveSlider(id, dir) {
    var list = sortedSliders(), i = -1;
    list.forEach(function (s, k) { if (s.id === id) i = k; });
    var j = i + dir; if (i < 0 || j < 0 || j >= list.length) return;
    var t = list[i]; list[i] = list[j]; list[j] = t;
    list.forEach(function (s, k) { s.order = k + 1; });
    if (!save('sliders', list)) return;
    rerender();
    var b = $('[data-act=' + (dir < 0 ? 'up' : 'down') + '][data-id="' + id + '"]') || $('[data-act=' + (dir < 0 ? 'down' : 'up') + '][data-id="' + id + '"]');
    if (b && !b.disabled) b.focus(); else { b = $('[data-act=edit][data-id="' + id + '"]'); if (b) b.focus(); }
    toast('Sıra güncellendi: ' + (j + 1) + '. sıra.');
  }
  function sliderForm(id) {
    var edit = id ? byId(get('sliders'), id) : null, prods = get('products');
    var s = edit || { title: '', subtitle: '', image: '', productId: '', active: true };
    var body = '<div class="adm-formgrid">' +
      fg('Başlık', 'title', inp('title', s.title, 'maxlength="100"'), { req: true }) +
      fg('Alt başlık', 'subtitle', inp('subtitle', s.subtitle, 'maxlength="200"')) +
      fg('Bağlı ürün', 'productId', sel('productId', [['', 'Seçin…']].concat(prods.map(function (p) { return [p.id, p.name]; })), s.productId), { req: true, help: 'Slider tıklandığında bu ürünün detay sayfası açılır.' }) +
      '<div class="form-group" data-f="active"><label class="control-label">Durum</label>' + chk('active', 'Aktif', s.active) + '</div>' +
      imgField('image', s.image, 'Görsel', '<button type="button" class="btn btn-outline btn-sm" data-use-prod style="margin-top:6px">Ürün görselini kullan</button>') + '</div>';
    openForm({
      title: edit ? 'Slider öğesini düzenle' : 'Yeni slider öğesi', body: body,
      onOpen: function (root) {
        $('[data-use-prod]', root).addEventListener('click', function () {
          var p = byId(prods, $('#f-productId', root).value);
          if (!p) return applyErrs(root, [['productId', 'Önce bir ürün seçin.']]);
          setImg($('[data-imgfield]', root), p.image, 'Ürünün görseli kullanılıyor.');
        });
      },
      onSubmit: function (root) {
        var f = formVals(root), errs = [];
        if (!f.title.trim()) errs.push(['title', 'Başlık zorunludur.']);
        if (!f.productId) errs.push(['productId', 'Bağlı ürün seçin.']);
        var img = f.image || (f.productId && (byId(prods, f.productId) || {}).image) || '';
        if (!img) errs.push(['image', 'Görsel yükleyin veya ürün görselini kullanın.']);
        if (!applyErrs(root, errs)) return false;
        var list = get('sliders');
        var o = edit ? byId(list, edit.id) : { id: uniqueId('sl-' + (slug(f.title).slice(0, 30) || 'slider'), list), order: list.reduce(function (m, x) { return Math.max(m, x.order || 0); }, 0) + 1 };
        o.title = f.title.trim(); o.subtitle = f.subtitle.trim(); o.productId = f.productId; o.image = img; o.active = !!f.active;
        if (!edit) list.push(o);
        if (!save('sliders', list)) return false;
        toast(edit ? 'Slider güncellendi.' : 'Slider eklendi.');
        if (list.filter(function (x) { return x.active; }).length < 3) toast('Uyarı: en az 3 aktif slider gerekir.', 'warning');
        rerender(); return true;
      }
    });
  }

  /* =============== İSTATİSTİKLER =============== */
  views.istatistikler = {
    title: 'İstatistikler',
    render: function (el) {
      var raw = get('stats') || { counters: [], charts: [] };
      var st = GT.stats.resolve(raw, get('products'), get('categories'));
      el.innerHTML = '<section class="adm-card">' + head('Sayaçlar', 'Yeni sayaç', '') +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col">Etiket</th><th scope="col">Değer</th><th scope="col">Tür</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          ((st.counters || []).length ? st.counters.map(function (c) {
            return '<tr><td class="adm-name"><strong>' + esc(c.label) + '</strong></td><td>' + esc(c.value) + esc(c.suffix || '') + '</td><td>' +
              (c.auto ? '<span class="adm-pill is-ok">Otomatik</span>' : c.demo ? '<span class="adm-pill is-warn">Örnek veri</span>' : '<span class="adm-pill">Manuel</span>') + '</td>' +
              '<td class="adm-actions">' + btn('c-edit', c.id, 'Düzenle<span class="sr-only"> ' + esc(c.label) + '</span>') + btn('c-del', c.id, 'Sil<span class="sr-only"> ' + esc(c.label) + '</span>', 'btn-danger') + '</td></tr>';
          }).join('') : '<tr><td colspan="4" class="adm-empty">Sayaç yok.</td></tr>') + '</tbody></table>', 'Sayaç tablosu') + '</section>' +
        '<section class="adm-card">' + head('Grafikler', 'Yeni grafik', '').replace('data-act="add"', 'data-act="ch-add"') +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col">Başlık</th><th scope="col">Tür</th><th scope="col">Veri kaynağı</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          ((st.charts || []).length ? st.charts.map(function (c) {
            return '<tr><td class="adm-name"><strong>' + esc(c.title) + '</strong></td><td>' + esc(TYPE[c.type] || c.type) + '</td><td>' +
              (c.source === 'auto-category' ? '<span class="adm-pill is-ok">Otomatik: kategori</span>' : c.source === 'auto-brand' ? '<span class="adm-pill is-ok">Otomatik: marka</span>' : c.demo ? '<span class="adm-pill is-warn">Örnek veri</span>' : '<span class="adm-pill">Manuel</span>') + '</td>' +
              '<td class="adm-actions">' + btn('ch-edit', c.id, 'Düzenle<span class="sr-only"> ' + esc(c.title) + '</span>') + btn('ch-del', c.id, 'Sil<span class="sr-only"> ' + esc(c.title) + '</span>', 'btn-danger') + '</td></tr>';
          }).join('') : '<tr><td colspan="4" class="adm-empty">Grafik yok.</td></tr>') + '</tbody></table>', 'Grafik tablosu') + '</section>';
    },
    actions: {
      add: function () { counterForm(null); },
      'c-add': function () { counterForm(null); },
      'c-edit': function (id) { counterForm(id); },
      'c-del': function (id) {
        var st = get('stats'), c = byId(st.counters, id); if (!c) return;
        confirmBox({ title: 'Sayacı sil', body: '<p><strong>' + esc(c.label) + '</strong> sayacı silinecek.</p>',
          onOk: function () { st.counters = removeRef(st.counters, id); if (!save('stats', st)) return false; toast('Sayaç silindi.'); rerender(); } });
      },
      'ch-add': function () { chartForm(null); },
      'ch-edit': function (id) { chartForm(id); },
      'ch-del': function (id) {
        var st = get('stats'), c = byId(st.charts, id); if (!c) return;
        confirmBox({ title: 'Grafiği sil', body: '<p><strong>' + esc(c.title) + '</strong> grafiği silinecek.</p>',
          onOk: function () { st.charts = removeRef(st.charts, id); if (!save('stats', st)) return false; toast('Grafik silindi.'); rerender(); } });
      }
    }
  };
  function counterForm(id) {
    var st = get('stats'), edit = id ? byId(st.counters, id) : null;
    var resolved = edit ? byId(GT.stats.resolve(st, get('products'), get('categories')).counters, id) : null;
    var c = edit || { label: '', value: 0, suffix: '', icon: 'icon-box', demo: true };
    var auto = !!c.auto;
    var body = '<div class="adm-formgrid">' +
      fg('Etiket', 'label', inp('label', c.label, 'maxlength="80"'), { req: true }) +
      fg('Değer', 'value', inp('value', auto ? resolved.value : c.value, 'type="number" step="any"' + (auto ? ' readonly' : '')), { req: !auto, help: auto ? 'Bu değer ürün/kategori verisinden otomatik hesaplanır; değiştirilemez.' : '' }) +
      fg('Sonek', 'suffix', inp('suffix', c.suffix, 'maxlength="6" placeholder="örn. %, +"')) +
      fg('Simge sınıfı', 'icon', inp('icon', c.icon, 'maxlength="40"'), { help: 'icomoon sınıf adı (örn. icon-users).' }) +
      '<div class="form-group is-full" data-f="demo">' + chk('demo', 'Örnek (demo) veri – sitede "Örnek veri" olarak etiketlenir', c.demo, auto ? 'disabled' : '') + '</div></div>';
    openForm({
      title: edit ? 'Sayacı düzenle' : 'Yeni sayaç', body: body, size: 'sm',
      onSubmit: function (root) {
        var f = formVals(root), errs = [], v = num(f.value);
        if (!f.label.trim()) errs.push(['label', 'Etiket zorunludur.']);
        if (!auto && (f.value.trim() === '' || isNaN(v))) errs.push(['value', 'Geçerli bir sayı girin.']);
        if (!applyErrs(root, errs)) return false;
        var st2 = get('stats'), o = edit ? byId(st2.counters, edit.id) : { id: uniqueId('ct-' + (slug(f.label).slice(0, 24) || 'sayac'), st2.counters) };
        o.label = f.label.trim(); o.suffix = f.suffix.trim(); o.icon = f.icon.trim() || 'icon-box';
        if (!auto) { o.value = v; o.demo = !!f.demo; }
        if (!edit) st2.counters.push(o);
        if (!save('stats', st2)) return false;
        toast(edit ? 'Sayaç güncellendi.' : 'Sayaç eklendi.'); rerender(); return true;
      }
    });
  }
  function chartForm(id) {
    var st = get('stats'), edit = id ? byId(st.charts, id) : null;
    var resolved = edit ? byId(GT.stats.resolve(st, get('products'), get('categories')).charts, id) : null;
    var c = resolved || { title: '', type: 'bar', description: '', labels: [], values: [], demo: true, source: 'manual' };
    var auto = c.source === 'auto-category' || c.source === 'auto-brand';
    var rows = (c.labels || []).map(function (l, i) { return rowTpl.chart(l, c.values[i]); }).join('');
    var body = '<div class="adm-formgrid">' +
      fg('Başlık', 'title', inp('title', c.title, 'maxlength="120"'), { req: true, full: true }) +
      fg('Grafik türü', 'type', sel('type', [['bar', 'Çubuk (bar)'], ['donut', 'Halka (donut)'], ['line', 'Çizgi (line)']], c.type), { req: true }) +
      '<div></div>' +
      fg('Açıklama', 'description', txt('description', c.description, 2), { full: true }) +
      (auto ? '<div class="is-full"><div class="adm-note">Bu grafiğin verisi ' + (c.source === 'auto-category' ? 'kategorilere göre ürün sayısından' : 'markalara göre ürün sayısından') + ' otomatik hesaplanır; yalnızca başlık, tür ve açıklama düzenlenebilir.</div></div>' :
        '<div class="form-group is-full" data-f="demo">' + chk('demo', 'Örnek (demo) veri – grafikte "Örnek veri" etiketi gösterilir', c.demo) + '</div>' +
        '<div class="is-full"><fieldset><legend>Veri (etiket / değer)</legend><div class="adm-rows" data-rows="chart">' + rows + '</div>' +
        '<div class="form-group" data-f="rows" style="margin:0"><button type="button" class="btn btn-outline btn-sm" data-add-row="chart">+ Satır ekle</button><span class="help-block adm-err" id="e-rows" role="alert" hidden></span></div></fieldset></div>') +
      '<div class="is-full"><h4 style="font-size:14px">Canlı önizleme</h4><div class="adm-preview" id="ch-prev" aria-live="off"></div></div></div>';
    function collect(root) {
      var f = formVals(root), labels = [], values = [], bad = false, rs = auto ? [] : rowsOf(root, 'chart');
      rs.forEach(function (r) {
        if (r.l === '' && r.v === '') return;
        labels.push(r.l); var n = num(r.v); if (r.v === '' || isNaN(n)) bad = true; values.push(isNaN(n) ? 0 : n);
      });
      return { f: f, obj: { title: f.title, type: f.type, description: f.description, demo: auto ? c.demo : !!f.demo, labels: auto ? c.labels : labels, values: auto ? c.values : values, source: c.source }, bad: bad, labels: labels };
    }
    openForm({
      title: edit ? 'Grafiği düzenle' : 'Yeni grafik', body: body,
      onOpen: function (root) { GT.charts.render($('#ch-prev', root), collect(root).obj); },
      onInput: function (root) { GT.charts.render($('#ch-prev', root), collect(root).obj); },
      onSubmit: function (root) {
        var r = collect(root), errs = [], f = r.f;
        if (!f.title.trim()) errs.push(['title', 'Başlık zorunludur.']);
        if (!auto) {
          if (!r.labels.length) errs.push(['rows', 'En az bir veri satırı girin.']);
          else if (r.bad || r.labels.some(function (l) { return !l; })) errs.push(['rows', 'Her satırda etiket ve sayısal değer olmalıdır.']);
          else if (r.labels.length > 12) errs.push(['rows', 'En fazla 12 satır girilebilir.']);
        }
        if (!applyErrs(root, errs)) return false;
        var st2 = get('stats'), o = edit ? byId(st2.charts, edit.id) : { id: uniqueId('ch-' + (slug(f.title).slice(0, 24) || 'grafik'), st2.charts), source: 'manual' };
        o.title = f.title.trim(); o.type = f.type; o.description = f.description.trim();
        if (!auto) { o.labels = r.obj.labels; o.values = r.obj.values; o.demo = !!f.demo; }
        if (!edit) st2.charts.push(o);
        if (!save('stats', st2)) return false;
        toast(edit ? 'Grafik güncellendi.' : 'Grafik eklendi.'); rerender(); return true;
      }
    });
  }

  /* =============== MESAJLAR =============== */
  function msgDate(m) {
    var t = /T(\d{2}:\d{2})/.exec(m.date || '');
    return fmtDate(m.date) + (t ? ' ' + t[1] : '');
  }
  function sortedMsgs() {
    return getMsgs().map(function (m, i) { return [m, i]; }).sort(function (a, b) { return String(b[0].date || '').localeCompare(String(a[0].date || '')) || b[1] - a[1]; }).map(function (x) { return x[0]; });
  }
  views.mesajlar = {
    title: 'Mesajlar',
    render: function (el) {
      var list = sortedMsgs(), cs = (get('settings') || {}).csEmail || '';
      el.innerHTML = '<div class="adm-note"><strong>Simülasyon:</strong> Ziyaretçi sitesindeki iletişim formu gerçek e-posta göndermez (sunucu yoktur). Gönderilen mesajlar, müşteri ilişkileri birimine <strong>' + esc(cs) + '</strong> adresiyle iletilmiş gibi burada listelenir. Mesaj içeriği salt okunurdur.</div>' +
        '<section class="adm-card">' + head('Gelen mesajlar (en yeni üstte)') +
        tableWrap('<table class="adm-table"><thead><tr><th scope="col">Durum</th><th scope="col">Tarih</th><th scope="col">Gönderen</th><th scope="col">Tür</th><th scope="col">Konu</th><th scope="col"><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' +
          (list.length ? list.map(function (m) {
            return '<tr class="' + (m.read ? '' : 'is-unread') + '"><td><span class="adm-pill ' + (m.read ? '' : 'is-new') + '">' + (m.read ? 'Okundu' : 'Yeni') + '</span></td><td>' + esc(msgDate(m)) + '</td>' +
              '<td class="adm-name">' + esc(m.name) + '<small>' + esc(m.email) + '</small></td><td>' + esc(m.type || '–') + '</td><td class="adm-name">' + esc(m.title || '') + '</td>' +
              '<td class="adm-actions">' + btn('view', m.id, 'Görüntüle<span class="sr-only"> ' + esc(m.title || m.name) + '</span>') +
              (m.read ? '' : btn('read', m.id, 'Okundu<span class="sr-only"> işaretle: ' + esc(m.title || m.name) + '</span>')) +
              btn('del', m.id, 'Sil<span class="sr-only"> ' + esc(m.title || m.name) + '</span>', 'btn-danger') + '</td></tr>';
          }).join('') : '<tr><td colspan="6" class="adm-empty">Henüz mesaj yok. Ziyaretçi sitesindeki iletişim formundan gönderilen mesajlar burada görünür.</td></tr>') + '</tbody></table>', 'Mesaj tablosu') + '</section>';
    },
    actions: {
      view: function (id) {
        var m = getMsgs().filter(function (x) { return x.id === id; })[0]; if (!m) return;
        openForm({
          title: 'Mesaj', noSubmit: true, cancelText: 'Kapat',
          body: '<dl class="adm-dl"><dt>Tarih</dt><dd>' + esc(msgDate(m)) + '</dd><dt>Gönderen</dt><dd>' + esc(m.name) + ' &lt;' + esc(m.email) + '&gt;</dd><dt>Tür</dt><dd>' + esc(m.type || '–') + '</dd><dt>Konu</dt><dd>' + esc(m.title || '–') + '</dd><dt>Mesaj</dt><dd><div class="adm-msg-body">' + esc(m.message) + '</div></dd></dl>',
          onSubmit: function () { return true; }
        });
        if (!m.read) { markRead(id, true); }
      },
      read: function (id) { markRead(id); toast('Mesaj okundu olarak işaretlendi.'); },
      del: function (id) {
        confirmBox({ title: 'Mesajı sil', body: '<p>Bu mesaj kalıcı olarak silinecek.</p>',
          onOk: function () { if (!setMsgs(getMsgs().filter(function (m) { return m.id !== id; }))) return false; toast('Mesaj silindi.'); rerender(); } });
      }
    }
  };
  function markRead(id, quiet) {
    var a = getMsgs(); a.forEach(function (m) { if (m.id === id) m.read = true; });
    if (setMsgs(a)) { rerender(); }
  }

  /* =============== GENEL AYARLAR =============== */
  function usage() {
    var chars = 0, s = w.localStorage, i, k;
    try { for (i = 0; i < s.length; i++) { k = s.key(i); if (k && k.indexOf('gt_v1_') === 0) chars += k.length + (s.getItem(k) || '').length; } } catch (e) { /* yoksay */ }
    var bytes = chars * 2; // UTF-16 tahmini
    return { bytes: bytes, pct: Math.min(100, Math.round(bytes / LS_LIMIT * 100)) };
  }
  views.ayarlar = {
    title: 'Genel ayarlar',
    render: function (el) {
      var s = get('settings') || {}, soc = s.social || {}, u = usage();
      var h = '<form class="adm-card adm-form" id="settings-form" novalidate><div class="adm-card-head"><h2>Site ve iletişim bilgileri</h2></div>' +
        '<div class="adm-formgrid">' +
        fg('Site adı', 'siteName', inp('siteName', s.siteName, 'maxlength="80"'), { req: true }) +
        fg('Slogan', 'slogan', inp('slogan', s.slogan, 'maxlength="120"')) +
        fg('Telefon', 'phone', inp('phone', s.phone, 'type="tel" maxlength="30"'), { req: true }) +
        fg('E-posta', 'email', inp('email', s.email, 'type="email"'), { req: true }) +
        fg('Müşteri ilişkileri e-postası', 'csEmail', inp('csEmail', s.csEmail, 'type="email"'), { req: true, help: 'İletişim formu mesajları bu adrese iletilmiş gibi kaydedilir (simülasyon).' }) +
        fg('Harita sorgusu', 'mapQuery', inp('mapQuery', s.mapQuery, 'maxlength="120"'), { help: 'Google Haritalar gömmesinde aranacak adres/yer adı.' }) +
        fg('Adres', 'address', txt('address', s.address, 2), { full: true, req: true }) +
        imgField('logo', s.logo, 'Logo') +
        '<div class="is-full"><fieldset><legend>Çalışma saatleri</legend><div class="adm-rows" data-rows="hour">' + (s.hours || []).map(function (x) { return rowTpl.hour(x.days, x.time); }).join('') + '</div>' +
        '<div class="form-group" data-f="hours" style="margin:0"><button type="button" class="btn btn-outline btn-sm" data-add-row="hour">+ Satır ekle</button><span class="help-block adm-err" id="e-hours" role="alert" hidden></span></div></fieldset></div>' +
        '<div class="is-full"><fieldset><legend>Sosyal medya (tam adres, https://…)</legend><div class="adm-formgrid">' +
        fg('Instagram', 'instagram', inp('instagram', soc.instagram, 'type="url" placeholder="https://"')) +
        fg('Facebook', 'facebook', inp('facebook', soc.facebook, 'type="url" placeholder="https://"')) +
        fg('X', 'x', inp('x', soc.x, 'type="url" placeholder="https://"')) +
        fg('YouTube', 'youtube', inp('youtube', soc.youtube, 'type="url" placeholder="https://"')) + '</div></fieldset></div>' +
        fg('Tasarımcı bilgisi', 'designer', inp('designer', s.designer, 'maxlength="140"'), { full: true, help: 'Sitenin alt bölümünde gösterilir.' }) +
        '</div><button type="submit" class="btn btn-primary">Ayarları kaydet</button></form>';
      h += '<section class="adm-card"><h2>Veri araçları</h2>' +
        '<p class="adm-lead">Veriler yalnızca bu tarayıcıdadır. Yedek almak veya başka tarayıcıya taşımak için kullanın.</p>' +
        '<div class="adm-usage' + (u.pct >= 80 ? ' is-high' : '') + '" role="img" aria-label="Depolama kullanımı yüzde ' + u.pct + '"><span style="width:' + Math.max(1, u.pct) + '%"></span></div>' +
        '<p>LocalStorage kullanımı (tahmini): <strong>' + (u.bytes / 1024).toFixed(0) + ' KB</strong> / ~5 MB (%' + u.pct + ')</p>' +
        (u.pct >= 80 ? '<div class="adm-note is-danger" role="alert">Depolama alanı dolmak üzere. Büyük görselleri/ekleri silin; aksi halde kayıt başarısız olabilir.</div>' : '') +
        '<p><button type="button" class="btn btn-outline" data-act="export">Verileri JSON olarak dışa aktar</button> ' +
        '<label class="btn btn-outline" for="imp-file" style="margin:0">JSON içe aktar</label><input type="file" id="imp-file" accept=".json,application/json" style="position:absolute;left:-9999px"> ' +
        '<button type="button" class="btn btn-danger" data-act="reset">Demo verilerine sıfırla</button></p></section>';
      el.innerHTML = h;
    },
    actions: {
      export: function () {
        download('guven-teknoloji-yedek-' + today() + '.json', JSON.stringify(store.exportAll(), null, 2));
        toast('Yedek dosyası indirildi.');
      },
      reset: function () {
        confirmBox({ title: 'Demo verilerine sıfırla', okText: 'Sıfırla',
          body: '<p><strong>Tüm değişiklikleriniz (ürün, duyuru, ayarlar, gelen mesajlar vb.) silinir</strong> ve demo veriler geri yüklenir. Bu işlem geri alınamaz.</p>',
          onOk: function () { store.reset(); toast('Demo verileri geri yüklendi.'); rerender(); } });
      }
    },
    submit: function (e) {
      e.preventDefault();
      var form = e.target, f = formVals(form), errs = [], hours = [];
      if (!f.siteName.trim()) errs.push(['siteName', 'Site adı zorunludur.']);
      if (!f.phone.trim()) errs.push(['phone', 'Telefon zorunludur.']);
      if (!isEmail(f.email.trim())) errs.push(['email', 'Geçerli bir e-posta adresi girin.']);
      if (!isEmail(f.csEmail.trim())) errs.push(['csEmail', 'Geçerli bir e-posta adresi girin.']);
      if (!f.address.trim()) errs.push(['address', 'Adres zorunludur.']);
      ['instagram', 'facebook', 'x', 'youtube'].forEach(function (k) {
        if (f[k].trim() && !isUrl(f[k].trim())) errs.push([k, 'Geçerli bir adres girin (https://… ile başlamalı).']);
      });
      rowsOf(form, 'hour').forEach(function (r) {
        if (!r.days && !r.time) return;
        if (!r.days || !r.time) { errs.push(['hours', 'Çalışma saati satırlarında hem gün hem saat girilmelidir.']); return; }
        hours.push({ days: r.days, time: r.time });
      });
      if (!applyErrs(form, errs)) { toast('Formda ' + errs.length + ' hata var; işaretli alanları düzeltin.', 'error'); return; }
      var s = get('settings') || {};
      s.siteName = f.siteName.trim(); s.slogan = f.slogan.trim(); s.phone = f.phone.trim(); s.email = f.email.trim(); s.csEmail = f.csEmail.trim();
      s.address = f.address.trim(); s.mapQuery = f.mapQuery.trim(); s.designer = f.designer.trim(); s.logo = f.logo || s.logo || 'images/brand/logo.svg';
      s.hours = hours; s.social = { instagram: f.instagram.trim(), facebook: f.facebook.trim(), x: f.x.trim(), youtube: f.youtube.trim() };
      if (!save('settings', s)) return;
      toast('Ayarlar kaydedildi.'); rerender();
    }
  };
  function importFile(file) {
    var fr = new FileReader();
    fr.onerror = function () { toast('Dosya okunamadı.', 'error'); };
    fr.onload = function () {
      var obj;
      try { obj = JSON.parse(fr.result); } catch (e) { return toast('Geçersiz JSON dosyası.', 'error'); }
      var arrs = ['categories', 'products', 'sliders', 'announcements', 'campaigns'], objs = ['settings', 'stats'], found = 0, bad = null;
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return toast('Dosya beklenen veri biçiminde değil.', 'error');
      arrs.forEach(function (k) { if (obj[k] !== undefined) { found++; if (!Array.isArray(obj[k])) bad = k; } });
      objs.forEach(function (k) { if (obj[k] !== undefined) { found++; if (!obj[k] || typeof obj[k] !== 'object' || Array.isArray(obj[k])) bad = k; } });
      if (!found) return toast('Dosyada tanınan veri bölümü yok.', 'error');
      if (bad) return toast('"' + bad + '" bölümü geçersiz.', 'error');
      confirmBox({ title: 'JSON içe aktar', okText: 'İçe aktar', okClass: 'btn-primary',
        body: '<p><strong>' + esc(file.name) + '</strong> dosyasındaki ' + found + ' bölüm mevcut verilerin üzerine yazılacak. Devam edilsin mi?</p>',
        onOk: function () {
          if (!store.importAll(obj)) { toast('İçe aktarma tamamlanamadı: depolama kotası doldu.', 'error'); rerender(); return; }
          toast('Veriler içe aktarıldı.'); rerender();
        } });
    };
    fr.readAsText(file);
  }

  /* =============== olay bağlama =============== */
  function init() {
    store.get('settings'); // erken hata yakalamak için
    // yönlendirme
    w.addEventListener('hashchange', route);
    $('#adm-logout').addEventListener('click', function () { try { sessionStorage.removeItem('gt_admin'); } catch (e) { /* yoksay */ } w.location.href = 'index.html'; });
    $('#adm-menu-btn').addEventListener('click', function () { $('#adm-sidebar').classList.contains('is-open') ? closeSidebar(true) : openSidebar(); });
    $('#adm-backdrop').addEventListener('click', function () { closeSidebar(true); });
    $('#adm-nav').addEventListener('click', function (e) { if (e.target.closest('a')) closeSidebar(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#adm-sidebar').classList.contains('is-open')) closeSidebar(true); });
    w.addEventListener('resize', function () { if (w.innerWidth >= 992) closeSidebar(); });

    var content = $('#adm-content');
    content.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || b.type === 'checkbox') return;
      var v = views[curRoute], fn = v.actions && v.actions[b.getAttribute('data-act')];
      if (fn) fn(b.getAttribute('data-id'));
    });
    content.addEventListener('input', function (e) { var v = views[curRoute]; if (v.input) v.input(e); });
    content.addEventListener('change', function (e) {
      var v = views[curRoute];
      if (v.input && e.target.tagName === 'SELECT') v.input(e);
      if (v.change) v.change(e);
      if (e.target.id === 'imp-file' && e.target.files[0]) { importFile(e.target.files[0]); e.target.value = ''; }
    });
    content.addEventListener('submit', function (e) { var v = views[curRoute]; if (v.submit && e.target.id === 'settings-form') v.submit(e); });

    // görsel alanı + satır ekle/sil: sayfa ve modal için ortak
    d.addEventListener('change', function (e) {
      var f = e.target; if (f.type !== 'file') return;
      var wrap = f.closest('[data-imgfield]'); if (!wrap || !f.files[0]) return;
      var st = $('[data-imgstat]', wrap); if (st) st.textContent = 'Görsel işleniyor…';
      readImage(f.files[0]).then(function (u) { setImg(wrap, u, 'Yüklenen görsel kullanılıyor (800 px\'e küçültüldü).'); },
        function (er) { toast(er.message, 'error'); if (st) st.textContent = 'Görsel yüklenemedi.'; });
      f.value = '';
    });
    d.addEventListener('input', function (e) {
      var p = e.target.closest && e.target.closest('[data-imgpath]');
      if (p) { var wrap = p.closest('[data-imgfield]'); var hid = $('input[type=hidden]', wrap), prev = $('.adm-img-prev', wrap);
        hid.value = p.value.trim(); if (hid.value) { prev.src = imgSrc(hid.value); prev.hidden = false; } else { prev.hidden = true; } }
      if (cur && cur.onInput && e.target.closest('#adm-modal-body')) cur.onInput($('#adm-modal-body'));
    });
    d.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add-row]'), rm = e.target.closest('[data-rm-row]'), root;
      if (add) {
        var name = add.getAttribute('data-add-row'); root = add.closest('form, #adm-modal-body') || d;
        var box = $('[data-rows="' + name + '"]', root), t = d.createElement('div'); t.innerHTML = rowTpl[name]();
        var row = t.firstChild; box.appendChild(row); $('input', row).focus();
        if (cur && cur.onInput && root.id === 'adm-modal-body') cur.onInput(root);
      } else if (rm) {
        var r = rm.closest('.adm-row'), cont = r.parentNode; root = r.closest('form, #adm-modal-body');
        r.parentNode.removeChild(r);
        var nxt = $('input', cont); if (nxt) nxt.focus();
        if (cur && cur.onInput && root && root.id === 'adm-modal-body') cur.onInput(root);
      }
    });

    // modal
    $('#adm-modal-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur && cur.onSubmit && cur.onSubmit($('#adm-modal-body')) === true) closeForm();
    });
    w.jQuery('#adm-modal').on('shown.bs.modal', function () {
      var f = $('#adm-modal-body input:not([type=hidden]):not([type=file]), #adm-modal-body textarea, #adm-modal-body select'); if (f && cur && !cur.noSubmit) f.focus();
    }).on('hidden.bs.modal', function () { cur = null; $('#adm-modal-body').innerHTML = ''; if (lastFocus && d.body.contains(lastFocus)) lastFocus.focus(); });
    w.jQuery('#adm-confirm').on('hidden.bs.modal', function () { if (lastFocus && d.body.contains(lastFocus)) lastFocus.focus(); });
    $('#adm-confirm-ok').addEventListener('click', function () {
      var cb = confirmCb, r = cb ? cb() : null;
      if (r !== false) w.jQuery('#adm-confirm').modal('hide');
    });
    route();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();

  // dışarıya: konsoldan test için küçük arayüz
  GT.admin = { readImage: readImage, usage: usage, slug: slug };
})(window, document);
