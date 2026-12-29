# Tasks.md

## Açık

- [ ] Özelleştirme yönünü seç: marka mı, tema mı, araç/menü düzeni mi (kullanıcı kararı bekliyor)
- [ ] İlk kaynak derlemesi: `cargo build --release -p sketchcraft-core` + `cd app && npm ci && npm run tauri build`
- [ ] Kendi derimizi (`.sketchskin`) yaz: renk token'ları + araç ikonları, `~/Documents/SketchCraft/Skins/`
- [ ] Marka değişimi: `productName`, `identifier`, pencere başlığı, uygulama ikonu, `about.tsx`
- [ ] Kendi plugin'imizi yaz (`~/Documents/SketchCraft/Plugins/`), gerekirse kaynak `core/plugins/`
- [ ] SketchCraft'ı MCP ile Pi'ye bağla: `sketchcraft mcp --doc <model>`
- [ ] Türkçe metin gözden geçirmesi (çeviri tam, 3948 anahtar)

## Tamamlanan

- [x] v0.3.30 hazır sürüm kuruldu (`~/Applications/SketchCraft/`, AppImage + CLI, .desktop, SHA256 doğrulandı)
- [x] RenderCraft v0.3.3 kuruldu (`~/RenderCraft`) — iki uygulama birlikte test edildi
- [x] Kaynak klonlandı, GitHub çatalı açıldı (`origin`), `upstream` bağlandı
- [x] Mimari araştırması + hafıza dosyaları + ilk commit
