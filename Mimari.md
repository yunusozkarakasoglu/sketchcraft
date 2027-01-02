# Mimari.md

## Katmanlar

```
core/        Rust motor: model, komutlar, içe/dışa aktarma, render, CLI, MCP
viewmath/    Rust: her imleç hareketinde gereken matematik (snap, kesişim)
             → motorda crate, pencerede WebAssembly (app/src/viewmath.wasm.<...>)
app/src/     React + three.js arayüz: ekranlar, araçlar, paneller (iş mantığı YOK)
app/src-tauri/ Tauri 2 kabuğu: pencere, menü, dosya, güncelleyici
web/         tarayıcı sürümü (WASM motor)
tools/       demo kaydı, UI suite'leri, tombstones (ölü kod), viewmath derleyici
```

**Karar:** mantık Rust'ta, arayüzde yalnız ekran. İstisnalar `CONTRIBUTING.md`'de sayılır
(kamera, imleç mesafesi, önizleme çizimi, isabet seçimi, Outliner satırları, UV seçim/zoom).

## Motor içi

- Tek `Command` enum'u (`commands/command.rs`), JSON ↔ varyant. `Engine::exec_json` çalıştırır,
  `mutates()` geri alınabilirliği söyler, `Engine::run` alan dosyasına dağıtır (`commands/`).
- `model.rs`: kaynaklanmış köşe, kenar, delikli düzlemsel yüz; grup/komponent/tag/rehber/görünüm.
- `scene.rs`: çizim için üçgen/kenar/outliner; UI'ya `Bulk::encode` ile tipli dizi olarak gider.
- `live.rs`: model tek dosyada paylaşılır (uygulama + köprü + ajan). Kaydetme: serileştir → kilitle →
  damga denetimi → yedek → geçici dosyaya yaz → rename. Çakışmada "insanın verisi kazanır".
- `policy.rs`: plugin/ajan yetki listesi. `pt.rs`: path tracer + denoiser.

## Arayüz içi

- `App.tsx` yerleşim/menü/komut paleti; durum hooks'ta (`usefiles.ts`, `uselook.ts`, `useplugins.ts`).
- `Viewport.tsx` (6.5k satır) tüm araçlar (basış + hareket adımı), snapping, eksen gizmo'su.
- Paneller tek dosya birer: `buildpanels.tsx`, `library.tsx`, `entityinfo.tsx`, `materialspanel.tsx`,
  `renderdialog.tsx`, `cutplan*`… ortak parçalar `panelkit.tsx`, diyaloglar `sheet.tsx`.
- Stil SCSS: `styles/main.scss` sıralı partial listesi; çalışma anında tema → CSS özel değişkenleri
  (`_tokens.scss`, `skins.ts`'ten).
- Deri (skin): renk token'ları + yarıçap + font + isteğe bağlı araç ikonları; `.sketchskin` dosyası
  olarak `~/Documents/SketchCraft/Skins` altında paylaşılabilir.
- Komut yolu: masaüstünde Tauri, tarayıcıda köprü (`engine.ts`).

## Yapılandırma ve sabitler

- Sürüm dört yerde birlikte artar: `core/Cargo.toml`, `app/src-tauri/Cargo.toml`,
  `app/src-tauri/tauri.conf.json`, `app/package.json`.
- Rust sürümü `rust-toolchain.toml`'de sabit (1.99.1); CI aynı sürümü kurar.
- Marka: `brand/beaver.py` ikon/banner üretir; `app/src-tauri/icons/` paket ikonları.
- Tauri kimliği `com.jasonsutter.sketchcraft` — kendi dağıtımımızda değişmeli (güncelleyici imzası da).

## Güvenlik kararları (upstream)

Köprü jetonu + aynı-köken + `lsof` süreç denetimi · sıkı CSP · fuzz'lanmış içe aktarıcılar ·
sandbox'lı plugin (QuickJS) · ajanlar çalışma klasörüne kapatılır · atomik kaydetme + yedek ·
imzalı güncelleme.

## Özelleştirme sırası (bizim kararımız)

1. Kod dışı: deri + plugin + Window › Scripts.
2. Marka ve varsayılanlar: `tauri.conf.json`, `brand/`, `skins.ts` varsayılanları, `toolbar.tsx`/`workspace.ts`.
3. Yeni yetenek: motor komutu (`core/`) + test, gerekirse viewport aracı (+ UI suite senaryosu).

## Bu çatalın katmanları

### AI katmanı (`core/src/ai.rs`)

```
ai_ask (Tauri) ─┐
/ai/ask (köprü) ─┼→ ai::ask() → POST {base_url}/chat/completions (ureq, https-only, 180 s)
CLI `ai` ───────┘        │
                         ├→ araç şeması: mcp::tools()  (info / run / render)
                         └→ araç çağrısı: mcp::handle_tool_call() → agentscope kuralları
```

- Ayarlar `ai.json` (canlı model dosyasının yanında, 0600); anahtar hiçbir cevapta geri dönmez.
- `layout` global ayardır; bir çalışma alanına düzen bağlamak için `Workspace.layout` ( `switchWs` uygular ).
- Ray çeşidi `Workspace.rail: "icons" | "text"` — Atölye yazılı rayı kullanır.

### Karar günlüğü

| Karar | Gerekçe |
| --- | --- |
| Atölye = yeni **Workspace**, yeni global Layout değil | Classic/floating düzenleri bozulmaz, upstream birleşmesi temiz kalır |
| Sağda **tek Anahat** sekmesi | İkinci Anahat aynı içeriğin kopyasıydı (`SideTab` tekil anahtar) |
| **Revolve** motor komutu olarak | Plugin'e özel kalmasın; CLI/MCP/UI aynı anda kazansın |
| Yüzey grubunun adı **Loft** | Motorun gerçek adı (`loft.rs`, #27), Curviloft sadece esin kaynağı |
| AI aracı olarak MCP şeması yeniden kullanıldı | Tek doğruluk kaynağı; yeni araç MCP'ye eklenince AI da kazanır |

### Kütüphane (#atolye): kategori nerede yaşar

- **Klasörler**: kütüphane dizininde kategori = alt klasör. `cmd library_add {paths, dir}` dosyayı kopyalar
  (`dir` = kategori), `cmd library` klasörü okur → `entries[].collection` kategori adı.
- **JSON**: `localStorage["sketchcraft.kutuphane"]` yalnız **kutucuk bilgisi** (ad, tür, kategori, ikon, dosya yolu).
  Dosyanın kendisi klasörde, metadata yerel JSON'da.
- **Hazır dokular**: `public/textures/index.json` (kategori + dosya + gerçek ölçü) → `BuiltinMaterials` akordeonları.

### Katman sırası (z-index) — pencere içinde ne neyin üstünde

| Katman | Değer | Neden |
| --- | --- | --- |
| Sahne / tuval | — | en altta |
| Sağ panel, sahne barı | 15-18 | modelin yanında durur |
| Yüzen bar (varsayılan) | 24 | sahne içeriğinin üstünde |
| Yüzen bar (öne alınmış) | 26 | yalnız komşularının üstünde |
| Bağlam menüsü / dropdown | 30 | her şeyin üstünde açılır |
| Bar sağ tık menüsü · düzenleme perdesi | 60 · 61 | barın kendi menüsü |
| **Üst çubuk ve menüleri** | **1000 · 1001** | hiçbir şey kapatamaz |

**Kural:** `z-index` taşıyan bir kapsayıcı, çocuklarının tavanıdır. `.topbar` 20 iken menüye 32 vermek işe yaramıyordu;
bu yüzden menü ailesi (`.topbar`, `.menubar-wrap`, `.menubar`, `.menubar-menu`) birlikte 1000/1001'e taşındı.

### Atölye katmanı (#atolye)

```
workspace.ts  ── atolye kaydı (tools, layout:"web", rail:"text", scenesBar, cmdSet)
uselook.ts    ── switchWs: çalışma alanının düzenini uygular
App.tsx       ── sahne barı, ray, paneller, yüzen setler (MAIN + atolye-views + atolye-views-bar + özel barlar)
  ├─ FloatingSets (arranger.tsx): her yüzen sette ad + 🔒 + ✕ + köşe boyutlandırma; boyut Place.w/h
  ├─ CustomBarSet (toolbarspanel.tsx): kullanıcı barları, aynı denetimler
  └─ komut düğmeleri (cmdbuttons.tsx) EXTRA'ya kaydedilir → setlerde çalışır
Viewport.tsx  ── split.ts düzenleri (N pane), panel kameraları, setView/fitOwners
```

**Kararlar:** (1) Atölye yeni bir Workspace, global Layout değil. (2) Sahne barı ızgara öğesi değil, mutlak konum +
`stage { margin-top: 86px }`. (3) Panel açıkken `stage` sağdan panel kadar pay bırakır. (4) Boyutlandırılan barda
sütun sayısı genişlikten hesaplanır (dar = dikey). (5) Yerleşik barların adları `useSetName` içinde eşlenir.
