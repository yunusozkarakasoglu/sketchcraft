# SketchCraft — Proje Kuralları (fork)

Bu depo, `jasonsutter87/sketchcraft` projesinin **kişisel çatalıdır** (`yunusozkarakasoglu/sketchcraft`).
Amaç: uygulamayı kendimize göre özelleştirmek. Upstream ile uyum korunur.

## 1. Uzak Depolar

| Ad | Depo | Yetki |
| --- | --- | --- |
| `origin` | `github.com/yunusozkarakasoglu/sketchcraft` | push serbest (HTTPS + `gh` kimliği) |
| `upstream` | `github.com/jasonsutter87/sketchcraft` | **yalnız fetch** — asla push yok |

- Varsayılan dal: `develop` (upstream de bunu kullanır).
- Değişiklik `develop` üzerinde; özellik dalları `ozellik/<ad>`.
- Güncelleme: `git fetch upstream && git merge upstream/develop` (çatışmada upstream davranışı korunur).

## 2. Görev Akışı

`AGENTS.md` → `index.md` → ilgili kaynak → planla → uygula → **kapı** → commit → push.

**Kapı (commit öncesi zorunlu):**

```bash
cargo test --locked -p sketchcraft-core -p sketchcraft-viewmath
cd app && npx tsc --noEmit -p . && npm run check && npm test
```

Tam derleme: `cargo build --release -p sketchcraft-core`, `cd app && npm ci && npm run tauri build`.

## 3. Özelleştirme Politikası

- **Önce kod dışı yol:** tema/deri (`~/Documents/SketchCraft/Skins/*.sketchskin`), plugin
  (`~/Documents/SketchCraft/Plugins/`), Window › Scripts (JS/Ruby). Bunlar repoya dokunmaz.
- **Sonra kaynak:** marka, varsayılanlar, araç/menü/kısayol düzeni → ilgili dosya, `index.md`'de eşlenmiştir.
- **Katman kuralı (upstream):** mantık Rust (`core/`), arayüz yalnız ekran (`app/src/`). TS'e iş mantığı yazılmaz.
- **Test kuralı (upstream):** davranış değişikliği testiyle gelir; yeni araç `tools/ui-tests/tools.mjs` senaryosu
  olmadan suite'i düşürür; `viewmath` değişince `node tools/viewmath/build.mjs` çalıştırılıp üretilen dosyalar commit edilir.
- Upstream'e gönderilecek nitelikte düzeltmeler ayrı dalda tutulur (ileride PR).

## 4. Tuzaklar

- Testleri **gerçek modele** karşı çalıştırma: `SKETCHCRAFT_DOC`, `HOME`, `XDG_CACHE_HOME` geçici klasöre verilir.
- `rust-toolchain.toml` Rust **1.99.1**'i sabitler (ilk derlemede indirilir); Node **22** istenir.
- Kurulu uygulama repoda değil: `~/Applications/SketchCraft/`. Kaynaktan derlenen ikili `target/release/`.
- `.gitignore` `*.png` dosyalarını eler (beyaz liste dışında) — ekran görüntüsü commit edilmez.

## 5. Commit / Push

- Mesaj: `alan: kısa açıklama` (örn. `marka: pencere adı ve ikonlar özelleştirildi`).
- Her tamamlanan adımdan sonra commit; iş bitince `Tasks.md` → `Roadmaps.md` → `index.md` güncelle, sonra push.
- Push: `git push origin develop`. `upstream`'e push yok.
