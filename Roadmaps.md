# Roadmaps.md

## Sıfır 1 — Beş Hedef (kullanıcı tanımlı)

| # | Hedef | Durum |
| --- | --- | --- |
| 1 | Dikey sekmeli yeni menü paneli | 🟡 Ray + aç/kapat çalışıyor; panel içerikleri Faz 5 |
| 2 | LLM entegrasyonu (API ile) | ✅ Motor + CLI + köprü + arayüz hazır |
| 3 | Kendi özel toolbar seti | 🟡 Atölye araç grupları; yüzen setler altyapısı hazır (arranger.tsx), Faz 3'te bağlanacak |
| 4 | Kendi eklentilerimiz (Curviloft: line to surface) | ⬜ Loft motoru hazır; plugin Faz 6 |
| 5 | Kendi çalışma alanımız (Atölye) | ✅ Faz 1 + sahneler barı (Faz 2) |

**Kararlar (verildi):**
- Atölye = **Görünüm › Çalışma Alanları**'na eklenen yeni çalışma alanı (yeni global düzen değil).
- Sağ dikey sekmelerde **tek Anahat**.
- **Revolve** = gerçek motor komutu (plugin değil).
- Yüzey grubunun adı **Loft** (CurviLoft değil).

## Sıra (adım adım, her adım kapı + commit)

1. **Faz 0** — checkpoint (hafıza) → `tauri build` → kurulu AppImage'ı değiştir → görsel doğrula
2. **Faz 2** — Sahneler barı
3. **Faz 3** — Yüzen barlar (Loft / Bezier / Push-Pull) + tutamaç/sürükleme
4. **Faz 4** — Kullanıcı Toolbars paneli
5. **Faz 5** — Kütüphane kategorileri + Eklentiler sekmesi + Görünümler
6. **Faz 6** — `revolve` motor komutu + line-to-surface plugin'i

## Sıfır 2 — Kendi üretim setimiz (sonra)

- Kendi derimiz (`.sketchskin`) + araç ikon seti
- TR levha/stok profili (210×280, kerf 4 mm, ₺)
- Kendi komponent kütüphanesi
- Pi ↔ SketchCraft MCP bağı

## Tamamlanan

- **Sıfır 0 — Kurulum**: SketchCraft v0.3.30 + RenderCraft v0.3.3, uçtan uca doğrulandı.
- **Sıfır 0.5 — Çatal**: kaynak klon, GitHub çatalı, hafıza, ilk commit.
- **Sıfır 0.75 — Araştırma**: genişletme yüzeyi + 5 hedefin dosya eşlemesi + tasarım şartnamesi analizi.
- **Sıfır 1 — AI sağlayıcısı**: OpenAI-uyumlu API, MCP araçları, agentscope güvenliği, 16 dilde arayüz.
- **Sıfır 1 — Atölye faz 1**: çalışma alanı kaydı, düzen geçişi, dikey yazılı ray.
