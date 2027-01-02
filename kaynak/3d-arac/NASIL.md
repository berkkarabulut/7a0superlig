# 3D maç nasıl çalışıyor (önce burayı oku)
- `52-mac-3d.js`: sahne, kamera, sahneleme, tekrar, kumanda. Sonucu değiştirmez, motorun (09) olayını oynatır.
- `52a-3d-hareket.js`: CMU hareket arşivinden (ücretsiz, ticari serbest) koşu/vuruş/kafa/vole/düşme. `pisir.py` üretir (bvh dosyaları: github una-dinosauria/cmu-mocap, `/home/claude/mocap/bvh`).
- `52b-3d-oyuncu.js`: `M3_TIP` görünüş listesi (ten+saç rengi+biçim+sakal), `M3_DESEN` forma desenleri, duruşlar. Listede olmayanın tipi isminden üretilir.
- `52c-3d-pozisyon.js`: pozisyon kitabı (18 gol çeşidi + akış + kart). Yeni pozisyon buraya eklenir; `test/3d-pozisyon.js` denetler.
- `52d-3d-boylar.js`: gerçek boylar (Wikidata). `boylar.py` üretir; kadro listesi değişirse veri dizisi yeniden çekilmeli, yoksa eski hali kalsın (script uyuşmazlıkta durur).
- İzleme modu: `M3_MOD()` ozet / tam (90 dakika) / eski. Maç içi geçiş `M3.mod`, `M3.kapat`, `M3.ac`; motor tarafı `15-mac-ekrani` içindeki `msAyar`.
- Örgü kuralı: `tube` halkaları aşağıdan yukarı ya da yukarıdan aşağı olabilir, yön kendiliğinden ayarlanır (ters olursa yüzey içten görünür).

## Takım aklı ve kayma (2 Ocak 2027)
- `akil()` rolsüz oyuncuları yönetir: `yeri()` görev yeri, blok topu 5 m / 7 m geçmeden kıpırdamaz, hatlar sırayla kayar (`ht`), bir kişi basar (`bask`), bir kişi kademede, arada bir forvet koşu atar (`kosu`, ofsayt çizgisini geçmez), adam tutma 2,5 sn sabit.
- Pozisyon çizelgesi `yolKur` → `duzle` (en az ivme) → `esnet` (kimse 8,8 m/s ve sert ivmeyi geçmesin; gerekiyorsa aralık uzar). Kitaba yeni pozisyon yazarken süreleri buna göre ver.
- Ayak kilidi `ayakKilit` (52b): yere basan ayak yerinde kalır, bacak iki kemikle çözülür.
- Ölçüm: `python3 test/3d-olcum.py [html] [çıktı] [hepsi|akis|id,id]` ayak kayması, hız ve kuşbakışı iz haritası verir. Sağlıklı değer: kayma 0,2 m/s altı, "IŞIK HIZI" hiç çıkmaz, oyuncu başı 85-130 m/dk.
