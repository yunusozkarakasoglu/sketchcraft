# index.md — hızlı harita

## Komutlar

```bash
# motor + CLI (target/release/sketchcraft)
cargo build --release -p sketchcraft-core
# masaüstü uygulaması (paket: appimage) — önkoşul libudev-dev
cd app && npm run tauri build -- --bundles appimage
# tarayıcıda geliştirme (motor köprü + vite)
./target/release/sketchcraft bridge --port 5175        # 127.0.0.1:5175
cd app && npm run dev                                   # 127.0.0.1:5174

# kapı
cargo test --locked -p sketchcraft-core
cd app && npx tsc --noEmit -p . && npm run check && npm test

# AI (API sağlayıcısı)
./target/release/sketchcraft ai --config | --test | --set alan=değer
./target/release/sketchcraft ai "kutu ekle" --doc model.sketchcraft
```

Kurulu sürüm: `~/Applications/SketchCraft/SketchCraft_0.3.30_amd64.AppImage` · CLI `~/.local/bin/sketchcraft`.

## "X işini nerede yaparım?"

| İş | Dosya / yer |
| --- | --- |
| **AI sağlayıcısı (API)** | `core/src/ai.rs` — ayar `~/Documents/SketchCraft/ai.json` (0600), anahtar `SKETCHCRAFT_AI_KEY` veya dosya |
| AI araç şeması / çağrı | `core/src/mcp.rs` (`tools`, `handle_tool_call`), güvenlik `core/src/agentscope.rs` |
| AI köprü uçları | `core/src/http.rs` → `/ai/config`, `/ai/test`, `/ai/ask` |
| AI Tauri komutları | `app/src-tauri/src/lib.rs` → `ai_config`, `ai_config_set`, `ai_test`, `ai_ask` |
| AI bağlantısı (düzenlenebilir) | `app/src/aiconnection.tsx` — base URL · model · anahtar · **Dene** · **Kaydet** · **Düzenle**; hem YZ sekmesinde hem Ayarlar › AI'da aynı blok |
| AI arayüzü | `app/src/apichat.tsx` (API sohbet), `app/src/aisettings.tsx` (Ayarlar › AI = aiconnection), `app/src/aipanel.tsx` (sağlayıcı anahtarı her dalda; ajan yoksa otomatik API) |
| Claude Code sağlayıcısı | `app/src-tauri/src/agents.rs` + `app/src/agentchat.ts` |
| **Çalışma alanı (workspace)** | `app/src/workspace.ts` → `WORKSPACES` (id, name, blurb, tools[], leftTab, showLeft/Right, dock, styles, `layout?`, `rail?`) |
| Düzen (layout) | `app/src/uselook.ts` (`switchWs` çalışma alanının düzenini uygular), `Layout`: classic/floating/side/web/desktop |
| Yan panel sekmeleri | `app/src/sidetabs.ts` (`SideTab`, `panelTabs`) + `app/src/App.tsx` (`tabLabel`, `role="tablist"`) |
| Dikey ray | `app/src/webrail.tsx` (`text` = yazılı ray; aktif sekme ray üstünde kalır, tekrar tık = paneli kapat) + `styles/_web-layout.scss` (`.web-tray.text-rail`) |
| Sahneler barı | `app/src/scenesbar.tsx` + `styles/_scenesbar.scss` (`.app.has-scenes`); motor `rename_view` |
| Yüzen set denetimleri | `arranger.tsx` `FloatingSets` (her sette ad + 🔒 + ✕ + köşe tutamacı) · `arrange.ts` `hidden`/`pinned` bayrakları · kaldırılanlar Toolbars sekmesinden geri gelir |
| Toolbar başına denetimler | `toolbarstore.ts` `w/h/locked` + `toolbarspanel.tsx` `CustomBarSet` (sağ üst 🔒/✕, sağ alt köşe boyutlandırma) |
| Kullanıcı toolbar'ları | `app/src/toolbarstore.ts` (kalıcı, güvenli okuma) + `toolbarspanel.tsx` (liste/editor) + `App.tsx` `CustomBarSet` ile çizim; sekme `sidetabs.ts` `panelTabs(..., toolbars)` |
| Görünüm düğmeleri / panel görünümü | `cmdbuttons.tsx` (`viewIcon`, `viewButtons`) · `Viewport.setView/fitOwners` · `split.ts` `PANE_VIEWS` (6 yön + 4 izo 45° + alt) |
| Komut düğmeleri (barlarda) | `app/src/cmdbuttons.tsx` — `ExtraButton` kimlikleriyle (`cmd:split.*`), SVG **veri URL** ikon; `setExtraButtons` ile kaydedilir, set olarak yüzer (`atolye-views`) |
| Bölünmüş görünüm | `app/src/viewport/split.ts` (düzenler + kutular + tıklama) · `app/src/splitglyph.tsx` (seçici ikonları) · `Viewport.tsx` (düzen güdümlü N pane, panel başına kamera) · `styles/_quad.scss` |
| Channel Box / Öznitelikler / Anahat | `app/src/channelbox.tsx` (#412) |
| Şekiller (Katı/Delik) | `app/src/shapespanel.tsx` + `app/src/shapes.ts` + `holes.ts` |
| Sahneler (kayıtlı görünüm) | komut `SaveView` (`eye/target/fov/style/section/only`), panel `app/src/views.tsx` |
| Loft (Curviloft) | `core/src/loft.rs` + `tools.loft` menüsü + `app/src/loftpanel.tsx` |
| Bezier / eğri | `spline`, `bezier` komutları + `app/src/curvebar.tsx`, `curveedit.ts` |
| Push/Pull, Ofset, Follow Me | araçlar `push`, `offset`, `followme` |
| Plugin aç/kapa | `enabled` bayrağı (`app/src/plugins.tsx`, `useplugins.ts`) |
| Kütüphane | `app/src/library.tsx`, `librarywatch.ts`, `builtinmaterials.tsx` |
| Araç çubuğu | `app/src/toolbar.tsx` (`TOOL_INFO` sırası, `grip`, `+N more`) |
| Menü / kısayol | `app/src/menumodel.ts`, `menuactions.ts`, `shortcuts.tsx`, `keymapstore.ts` |
| Tema / deri | `app/src/skins.ts`, `appearance.tsx`, `styles/_tokens.scss` |
| Yerelleştirme | `app/src/locale-*.ts` (16 dil) |

## Tasarım girdileri (repoda değil)

- Şartname: `files/Sketchcraft-Workspace-Raporu.md` (403 satır, prototipin davranış kuralları)
- Prototip: `files/Dikey+Sekmeli+Sekiller+Arayuzu.tar.gz` (tek dosya React mock; yerleşim/davranış referansı)

## Atölye (bu çatalın arayüzü)

| Parça | Dosya |
| --- | --- |
| Çalışma alanı kaydı | `app/src/workspace.ts` (`atolye`: tools grupları, `layout:"web"`, `rail:"text"`, `scenesBar`, `cmdSet`) |
| Düzen geçişi | `app/src/uselook.ts` (`switchWs` çalışma alanının `layout`ını uygular) |
| Sahneler barı | `app/src/scenesbar.tsx` + `styles/_scenesbar.scss`; motor `rename_view` |
| Yazılı dikey ray | `app/src/webrail.tsx` (`text` modu; aktif sekme ray üstünde, tekrar tık = kapat) |
| Bölünmüş görünüm | `app/src/viewport/split.ts` (düzenler, kutular, tıklama, `PANE_VIEWS`, `SPLIT_RECTS`) + `Viewport.tsx` |
| Panel görünüm menüsü | `Viewport.tsx` overlay (`.pane-label`, `.pane-views`) + `api.setView/fitOwners` |
| Komut düğmeleri | `app/src/cmdbuttons.tsx` (`splitButtons`, `viewButtons`, SVG veri URL ikonlar) |
| Malzemeler sekmesi | `App.tsx` `materialsTabEl` (`BuiltinMaterials` + `paintSwatches` + `texturesPanel`) |
| Kullanıcı toolbar'ları | `toolbarstore.ts` (bars: groups, shown, locked) + `toolbarspanel.tsx` (liste + düzenleyici + `CustomBarSet`) |
| Bar yönü (satır/sütun) | `app/src/bardir.ts` — `sketchcraft.barDir`, bar id'siyle; yerleşim akışından bağımsız |
| Bar öne gelme | `app/src/barfront.ts` — dokunulan bar z-index 40 |
| Yüzen bar denetimleri | `arranger.tsx` `FloatingSets` (sağ tık menüsü: Yatay/Dikey/Düzenle/Kilitle/Kaldır) · `arrange.ts` `hidden`/`pinned`/`off` |
| AI görev store'u | `app/src/aichatstore.ts` (panel dışında sürer) + `aiconnection.tsx` (base url/model/anahtar/Dene/Kaydet/Düzenle) |

## Bilinen tuzaklar

- **Çeviri anahtarı yoksa ham anahtar görünür** (`tb.save` gibi). Yeni `t("x.y")` eklerken 16 dilin hepsine yaz; `locale.test.ts` yalnız kataloglar arası tutarlılığı denetler, eksik anahtarı yakalamaz.
- Toolbar düğmeleri **tek satır/tek sütun**: `.tool-buttons { display:flex; flex-wrap:nowrap }` + `.tool-group { display:contents }`. Grid/`cols` yolu yok; çok gruplu set 2 satıra bölünmesin.
- Bar yönü `bardir.ts`'te; `place.vertical` kullanma (yerleşim yeniden kurulunca düşüyordu).
- Perde (`position: fixed; place-items:center`) içindeki pencere **kendi `position`'ını `fixed` yapmamalı** — sol üste yapışır (`kt-add-win` hatası).
- Bar katmanı `barZ` = 24 (öndeki 26); `.topbar`/menubar 1000, açılan menü 1001 — **menü katmanına dokunma**, bar bunun altında kalır — bar z-index'ini 30 üstüne çıkarma, üst menü altında kalır.
- `ExtraButton.icon` **string (data URL)**; `currentColor` `<img>` içinde çalışmaz, nötr gri kullan.
- Çift tık sıfırlama: tarayıcı `dblclick` olayı (kendi sayaç/damga mantığı upstream tık sayacıyla çakışıyordu).
- İzometrik: kamera **X=0 düzleminde** ve `up=(0,0,1)`; yoksa kırmızı eksen çapraz, mavi eğik görünür.

- **Yazılı ray**: `.web-pill` taban yüksekliği 23px'tir; dikey yazıda bu, kelimenin boyu olur → `height: auto` şart, yoksa metin kırpılır.
- **Tepsi üstü**: `.app.has-scenes .web-tray { top: calc($bar + 42px) }` — sahne barı (34px) tepsinin üstünü örter, yoksa ilk sekme gizlenir.
- `editWs({showLeft:false,showRight:false})` paneli kapatır; klasik `.no-left.no-right` kuralı ikisini birlikte ister.
- `App.tsx`'te `split` adı **zaten** `arrange.ts`'in fonksiyonu; bölünmüş görünüm durumu bu yüzden `splitView` adında.
- `ExtraButton.icon` **string** (data URL) ister, ReactNode değil; SVG'de `currentColor` `<img>` içinde çalışmaz.
- Boyutlandırılan barlarda sütun sayısı **genişlikten** hesaplanır (`Math.floor((w-10)/35)`): dar bar = tek sütun (dikey), geniş bar = ızgara; `SetBody` `cols` verir, CSS `--tool-cols` kullanır.
- `.scenes-bar` **ızgara öğesi olarak bırakılırsa** (has-scenes) otomatik yerleşimle sayfanın dibine düşer; mutlak konum + `.stage { margin-top: 86px }` doğru bileşim.
- `panelTabs`'a yeni sekme eklerken **App.tsx'te iki çağrı** var (biri `leftTabs`, biri `tabs`); ikisi de güncellenmeli.
- Yüzen setler yalnız `movable` iken çizilir (`pointer: fine` + genişlik > 800px) — küçük/headless pencerede görünmez.
- Bölünmüş görünümde pane sayısı düzene göre 1/2/3/4; kameralar `quad.current.panes` içinde, ilk pane mevcut kamerayı korur.

- `app/src/viewmath.plain.ts` / `viewmath.wasm.ts` **üretilir** — elle düzenlenmez.
- Köprü jetonu `.bridge-token`; dev sunucu `/__bridge-token` ile verir.
- `layout` global bir ayardır; çalışma alanına bağlamak için `Workspace.layout` kullanılır (`switchWs` uygular).
- Deri/plugin kod dışı yolla da yapılabilir; kaynak değişikliği kapı + derleme ister.

## Son commit'ler

- Toolbar sistemi bitti: liste/düzenleyici (ikonlu sepet+havuz), tek satır/sütun, sağ tık menüsü, kilitle, dolgulu kutu
- Katman sırası: bar 24/26, bağlam menüsü 30, üst çubuk + menüleri **1000/1001**
- Görünüm: izometrik (kırmızı yatay, mavi dikey), çift boş tık sıfırlama (`dblclick`), varsayılan rotate
- AI: `core/src/ai.rs` + `sketchcraft ai` + `/ai/*` köprüsü + Tauri `ai_*` + `aichatstore`
- Çatal kurulumu ve mimari haritası (upstream tabanı `f1207111`)
