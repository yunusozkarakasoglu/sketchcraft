# Tasks.md

## Hedef 2 turu — Atölye arayüzü (kullanıcı istekleri)

| # | İş | Durum |
| --- | --- | --- |
| P4 | **Bölünmüş görünüm**: 4 düzen (2 sütun · sol sütun bölünmüş · sağ sütun bölünmüş · 2×2) + tek görünüm, panel başına kamera, görünüm çubuğunda ikonlu seçici | ✅ kod + test, derleme sürüyor |
| P2 | Toolbar grubu başlığında **Düzenle** (satır × sütun, yatay/dikey) + **Kilit** | ⬜ |
| P3 | Sürüklerken **hizalama kılavuzları** (kırmızı kenar/merkez, mavi eşit aralık) + ölçü etiketi | ⬜ |
| P1 | **Kütüphane → Modeller \| Dokular/Materyaller**; malzeme seçimi kütüphaneden, ayarları Özellikler'de | ⬜ |
| P5 | Hazır 6 çalışma alanını **tamamen kaldır**; kullanıcı kendi çalışma alanını (tema + araç seti + düzen) yaratır | ⬜ |
| P6 | Panel içerikleri: Eklentiler toggle'ları, Görünümler | ⬜ |

## Faz 0 — Checkpoint ve derleme

- [x] `libudev-dev` kuruldu (hidapi/SpaceMouse önkoşulu)
- [x] Hafıza dosyaları güncellendi + commit + push (checkpoint)
- [ ] `npm run tauri build -- --bundles appimage` → yeni AppImage
- [ ] Yeni AppImage'ı `~/Applications/SketchCraft/` içine al, `~/.local/bin` bağlarını + `.desktop` yolunu güncelle
- [ ] Uygulamada doğrula: **Atölye** çalışma alanı (sağ dikey yazılı ray) + **AI** sekmesi (Claude Code | API) + Ayarlar › AI

## Faz 1 — Atölye çalışma alanı (iskelet) ✅

- [x] `workspace.ts`: `atolye` kaydı + `layout?` ve `rail?` alanları
- [x] `uselook.ts`: çalışma alanı kendi düzenini getirir
- [x] `webrail.tsx` + `_web-layout.scss`: dikey **yazılı** ray (ikonsuz, aktif işaretli)
- [x] `phoneui.tsx` STRIP + `paper.test.ts` kimlik listesi
- [x] 16 dilde `app.ws.atolye.name` / `.blurb`

## Faz 2 — Sahneler barı (üst şerit) ✅

- [x] `core/src/commands`: `rename_view` + `core/tests/scene_delta.rs` testi
- [x] Dikey yazılı ray: panel rayın **solunda**, ikonsuz, aktif sekmeye tekrar tık = kapat
- [x] Sahne barı header altına sabitlendi (`has-scenes`), model 34 px aşağıda
- [x] `app/src/scenesbar.tsx`: sekme listesi, `+ Yeni Sahne`, çift tık adlandır, `×` sil (son sahne silinmez)
- [ ] Kaydetme: `SaveView` (eye/target/fov + `style` = Styles; `parallel`, `xray`, `notes`…)
- [ ] "değişti" işareti + **Görünümü Güncelle**
- [ ] Yalnız `atolye` düzeninde görünür (diğer çalışma alanları etkilenmez)
- [ ] `styles/_scenesbar.scss`, locale (16 dil), test

## Faz 3 — Özel yüzen barlar (Loft / Bezier / Push-Pull)

- [ ] `app/src/floatbar.tsx`: tutamaç (nokta ızgara), serbest sürükleme, çift tık = varsayılan konum, z-index
- [ ] **Loft** grubu: Loft (var), Süpürme = `followme` (var), Ray (loft `rails`), **Revolve → Faz 6**
- [ ] **Bezier** grubu: `spline`/`bezier` araçları + kalem
- [ ] **Push/Pull** grubu: `push`, `offset`, `followme`
- [ ] Grup görünürlüğü Eklentiler toggle'larına bağlı (Faz 5 ile)

## Faz 4 — Kullanıcı Toolbars paneli

- [ ] İkon havuzu (TOOL_INFO + plugin butonları) → sepet, sırala, ayraç ekle
- [ ] Konum: Alt / Üst / Sol / Sağ; Göster/Gizle, Düzenle, Sil
- [ ] Saklama: `uselook` (kişisel tercih); float bar Faz 3 bileşenini yeniden kullanır

## Faz 5 — Paneller

- [ ] Kütüphane: **Dokular/Materyaller | Modeller** alt sekmeleri + ŞEKİLLER kategorisi (Katı/Delik mevcut)
- [ ] **Eklentiler** sekmesi: arama + Tümü/Kurulu/Aktif + toggle (mevcut `enabled`) → Faz 3 gruplarını göster/gizle
- [ ] **Görünümler** sekmesi + **Channel Box** grubu (tek Anahat kararı)

## Faz 6 — Motor

- [ ] `revolve` komutu: profil + eksen + açı + segments (`core/src/commands/` + `commands/command.rs` + Rust testi)
- [ ] "line to surface" plugin'i: seçili profiller → `loft` (form + sonuç tablosu)

## Tamamlanan

- [x] Hazır sürüm kurulumu (SketchCraft + RenderCraft), uçtan uca doğrulama
- [x] Kaynak klon + GitHub çatalı, `origin`/`upstream`, ilk commit/push
- [x] Genişletme yüzeyi araştırması + 5 hedefin dosya eşlemesi
- [x] **AI sağlayıcısı (hedef 2)**: `core/src/ai.rs`, CLI, `/ai/*` uçları, Tauri komutları, Ayarlar › AI, AI sekmesi sağlayıcı anahtarı; uçtan uca test (info → shape+paint → render)
- [x] **Atölye faz 1 (hedef 5)**: workspace + yazılı dikey ray + düzen geçişi
