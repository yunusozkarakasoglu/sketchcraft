# Roadmaps.md

## Aktif: Sıfır 1 — Beş Hedef (kullanıcı tanımlı)

| # | Hedef | Kertе | Durum |
| --- | --- | --- | --- |
| 0 | Kaynaktan ilk derleme (motor + masaüstü) — her kaynak değişikliğinin önkoşulu | 0 | ⬜ |
| 1 | Dikey sekmeli yeni menü paneli (`sidetabs.ts` + `App.tsx` + `webrail.tsx`) | 2 | ⬜ |
| 2 | LLM entegrasyonu, API ile (OpenAI-uyumlu, tool calling) — `agents.rs` yanına ikinci sağlayıcı | 3 | ⬜ |
| 3 | Kendi özel toolbar seti (`workspace.ts` TOOL_INFO + WORKSPACES grupları + deri ikonları) | 2 | ⬜ |
| 4 | Kendi eklentilerimiz (Curviloft tarzı "line to surface" dahil) | 1 | ⬜ |
| 5 | Kendi workspace'imiz (`WORKSPACES` kaydı + `WorkspaceId` + locale) | 1 | ⬜ |

Önerilen sıra: **5 → 3 → 1 → 4 → 2** (ucuz ve görünür olan önce; AI en büyük iş).

## Sıfır 2 — Kendi üretim setimiz

- Kendi derimiz (`.sketchskin`) + kendi araç ikon seti
- TR levha/stok profili (210×280, kerf 4 mm, ₺) — kesim stoğu varsayılanı
- Kendi komponent kütüphanesi (`~/Documents/SketchCraft/Library/`)
- Pi ↔ SketchCraft MCP bağı

## Tamamlanan

- **Sıfır 0 — Kurulum**: SketchCraft v0.3.30 + RenderCraft v0.3.3 hazır sürümden kuruldu, uçtan uca doğrulandı (SketchCraft modeli → RenderCraft render).
- **Sıfır 0.5 — Çatal**: kaynak klonlandı, GitHub çatalı + `origin`/`upstream`, hafıza dosyaları, ilk commit (`824030b8`).
- **Sıfır 0.75 — Araştırma**: genişletme yüzeyi haritası (deri, plugin, script, workspace, MCP) + 5 hedefin kod karşılıkları.
