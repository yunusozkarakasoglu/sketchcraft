# Tasks.md

## Atölye arayüzü — durum

### Toolbar sistemi (TAMAM)

| # | İş | Durum |
| --- | --- | --- |
| T1 | Sağ panel › **Toolbars** sekmesi: oluştur / düzenle / göster-gizle / sil | ✅ |
| T2 | Düzenleyici: **Bar adı · sepetteki düğmeler (ikon) · ikonlu havuz · Kaydet/Vazgeç** | ✅ |
| T3 | Sayfadaki bar: **çerçevesiz**, yalnız hover'da tutamaç (yatayda solda, dikeyde üstte) | ✅ |
| T4 | **Tek satır / tek sütun** mecburi (`display: contents` gruplar) | ✅ |
| T5 | **Sağ tık menüsü**: Yatay · Dikey · Düzenle · Kilitle/Kilidi çöz · Kaldır | ✅ |
| T6 | Yön **bardir.ts**'te bar id'siyle saklanır (yerleşim akışı ezemez) | ✅ |
| T7 | Düzenleme penceresi: düğmelerin **ikonları**, açık = mavi, kapalı = soluk | ✅ |
| T8 | Gizlenen düğme **boşluk bırakmaz** (boyut görünür simge sayısına göre) | ✅ |
| T9 | Bırakılan yer **korunur** (snap yok); çakışırsa tek adımda **yanına** kayar | ✅ |
| T10 | Tutamaç **kendi şeridinde** (ilk düğmenin üstüne binmez) | ✅ |
| T11 | Örtüşen barlarda **seçili olan öne** gelir | ✅ |
| T15 | **Üst çubuk + menüleri her şeyin üstünde**: `.topbar` 1000, menubar 1000/1001 (bar 24/26) | ✅ |
| T14 | Bar kutusu **dolgulu** (`var(--panel)`, 9px köşe, 2px iç boşluk, hafif gölge) — şeffaf değil | ✅ |
| T13 | Katman sırası: **üst menüler barların üstünde** (`barZ` 26/24; menubar 31/32) | ✅ |
| T12 | KONUM (Alt/Üst/Sol/Sağ) seçicisi **kaldırıldı**; yer sürüklemeyle | ✅ |

### Görünüm / sahne

| # | İş | Durum |
| --- | --- | --- |
| V1 | Sahneler barı (header altı, tam genişlik; ekle/sil/adlandır/değişti/Güncelle) | ✅ |
| V2 | Sağ sabit panel + dikey **yazılı** sekmeler (aç/kapat; tekrar tık = kapat) | ✅ |
| V3 | Bölünmüş görünüm: 4 düzen, panel başına kamera, panel görünüm menüsü | ✅ |
| V4 | **Çift boş tık** → izometrik + tüm model ortalanır (bölünmüş görünümde aktif panele) | ✅ |
| V5 | İzometrik: **kırmızı eksen yatay, mavi Z dikey** (X=0 düzlemi, up=Z) | ✅ |
| V6 | Varsayılan rotate: eksen görünümleri (Üst/Ön/Sağ) dönmez, diğerleri döner | ✅ |
| V7 | Dönme ataleti kapalı (fare bırakılınca anında durur) | ✅ |
| V8 | Sağ panel genişliği **min 392 px** (%20+ ferah) | ✅ |

### Paneller / AI

| # | İş | Durum |
| --- | --- | --- |
| P1 | **Malzemeler** sekmesi (kütüphane + boya + dokular; Özellikler'den taşındı) | ✅ |
| P2 | LLM: panel dışında süren görev, yüzen **YZ** düğmesi, **seçime kilitli** görev | ✅ |
| P3 | YZ sekmesinde düzenlenebilir bağlantı (base url · model · anahtar · Dene · Kaydet · Düzenle) | ✅ |

### Sıradaki işler

| # | İş | Durum |
| --- | --- | --- |
| N1 | Kütüphane alt sekmeleri: **Dokular/Materyaller \| Modeller** + kapalı kategori akordeonları | ✅ |
| N3 | Ekleme penceresinde **dosya seçimi**: tüm import türleri (skp/dwg/ifc/obj/glb/fbx/stl/…+resim), `library_add` ile kütüphane klasörüne **kategori alt klasörüne** kopyalanır | ✅ |
| N2 | Ekleme penceresi: **ad · kategori (yeni kategori dahil) · ikon** → `kutuphanestore` (localStorage); **sayfanın ortasında** açılır | ✅ |
| N3 | **Eklentiler** sekmesi (toggle ↔ bar grupları) | ⬜ |
| N4 | Motor: `revolve` komutu + "line to surface" plugin'i | ⬜ |
| — | ~~Hizalama kılavuz çizgileri~~ | ❌ iptal (kullanıcı) |

## Kurulum / derleme

- [x] Hazır sürümler (SketchCraft v0.3.30 + RenderCraft v0.3.3) kuruldu, uçtan uca doğrulandı
- [x] Kaynaktan derleme: `cd app && npm run tauri build -- --bundles appimage --config /tmp/tauri-local.json`
      (imza adımı için `createUpdaterArtifacts:false`), AppImage `~/Applications/SketchCraft/yeni/`
- [x] `libudev-dev` (hidapi/SpaceMouse önkoşulu)
