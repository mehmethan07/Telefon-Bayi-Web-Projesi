/* Güven Teknoloji – tohum (seed) verisi.
 * Şartname bölüm 7. Tüm sayfalar window.GT_SEED'i store.js üzerinden okur.
 * Yönetim paneli değişiklikleri LocalStorage'a yazar; bu dosya yalnızca varsayılan veridir. */
window.GT_SEED = {

  /* ---------- Genel ayarlar ---------- */
  settings: {
    // demo:true -> iletişim bilgileri örnektir, gerçek işletme verisi değildir (Yönetim > Genel Ayarlar'dan değişir).
    demo: true,
    siteName: 'Güven Teknoloji',
    slogan: 'Teknolojide güvenilir adres',
    phone: '+90 262 000 00 00',
    email: 'iletisim@mehmethanguven.com.tr',
    csEmail: 'iletisim@mehmethanguven.com.tr',
    address: 'İzmit, Kocaeli (demo adres)',
    mapQuery: 'İzmit, Kocaeli',
    hours: [
      { days: 'Pazartesi – Cumartesi', time: '09:30 – 20:00' },
      { days: 'Pazar', time: '11:00 – 18:00' }
    ],
    social: {
      instagram: 'https://instagram.com/',
      facebook: 'https://facebook.com/',
      x: 'https://x.com/',
      youtube: 'https://youtube.com/'
    },
    designer: 'Mehmet Han Güven',
    logo: 'images/brand/logo.svg'
  },

  /* ---------- Kategoriler ---------- */
  categories: [
    { id: 'akilli-telefonlar', name: 'Akıllı Telefonlar', group: 'telefon',
      description: 'Apple, Samsung ve Xiaomi akıllı telefon modelleri.',
      image: 'images/urunler/iphone-17-pro-max-512gb-turuncu.webp' },
    { id: 'telefon-aksesuarlari', name: 'Telefon Aksesuarları', group: 'aksesuar',
      description: 'Telefon kılıfları ve bağlantı kabloları.',
      image: 'images/urunler/pitaka-iphone-17-karbon-kilif.webp' },
    { id: 'sarj-guc', name: 'Şarj ve Güç Ürünleri', group: 'aksesuar',
      description: 'Güç adaptörleri ve şarj çözümleri.',
      image: 'images/urunler/apple-20w-usb-c-guc-adaptoru.jpg' },
    { id: 'kulaklik-ses', name: 'Kulaklık ve Ses Sistemleri', group: 'teknoloji',
      description: 'Kablosuz kulaklıklar ve kulaküstü modeller.',
      image: 'images/urunler/apple-airpods-max-2-gece-yarisi.jpg' },
    { id: 'akilli-saatler', name: 'Akıllı Saatler', group: 'teknoloji',
      description: 'Bu kategoride şu an listelenen ürün yok. Güncel seçenekler için mağazamıza danışın.',
      image: 'images/brand/mark.svg' },
    { id: 'diger-teknoloji', name: 'Diğer Teknoloji Ürünleri', group: 'teknoloji',
      description: 'Bu kategoride şu an listelenen ürün yok. Güncel seçenekler için mağazamıza danışın.',
      image: 'images/brand/mark.svg' }
  ],

  /* ---------- Ürünler ---------- */
  // Fiyatı olmayan ürünlerde price:null + priceNote kullanılır.
  products: [
    {
      id: 'iphone-17-256gb-siyah', name: 'Apple iPhone 17 256 GB Siyah', brand: 'Apple', model: 'iPhone 17',
      categoryId: 'akilli-telefonlar', variant: '256 GB, Siyah',
      price: 99999, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/iphone-17-256gb-siyah.jpg', gallery: [],
      description: 'Apple iPhone 17, 256 GB depolama ve siyah renk seçeneğiyle mağazamızda sergilenmektedir. Güncel stok ve fiyat bilgisi için mağazamızla iletişime geçebilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Model', v: 'iPhone 17' },
        { k: 'Renk', v: 'Siyah' }, { k: 'Depolama', v: '256 GB' }
      ],
      stock: 'stokta', featured: true, createdAt: '2026-12-02'
    },
    {
      id: 'iphone-17-pro-256gb-gumus', name: 'Apple iPhone 17 Pro 256 GB Gümüş', brand: 'Apple', model: 'iPhone 17 Pro',
      categoryId: 'akilli-telefonlar', variant: '256 GB, Gümüş',
      price: 105999, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/iphone-17-pro-256gb-gumus.webp', gallery: [],
      description: 'Apple iPhone 17 Pro, 256 GB depolama ve gümüş renk seçeneğiyle listelenmektedir. Ürünü yakından incelemek ve güncel bilgi almak için mağazamızı ziyaret edebilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Model', v: 'iPhone 17 Pro' },
        { k: 'Renk', v: 'Gümüş' }, { k: 'Depolama', v: '256 GB' }
      ],
      stock: 'sinirli', featured: false, createdAt: '2026-12-01'
    },
    {
      id: 'iphone-17-pro-max-512gb-turuncu', name: 'Apple iPhone 17 Pro Max 512 GB Turuncu', brand: 'Apple', model: 'iPhone 17 Pro Max',
      categoryId: 'akilli-telefonlar', variant: '512 GB, Turuncu',
      price: 128499, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/iphone-17-pro-max-512gb-turuncu-seffaf.webp', gallery: [],
      description: 'Apple iPhone 17 Pro Max, 512 GB depolama ve turuncu renk seçeneğiyle listelenmektedir. Stok ve fiyat durumu için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Model', v: 'iPhone 17 Pro Max' },
        { k: 'Renk', v: 'Turuncu' }, { k: 'Depolama', v: '512 GB' }
      ],
      stock: 'sorunuz', featured: true, createdAt: '2026-11-28'
    },
    {
      id: 'samsung-galaxy-s26-12-256-siyah', name: 'Samsung Galaxy S26 5G 12 GB / 256 GB Siyah', brand: 'Samsung', model: 'Galaxy S26 5G',
      categoryId: 'akilli-telefonlar', variant: '12 GB / 256 GB, Siyah',
      price: 86999, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/samsung-galaxy-s26-12-256-siyah.jpg', gallery: [],
      description: 'Samsung Galaxy S26 5G, 12 GB RAM ve 256 GB depolama ile siyah renk seçeneğinde listelenmektedir. Ayrıntılı bilgi için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Samsung' }, { k: 'Model', v: 'Galaxy S26 5G' },
        { k: 'Renk', v: 'Siyah' }, { k: 'RAM', v: '12 GB' }, { k: 'Depolama', v: '256 GB' },
        { k: 'Bağlantı', v: '5G' }
      ],
      stock: 'stokta', featured: true, createdAt: '2026-11-25'
    },
    {
      id: 'samsung-galaxy-s26-ultra-12-256-siyah', name: 'Samsung Galaxy S26 Ultra 5G 12 GB / 256 GB Siyah', brand: 'Samsung', model: 'Galaxy S26 Ultra 5G',
      categoryId: 'akilli-telefonlar', variant: '12 GB / 256 GB, Siyah',
      price: 132999, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/samsung-galaxy-s26-ultra-12-256-siyah.webp', gallery: [],
      description: 'Samsung Galaxy S26 Ultra 5G, 12 GB RAM ve 256 GB depolama ile siyah renk seçeneğinde listelenmektedir. Güncel stok ve fiyat için mağazamızla iletişime geçin.',
      specs: [
        { k: 'Marka', v: 'Samsung' }, { k: 'Model', v: 'Galaxy S26 Ultra 5G' },
        { k: 'Renk', v: 'Siyah' }, { k: 'RAM', v: '12 GB' }, { k: 'Depolama', v: '256 GB' },
        { k: 'Bağlantı', v: '5G' }
      ],
      stock: 'sinirli', featured: true, createdAt: '2026-11-24'
    },
    {
      id: 'samsung-galaxy-s26-fe-8-256-su-yesili', name: 'Samsung Galaxy S26 FE 5G 8 GB / 256 GB Su Yeşili', brand: 'Samsung', model: 'Galaxy S26 FE 5G',
      categoryId: 'akilli-telefonlar', variant: '8 GB / 256 GB, Su yeşili',
      price: 54999, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/samsung-galaxy-s26-fe-8-256-su-yesili.jpg', gallery: [],
      description: 'Samsung Galaxy S26 FE 5G, 8 GB RAM ve 256 GB depolama ile su yeşili renk seçeneğinde listelenmektedir. Ayrıntılar için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Samsung' }, { k: 'Model', v: 'Galaxy S26 FE 5G' },
        { k: 'Renk', v: 'Su yeşili' }, { k: 'RAM', v: '8 GB' }, { k: 'Depolama', v: '256 GB' },
        { k: 'Bağlantı', v: '5G' }
      ],
      stock: 'stokta', featured: false, createdAt: '2026-11-22'
    },
    {
      id: 'xiaomi-17-ultra-16-512-beyaz', name: 'Xiaomi 17 Ultra 16 GB / 512 GB Beyaz', brand: 'Xiaomi', model: 'Xiaomi 17 Ultra',
      categoryId: 'akilli-telefonlar', variant: '16 GB / 512 GB, Beyaz',
      price: 99999, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/xiaomi-17-ultra-16-512-beyaz.webp', gallery: [],
      description: 'Xiaomi 17 Ultra, 16 GB RAM ve 512 GB depolama ile beyaz renk seçeneğinde listelenmektedir. Stok durumu için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Xiaomi' }, { k: 'Model', v: 'Xiaomi 17 Ultra' },
        { k: 'Renk', v: 'Beyaz' }, { k: 'RAM', v: '16 GB' }, { k: 'Depolama', v: '512 GB' }
      ],
      stock: 'sorunuz', featured: false, createdAt: '2026-11-20'
    },
    {
      id: 'xiaomi-redmi-17-5g-4-256-siyah', name: 'Xiaomi Redmi 17 5G 4 GB / 256 GB Siyah', brand: 'Xiaomi', model: 'Redmi 17 5G',
      categoryId: 'akilli-telefonlar', variant: '4 GB / 256 GB, Siyah',
      price: 18899, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/xiaomi-redmi-17-5g-4-256-siyah.webp', gallery: [],
      description: 'Xiaomi Redmi 17 5G, 4 GB RAM ve 256 GB depolama ile siyah renk seçeneğinde listelenmektedir. Güncel bilgi için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Xiaomi' }, { k: 'Model', v: 'Redmi 17 5G' },
        { k: 'Renk', v: 'Siyah' }, { k: 'RAM', v: '4 GB' }, { k: 'Depolama', v: '256 GB' },
        { k: 'Bağlantı', v: '5G' }
      ],
      stock: 'stokta', featured: false, createdAt: '2026-11-18'
    },
    {
      id: 'pitaka-iphone-17-karbon-kilif', name: 'Pitaka iPhone 17 Karbon Kılıf', brand: 'Pitaka', model: 'iPhone 17 Karbon Kılıf',
      categoryId: 'telefon-aksesuarlari', variant: 'iPhone 17 uyumlu',
      price: 4899, priceNote: '', oldPrice: null,
      image: 'images/urunler/pitaka-iphone-17-karbon-kilif.webp', gallery: [],
      description: 'Pitaka iPhone 17 karbon desenli kılıf, iPhone 17 ile uyumlu olarak listelenmektedir. Kılıf seçimi konusunda mağazamızdan destek alabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Pitaka' }, { k: 'Tür', v: 'Telefon kılıfı' },
        { k: 'Uyumluluk', v: 'iPhone 17' }
      ],
      stock: 'stokta', featured: true, createdAt: '2026-12-04'
    },
    {
      id: 'iphone-17-magsafe-seffaf-kilif', name: 'iPhone 17 MagSafe Şeffaf Kılıf', brand: 'Apple', model: 'iPhone 17 MagSafe Şeffaf Kılıf',
      categoryId: 'telefon-aksesuarlari', variant: 'Şeffaf, MagSafe',
      price: 3149, priceNote: '', oldPrice: null,
      image: 'images/urunler/iphone-17-magsafe-seffaf-kilif.jpg', gallery: [],
      description: 'iPhone 17 için MagSafe uyumlu şeffaf kılıf. Telefonun orijinal rengini gösteren şeffaf yapıda listelenmektedir.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Tür', v: 'Telefon kılıfı' },
        { k: 'Renk', v: 'Şeffaf' }, { k: 'Uyumluluk', v: 'iPhone 17' }, { k: 'Bağlantı', v: 'MagSafe' }
      ],
      stock: 'stokta', featured: true, createdAt: '2026-12-03'
    },
    {
      id: 'zebana-iphone-17-pro-max-pink-heart-kilif', name: 'Zebana iPhone 17 Pro Max Pink Heart Silikon Kılıf', brand: 'Zebana', model: 'Pink Heart Silikon Kılıf',
      categoryId: 'telefon-aksesuarlari', variant: 'Pembe, kalp desenli',
      price: null, priceNote: 'Mağazadan fiyat alınız', oldPrice: null, // FIYAT: doğrulanamadı (bkz. docs/URUN-FIYAT-KAYNAKLARI.md)
      image: 'images/urunler/zebana-iphone-17-pro-max-pink-heart-kilif.webp', gallery: [],
      description: 'Zebana iPhone 17 Pro Max için pembe, kalp desenli silikon kılıf. Güncel fiyat bilgisi için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Zebana' }, { k: 'Tür', v: 'Silikon kılıf' },
        { k: 'Renk', v: 'Pembe' }, { k: 'Uyumluluk', v: 'iPhone 17 Pro Max' }
      ],
      stock: 'sinirli', featured: false, createdAt: '2026-11-30'
    },
    {
      id: 'samsung-s26-ultra-karbon-manyetik-kilif', name: 'Galaxy S26 Ultra Karbon Manyetik Kılıf', brand: 'Samsung', model: 'Galaxy S26 Ultra Karbon Manyetik Kılıf',
      categoryId: 'telefon-aksesuarlari', variant: 'Siyah karbon, manyetik',
      price: 3799, priceNote: '', oldPrice: null,
      image: 'images/urunler/samsung-s26-ultra-karbon-manyetik-kilif.jpg', gallery: [],
      description: 'Galaxy S26 Ultra için siyah karbon desenli, manyetik kılıf. Uyumluluk ve kullanım konusunda mağazamızdan bilgi alabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Samsung' }, { k: 'Tür', v: 'Telefon kılıfı' },
        { k: 'Renk', v: 'Siyah' }, { k: 'Uyumluluk', v: 'Galaxy S26 Ultra' }
      ],
      stock: 'stokta', featured: false, createdAt: '2026-11-29'
    },
    {
      id: 'apple-20w-usb-c-guc-adaptoru', name: 'Apple 20W USB-C Güç Adaptörü', brand: 'Apple', model: '20W USB-C Güç Adaptörü',
      categoryId: 'sarj-guc', variant: 'USB-C, 20 W',
      price: 1149, priceNote: '', oldPrice: null,
      image: 'images/urunler/apple-20w-usb-c-guc-adaptoru.jpg', gallery: [],
      description: 'Apple 20W USB-C güç adaptörü. Telefon ve diğer uyumlu cihazların şarjı için listelenmektedir.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Tür', v: 'Güç adaptörü' },
        { k: 'Bağlantı', v: 'USB-C' }
      ],
      stock: 'stokta', featured: true, createdAt: '2026-12-05'
    },
    {
      id: 'apple-usb-c-lightning-kablo-1m', name: 'Apple USB-C – Lightning Kablo (1 m)', brand: 'Apple', model: 'USB-C – Lightning Kablo',
      categoryId: 'telefon-aksesuarlari', variant: '1 m',
      price: 1149, priceNote: '', oldPrice: null,
      image: 'images/urunler/apple-usb-c-lightning-kablo-1m.jpg', gallery: [],
      description: 'Apple USB-C – Lightning kablo, 1 metre uzunluğunda. Uyumlu cihazların şarjı ve veri aktarımı için listelenmektedir.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Tür', v: 'Kablo' },
        { k: 'Bağlantı', v: 'USB-C – Lightning' }, { k: 'Uzunluk', v: '1 m' }
      ],
      stock: 'stokta', featured: false, createdAt: '2026-12-05'
    },
    {
      id: 'apple-airpods-5', name: 'Apple AirPods 5', brand: 'Apple', model: 'AirPods 5',
      categoryId: 'kulaklik-ses', variant: 'Beyaz',
      price: 10000, priceNote: '', oldPrice: null,
      image: 'images/urunler/apple-airpods-5.jpg', gallery: [],
      description: 'Apple AirPods 5 kablosuz kulaklık, beyaz renk seçeneğiyle listelenmektedir. Deneme ve ayrıntılı bilgi için mağazamızı ziyaret edebilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Model', v: 'AirPods 5' },
        { k: 'Renk', v: 'Beyaz' }, { k: 'Bağlantı', v: 'Kablosuz' }
      ],
      stock: 'sinirli', featured: false, createdAt: '2026-12-01'
    },
    {
      id: 'apple-airpods-max-2-gece-yarisi', name: 'Apple AirPods Max 2 Gece Yarısı', brand: 'Apple', model: 'AirPods Max 2',
      categoryId: 'kulaklik-ses', variant: 'Gece Yarısı',
      price: 40000, priceNote: '', oldPrice: null,
      image: 'images/urunler/apple-airpods-max-2-gece-yarisi.jpg', gallery: [],
      description: 'Apple AirPods Max 2 kulaküstü kulaklık, gece yarısı rengiyle listelenmektedir. Güncel stok bilgisi için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Apple' }, { k: 'Model', v: 'AirPods Max 2' },
        { k: 'Renk', v: 'Gece Yarısı' }, { k: 'Tür', v: 'Kulaküstü kulaklık' }, { k: 'Bağlantı', v: 'Kablosuz' }
      ],
      stock: 'sorunuz', featured: true, createdAt: '2026-11-27'
    },
    {
      id: 'jbl-tune-730bt-siyah', name: 'JBL Tune 730BT Kablosuz Kulaküstü Kulaklık Siyah', brand: 'JBL', model: 'Tune 730BT',
      categoryId: 'kulaklik-ses', variant: 'Siyah',
      price: 4000, priceNote: '', oldPrice: null,
      image: 'images/urunler/jbl-tune-730bt-siyah.webp', gallery: [],
      description: 'JBL Tune 730BT kablosuz kulaküstü kulaklık, siyah renk seçeneğiyle listelenmektedir. Ürünü denemek için mağazamıza uğrayabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'JBL' }, { k: 'Model', v: 'Tune 730BT' },
        { k: 'Renk', v: 'Siyah' }, { k: 'Tür', v: 'Kulaküstü kulaklık' }, { k: 'Bağlantı', v: 'Kablosuz' }
      ],
      stock: 'stokta', featured: false, createdAt: '2026-11-26'
    },
    {
      id: 'anker-soundcore-life-q30', name: 'Anker Soundcore Life Q30 Kulaküstü Kulaklık', brand: 'Anker Soundcore', model: 'Life Q30',
      categoryId: 'kulaklik-ses', variant: 'Siyah',
      price: 5599, priceNote: '', oldPrice: null, // FIYAT: docs/URUN-FIYAT-KAYNAKLARI.md
      image: 'images/urunler/anker-soundcore-life-q30.jpg', gallery: [],
      description: 'Anker Soundcore Life Q30 kulaküstü kulaklık, siyah renk seçeneğiyle listelenmektedir. Güncel fiyat için mağazamıza danışabilirsiniz.',
      specs: [
        { k: 'Marka', v: 'Anker Soundcore' }, { k: 'Model', v: 'Life Q30' },
        { k: 'Renk', v: 'Siyah' }, { k: 'Tür', v: 'Kulaküstü kulaklık' }
      ],
      stock: 'stokta', featured: false, createdAt: '2026-11-21'
    }
  ],

  /* ---------- Slider (ana sayfa) ---------- */
  sliders: [
    { id: 'sl-iphone-17-pro-max', title: 'iPhone 17 Pro Max', subtitle: 'Turuncu renk seçeneğiyle mağazamızda. Ayrıntılar için ürün sayfasına göz atın.',
      image: 'images/slider/iphone-17-pro-max-turuncu.webp', productId: 'iphone-17-pro-max-512gb-turuncu', order: 1, active: true },
    { id: 'sl-galaxy-s26-ultra', title: 'Galaxy S26 Ultra', subtitle: 'Yeni Galaxy S26 serisini mağazamızda inceleyin.',
      image: 'images/slider/samsung-galaxy-s26-ultra-siyah.webp', productId: 'samsung-galaxy-s26-ultra-12-256-siyah', order: 2, active: true },
    { id: 'sl-airpods-max-2', title: 'AirPods Max 2', subtitle: 'Gece yarısı rengiyle kulaküstü kulaklık seçeneği.',
      image: 'images/slider/apple-airpods-max-2-gece-yarisi.webp', productId: 'apple-airpods-max-2-gece-yarisi', order: 3, active: true }
  ],

  /* ---------- Duyurular (tarih sırası dizide bilerek karışık) ---------- */
  announcements: [
    { id: 'an-galaxy-s26', title: 'Galaxy S26 serisi mağazamızda',
      date: '2026-10-08',
      summary: 'Samsung Galaxy S26, S26 Ultra ve S26 FE modelleri mağazamızda sergilenmeye başladı.',
      content: 'Samsung Galaxy S26, Galaxy S26 Ultra ve Galaxy S26 FE modellerini mağazamızda inceleyebilirsiniz. Güncel stok ve fiyat bilgisi için mağaza ekibimize danışabilirsiniz.',
      image: 'images/urunler/samsung-galaxy-s26-ultra-12-256-siyah.webp', attachments: [] },
    { id: 'an-web-yayinda', title: 'Web sitemiz yayında',
      date: '2026-12-06',
      summary: 'Güven Teknoloji web sitesi ürünlerimizi ve duyurularımızı tek yerden sunmak için yayına alındı.',
      content: 'Yeni web sitemizde ürünlerimizi, kampanyalarımızı ve duyurularımızı bulabilirsiniz. Görüş ve önerilerinizi iletişim sayfamızdan bize iletebilirsiniz.',
      image: 'images/brand/mark.svg', attachments: [] },
    { id: 'an-iphone-17-aksesuar', title: 'iPhone 17 aksesuarları geldi',
      date: '2026-11-12',
      summary: 'iPhone 17 serisi için kılıf ve kablo seçenekleri mağazamızda.',
      content: 'iPhone 17 serisiyle uyumlu kılıf, kablo ve adaptör seçeneklerini mağazamızda inceleyebilirsiniz. Model uyumluluğu konusunda ekibimizden destek alabilirsiniz.',
      image: 'images/urunler/pitaka-iphone-17-karbon-kilif.webp', attachments: [] },
    { id: 'an-calisma-saatleri', title: 'Çalışma saatleri güncellendi (demo)',
      date: '2026-09-20',
      summary: 'Mağaza çalışma saatleri örnek olarak güncellenmiştir. Bu duyuru demo amaçlıdır.',
      content: 'Mağazamız hafta içi ve cumartesi 09:30 – 20:00, pazar günleri 11:00 – 18:00 saatleri arasında hizmet vermektedir. Bu bilgi demo amaçlıdır ve Yönetim Paneli üzerinden değiştirilebilir.',
      image: 'images/brand/mark.svg', attachments: [] },
    { id: 'an-aksesuar-danismanligi', title: 'Aksesuar danışmanlığı hizmeti',
      date: '2026-11-03',
      summary: 'Telefonunuza uygun kılıf, kablo ve adaptör seçimi için mağazamızdan destek alabilirsiniz.',
      content: 'Doğru aksesuar seçimi için mağaza ekibimiz telefon modelinize uygun kılıf, kablo ve şarj ürünlerini önerir. Danışmanlık için mağazamıza uğramanız yeterlidir.',
      image: 'images/urunler/apple-usb-c-lightning-kablo-1m.jpg', attachments: [] },
    { id: 'an-kampanya-duyurusu', title: 'Kampanya duyurusu: Kulaklık Haftası',
      date: '2026-12-01',
      summary: 'Kulaklık Haftası demo kampanyamızın koşullarına ekteki belgeden ulaşabilirsiniz.',
      content: 'Kulaklık Haftası kapsamındaki ürünler ve geçerlilik tarihleri ekteki belgede özetlenmiştir. Kampanya koşulları için mağazamıza danışın. Bu içerik demo amaçlıdır.',
      image: 'images/urunler/jbl-tune-730bt-siyah.webp',
      attachments: [{ type: 'pdf', name: 'Kampanya Koşulları.pdf', url: 'files/kampanya-kosullari.pdf' }] }
  ],

  /* ---------- Kampanyalar (tamamı kurgusal / demo) ---------- */
  campaigns: [
    { id: 'kp-kilif-kablo', title: 'Kılıf + Kablo Aksesuar Paketi (demo)',
      description: 'Telefon kılıfı ve kablo seçeneklerini birlikte inceleyin. Kampanya koşulları için mağazamıza danışın.',
      image: 'images/urunler/pitaka-iphone-17-karbon-kilif.webp',
      startDate: '2026-12-01', endDate: '2026-12-31', active: true,
      productIds: ['pitaka-iphone-17-karbon-kilif', 'apple-usb-c-lightning-kablo-1m'] },
    { id: 'kp-kulaklik-haftasi', title: 'Kulaklık Haftası (demo)',
      description: 'Kulaklık ve kulaküstü modellerini mağazamızda deneyin. Kampanya koşulları için mağazamıza danışın.',
      image: 'images/urunler/apple-airpods-5.jpg',
      startDate: '2026-12-01', endDate: '2026-12-15', active: true,
      productIds: ['apple-airpods-5', 'apple-airpods-max-2-gece-yarisi', 'jbl-tune-730bt-siyah', 'anker-soundcore-life-q30'] },
    { id: 'kp-iphone-17-aksesuar', title: 'iPhone 17 Aksesuar Seçkisi (demo)',
      description: 'iPhone 17 ile uyumlu kılıf ve şarj ürünlerinden oluşan seçki. Kampanya koşulları için mağazamıza danışın.',
      image: 'images/urunler/iphone-17-magsafe-seffaf-kilif.jpg',
      startDate: '2026-11-15', endDate: '2027-01-15', active: true,
      productIds: ['iphone-17-magsafe-seffaf-kilif', 'apple-20w-usb-c-guc-adaptoru', 'pitaka-iphone-17-karbon-kilif'] },
    { id: 'kp-galaxy-s26-lansman', title: 'Galaxy S26 Lansman Dönemi (demo)',
      description: 'Galaxy S26 serisinin lansman dönemine özel demo kampanya. Dönem sona ermiştir. Kampanya koşulları için mağazamıza danışın.',
      image: 'images/urunler/samsung-galaxy-s26-12-256-siyah.jpg',
      startDate: '2026-09-15', endDate: '2026-10-31', active: false,
      productIds: ['samsung-galaxy-s26-12-256-siyah', 'samsung-galaxy-s26-ultra-12-256-siyah', 'samsung-s26-ultra-karbon-manyetik-kilif'] }
  ],

  /* ---------- Sayılarla ---------- */
  // counters.auto: 'products' | 'categories' | 'brands' -> store.js GT.stats.resolve ile hesaplanır
  stats: {
    counters: [
      { id: 'ct-urun', label: 'Ürün çeşidi', value: 0, suffix: '', icon: 'icon-box', demo: false, auto: 'products' },
      { id: 'ct-kategori', label: 'Ürün kategorisi', value: 0, suffix: '', icon: 'icon-layers', demo: false, auto: 'categories' },
      { id: 'ct-marka', label: 'Marka', value: 0, suffix: '', icon: 'icon-tag', demo: false, auto: 'brands' },
      { id: 'ct-ziyaretci', label: 'Aylık ziyaretçi (örnek)', value: 1250, suffix: '', icon: 'icon-users', demo: true },
      { id: 'ct-memnuniyet', label: 'Memnuniyet puanı (örnek)', value: 92, suffix: '%', icon: 'icon-star', demo: true }
    ],
    charts: [
      { id: 'ch-kategori', title: 'Kategoriye göre ürün dağılımı', type: 'donut', labels: [], values: [],
        description: 'Mağaza kataloğundaki ürünlerin kategorilere dağılımı.', demo: false, source: 'auto-category' },
      { id: 'ch-marka', title: 'Markaya göre ürün sayısı', type: 'bar', labels: [], values: [],
        description: 'Katalogdaki ürünlerin marka bazında sayısı.', demo: false, source: 'auto-brand' },
      { id: 'ch-ziyaretci', title: 'Aylık ziyaretçi sayısı (Temmuz – Aralık)', type: 'line',
        labels: ['Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], values: [820, 910, 1040, 1130, 1210, 1250],
        description: 'Örnek veridir; gerçek ziyaretçi istatistiği değildir.', demo: true, source: 'manual' },
      { id: 'ch-kampanya', title: 'Kampanya ilgisi (örnek)', type: 'bar',
        labels: ['Aksesuar Paketi', 'Kulaklık Haftası', 'iPhone 17 Seçkisi', 'Galaxy S26 Lansman'], values: [48, 62, 55, 40],
        description: 'Örnek veridir; kampanya ilgi düzeyini göstermek için hazırlanmıştır.', demo: true, source: 'manual' }
    ]
  }
};
