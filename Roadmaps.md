# Roadmaps.md

## Aktif: Sıfır — Kurulum ve Özelleştirme Zemini

| # | Adım | Durum |
| --- | --- | --- |
| 1 | Hazır sürüm kurulumu (SketchCraft + RenderCraft) | ✅ |
| 2 | Kaynak klonu + GitHub çatalı (`origin`/`upstream`) | ✅ |
| 3 | Mimari haritası ve hafıza dosyaları | ✅ |
| 4 | İlk kaynak derleme (motor + masaüstü) | ⬜ |
| 5 | Özelleştirme kapsamını belirleme | ⬜ |

## Sıradaki: Sıfır 1 — Görünüm (kodsuz önce)

1. Kendi derimiz `.sketchskin`: palet, köşe yarıçapı, font, araç ikonları → `~/Documents/SketchCraft/Skins/`
2. Varsayılan deri + yerleşim seçimi (Classic / floating / side)
3. Türkçe metin gözden geçirmesi

## Sıradaki: Sıfır 2 — Marka ve Varsayılanlar (kaynak)

1. `productName` / `identifier` / pencere başlığı / ikonlar
2. Açılış modeli, birim varsayılanı, panel düzeni
3. Araç çubuğu ve kısayol düzeni (`toolbar.tsx`, `workspace.ts`, `shortcuts.tsx`)

## Sıradaki: Sıfır 3 — Yetenek

1. Kendi plugin'imiz (kodsuz, `Plugins/`)
2. Yoğun kullanılan işler için viewport aracı (test senaryosu zorunlu)
3. MCP ile Pi entegrasyonu

## Tamamlanan

- Sıfır 0 — Kurulum: iki uygulama hazır sürümden kuruldu ve uçtan uca doğrulandı (SketchCraft modeli → RenderCraft render).
