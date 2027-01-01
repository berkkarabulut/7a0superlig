# 3D maç nasıl çalışıyor (önce burayı oku)
- `52-mac-3d.js`: sahne, kamera, sahneleme, tekrar, kumanda. Sonucu değiştirmez, motorun (09) olayını oynatır.
- `52a-3d-hareket.js`: CMU hareket arşivinden (ücretsiz, ticari serbest) koşu/vuruş/kafa/vole/düşme. `pisir.py` üretir (bvh dosyaları: github una-dinosauria/cmu-mocap, `/home/claude/mocap/bvh`).
- `52b-3d-oyuncu.js`: `M3_TIP` görünüş listesi (ten+saç rengi+biçim+sakal), `M3_DESEN` forma desenleri, duruşlar. Listede olmayanın tipi isminden üretilir.
- `52c-3d-pozisyon.js`: pozisyon kitabı (18 gol çeşidi + akış + kart). Yeni pozisyon buraya eklenir; `test/3d-pozisyon.js` denetler.
- `52d-3d-boylar.js`: gerçek boylar (Wikidata). `boylar.py` üretir; kadro listesi değişirse veri dizisi yeniden çekilmeli, yoksa eski hali kalsın (script uyuşmazlıkta durur).
- İzleme modu: `M3_MOD()` ozet / tam (90 dakika) / eski. Maç içi geçiş `M3.mod`, `M3.kapat`, `M3.ac`; motor tarafı `15-mac-ekrani` içindeki `msAyar`.
- Örgü kuralı: `tube` halkaları aşağıdan yukarı ya da yukarıdan aşağı olabilir, yön kendiliğinden ayarlanır (ters olursa yüzey içten görünür).
