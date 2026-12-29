# SketchCraft — kişisel çatal

[SketchCraft](https://github.com/jasonsutter87/sketchcraft), ücretsiz bir 3B ev/mobilya/3D baskı modelleme
uygulamasıdır (SketchUp dosyalarını açar, MIT lisanslı). Bu depo, uygulamayı **kendimize göre
özelleştirmek** için açılmış kişisel çataldır: `yunusozkarakasoglu/sketchcraft`.

> İngilizce tanıtım, kurulum tabloları ve ekran görüntüleri upstream README'sinde: [`README.md`](README.md).

## Ne var

- **Modelleme**: çiz–çek–yükselt, kesin ölçü girişi, katı işlemleri, komponentler, tag'ler.
- **Mimari**: oda çizimi, duvar/kapı/pencere, 2B kat planından duvar üretimi, pafta/kesit/görünüş + ölçülendirme.
- **Mobilya/marangozluk**: kesim listesi, levha yerleşimi (cut plan), CNC dosyası, diş/zıvana.
- **3D baskı**: Fix model, print check, STL/3MF.
- **Dosya**: `.skp` (SketchUp), DXF/DWG, IFC, FBX, glTF/GLB, OBJ.
- **Render**: hızlı rasterleştirici + path tracer; RenderCraft (ayrı uygulama) ile fotogerçekçi çıktı.
- **Genişletme**: JavaScript/Ruby plugin'ler (sandbox), Window › Scripts, MCP ile ajan erişimi.

## Kurulum (bu makine)

Hazır sürüm kullanıcı alanına kuruldu — repodan bağımsız çalışır:

| | |
| --- | --- |
| Uygulama | `~/Applications/SketchCraft/SketchCraft_0.3.30_amd64.AppImage` |
| Komut | `SketchCraft` (GUI) · `sketchcraft` (CLI: `bridge`, `run`, `serve`, `mcp`, `fixture`, `check-model`) |
| Menü kaydı | `~/.local/share/applications/sketchcraft.desktop` |

Kullanıcı verisi: `~/Documents/SketchCraft/` (`live.sketchcraft`, `Library/`, `Skins/`, `Plugins/`, `Backups/`).

## Kaynaktan derleme

Gereken: Rust (sürüm `rust-toolchain.toml`'de sabit), Node.js 22, Linux'ta Tauri sistem paketleri.

```bash
cargo build --release -p sketchcraft-core        # motor + CLI → target/release/sketchcraft
cd app && npm ci && npm run tauri build          # masaüstü uygulaması
```

Tarayıcıda hızlı geliştirme döngüsü:

```bash
./target/release/sketchcraft bridge              # motor köprüsü, 127.0.0.1:5175
cd app && npm run dev                            # arayüz, 127.0.0.1:5174
```

## Kalite kapısı

```bash
cargo test --locked -p sketchcraft-core -p sketchcraft-viewmath
cd app && npx tsc --noEmit -p . && npm run check && npm test
```

Tarayıcı suite'leri (Playwright): `node tools/ui-tests/run.mjs`.

## Bu çatalın ekleri

**AI sağlayıcısı.** SketchCraft'ın kendi AI servisi yok; AI sekmesi bugüne kadar yalnız yerel Claude Code
programını çalıştırıyordu. Bu çatal ikinci bir sağlayıcı ekledi: **OpenAI-uyumlu herhangi bir API**
(QwenCloud Token Plan, OpenAI, DeepSeek, OpenRouter, yerel Ollama/LM Studio).

- **Ayarlar › AI**: adres, model, anahtar (yalnız yazılır, geri okunmaz), sıcaklık, token sınırı, **Dene**.
- Model, MCP'nin üç aracını kullanır: `sketchcraft_info`, `sketchcraft_run`, `sketchcraft_render`;
  her çağrı `agentscope` kurallarına tabidir (çalışma klasörü, silme koruması, geri alma).
- Anahtar `~/Documents/SketchCraft/ai.json` içinde, izin **0600**; veya `SKETCHCRAFT_AI_KEY`.
- Komut satırı: `sketchcraft ai "..."` (ayrıca `--config`, `--set`, `--test`).

**Atölye çalışma alanı.** `Görünüm › Çalışma Alanları` altında yeni kayıt: şekillendirme araçları tek
grupta, Kütüphane paneli, sağ kenarda **yazıyla** çalışan dikey ray. Seçilince uygulama `web` düzenine geçer;
diğer çalışma alanları ve Classic düzeni değişmez.

## Katkı / lisans

Kod MIT. Çatal kendi özelleştirmelerimizi taşır; upstream geliştirmesi `git fetch upstream` ile alınır.
Yukarı akışa gönderilecek düzeltmeler ayrı dalda tutulur.
