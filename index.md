# index.md — hızlı harita

## Komutlar

```bash
# motor + CLI (target/release/sketchcraft)
cargo build --release -p sketchcraft-core
# masaüstü uygulaması
cd app && npm ci && npm run tauri build
# tarayıcıda geliştirme (motor köprü + vite)
cargo build --release && ./target/release/sketchcraft bridge   # 127.0.0.1:5175
cd app && npm run dev                                          # 127.0.0.1:5174

# kapı (commit öncesi)
cargo test --locked -p sketchcraft-core -p sketchcraft-viewmath
cd app && npx tsc --noEmit -p . && npm run check && npm test

# tarayıcı suite'leri (Playwright gerekir)
node tools/ui-tests/run.mjs --list
```

Kurulu sürüm (repodan bağımsız): `~/Applications/SketchCraft/SketchCraft_0.3.30_amd64.AppImage`
· CLI `~/.local/bin/sketchcraft` · başlatıcılar `SketchCraft`, `sketchcraft`.

## "X işini nerede yaparım?"

| İş | Dosya / yer |
| --- | --- |
| Pencere adı, uygulama kimliği, boyut | `app/src-tauri/tauri.conf.json` |
| Uygulama ikonu / logo / banner | `app/src-tauri/icons/`, `brand/` (`brand/beaver.py` üretir) |
| Tema, renk, yarıçap, font | `app/src/skins.ts`, `app/src/appearance.tsx`, `app/src/styles/_tokens.scss` |
| Kullanıcı derisi (kodsuz) | `~/Documents/SketchCraft/Skins/*.sketchskin` |
| Araç çubuğu düğmeleri / sırası | `app/src/toolbar.tsx`, `app/src/workspace.ts` (TOOL_INFO) |
| Menüler | `app/src/menubar.tsx`, `menumodel.ts`, `menuactions.ts` |
| Klavye kısayolları | `app/src/shortcuts.tsx`, `keymapstore.ts` |
| Yerelleştirme (TR %100, 3948 anahtar) | `app/src/locale-tr.ts` |
| Yeni araç (viewport) | `app/src/Viewport.tsx` + `tools/ui-tests/tools.mjs` senaryosu |
| Motor komutu | `core/src/commands/` (+ `commands/command.rs` enum) |
| Katı model / geometri | `core/src/model.rs`, `components.rs`, `topology.rs` |
| Sahne (görüntüleyici verisi) | `core/src/scene.rs` |
| İçe/dışa aktarma | `core/src/{skp,skp_vff,sketchup_layout,dxf,dwg,ifc,fbx,gltf,export*}.rs` |
| Render | `core/src/render.rs` (hızlı), `pt.rs` (path tracer) |
| Hawalı yakalama (her imleçte) | `core/viewmath` → `viewmath/` + `app/src/viewmath.wasm.ts` |
| Plugin sistemi | `core/plugins/` (kaynaklar), `app/src/plugins.tsx`, `sandbox.ts`, `lockdown.ts` |
| MCP / ajan köprüsü | `core/src/mcp.rs` (araçlar: `sketchcraft_info`, `sketchcraft_run`, `sketchcraft_render`), `./target/release/sketchcraft mcp` |
| AI paneli (bugün) | `app/src/aipanel.tsx` + `agentchat.ts` ↔ `app/src-tauri/src/agents.rs` (Claude Code CLI) ↔ güvenlik `core/src/agentscope.rs` |
| Yeni AI sağlayıcısı (API) | planlanan `app/src-tauri/src/apichat.rs` + `lib.rs::agent_ask_api` — olay şeması `AgentEvent` ile aynı |
| Yan panel sekmeleri (dikey) | `app/src/sidetabs.ts` (`SideTab`, `ALL`, `panelTabs`) + `App.tsx` (`role="tablist"`, `tabLabel`) + `webrail.tsx` (`RAIL_ICONS`) |
| Çalışma alanı (workspace) | `app/src/workspace.ts` → `WORKSPACES` (id, name, blurb, tools[], leftTab, showLeft/Right, dock, styles) + `WorkspaceId` |
| Loft / yüzey (Curviloft) | `core/src/loft.rs` (804 satır) + `tools.loft` menüsü + `app/src/loftpanel.tsx` |
| Kesim stoğu / fiyat | `app/src/cutstock.tsx`, `cutplan.ts` (kerf, levha, boy, para birimi) |

## Bilinen tuzaklar

- `app/src/viewmath.plain.ts` (20k satır) ve `viewmath.wasm.ts` **üretilir** — elle düzenlenmez.
- Arayüz–motor sözleşmesi: komutlar JSON; `Engine::exec_json`. UI'dan gelen her komut `Bulk::encode`/`decodeScene` ile.
- Köprü jetonu: `.bridge-token` (canlı model yanında); dev sunucu `/__bridge-token` ile verir.
- `SKETCHCRAFT_DOC` veri kökünü belirler: `live.sketchcraft`, `Library/`, `Skins/`, `Plugins/`, `Backups/`.
- Rust 1.99.1 sabit; Node 22 (bizde 24 var, uyarı çıkabilir).

## Son commit'ler (bu çatal)

- `hafıza: beş hedefin planı ve dosya eşlemesi` — 2. commit
- `hafıza: proje dosyaları + çatal kurulumu` — ilk commit (upstream: `f1207111`)

## Köken

- Çatal tabanı: upstream `develop` @ `f1207111` (sürüm 0.3.30).
