# Tasks.md

## Atölye arayüzü — durum (kullanıcı istekleri)

**Son durum (özet):** toolbarlar tek satır/tek sütun, yön `bardir.ts`'te bar id'siyle; sağ tık menüsü (Yatay/Dikey/Düzenle/Kilitle/Kaldır); düzenleme penceresi ikonlu (mavi= açık, soluk=kapalı); çift boş tık → izometrik + ortalama (tarayıcı `dblclick`); sağ panel min 392 px; bölünmüş görünümde panel rotate düzeltildi; sağ panelde **Malzemeler** ve **Toolbarlar** sekmeleri; AI: arka planda görev + yüzen YZ düğmesi + seçime kilitli görev.

| # | İş | Durum |
| --- | --- | --- |
| A1 | Çalışma alanı `atolye` (araç grupları, kütüphane, web düzeni, yazılı ray) | ✅ |
| A2 | Sahneler barı (header altı, tam genişlik; ekle/sil/adlandır/değişti/Görünümü güncelle) | ✅ |
| A3 | Sağ sabit panel + dikey **yazılı** sekmeler (aç/kapat; aktif sekmeye tekrar tık = kapat) | ✅ |
| A4 | Bölünmüş görünüm: 4 düzen (2 sütun · sol/sağ sütun bölünmüş · 2×2), panel başına kamera | ✅ |
| A5 | Panel başına **görünüm menüsü** (6 yön + 4 izo 45° + alt + sığdır) ve **serbest döndürme** | ✅ |
| A6 | Yüzen **görünüm ikon çubuğu** (6 yön · izo · 4 izo köşe · sığdır · seçiliye odak) | ✅ |
| A7 | Geniş `.views` çubuğu Atölye'de kaldırıldı; sahneler kendi barında | ✅ |
| A8 | LLM: panel dışında süren görev (sekme değişse de), yüzen YZ düğmesi, **seçime kilitli** görev | ✅ |
| A9 | **Malzemeler** sekmesi (kütüphane + boya + dokular; Özellikler'den taşındı) | ✅ |
| A10 | Her yüzen barlıkta **🔒 kilit / ✕ kapat / köşe boyutlandırma**; boyut = genişliğe göre sütun (dar = dikey) | ✅ |
| A11 | Kullanıcı **Toolbars** sekmesi (oluştur/düzenle/göster-gizle/sil, ikon havuzu) | ✅ |
| A12 | **Dock bölgeleri** (üst · sol · sağ · alt mavi alanlar) — sürükleyince görünür, bırakınca bar oraya park eder | ✅ |
| A13 | Grup düzenleme: satırdaki düğme sayısı + **yatay/dikey** (⚙ düğmesi, her barda) | ✅ |
| A14 | Bar ayarı sürükleyince korunur; örtüşen barlarda seçili olan öne gelir | ✅ |
| A15 | Toolbar editörü **KONUM** (Alt/Üst/Sol/Sağ float); sayfada bar yalnız tutamaçla (çerçevesiz) | ✅ |
| A16 | Bırakılan **bölge yönü kesin** (sol/sağ dikey, üst/alt yatay) + bar adı etiket olarak | ✅ |
| A17 | ~~Sabitleme panelleri~~ kaldırıldı; toolbarlar **tek satır / tek sütun** | ✅ |
| A18 | ~~Hizalama kılavuz çizgileri~~ | ❌ iptal (kullanıcı) |
| A35 | Toolbars panelinden **KONUM** kaldırıldı; sepet çipleri **ikon** gösteriyor | ✅ |
| A34 | Toolbars panelinde **ham anahtar** kalmadı (9 çeviri eklendi) · ikon havuzu **ikonlarla** (6 sütun, ad tooltip) | ✅ |
| A33 | İzometrik: **kırmızı eksen yatay, mavi dikey** (X=0 düzlemi, up=Z) · rotate **varsayılan** davranışa döndü | ✅ |
| A32 | Sıfırlama **tarayıcının dblclick**'i ile (tam 2 tık); sabit şerit ve pane rotate geri alındı | ✅ |
| A31 | Çift boş tık → **izometrik + ortalama** (zaman damgası, 400 ms; panel içinde panele) | ✅ |
| A30 | Atölye'de **sabit sol araç şeridi kaldırıldı** (yalnız yüzen MAIN bar, sağ tık menülü) · sıfırlama **iki ardışık boş tık** | ✅ |
| A29 | Bar yönü **ayrı depoda** (bardir.ts) → dikey kesin çalışıyor · split panel: pan deltası normal, ortografik→perspektif, çift tık aktif panele izometrik | ✅ |
| A28 | Dikey bar (custom barlarda da sağ tık menüsü) · split görünümde çift tık **aktif panele** izometrik · sağ panel **min 392px** | ✅ |
| A27 | Dikey bar gerçekten dikey (float yerleşimi `vertical` korunuyor) · **dönme ataleti kapalı** · sıfırlama **çift tık** · sağ panel **%20 geniş** | ✅ |
| A26 | Yatay bar **tek satır** (gruplar `display: contents`); grid/cols yolu kaldırıldı — yeni barlarda da aynı hata olmaz | ✅ |
| A25 | Gizlenen simge **boşluk bırakmıyor**: bar boyutu görünür simge sayısına göre dinamik | ✅ |
| A24 | Tutamaç konumu **satır içi stille sabit** (yatay=solda, dikey=üstte) · bırakma **tek adım** (bıraktığın yer) | ✅ |
| A23 | Tutamaç yatayda **solda** (satır düzeni sabit) · çakışan bar **yanına kayar** · düzenleme penceresi **ikonlarla** | ✅ |
| A22 | Bar bıraktığın yerde kalır (snap yok) + **dikey/yatay ayarı sürüklerken korunur** | ✅ |
| A21 | Tutamaç yatayda **solda** / dikeyde **üstte**; sağ tık menüsü çalışır + **Kilitle/Kilidi çöz** | ✅ |
| A20 | Bar yalnız **tek satır / tek sütun**; başlık, boyutlandırma, tutamaç menüsü kaldırıldı (menü = sağ tık) | ✅ |
| A19 | Bara **sağ tık menüsü** (Yatay · Dikey · Düzenle · Kaldır) + **düzenleme penceresi** (mavi = açık, soluk = kapalı) | ✅ |
| A17 | Boş alana tık → görünüm izometrik + ortala | ✅ |
| A15 | Kütüphane alt sekmeleri (`Modeller \| Dokular/Materyaller`) + dinamik kategoriler | ⬜ |
| A16 | Eklentiler sekmesi (toggle ↔ bar grupları) | ⬜ |

## Faz 0 — Kurulum ve derleme

- [x] Hazır sürümler kuruldu (SketchCraft v0.3.30 + RenderCraft v0.3.3), uçtan uca doğrulandı
- [x] Kaynaktan derleme: `npm run tauri build -- --bundles appimage --config /tmp/tauri-local.json`
      (imza adımı için `createUpdaterArtifacts:false`; AppImage `~/Applications/SketchCraft/yeni/`)
- [x] `libudev-dev` (hidapi/SpaceMouse önkoşulu)

## Tamamlanan (eski)

- [x] GitHub çatalı + `origin`/`upstream`, hafıza dosyaları, ilk commit
- [x] AI sağlayıcısı: `core/src/ai.rs` (OpenAI-uyumlu, araç şeması MCP'den, agentscope kuralları), CLI `sketchcraft ai`,
      köprü `/ai/*`, Tauri komutları, Ayarlar › AI = YZ sekmesinde düzenlenebilir bağlantı
- [x] Atölye çalışma alanı + yazılı ray + düzen geçişi
