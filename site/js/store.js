/* Güven Teknoloji – veri deposu ve yardımcılar (vanilla JS, senkron).
 * Şartname bölüm 7: GT.store, GT.fmt, GT.util, GT.stats */
(function (w) {
  'use strict';
  var GT = w.GT = w.GT || {};
  var PREFIX = 'gt_v1_';
  var KEYS = ['settings', 'categories', 'products', 'sliders', 'announcements', 'campaigns', 'stats', 'messages'];
  var memory = {}; // localStorage yoksa (gizli mod vb.) yedek

  function clone(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }
  function ls() { try { return w.localStorage; } catch (e) { return null; } }

  /* ---------- store ---------- */
  GT.store = {
    // Kayıtlı değer varsa onu, yoksa tohum verinin kopyasını döndürür (her zaman derin kopya).
    get: function (key) {
      var s = ls(), raw = null;
      try { raw = s ? s.getItem(PREFIX + key) : null; } catch (e) { raw = null; }
      if (raw === null && Object.prototype.hasOwnProperty.call(memory, key)) return clone(memory[key]);
      if (raw !== null) {
        try { return JSON.parse(raw); } catch (e) { /* bozuk kayıt: tohuma düş */ }
      }
      var seed = (w.GT_SEED || {})[key];
      return clone(seed);
    },
    // Başarılıysa true; kota dolarsa (QuotaExceededError) false.
    set: function (key, val) {
      var s = ls();
      if (!s) { memory[key] = clone(val); return true; }
      try { s.setItem(PREFIX + key, JSON.stringify(val)); return true; }
      catch (e) { return false; }
    },
    // Tüm gt_v1_ kayıtlarını siler; veri tohuma döner.
    reset: function () {
      var s = ls(); memory = {};
      if (!s) return;
      var del = [], i, k;
      for (i = 0; i < s.length; i++) { k = s.key(i); if (k && k.indexOf(PREFIX) === 0) del.push(k); }
      del.forEach(function (x) { s.removeItem(x); });
    },
    uid: function (prefix) {
      return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    },
    // Geçerli tüm veriyi tek nesne olarak verir (yedekleme).
    exportAll: function () {
      var o = {};
      KEYS.forEach(function (k) { o[k] = GT.store.get(k); });
      return o;
    },
    // Nesnedeki bilinen anahtarları yazar; hepsi yazıldıysa true.
    importAll: function (obj) {
      if (!obj || typeof obj !== 'object') return false;
      var ok = true;
      KEYS.forEach(function (k) {
        if (obj[k] !== undefined && !GT.store.set(k, obj[k])) ok = false;
      });
      return ok;
    }
  };

  /* ---------- biçimlendirme ---------- */
  var MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  GT.fmt = {
    MONTHS: MONTHS,
    // 54999 -> "54.999 TL"; sayı değilse boş metin
    price: function (p) {
      if (p === null || p === undefined || p === '' || isNaN(Number(p))) return '';
      var n = Math.round(Number(p));
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL';
    },
    // Ürün için gösterilecek fiyat metni (fiyat yoksa priceNote)
    productPrice: function (prod) {
      if (!prod) return '';
      var f = GT.fmt.price(prod.price);
      return f || prod.priceNote || 'Mağazadan fiyat alınız';
    },
    // 'YYYY-MM-DD' -> '06 Aralık 2026'
    date: function (s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
      if (!m) return s || '';
      return m[3] + ' ' + MONTHS[parseInt(m[2], 10) - 1] + ' ' + m[1];
    }
  };

  /* ---------- yardımcılar ---------- */
  GT.util = {
    // HTML kaçışı (veriyi innerHTML'e koymadan önce kullanın)
    esc: function (str) {
      return String(str === null || str === undefined ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    // URL sorgu parametresi (yoksa null)
    qs: function (name) {
      var m = new RegExp('[?&]' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^&#]*)').exec(w.location.search);
      if (!m) return null;
      try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
    }
  };

  /* ---------- istatistik çözümleme ---------- */
  GT.stats = {
    // stats nesnesinin kopyasını döndürür; auto sayaç ve grafikleri ürün/kategori verisinden doldurur.
    resolve: function (stats, products, categories) {
      var st = clone(stats) || { counters: [], charts: [] };
      products = products || []; categories = categories || [];
      var brandMap = {}, catMap = {};
      products.forEach(function (p) {
        brandMap[p.brand] = (brandMap[p.brand] || 0) + 1;
        catMap[p.categoryId] = (catMap[p.categoryId] || 0) + 1;
      });
      var brands = Object.keys(brandMap).sort(function (a, b) { return brandMap[b] - brandMap[a] || a.localeCompare(b, 'tr'); });

      (st.counters || []).forEach(function (c) {
        if (c.auto === 'products') c.value = products.length;
        else if (c.auto === 'categories') c.value = categories.length;
        else if (c.auto === 'brands') c.value = brands.length;
      });
      (st.charts || []).forEach(function (ch) {
        if (ch.source === 'auto-category') {
          ch.labels = []; ch.values = [];
          categories.forEach(function (c) {
            if (catMap[c.id]) { ch.labels.push(c.name); ch.values.push(catMap[c.id]); }
          });
        } else if (ch.source === 'auto-brand') {
          ch.labels = brands.slice(); ch.values = brands.map(function (b) { return brandMap[b]; });
        }
      });
      return st;
    }
  };
})(window);
