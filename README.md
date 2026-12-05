# Güven Teknoloji – Telefon ve Teknoloji Mağazası Web Sitesi

Kocaeli Üniversitesi Teknoloji Fakültesi, Bilişim Sistemleri Mühendisliği – TBL303 Web Tasarımı (2026-2027 Güz) dönem projesi. Hazır, responsive bir HTML5/Bootstrap şablonu üzerine kurulmuş kurgusal bir telefon ve teknoloji mağazası sitesi ve sunucusuz bir içerik yönetim panelidir.

## Amaç

Şablon tabanlı, responsive, çok sayfalı bir kurumsal site tasarlamak; ürün, duyuru, kampanya, slider ve istatistikleri sunucu kodu yazmadan yönetilebilir kılmak.

## Teknolojiler

HTML5, CSS3, JavaScript (vanilla; ziyaretçi sayfaları ve panel mantığı), Bootstrap 3, jQuery, Flexslider, Owl Carousel, Waypoints, jQuery countTo, animate.css, Icomoon. Veri: `js/data.js` (tohum) + tarayıcı LocalStorage. Grafikler: saf SVG (`js/charts.js`), harici grafik kütüphanesi yok. Yazı tipleri: Montserrat, Inter (Google Fonts).

Şablon: **Shop – 100% Fully Responsive Free HTML5 Bootstrap Template** (FreeHTML5.co). İndirme bağlantısı: https://themewagon.com/themes/download-free-responsive-ecommerce-template-shop-sales-pages/

## Kurulum ve çalıştırma

Derleme gerekmez. Herhangi bir statik sunucu yeterlidir:

```
python -m http.server 8000 --directory site
```

Sonra `http://localhost:8000/` adresini açın. `site/index.html` dosyası doğrudan da açılabilir; ancak LocalStorage adres (origin) başına ayrıdır, `file://` ile `localhost` verileri paylaşmaz.

## Klasör yapısı

| Yol | İçerik |
|---|---|
| `site/` | Yayınlanacak site: sayfalar (`*.html`), `css/`, `js/`, `images/`, `files/`, `fonts/`, `admin/` |
| `site/admin/` | Demo giriş ve yönetim paneli (`index.html`, `panel.html`) |

## Yayınlama (Vercel / Statik Barındırma)

Proje derleme gerektirmez; statik barındırma servislerinde kök dizin (`Root Directory`) olarak `site` klasörü seçilerek doğrudan yayınlanabilir.

## Yönetim paneli erişimi

`site/admin/index.html` (veya sitenin alt bilgisindeki "Yönetim Paneli" bağlantısı). Demo giriş: kullanıcı `admin`, şifre `demo2026`. Bölümler: Kontrol paneli, Ürünler, Kategoriler, Duyurular, Kampanyalar, Slider, İstatistikler, Mesajlar, Genel ayarlar.

## Demo sınırlamaları

- **Gerçek kimlik doğrulama yok:** giriş bilgisi istemci kodundadır; yalnızca gösterim içindir.
- **Veriler LocalStorage'dadır:** panelde yapılan değişiklikler yalnızca o tarayıcıda ve o adreste görünür; kota yaklaşık 5 MB'tır. Taşıma için JSON dışa/içe aktarma kullanılır. Kalıcı içerik için `site/js/data.js` düzenlenir.
- **İletişim bilgileri demo:** adres, telefon, e-posta ve sosyal medya adresleri örnektir; "demo" olarak etiketlenmiştir.
- **Demo istatistikler etiketli:** "Örnek veri" yazan sayaç ve grafikler gerçek veri değildir; ürün/kategori/marka sayıları katalogdan hesaplanır.
- **İletişim formu e-posta göndermez:** mesaj LocalStorage'a kaydedilir ve hazır bir `mailto:` bağlantısı sunulur.
- Stok durumu ve kampanyalar örnektir. Fiyatlar 06.12.2026 tarihli araştırma veya kullanıcı verisidir ve değişebilir.
- Tasarımcı bilgisi: Mehmet Han Güven. Adres, telefon ve sosyal medya bağlantıları demo değerdir.
