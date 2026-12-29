# Tasks.md

## Hedef 0 — İlk derleme (önkoşul)

- [x] `cargo build --release -p sketchcraft-core` (motor + `ai` modülü)
- [ ] `libudev-dev` kur (SpaceMouse/hidapi için; derleme bunu bekliyor): `sudo apt install -y libudev-dev`
- [ ] `cd app && npm run tauri build -- --bundles appimage` (~
- [ ] Yeni AppImage'ı `~/Applications/SketchCraft/` içine koy, bağları güncelle

## Hedef 1 — Dikey sekmeli menü paneli

- [ ] `sidetabs.ts`: `SideTab` union'a kendi sekmelerimiz (ör. `toolbox`, `metraj`, `ai-api`), `ALL` listesi
- [ ] `App.tsx`: `tabLabel` + panel gövdesi eşlemesi + `role="tablist"` dikey yerleşim
- [ ] `webrail.tsx`: `RAIL_ICONS`'a yeni sekmelerin ikonları
- [ ] `workspace.ts` `leftTabs()`: hangi workspace'te görüneceği
- [ ] `styles/_workspaces.scss` dikey şerit stilleri + locale anahtarları (`tab.*`)

## Hedef 2 — LLM entegrasyonu (API)

- [ ] `app/src-tauri/src/apichat.rs`: OpenAI-uyumlu `/chat/completions` + tool calling, `ureq` (rustls)
- [ ] `lib.rs`: `agent_ask_api(app, ask, on: Channel<Value>)` — olay şeması mevcut `AgentEvent` ile aynı
- [ ] Araç şeması: `core/src/mcp.rs::tools()` yeniden kullan (`sketchcraft_info`, `sketchcraft_run`, `sketchcraft_render`)
- [ ] Güvenlik: `core/src/agentscope.rs` limitleri (pin, silme onayı, geri alma) aynen uygulanır
- [ ] Ayarlar: Settings › AI (base URL, model, anahtar) — anahtar `app_data_dir` 0600, loglanmaz
- [ ] Sağlayıcı seçimi AI sekmesinde: "Claude Code (yerel)" | "API"

## Hedef 3 — Kendi toolbar seti

- [ ] Kullanılacak araç listesini belirle (50 araçtan seçim)
- [ ] `workspace.ts` `WORKSPACES[].tools` gruplarını kendi düzenimize göre yaz
- [ ] Kendi ikon seti: deri `icons` alanı (`app/src/classicicons.ts` deseni)
- [ ] Taşma/`+N more` ve satır sayısını kontrol et (`ROWS_KEY`)

## Hedef 4 — Kendi eklentilerimiz

- [ ] `line-to-surface` plugin: iki+ profil seç → `loft` komutu (profiles, rails, smooth, closed) → panelde sonuç
- [ ] TR profil kesit kütüphanesi (NPU/NPI/kutu profil → katı)
- [ ] Metraj/teklif plugin'i (seçim → alan/hacim/adet tablosu → CSV)
- [ ] Her plugin `~/Documents/SketchCraft/Plugins/<ad>/` + `plugin.json` + `main.js`; toolbar butonu ikonuyla

## Hedef 5 — Kendi workspace'imiz

- [ ] `WorkspaceId` union'a id (ör. `atolye`)
- [ ] `WORKSPACES` kaydı: tools[], `leftTab`, `showLeft/showRight`, `dock`, `styles`
- [ ] locale `app.ws.<id>.blurb` + workspace adı
- [ ] `skins.ts` bu workspace'i varsayılan yapan deri (isteğe bağlı)

## Notlar / tuzaklar

- **Loft zaten motor içinde** (`core/src/loft.rs`, 804 satır; `tools.loft` menüsü + `app/src/loftpanel.tsx`).
  "Line to surface" için yeni geometri yazılmaz; eksik olan hızlı akış plugin'e yazılır.
- AI panelinin bugünkü tek sağlayıcısı Claude Code CLI'ıdır (`agents.rs`, PATH'te `claude` arar).
- CSP `connect-src`'te serbest https yok → API çağrısı **Rust tarafında** yapılır, tarayıcıdan değil.
- Yeni menü öğesi/side tab/workspace eklemek testleri düşürebilir: `app/tests/menus.test.ts`, `npm run check`, `npx tsc --noEmit`.

## Tamamlanan

- [x] v0.3.30 hazır sürüm kuruldu (`~/Applications/SketchCraft/`)
- [x] RenderCraft v0.3.3 kuruldu (`~/RenderCraft`)
- [x] Kaynak klon + GitHub çatalı (`origin`/`upstream`), ilk commit ve push
- [x] Genişletme yüzeyi araştırması + 5 hedefin dosya eşlemesi
- [x] **AI sağlayıcısı (hedef 2)**: `core/src/ai.rs` (ayar 0600, OpenAI-uyumlu, MCP araçları, agentscope kuralları), CLI `sketchcraft ai`, köprü `/ai/*`, Tauri komutları, Ayarlar › AI, AI sekmesi Claude Code | API, 16 dilde metinler. Uçtan uca doğrulandı (info → shape+paint → render, modelde Box).
- [x] **Atölye çalışma alanı (hedef 5, faz 1)**: `WORKSPACES`'e `atolye` (araç grupları, kütüphane, web düzeni), `uselook` düzen geçişi, dikey **yazılı ray** (`webrail.tsx` + SCSS), phoneui + test güncellemesi. `tsc` + `npm run check` + 37 test yeşil.
