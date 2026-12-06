# OYUNCU KARTI + DRAFT KART AÇMA testleri (Playwright)
# Kart katmanı: aç / çevir / X, arka plan, Esc ile kapat, dinleyici temizliği, reduced-motion.
# Hazır ekranı: seçince alttan şerit, takas bugünkü gibi. Draft: kapalı gelir, sırayla açılır, dokununca anında açılır, "Hepsini aç",
# mevki etiketleri, almanak ("?"), günlük mod (fiyat), yedek aşaması, zorunlu yerleştirme, kayıttan devam (açık gelir).
from playwright.sync_api import sync_playwright
import time, sys, os
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
SANTRA="""()=>{S.runId=(S.runId||0)+1; const L=saTeams(); S.santra={me:L.find(t=>t.id.includes('2026-27|Galatasaray')).id,op:L.find(t=>t.id.includes('2026-27|Fenerbahçe')).id,pk:false}; santraGo(); }"""
fails=[]; errs=[]; nok=0
def ok(c,msg):
    global nok
    if c: nok+=1
    else: fails.append(msg); print("HATA",msg)
def page(b,w=390,h=844,reduced=False):
    ctx=b.new_context(viewport={"width":w,"height":h},reduced_motion="reduce" if reduced else "no-preference")
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.goto("file://"+HTML); pg.evaluate("()=>{localStorage.setItem('sl70:team',JSON.stringify({name:'DENEM',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}))}")
    pg.reload(); time.sleep(0.6); return pg
def layer(pg): return pg.evaluate("()=>!!document.getElementById('kartkat')")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h in ((390,844),(1280,800)):
        pg=page(b,w,h); tag=f"[{w}] "
        # ---- hazır ekranı: şerit + kart katmanı
        pg.evaluate(SANTRA); pg.evaluate("()=>realSetForm('4-2-3-1')")
        ok(pg.locator(".ks").count()==0, tag+"seçim yokken şerit yok")
        pg.evaluate("()=>readyTap('x',8)"); time.sleep(.3)
        ok(pg.locator(".ks").count()==1 and pg.locator(".ks .btn.gold").is_visible(), tag+"seçince alttan şerit ve 'Kartı aç' görünür")
        who=pg.evaluate("()=>S.slots[8].p.n"); ok(who in pg.locator(".ks-n").inner_text(), tag+"şerit seçilen oyuncunun tam adını yazıyor")
        # başka oyuncuya dokununca bugünkü gibi takas (ya da seçim değişimi)
        before=pg.evaluate("()=>S.slots.map(s=>s.p.n)")
        pg.evaluate("()=>{ const j=S.slots.findIndex((s,i)=>i!==8 && readyCanSwap({k:'x',i})); window.__j=j; readyTap('x',j); }")
        after=pg.evaluate("()=>S.slots.map(s=>s.p.n)"); j=pg.evaluate("()=>window.__j")
        ok(j<0 or (after[8]==before[j] and after[j]==before[8]), tag+"başka oyuncuya dokununca takas aynen çalışıyor")
        ok(pg.locator(".ks").count()==0 and pg.evaluate("()=>S.rsel")==None, tag+"takastan sonra şerit kapanır")
        pg.evaluate("()=>readyTap('x',9)"); pg.locator(".ks .btn.gold").click(); time.sleep(.4)
        ok(layer(pg), tag+"'Kartı aç' kart katmanını açar")
        ok(pg.locator(".kl-front .kl-sn").count()==1 and pg.locator(".kl-front .kl-r b").inner_text().strip().isdigit(), tag+"ön yüz: soyad ve reyting")
        pg.locator("#klcard").click(); time.sleep(.9)
        ok(pg.evaluate("()=>document.getElementById('klin').classList.contains('kl-b')"), tag+"dokununca kart döner")
        nb=pg.locator(".kl-bar").count(); nseason=pg.evaluate("()=>kartKariyer(S.slots[9].p.n).length")
        ok(nb==nseason and nb>=1, tag+f"arka yüz kariyer çubukları ({nb}) oyuncunun sezon sayısına ({nseason}) eşit")
        ok(pg.locator(".kl-h2").count()>=2, tag+"arka yüzde kariyer + mevki bölümleri var")
        ok("ø" not in pg.locator(".kl-back").inner_text(), tag+"arka yüz uydurma istatistik içermiyor")
        pg.locator(".kl-x").click(); time.sleep(.2); ok(not layer(pg), tag+"X ile kapanır")
        pg.evaluate("()=>kartSlot(0)"); ok(layer(pg), tag+"yeniden açılır")
        pg.mouse.click(5,h-4); time.sleep(.2); ok(not layer(pg), tag+"arka plana dokununca kapanır")
        pg.evaluate("()=>kartSlot(0)"); pg.keyboard.press("Escape"); time.sleep(.2); ok(not layer(pg), tag+"Esc ile kapanır")
        ok(pg.evaluate("()=>KL===null"), tag+"kapanınca dinleyici/durum temizlenir")
        pg.keyboard.press("Escape"); ok(not layer(pg), tag+"katman yokken Esc zararsız")
        # kimya: aynı takımdan en az 3 oyuncu olan kadroda kimya bölümü görünür (uydurma yok)
        pg.evaluate("()=>{ const c=S.slots.filter(s=>s.p.key===S.slots[0].p.key).length; window.__c=c; kartSlot(0); kartFlip(); }")
        c=pg.evaluate("()=>chemOf(S.slots[0].p.n, S.slots.map(s=>s.p)).length"); rows=pg.locator(".kl-row b").count()
        ok((c==0 and pg.locator(".kl-h2",has_text="Kimya").count()==0) or (c>0 and pg.locator(".kl-h2",has_text="Kimya").count()==1), tag+"kimya bölümü sadece bağ varsa görünür")
        pg.keyboard.press("Escape")
        # ---- draft kart açma
        pg.evaluate("()=>{S.mode='solo';S.almanac=false;S.form='4-3-3';startDraft()}")
        n=pg.evaluate("()=>S.cur.players.length")
        ok(pg.locator(".dk").count()==n, tag+"aday listesi kart ızgarası")
        cols=pg.evaluate("()=>getComputedStyle(document.getElementById('dkgrid')).gridTemplateColumns.split(' ').length")
        ok((cols==3) if w<=700 else (4<=cols<=6), tag+f"sütun sayısı uygun ({cols})")
        ok(pg.locator(".dk.open").count()<n, tag+"takım çekilince kartlar kapalı gelir")
        t0=time.time()
        for _ in range(40):
            if pg.locator(".dk.open").count()==n: break
            time.sleep(.05)
        ok(pg.locator(".dk.open").count()==n and time.time()-t0<1.4, tag+f"kartlar kendiliğinden açılır ({time.time()-t0:.2f} sn)")
        pg.evaluate("()=>{ S.rerolls=2; reroll(); }")
        ok(pg.locator(".dk.open").count()<pg.evaluate("()=>S.cur.players.length"), tag+"yeniden çekince yine kapalı gelir")
        pg.locator(".dk:not(.open)").last.click(); ok(pg.locator(".dk.open").count()>=1, tag+"kapalı karta dokununca anında açılır")
        pg.locator("#dkall").click(); ok(pg.locator(".dk:not(.open)").count()==0 and pg.locator("#dkall").is_hidden(), tag+"Hepsini aç")
        fit=pg.evaluate("()=>[...document.querySelectorAll('.dk')].map((e,i)=>[e.className, e.querySelector('.dk-t b').textContent, canPick(S.cur.players[i]), openSlots().some(s=>natural(S.cur.players[i],s.pos))])")
        good=all((('fit-nat' in c and t=="Yerine uyar" and cp and nat) or ('fit-near' in c and t.startswith("Mevki dışı −") and cp and not nat) or (('fit-no' in c or 'fit-in' in c) and not cp)) for c,t,cp,nat in fit)
        ok(good, tag+"kart etiketleri canPick/natural mantığıyla birebir")
        i=pg.evaluate("()=>S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(s=>natural(p,s.pos)))")
        if i>=0:
            pg.locator(f'.dk[data-i="{i}"]').click(); time.sleep(.2)
            ok(pg.evaluate("(i)=>S.sel===i",i) and pg.locator(".dk.sel").count()==1, tag+"kart seçimi S.sel'i kurar, seçili kart vurgulu")
            ok(pg.locator("#selcard .chip.on, #selcard .chip.nearc").count()>=1, tag+"seçince 'nereye koyalım' akışı çıkar")
            pg.locator(f'.dk[data-i="{i}"]').click(); ok(pg.evaluate("()=>S.sel")==None, tag+"seçili karta tekrar dokununca seçim kalkar")
            pg.evaluate("(i)=>pick(i)",i); pg.locator("#selcard .chip.on").first.click(); time.sleep(.3)
            ok(pg.evaluate("()=>S.slots.filter(s=>s.p).length")==1, tag+"yerleştirme bugünkü gibi çalışır")
        # dolu oyuncuya dokununca kart (draft)
        pg.evaluate("()=>kartSlot(S.slots.findIndex(s=>s.p))"); ok(layer(pg), tag+"draftta dolu oyuncuya dokununca kart açılır"); pg.keyboard.press("Escape")
        # ---- mevki dışı: zorunlu yerleştirme
        pg.evaluate("()=>{ S.slots.forEach((s,i)=>{ if(i===S.slots.length-1) s.p=null; else if(!s.p) s.p={n:'Dolgu '+Math.random(),r:70,base:70,p:['MF'],d:['CM'],team:'t',season:'2000-01',key:'k'}; }); S.rerolls=0; S.forced=true; dkOpenAll(); renderDraft(); }")
        ok(pg.locator(".dk.fit-near .dk-t b",has_text="−8").count()>=1, tag+"zorunlu yerleştirme: kartlarda 'Mevki dışı −8' görünür (S.forced çalışıyor)")
        pg.evaluate("()=>{S.forced=false;}")
        # ---- almanak
        pg.evaluate("()=>{S.mode='solo';S.almanac=true;startDraft()}"); time.sleep(1.3)
        ok(all(t.strip()=="?" for t in pg.locator(".dk-r").all_inner_texts()), tag+"almanakta kart reytingi '?'")
        pg.evaluate("()=>kartOpen=null") if False else None
        pg.evaluate("()=>openKart({p:S.cur.players[0],tid:S.cur.id,r:S.cur.players[0].r})")
        ok(pg.locator(".kl-front .kl-r b").inner_text().strip()=="?" and pg.locator(".kl-leg").count()==0, tag+"almanakta büyük kart '?' gösterir, efsane rozeti yok")
        pg.keyboard.press("Escape"); pg.evaluate("()=>{S.almanac=false}")
        # ---- günlük mod
        pg.evaluate("()=>{S.mode='daily';startDraft()}"); time.sleep(1.3)
        ok(pg.locator(".dk-t em",has_text=" M").count()>=1, tag+"günlük modda kartta fiyat (M) görünür")
        pg.evaluate("()=>{S.spent=DAILY_BUDGET-1; dkOpenAll(); renderDraft();}")
        ok(pg.locator(".dk.fit-no .dk-t b",has_text="Bütçe yetmez").count()>=1, tag+"günlük mod: bütçe yetmeyen kart 'Bütçe yetmez' der")
        # ---- yedek aşaması
        pg.evaluate("()=>{S.mode='solo';startDraft()}"); pg.evaluate(FILL,None); time.sleep(.3)
        ok(pg.evaluate("()=>S.phase")=="bench", tag+"11 dolunca yedek aşaması")
        time.sleep(1.2); i=pg.evaluate("()=>S.cur.players.findIndex(p=>canPick(p))")
        if i>=0:
            nb0=pg.evaluate("()=>S.bench.filter(s=>s.p).length"); pg.locator(f'.dk[data-i="{i}"]').click(); time.sleep(.3)
            ok(pg.evaluate("()=>S.bench.filter(s=>s.p).length")==nb0+1, tag+"yedekte karta dokununca kulübeye geçer")
        pg.evaluate("()=>kartBench(S.bench.findIndex(s=>s.p))"); ok(layer(pg), tag+"yedek kulübesinde dolu oyuncuya dokununca kart açılır"); pg.keyboard.press("Escape")
        # ---- kayıttan devam: kartlar açık gelir, animasyon tekrar etmez
        pg.evaluate("()=>{S.mode='solo';startDraft()}"); pg.evaluate(FILL,5); time.sleep(.2)
        pg.reload(); time.sleep(.8)
        pg.evaluate("()=>devamEt()"); time.sleep(.05)
        n=pg.evaluate("()=>S.cur.players.length")
        ok(pg.locator(".dk.open").count()==n, tag+"devam edince kartlar anında açık")
        ok(pg.evaluate("()=>DK_T.length")==0, tag+"devam edince açılma animasyonu zamanlayıcısı yok")
        ok(pg.evaluate("()=>S.slots.filter(s=>s.p).length")==5, tag+"devam: kadro korundu")
        # ---- kadrolar sekmesi: dokununca kart
        pg.evaluate("()=>show('squads')"); pg.locator(".kl-tr").first.click(); time.sleep(.2)
        ok(layer(pg), tag+"Kadrolar sekmesinde oyuncuya dokununca kart açılır"); pg.keyboard.press("Escape")
        pg.evaluate("()=>show('play')")
        # ---- maç önü: seçince şerit; canlı maçta dokununca kart
        pg.evaluate(SANTRA); pg.evaluate("()=>{startSantra(); if(mustFix(S.T)) autoFixMiss(); preStep(1); tapSel('x:3');}"); time.sleep(.2)
        ok(pg.locator(".ks").count()==1, tag+"maç önünde seçince şerit")
        pg.evaluate("()=>{tapSel('x:3');}"); ok(pg.locator(".ks").count()==0, tag+"seçimi bırakınca şerit kapanır")
        pg.evaluate("()=>{S.speed='Anında'; setTimeout(()=>runMatch(),0)}")
        for _ in range(80):
            time.sleep(.2)
            if pg.evaluate("()=>!!document.querySelector('#mpitch .slot.full') && !!document.querySelector('#after .btn, .result')"): break
        pg.evaluate("()=>kartMine(2)"); ok(layer(pg) and pg.locator(".kl-row b").count()>=1, tag+"maç ekranında kendi oyuncuna dokununca kart"); pg.keyboard.press("Escape")
        pg.evaluate("()=>kartOpp(1)"); ok(layer(pg) and pg.locator(".kl-h2",has_text="Kimya").count()==0, tag+"rakip oyuncunun kartı (kimya yok)"); pg.keyboard.press("Escape")
        pg.close()
    # ---- hareket azaltma
    pg=page(b,390,844,reduced=True)
    pg.evaluate(SANTRA); pg.evaluate("()=>kartSlot(0)")
    d=pg.evaluate("()=>parseFloat(getComputedStyle(document.getElementById('klin')).transitionDuration)")
    ok(d<=0.05, f"prefers-reduced-motion: dönüş animasyonu kısalır ({d}s)")
    pg.keyboard.press("Escape")
    pg.evaluate("()=>{S.mode='solo';startDraft()}"); time.sleep(.3)
    ok(pg.locator(".dk.open").count()==pg.evaluate("()=>S.cur.players.length"), "prefers-reduced-motion: kartlar animasyonsuz hemen açık")
    pg.evaluate(SANTRA); pg.evaluate("""()=>{ S.mode='real'; startTournament(); const T=S.T; T.i=3; setupR16(); T.res=['W','W','W','W','W','W','L'].map((r,i)=>({res:r,opp:'R'+i,g1:r==='W'?2:0,g2:r==='W'?0:1,pen:null,et:false})); T.W=6;T.L=1;T.gf=12;T.ga=1; T.i=7; T.out='Finalde elendin'; finish(); }"""); time.sleep(.4)
    tx=pg.locator(".recx").text_content(); ok(tx.strip()=="6 galibiyet · 1 mağlubiyet", "sonuç ekranı: '6 galibiyet · 1 mağlubiyet' açıkça yazıyor ("+tx+")")
    ok(pg.locator(".rec").inner_text().strip()=="6-1", "sonuç: büyük sayı/paylaşım biçimi (6-1) bozulmadı")
    pg.close()
    b.close()
ok(len(errs)==0, f"konsol hatası: {errs[:3]}")
print(f"kart katmanı / draft kartları: {nok} kontrol geçti, {len(fails)} hata")
if fails: sys.exit(1)
