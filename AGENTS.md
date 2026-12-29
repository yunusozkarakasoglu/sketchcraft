# SketchCraft — Proje Kuralları (fork)

Bu depo, `jasonsutter87/sketchcraft` projesinin **kişisel çatalıdır** (`yunusozkarakasoglu/sketchcraft`).
Amaç: uygulamayı kendimize göre özelleştirmek (AI sağlayıcısı, Atölye çalışma alanı, özel barlar, plugin'ler).
Upstream ile uyum korunur.

## 1. Uzak Depolar

| Ad | Depo | Yetki |
| --- | --- | --- |
| `origin` | `github.com/yunusozkarakasoglu/sketchcraft` | push serbest (HTTPS + `gh` kimliği) |
| `upstream` | `github.com/jasonsutter87/sketchcraft` | **yalnız fetch** — asla push yok |

- Varsayılan dal: `develop`. Özellik dalları: `ozellik/<ad>`.
- Güncelleme: `git fetch upstream && git merge upstream/develop`.
- **Checkpoint kuralı:** köklü bir değişikliğe başlamadan önce hafıza dosyaları güncel + commit + push.

## 2. Görev Akışı (adım adım, dağınık değil)

1. `AGENTS.md` → `index.md` → ilgili kaynak.
2. Planı **todo listesine** dök (her adım tek commit'lik).
3. Adımı bitir → **kapı** → commit → todo'yu tamamla. Bir sonraki adıma geçmeden kapı yeşil olmalı.

**Kapı (commit öncesi zorunlu):**

```bash
cargo test --locked -p sketchcraft-core -p sketchcraft-viewmath   # dokunulan alan varsa
cd app && npx tsc --noEmit -p . && npm run check && npm test
```

**Derleme (paket):** `cd app && npm run tauri build -- --bundles appimage` (~25-35 dk, 4 çekirdek).
Önkoşul: `libudev-dev` (hidapi/SpaceMouse) — kurulu.

## 3. Özelleştirme Politikası

- **Önce kod dışı yol:** deri (`.sketchskin`), plugin (`~/Documents/SketchCraft/Plugins/`), Window › Scripts.
- **Sonra kaynak:** marka, varsayılanlar, araç/menü düzeni → `index.md`'deki eşleme.
- **Katman kuralı (upstream):** mantık Rust (`core/`), arayüz yalnız ekran (`app/src/`).
- **Upstream'e dokunma ilkesi:** yeni özellikler mevcut varsayılanları bozmadan eklenir
  (ör. Atölye = yeni `Workspace` kaydı; Classic düzen aynen kalır).
- **Test kuralı:** davranış değişikliği testiyle gelir; yeni araç `tools/ui-tests/tools.mjs` senaryosu ister;
  `viewmath` değişince `node tools/viewmath/build.mjs` çalıştırılıp üretilen dosyalar commit edilir.

## 4. Tuzaklar (öğrenilmiş)

- Testleri **gerçek modele** karşı çalıştırma: `SKETCHCRAFT_DOC`, `HOME`, `XDG_CACHE_HOME` geçici klasöre.
- `rust-toolchain.toml` Rust **1.99.1**'i sabitler; Node **22** istenir (bizde 24).
- **Yerelleştirme testi `null` kabul etmez** (en/it hariç): yeni anahtar 14 dile gerçek çeviriyle girer.
- `app/tests/paper.test.ts` çalışma alanı kimlik listesini **birebir** denetler; yeni workspace → test güncellenir.
- `app/src/phoneui.tsx` `STRIP: Record<WorkspaceId, ...>` — yeni workspace zorunlu.
- Yavaş makine: `tiles/panels/fasteners/kitbash` testleri performans iddiası içerir (10 sn), bu makinede düşer — bizim değişiklikle ilgisiz.
- `.gitignore` `*.png` eler; `files/` (kullanıcı tasarım girdileri) repoya girmez.
- Kurulu uygulama repoda değil: `~/Applications/SketchCraft/`.

## 5. Commit / Push

- Mesaj: `alan: kısa açıklama` (örn. `atolye: sahneler barı`).
- Push: `git push origin develop`. `upstream`'e push yok.
