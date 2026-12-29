# Project_info.md — künye

| | |
| --- | --- |
| Ad | SketchCraft (kişisel çatal) |
| Upstream | `github.com/jasonsutter87/sketchcraft` (MIT) |
| Çatal | `github.com/yunusozkarakasoglu/sketchcraft` |
| Sürüm | 0.3.30 (çatal tabanı `f1207111`, dal `develop`) |
| Lisans | MIT — ticari kullanım serbest, kaynak kapanmaz, marka adı upstream'e ait |
| Amaç | Ev/mobilya/3D baskı için 3B modelleme + çizim + render; kendimize göre özelleştirme |
| Platform | Linux (Mint 22.1, x86_64) — asıl hedef Mac/Win/Linux |

## Teknoloji

| Katman | Teknoloji | Boyut |
| --- | --- | --- |
| Motor | Rust (`core/`, crate `sketchcraft-core`, ikili `sketchcraft`) | 189 dosya / 105k satır |
| Görünüm matematiği | Rust → WASM (`viewmath/`) | 14 dosya / 4k satır |
| Arayüz | React + TypeScript + three.js + SCSS (`app/src/`) | 377 dosya / 146k satır |
| Masaüstü kabuk | Tauri 2 (`app/src-tauri/`) | 11 dosya / 4.8k satır |
| Web | `web/` (tarayıcı sürümü, WASM motor) | 1 dosya |
| Plugin | JavaScript + SketchUp Ruby (QuickJS sandbox) | `core/plugins/` |

## Modüller (motor)

`model.rs` katı model · `commands/` komut tablosu · `scene.rs` görüntüleyici sahnesi ·
`live.rs` paylaşılan canlı model + atomik kaydetme · içe aktarma: `skp`, `skp_vff`, `sketchup_layout`,
`dxf`, `dwg`, `ifc`, `fbx`, `gltf`, `cloud` · dışa aktarma: `export*`, `cnc`, `cutplan` ·
render: `render.rs` (hızlı), `pt.rs` (path tracer + denoiser) · `plugins.rs`, `policy.rs` (sandbox) ·
`mcp*.rs` (ajan köprüsü) · `fix.rs`, `printcheck.rs`, `drafting.rs` (pafta/ölçü).

## Akışlar

1. **Masaüstü:** React → Tauri `invoke` → `Engine::exec_json` → model değişir → `scene.rs` → UI yeniden çizer.
2. **Tarayıcı/dev:** Vite (5174) → köprü (5175, jetonlu) → aynı motor.
3. **Ajan/MCP:** `sketchcraft mcp` → JSON komutları → `live.sketchcraft` (paylaşılan dosya, kilitli + atomik yazma).
4. **Plugin:** QuickJS sandbox → yalnız `run(...)` komutları; dosya/ağ/süreç yok.

## Kullanıcı verisi

`~/Documents/SketchCraft/` → `live.sketchcraft`, `Library/`, `Skins/`, `Plugins/`, `Backups/`.
`SKETCHCRAFT_DOC` ile kök değiştirilir (testlerde zorunlu).

## İlgili proje

`~/RenderCraft` (RenderCraft 0.3.3) — SketchCraft modellerini fotogerçekçi resim/filme çevirir;
`sketchcraft-core`'u git bağımlılığı olarak kullanır, aynı `.sketchcraft` formatını okur.

## Bu çatalın eklediği yüzey

| Özellik | Nerede | Durum |
| --- | --- | --- |
| AI sağlayıcısı (OpenAI-uyumlu API) | `core/src/ai.rs` + `/ai/*` köprü uçları + `ai_*` Tauri komutları | ✅ çalışıyor |
| AI arayüzü | `app/src/aisettings.tsx` (Ayarlar › AI), `apichat.tsx` (API sohbeti) | ✅ |
| Atölye çalışma alanı | `app/src/workspace.ts` (`atolye`), dikey **yazılı** ray | 🟡 iskelet |
| Sahneler barı, yüzen Loft/Bezier barları, kullanıcı toolbar'ları | planlandı | ⬜ Faz 2-4 |

**AI varsayılanları:** uç `https://token-plan.maas.qwencloudapi.com/compatible-mode/v1`, model
`deepseek-v4.1-flash-1017` (QwenCloud Token Plan, OpenAI-uyumlu; `tool_calls` + `reasoning_content` destekli).
Anahtar `~/Documents/SketchCraft/ai.json` (0600) veya `SKETCHCRAFT_AI_KEY`.

**Tasarım girdileri:** `files/Sketchcraft-Workspace-Raporu.md` (şartname) ve
`files/Dikey+Sekmeli+Sekiller+Arayuzu.tar.gz` (tek dosya React prototipi) — repoya girmez, referanstır.
