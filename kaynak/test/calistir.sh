#!/bin/bash
# Mantık testleri + ekran robotu. Hepsi geçmeden canlıya alınmaz.
cd "$(dirname "$0")"
HTML="${HTML:-$(cd ..; cd ..; pwd)/index.html}"; export HTML
fail=0
run(){ echo "▶ $1"; out=$(timeout 600 node "$1.js" 2>&1); echo "$out" | grep -v "^    at" | tail -4; if echo "$out" | grep -q "HATA\|SyntaxError\|ReferenceError\|TypeError"; then echo "   ❌ $1"; fail=1; fi; }
run kadro-tekrar; run kura-kilit; run turnuva; run skor-oranlar; run ilk11-kalicilik; run gercek-takim; run sl-turnuva; run santra; run atak-bar; run saha-hatlar; run firebase; run yedek-otomatik; run karar-ani; run 3d-pozisyon
echo "▶ ilk giriş (adsız oyuncu, sıralama, linkler)"; python3 ilk-giris.py "$HTML" || fail=1
echo "▶ kayıt / devam et"; python3 kayit.py "$HTML" || fail=1
echo "▶ saha çakışma"; python3 saha-cakisma.py "$HTML" || fail=1
echo "▶ statik sayfalar (taşma)"; python3 sayfa-tasma.py || fail=1
echo "▶ kart katmanı / draft kartları"; python3 kart-katmani.py "$HTML" || fail=1
echo "▶ ana menü / yedek seçimi / devam et / yayın modu (Paket A)"; python3 ana-menu.py "$HTML" || fail=1
echo "▶ terim baloncukları"; python3 terim-baloncuk.py "$HTML" || fail=1
echo "▶ sonuç ekranı (sekmeler, ilerleme, ödül anı)"; python3 sonuc-ekrani.py "$HTML" || fail=1
echo "▶ paylaşım görseli"; python3 paylasim-gorseli.py "$HTML" || fail=1
echo "▶ kimya çizgileri (9 diziliş x 7 genişlik x 3 ekran)"; python3 kimya-cizgi.py "$HTML" || fail=1
echo "▶ karar anı (ekran, sayaç, kayıt/devam; BASE=eski sürüm html'i verilirse eski kayıt da denenir)"; BASE="${BASE:-}" python3 karar-ani.py "$HTML" || fail=1
echo "▶ gol anı"; python3 gol-ani.py "$HTML" || fail=1
echo "▶ kura animasyonu"; python3 kura-anim.py "$HTML" || fail=1
echo "▶ telefonda sabit saha (draft: 6 genişlik x 7 yükseklik x 9 diziliş, dokunuş, yedek, günlük, dil, tema)"; python3 sabit-saha.py "$HTML" || fail=1
echo "▶ meydan okuma / günlük mod determinizmi (LIVE=canlı html'i verilirse canlıyla da karşılaştırır)"; LIVE="${LIVE:-}" python3 deterministik.py "$HTML" || fail=1
echo "▶ ekran robotu (Türkçe)"; python3 robot.py "$HTML" || fail=1
echo "▶ ekran robotu (İngilizce)"; DIL=en python3 robot.py "$HTML" || fail=1
if [ $fail = 0 ]; then echo "✅ TÜM TESTLER GEÇTİ"; else echo "❌ TEST BAŞARISIZ, canlıya alma"; exit 1; fi
