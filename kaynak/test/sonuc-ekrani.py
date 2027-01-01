# SONUÇ EKRANI (Paket A5): sekmeler (Özet / Saha / Tablo), 7 kutucuklu ilerleme göstergesi, ödül anı animasyonu (reduced-motion'a uyar),
# 7'de 7 / şampiyonlukta daha büyük kutlama, albüm/başarım butonları. 7 genişlik. Ekran görüntüleri: /home/claude/toplanti2/ikinci-a/ (OUT ile değişir).
from playwright.sync_api import sync_playwright
import time, sys, os
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
OUT=os.environ.get("OUT","/tmp/sonuc-ekrani"); os.makedirs(OUT,exist_ok=True)
SIZES=[(320,640),(360,740),(390,844),(414,896),(768,1024),(1280,800),(1440,900)]
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
REAL = """async (force)=>{
  choosePens = async a => kickOrder(a).slice(0,5).map(p=>p.n);
  S.speed='Anında'; startTournament();
  document.getElementById('kskip')?.click(); await new Promise(r=>setTimeout(r,200)); document.getElementById('kgo')?.click(); await new Promise(r=>setTimeout(r,200));
  preMatch(); if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove();
  while(!S.T.out && S.T.i<7){ await runMatch(); if(S.T.out||S.T.i>=7) break; if(S.T.i===3&&!S.T.R) setupR16(); preMatch(); if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove(); }
  const T=S.T;
  if(force==='seven'){ if(!T.R){ T.i=3; setupR16(); } while(T.res.length<7) T.res.push({...T.res[T.res.length-1]}); T.res.forEach(r=>{ r.res='W'; r.g1=Math.max(r.g1,r.g2+1); r.pen=null; r.et=false; }); T.out=null; T.W=7; T.D=0; T.L=0; T.ga=0; T.i=7; }
  if(force==='group'){ T.res=T.res.slice(0,3); T.res.forEach((r,i)=>{ r.res=i===0?'W':'L'; r.g1=i===0?2:0; r.g2=i===0?0:1; r.pen=null; }); T.R=null; T.out='Grupta 3. oldun, elendin'; T.W=1; T.D=0; T.L=2; T.gf=2; T.ga=2; T.i=3; }
  finish(); }"""
fails=[]; errs=[]; nok=0
def ok(c,msg):
    global nok
    if c: nok+=1
    else: fails.append(msg); print("HATA",msg)
def page(b,w,h,reduced=False,lang=None):
    ctx=b.new_context(viewport={"width":w,"height":h},reduced_motion="reduce" if reduced else "no-preference")
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(f"[{w}] "+str(e))); pg.on("console",lambda m: errs.append(f"[{w}] "+m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://"+HTML)
    pg.evaluate("([l])=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'SONUC',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(l) localStorage.setItem('sl70:dil',JSON.stringify(l));}",[lang])
    pg.reload(); time.sleep(0.7); return pg
def play(pg,force=None,mode="solo",bench="auto"):
    pg.evaluate("()=>{ pickMode('"+mode+"'); startDraft(); }"); pg.evaluate(FILL,None)
    pg.evaluate("()=>benchAuto()" if bench=="auto" else "()=>skipBench()")
    pg.evaluate(REAL,force); time.sleep(.5)
def tabs_check(pg,tag):
    ok(pg.locator('.am-tabs[role=tablist] [role=tab]').count()==3, tag+"üç sekme (tablist/tab)")
    ok(pg.evaluate("()=>[...document.querySelectorAll('.am-tab')].map(e=>e.textContent.trim().toLowerCase()).join()") in ("özet,saha,tablo","summary,pitch,table","resumen,campo,tabla"), tag+"sekme adları Özet/Saha/Tablo")
    vis=lambda: pg.evaluate("()=>[...document.querySelectorAll('.am-panel')].map(e=>!e.hidden && getComputedStyle(e).display!=='none')")
    ok(vis()==[True,False,False], tag+"başlangıçta sadece Özet görünür")
    ok(pg.evaluate("()=>[...document.querySelectorAll('.am-tab')].map(e=>e.getAttribute('aria-selected')).join()")=="true,false,false", tag+"aria-selected doğru")
    ok(pg.evaluate("()=>[...document.querySelectorAll('.am-tab')].every(t=>document.getElementById(t.getAttribute('aria-controls')) && document.getElementById(document.getElementById(t.getAttribute('aria-controls')).getAttribute('aria-labelledby'))===t)"), tag+"aria-controls / aria-labelledby eşleşiyor")
    ok(pg.evaluate("()=>[...document.querySelectorAll('.am-tab')].map(e=>e.tabIndex).join()")=="0,-1,-1", tag+"roving tabindex")
    pg.locator("#am-t-saha").click(); time.sleep(.2); ok(vis()==[False,True,False], tag+"Saha sekmesi")
    ok(pg.locator("#am-p-saha .pitch .slot.full").count()==11, tag+"Saha: 11 oyuncu kartı")
    ok(pg.evaluate("()=>{const p=document.querySelector('#am-p-saha .pitch').getBoundingClientRect(); return p.width>=250 && p.right<=innerWidth+1 && p.left>=-1}"), tag+"Saha sahası ekrana sığıyor")
    pg.locator("#am-t-tablo").click(); time.sleep(.2); ok(vis()==[False,False,True], tag+"Tablo sekmesi")
    n=pg.evaluate("()=>S.T.res.length"); ok(pg.locator("#am-p-tablo table.am-tbl tr").count()==n, tag+f"Tablo: {n} maç satırı")
    pg.locator("#am-t-ozet").click(); time.sleep(.2); ok(vis()==[True,False,False], tag+"Özet'e dönüş")
    # klavye: ok tuşları / Home / End
    pg.locator("#am-t-ozet").focus(); pg.keyboard.press("ArrowRight"); time.sleep(.1); ok(vis()==[False,True,False] and pg.evaluate("()=>document.activeElement.id")=="am-t-saha", tag+"→ ile Saha, odak da gider")
    pg.keyboard.press("End"); time.sleep(.1); ok(vis()==[False,False,True], tag+"End ile Tablo")
    pg.keyboard.press("ArrowRight"); time.sleep(.1); ok(vis()==[True,False,False], tag+"→ başa sarar")
    pg.keyboard.press("ArrowLeft"); time.sleep(.1); ok(vis()==[False,False,True], tag+"← sona sarar")
    pg.keyboard.press("Home"); time.sleep(.1); ok(vis()==[True,False,False], tag+"Home ile Özet")
def prog_check(pg,tag):
    d=pg.evaluate("()=>({boxes:[...document.querySelectorAll('.am-pb')].map(e=>e.className.replace('am-pb','').trim()), res:S.T.res.map(r=>r.res)})")
    ok(len(d["boxes"])==7, tag+"7 kutucuk")
    ok(d["boxes"][:len(d["res"])]==d["res"] and all(x=="" for x in d["boxes"][len(d["res"]):]), tag+f"kutucuklar sonuçlarla uyumlu {d['boxes']} vs {d['res']}")
    w=sum(1 for x in d["res"] if x=="W")
    # elenende sayı büyük başlığın altında (.sn-satir), kutuların altında sadece hedef yazar; şampiyonda eskisi gibi kutuların altında
    ok(f"{w}/7" in pg.evaluate("()=>document.querySelector(S.T.out?'.sn-satir':'.am-progcap').textContent") and f"{w} / 7" in pg.evaluate("()=>document.querySelector('.am-prog').getAttribute('aria-label')"), tag+"ilerleme yazısı ve aria-label doğru")
    ok(pg.evaluate("()=>[...document.querySelectorAll('.am-pb')].every(e=>{const r=e.getBoundingClientRect(); return r.width>=24 && r.right<=innerWidth+1 && r.left>=-1})"), tag+"kutucuklar ekran içinde ve ≥24px")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h in SIZES:
        tag=f"[{w}] "
        pg=page(b,w,h)
        play(pg)
        ok(pg.locator(".am-result").count()==1, tag+"sonuç ekranı")
        tabs_check(pg,tag); prog_check(pg,tag)
        if w<=414:
            pg.evaluate("()=>window.scrollTo(0,0)"); time.sleep(.2)
            alt=pg.evaluate("()=>[...document.querySelectorAll('.sn-paylas button')].map(e=>e.getBoundingClientRect().bottom)")
            ok(len(alt)>=1 and (h<740 or max(alt)<=h), tag+f"paylaş butonları ilk ekranda ({[round(x) for x in alt]} / {h})")
        ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), tag+"yatay taşma yok")
        ok(pg.evaluate("()=>[...document.querySelectorAll('.result .btn, .am-tab')].every(e=>{const r=e.getBoundingClientRect(); return e.offsetParent===null || (r.left>=-1 && r.right<=innerWidth+1)})"), tag+"butonlar ekran içinde")
        h_oz=pg.evaluate("()=>document.documentElement.scrollHeight")
        if w<=414: ok(h_oz<=2000, tag+f"Özet sekmesinde sayfa kısa ({h_oz}px)")
        pg.evaluate("()=>window.scrollTo(0,0)")
        pg.screenshot(path=f"{OUT}/sonuc-{w}-ozet.png",full_page=True)
        pg.locator("#am-t-saha").click(); time.sleep(.3); pg.screenshot(path=f"{OUT}/sonuc-{w}-saha.png",full_page=True)
        pg.locator("#am-t-tablo").click(); time.sleep(.3); pg.screenshot(path=f"{OUT}/sonuc-{w}-tablo.png",full_page=True)
        # kısa sonuç: grupta elendi
        pg.close()
        pg=page(b,w,h); play(pg,"group",bench="skip")
        prog_check(pg,tag+"grup: ");
        ok(pg.evaluate("()=>document.querySelector('.rec').textContent")=="Grupta elendin", tag+"grup: büyük yazı elenilen tur (0-7 yazmıyor)")
        ok(pg.evaluate("()=>!/0-7|1-6/.test(shareText())"), tag+"grup: paylaşım metninde 0-7 biçimi yok")
        ok(pg.locator(".am-cf i").count()==0 and pg.locator(".am-big").count()==0, tag+"elenince konfeti/büyük kutlama yok")
        ok(pg.evaluate("()=>document.querySelectorAll('.am-pb:not(.W):not(.D):not(.L)').length")==4, tag+"oynanmayan 4 kutucuk boş")
        pg.screenshot(path=f"{OUT}/sonuc-{w}-grup-elendi.png",full_page=True)
        pg.close()
    # 7'de 7 ve şampiyon: daha büyük kutlama; ödül anı animasyonu; albüm/başarım
    for w,h in ((390,844),(1280,800)):
        tag=f"[{w}] 7/7: "
        pg=page(b,w,h); play(pg,"seven")
        ok(pg.locator(".am-gold-win").count()==1 and pg.locator(".am-big").count()==1, tag+"altın kutlama sınıfları")
        n7=pg.locator(".am-cf i").count(); ok(n7>=40, tag+f"konfeti çok ({n7})")
        ok(pg.evaluate("()=>document.querySelectorAll('.am-pb.W').length")==7, tag+"7 yeşil kutucuk")
        ok(pg.evaluate("()=>getComputedStyle(document.querySelector('.am-trophy')).fontSize")=="72px", tag+"kupa büyük (72px)")
        ok(pg.evaluate("()=>/7-0/.test(document.querySelector('.rec').textContent)"), tag+"7-0 yazıyor")
        # animasyon: hareket açıkken var
        an=pg.evaluate("()=>[getComputedStyle(document.querySelector('.rec')).animationName, getComputedStyle(document.querySelector('.am-rise')).animationName, getComputedStyle(document.querySelector('.am-cf i')).animationName]")
        ok(an[0]=="ampop" and an[1]=="amrise" and an[2]=="amcf", tag+f"ödül animasyonları çalışıyor {an}")
        pg.screenshot(path=f"{OUT}/sonuc-{w}-7de7.png",full_page=False)
        # albüm / başarım butonu belirgin ve çalışıyor
        ok(pg.locator(".am-reward .btn").count()>=1, tag+"albüm/başarım butonu var")
        ok(pg.evaluate("()=>[...document.querySelectorAll('.am-reward .btn')].every(e=>{const r=e.getBoundingClientRect(); return r.height>=40 && r.right<=innerWidth+1})"), tag+"albüm/başarım butonları ≥40px, ekran içinde")
        pg.locator(".am-reward .btn").first.click(); time.sleep(.4)
        ok(not pg.evaluate("()=>document.getElementById('profile').classList.contains('hidden')"), tag+"Albümü gör -> profil sekmesi")
        pg.close()
        # reduced-motion
        pg=page(b,w,h,reduced=True); play(pg,"seven")
        an=pg.evaluate("()=>[getComputedStyle(document.querySelector('.rec')).animationName, getComputedStyle(document.querySelector('.am-rise')).animationName, getComputedStyle(document.querySelector('.am-rise2')).animationName, getComputedStyle(document.querySelector('.am-cf')).display]")
        ok(an[:3]==["none","none","none"] and an[3]=="none", tag+f"reduced-motion: animasyon yok, konfeti gizli {an}")
        ok(pg.evaluate("()=>+getComputedStyle(document.querySelector('.rec')).opacity")==1 and pg.evaluate("()=>+getComputedStyle(document.querySelector('.am-progcap')).opacity")==1, tag+"reduced-motion: içerik görünür")
        pg.close()
    # şampiyon (7-0 değil): büyük kutlama var ama altın değil
    pg=page(b,390,844)
    for _ in range(12):
        pg.close(); pg=page(b,390,844); play(pg)
        if pg.evaluate("()=>!S.T.out && record()[0]<7"): break
    if pg.evaluate("()=>!S.T.out && record()[0]<7"):
        ok(pg.locator(".am-big").count()==1 and pg.locator(".am-gold-win").count()==0 and 20<=pg.locator(".am-cf i").count()<40, "şampiyon: büyük kutlama var, altın 7-0 kutlaması yok")
    else: print("not: şampiyon senaryosu 12 denemede çıkmadı (atlandı)")
    pg.close()
    # dil
    for lg in ("en","es"):
        pg=page(b,390,844,lang=lg); play(pg)
        import re
        t=pg.evaluate("()=>document.getElementById('play').innerText")
        TRW=re.compile(r"(?i)(?<![\w])(ve|bir|ile|için|maç|oyuncu|takım|sezon|kadro|kazanılan|hedef|galibiyet|özet|tablo|saha)(?![\w])")
        left=[l for l in t.split("\n") if TRW.search(l) and not re.search(r"(Rakip|Grup|Son 16)",l)]
        ok(not left, f"dil {lg}: sonuç ekranında çevrilmemiş satır yok {left[:4]}")
        pg.locator("#am-t-tablo").click(); time.sleep(.2); t=pg.evaluate("()=>document.getElementById('am-p-tablo').innerText"); left=[l for l in t.split("\n") if TRW.search(l)]
        ok(not left, f"dil {lg}: Tablo sekmesinde çevrilmemiş satır yok {left[:4]}")
        pg.close()
    b.close()
print("kontrol:",nok,"hata:",len(fails),"| konsol hatası:",len(errs))
for e in errs[:8]: print("  konsol:",e)
sys.exit(1 if fails or errs else 0)
