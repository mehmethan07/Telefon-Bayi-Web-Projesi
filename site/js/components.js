/* Güven Teknoloji – ortak header / footer bileşenleri (vanilla JS, senkron).
 * Sayfada: <div id="gt-header" data-active="urunler"></div> ve <div id="gt-footer"></div>
 * Atlama bağlantısı #gt-main hedefler: ana içerik kapsayıcısına id="gt-main" verin.
 * Header, şablon main.js (offcanvas klonu .menu-1 > ul) ile uyumlu kalır. */
(function (w, d) {
  'use strict';
  var GT = w.GT = w.GT || {};
  var esc = GT.util.esc;
  var settings = GT.store.get('settings') || {};
  var categories = GT.store.get('categories') || [];

  // data-active takma adları -> menü anahtarı
  var ALIAS = { index: 'anasayfa', home: 'anasayfa', about: 'hakkimizda', products: 'urunler', product: 'urunler',
    units: 'birimlerimiz', campaigns: 'kampanyalar', announcements: 'duyurular', stats: 'sayilarla',
    mission: 'misyon-vizyon', contact: 'iletisim' };

  // Ana menü (şartname bölüm 7)
  var MENU = [
    { key: 'anasayfa', label: 'Ana Sayfa', href: 'index.html' },
    { key: 'hakkimizda', label: 'Hakkımızda', href: 'hakkimizda.html' },
    { key: 'urunler', label: 'Ürünlerimiz', href: 'urunler.html', sub: [
      { label: 'Tüm Ürünler', href: 'urunler.html' },
      { label: 'Akıllı Telefonlar', href: 'urunler.html?grup=telefon' },
      { label: 'Telefon Aksesuarları', href: 'urunler.html?grup=aksesuar' },
      { label: 'Akıllı Teknoloji Ürünleri', href: 'urunler.html?grup=teknoloji' } ] },
    { key: 'birimlerimiz', label: 'Birimlerimiz', href: 'birimlerimiz.html', sub: [
      { label: 'Telefon Satış Birimi', href: 'birimlerimiz.html#telefon-satis' },
      { label: 'Aksesuar Satış Birimi', href: 'birimlerimiz.html#aksesuar-satis' },
      { label: 'Teknolojik Ürünler Birimi', href: 'birimlerimiz.html#teknolojik-urunler' },
      { label: 'Müşteri Danışmanlığı', href: 'birimlerimiz.html#musteri-danismanligi' } ] },
    { key: 'kampanyalar', label: 'Kampanyalar', href: 'kampanyalar.html' },
    { key: 'duyurular', label: 'Duyurular', href: 'duyurular.html' },
    { key: 'sayilarla', label: 'Sayılarla', href: 'sayilarla.html' },
    { key: 'misyon-vizyon', label: 'Misyon & Vizyon', href: 'misyon-vizyon.html' },
    { key: 'iletisim', label: 'İletişim', href: 'iletisim.html' }
  ];

  function telHref(p) { return 'tel:' + String(p || '').replace(/[^\d+]/g, ''); }

  /* ---------- favicon ---------- */
  if (!d.querySelector('link[rel~="icon"]')) {
    var fl = d.createElement('link');
    fl.rel = 'icon'; fl.type = 'image/svg+xml'; fl.href = 'images/brand/favicon.svg';
    d.head.appendChild(fl);
  }

  /* ---------- header ---------- */
  var hostH = d.getElementById('gt-header');
  if (hostH) {
    var act = (hostH.getAttribute('data-active') || '').toLowerCase();
    act = ALIAS[act] || act;
    var logo = settings.logo || 'images/brand/logo.svg';
    var name = settings.siteName || 'Güven Teknoloji';
    var h = '<a class="gt-skip" href="#gt-main">İçeriğe geç</a>' +
      '<nav class="fh5co-nav" role="navigation" aria-label="Ana menü"><div class="container"><div class="row">' +
      '<div class="col-md-3 col-xs-8"><div id="fh5co-logo"><a href="index.html" aria-label="' + esc(name) + ' – Ana Sayfa">' +
      '<img src="' + esc(logo) + '" alt="' + esc(name) + '" class="gt-logo"></a></div></div>' +
      '<div class="col-md-9 text-right menu-1"><ul>';
    MENU.forEach(function (m) {
      var cls = [];
      if (m.sub) cls.push('has-dropdown');
      if (m.key === act) cls.push('active');
      h += '<li' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + '><a href="' + m.href + '"' +
        (m.key === act ? ' aria-current="page"' : '') + '>' + esc(m.label) + '</a>';
      if (m.sub) {
        h += '<ul class="dropdown">';
        m.sub.forEach(function (s) { h += '<li><a href="' + s.href + '">' + esc(s.label) + '</a></li>'; });
        h += '</ul>';
      }
      h += '</li>';
    });
    h += '</ul></div></div></div></nav>';
    hostH.innerHTML = h;
  }

  /* ---------- footer ---------- */
  var hostF = d.getElementById('gt-footer');
  if (hostF) {
    var soc = settings.social || {};
    var SOCIAL = [['instagram', 'icon-instagram', 'Instagram'], ['facebook', 'icon-facebook', 'Facebook'],
      ['x', 'icon-twitter', 'X'], ['youtube', 'icon-youtube', 'YouTube']];
    var f = '<footer id="fh5co-footer" role="contentinfo"><div class="container"><div class="row row-pb-md">';

    // 1) tanıtım
    f += '<div class="col-md-3 col-sm-6 fh5co-widget"><a href="index.html" class="gt-footer-logo">' +
      '<img src="images/brand/logo-light.svg" alt="' + esc(settings.siteName || 'Güven Teknoloji') + '"></a>' +
      '<p>' + esc(settings.slogan || '') + '. Akıllı telefon, aksesuar ve teknoloji ürünlerinde seçkimizi mağazamızda inceleyebilirsiniz.</p>';
    f += '<ul class="fh5co-social-icons">';
    SOCIAL.forEach(function (s) {
      if (soc[s[0]]) f += '<li><a href="' + esc(soc[s[0]]) + '" target="_blank" rel="noopener noreferrer" aria-label="' + s[2] + '"><i class="' + s[1] + '" aria-hidden="true"></i></a></li>';
    });
    f += '</ul></div>';

    // 2) hızlı bağlantılar
    f += '<div class="col-md-3 col-sm-6 col-xs-6 fh5co-widget"><h3>Hızlı Bağlantılar</h3><ul class="fh5co-footer-links">';
    [['Ana Sayfa', 'index.html'], ['Hakkımızda', 'hakkimizda.html'], ['Ürünlerimiz', 'urunler.html'], ['Kampanyalar', 'kampanyalar.html'],
      ['Duyurular', 'duyurular.html'], ['Sayılarla', 'sayilarla.html'], ['Misyon & Vizyon', 'misyon-vizyon.html'], ['İletişim', 'iletisim.html']]
      .forEach(function (l) { f += '<li><a href="' + l[1] + '">' + esc(l[0]) + '</a></li>'; });
    f += '</ul></div>';

    // 3) kategoriler
    f += '<div class="col-md-3 col-sm-6 col-xs-6 fh5co-widget"><h3>Ürün Kategorileri</h3><ul class="fh5co-footer-links">';
    categories.forEach(function (c) {
      f += '<li><a href="urunler.html?kategori=' + encodeURIComponent(c.id) + '">' + esc(c.name) + '</a></li>';
    });
    f += '</ul></div>';

    // 4) iletişim
    f += '<div class="col-md-3 col-sm-6 fh5co-widget"><h3>İletişim</h3><ul class="fh5co-footer-links gt-footer-contact">' +
      '<li>' + esc(settings.address || '') + '</li>' +
      '<li><a href="' + esc(telHref(settings.phone)) + '">' + esc(settings.phone || '') + '</a></li>' +
      '<li><a href="mailto:' + esc(settings.email || '') + '">' + esc(settings.email || '') + '</a></li>';
    (settings.hours || []).forEach(function (x) {
      f += '<li class="gt-hours"><span>' + esc(x.days) + '</span> ' + esc(x.time) + '</li>';
    });
    f += '</ul></div></div>';

    // alt şerit
    f += '<div class="row copyright"><div class="col-md-12 text-center">' +
      '<p><small class="block">&copy; 2026 ' + esc(settings.siteName || 'Güven Teknoloji') + '</small>' +
      '<small class="block">' + esc(settings.designer || '') + '</small>' +
      '<small class="block"><a href="admin/index.html">Yönetim Paneli</a></small>' +
      '<small class="block gt-credit">Şablon: <a href="http://freehtml5.co/" target="_blank" rel="noopener noreferrer">Shop – FreeHTML5.co</a></small></p>' +
      '</div></div></div></footer>';
    hostF.innerHTML = f;
  }
})(window, document);
