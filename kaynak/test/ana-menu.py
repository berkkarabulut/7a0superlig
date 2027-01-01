# ANA MENÜ (Paket A1) + turnuva özeti satırı (A2) + yedek seçimi ekranı (A3) + kayıttan devam + yayın modu + temalar + diller.
# 7 genişlikte: amaç cümlesi görünür, BAŞLA ilk ekranda, her mod butonu görünür/tıklanabilir/ekran içinde, yatay taşma yok.
# Kullanım: python3 ana-menu.py [index.html]   (ekran görüntüleri /tmp/ana-menu/)
from playwright.sync_api import sync_playwright
import time, sys, os, json, re
TRW=re.compile(r'(?i)(?<![\w])(ve|bir|ile|için|maç|oyuncu|takım|sezon|kadro|yap|seç|dakika|kura|yedek|kaleci|başla|dolduruldu|değiştirebilirsin|yedeksiz|devam)(?![\w])')
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
SHOTS=os.environ.get("OUT","/tmp/ana-menu"); os.makedirs(SHOTS,exist_ok=True)
SIZES=[(320,640),(360,740),(390,844),(414,896),(768,1024),(1280,800),(1440,900)]
GOAL="Her sezondan bir oyuncu çek, efsane 11'ini kur, 7 maçta 7 galibiyet al."
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
CHECK_JS = """(sel) => {
  const els=[...document.querySelectorAll(sel)];
  if (!els.length) return "bulunamadı";
  const el=els[0]; el.scrollIntoView({block:"center"});
  const r=el.getBoundingClientRect(), cs=getComputedStyle(el);
  if (cs.display==="none"||cs.visibility==="hidden"||+cs.opacity===0) return "gizli";
  if (r.width<4||r.height<4) return "boyutu sıfır";
  if (r.left<-1||r.right>innerWidth+1) return "yatayda taşıyor ("+Math.round(r.left)+","+Math.round(r.right)+")";
  const x=Math.min(innerWidth-2,Math.max(1,r.left+r.width/2)), y=Math.min(innerHeight-2,Math.max(1,r.top+r.height/2));
  const hit=document.elementFromPoint(x,y);
  if (!hit || !(hit===el || el.contains(hit) || hit.contains(el))) return "üstü kapalı ("+(hit?hit.tagName+"."+hit.className:"yok")+")";
  return "ok";
}"""
fails=[]; errs=[]; nok=0
def ok(c,msg):
    global nok
    if c: nok+=1
    else: fails.append(msg); print("HATA",msg)
def page(b,w=390,h=844,lang=None,theme=None,url=None,seed_team=True):
    pg=b.new_page(viewport={"width":w,"height":h}); pg.on("pageerror",lambda e:errs.append(f"[{w}] "+str(e))); pg.on("console",lambda m: errs.append(f"[{w}] "+m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://"+HTML+(url or ""))
    pg.evaluate("([l,t,s])=>{localStorage.clear(); if(s) localStorage.setItem('sl70:team',JSON.stringify({name:'MENU',suffix:'FC'})); localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(l) localStorage.setItem('sl70:dil',JSON.stringify(l)); if(t) localStorage.setItem('sl70:tema',JSON.stringify(t));}",[lang,theme,seed_team])
    pg.reload(); time.sleep(0.7); return pg
HOME="()=>{S.homePick=false;S.challenge=null;S.sl=false;S.santraOn=false;renderStart()}"
BTNS={"BAŞLA":".am-start","Günün Meydan Okuması":".am-row[onclick=\"pickMode('daily')\"]","Gerçek takımla oyna":".realcard","Bu kadro hangi sezon":".am-row[onclick^=startQuiz]","2026-27 turnuvası":".slcard","Santra":".sacard","Arkadaşını davet et":".invcard","Nasıl oynanır":".am-howbtn"}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h in SIZES:
        pg=page(b,w,h); tag=f"[{w}] "
        txt=pg.evaluate("()=>document.getElementById('play').innerText")
        ok(GOAL in txt.replace("\n"," "), tag+"ana menüde amaç cümlesi görünüyor")
        ok(pg.evaluate("()=>document.querySelectorAll('#play h1').length")==1, tag+"tek h1")
        r=pg.evaluate("()=>{const b=document.querySelector('.am-start').getBoundingClientRect(); const g=document.querySelector('.am-goal').getBoundingClientRect(); return [b.top,b.bottom,b.height,g.top,g.bottom,innerHeight]}")
        ok(r[1]<=r[5], tag+f"BAŞLA ilk ekranda (alt {round(r[1])} <= {r[5]})")
        ok(r[3]<r[0] and r[4]<=r[0]+1, tag+"amaç cümlesi BAŞLA'nın üstünde")
        ok(r[2]>=64, tag+f"BAŞLA büyük ({round(r[2])}px)")
        ok(pg.evaluate("()=>document.querySelector('.am-start').innerText.trim().split('\\n')[0]")=="BAŞLA", tag+"buton metni BAŞLA")
        pg.screenshot(path=f"{SHOTS}/menu-{w}.png"); pg.screenshot(path=f"{SHOTS}/menu-{w}-tam.png",full_page=True)
        for nm,sel in BTNS.items():
            res=pg.evaluate(CHECK_JS,sel); ok(res=="ok", tag+f"{nm}: {res}")
            hh=pg.evaluate("(s)=>document.querySelector(s).getBoundingClientRect().height",sel); ok(hh>=40, tag+f"{nm} dokunma yüksekliği {round(hh)}px")
        ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), tag+"ana menüde yatay taşma yok")
        # hiçbir mod kaybolmadı: 6 mod + BAŞLA
        ok(pg.evaluate("()=>document.querySelectorAll('#play .mode').length")==7, tag+"7 mod butonu (BAŞLA + 6)")
        ok(pg.evaluate("()=>[...document.querySelectorAll('.am-row, .am-start')].every(e=>e.scrollWidth<=e.clientWidth+1)"), tag+"mod kartlarında yazı taşması yok")
        if w in (320,390,1280):
            # her mod butonuna tıkla, doğru ekrana gitsin, geri dönülebilsin
            def go(sel,check,msg):
                pg.evaluate(HOME); time.sleep(.15)
                pg.evaluate("(s)=>{const e=document.querySelector(s); e.scrollIntoView({block:'center'});}",sel); pg.locator(sel).first.click(); time.sleep(.5)
                ok(pg.evaluate(check), tag+msg)
            go(BTNS["BAŞLA"],"()=>!!document.getElementById('setupcard') && /Efsaneler/i.test(document.querySelector('#play h1').textContent)","BAŞLA -> Efsaneler Draft'ı kurulum sayfası")
            ok(pg.evaluate("()=>/11'ini kur → 7 maçlık turnuva \\(grup \\+ eleme\\)\\. Hedef 7'de 7\\./.test(document.querySelector('.am-flow').textContent)"), tag+"A2: kurulumda tek satırlık turnuva özeti")
            ok(pg.evaluate("()=>document.querySelector('.am-flow').getBoundingClientRect().top < document.getElementById('setupcard').getBoundingClientRect().top"), tag+"A2: özet takım çekilmeden önce (kurulum kartının üstünde)")
            ok(pg.evaluate("()=>S.mode==='solo'"), tag+"BAŞLA = solo mod")
            go(BTNS["Günün Meydan Okuması"],"()=>!!document.getElementById('setupcard') && S.mode==='daily' && !!document.querySelector('.am-flow')","Günün Meydan Okuması -> kurulum")
            go(BTNS["Gerçek takımla oyna"],"()=>!document.querySelector('.am-start') && /Gerçek|real/i.test(document.getElementById('play').innerText)","Gerçek takımla oyna -> seçici")
            go(BTNS["Bu kadro hangi sezon"],"()=>!!document.querySelector('.qopt')","Bu kadro hangi sezon -> quiz")
            go(BTNS["2026-27 turnuvası"],"()=>/Süper Lig/.test(document.querySelector('#play h1').textContent) && !document.querySelector('.am-start')","2026-27 turnuvası -> SL sayfası")
            pg.evaluate("()=>renderSLSetup()"); ok(pg.evaluate("()=>!!document.querySelector('.am-flow')"), tag+"A2: SL kurulumunda da turnuva özeti")
            go(BTNS["Santra"],"()=>!document.querySelector('.am-start') && /Santra|Kick/i.test(document.getElementById('play').innerText)","Santra -> santra ekranı")
            go(BTNS["Arkadaşını davet et"],"()=>!!document.querySelector('.modal, #invbox, [id*=inv]')","Arkadaşını davet et -> davet penceresi"); pg.evaluate("()=>{document.querySelectorAll('.modal').forEach(e=>e.remove())}")
            go(BTNS["Nasıl oynanır"],"()=>!document.getElementById('how').classList.contains('hidden') && document.getElementById('how').innerText.length>200","Nasıl oynanır -> rehber")
            pg.evaluate("()=>show('play')")
        pg.close()
    # ---- A3 yedek seçimi ekranı: 7 genişlik, iki net seçenek + ikincil "yedeksiz"
    for w,h in SIZES:
        pg=page(b,w,h); tag=f"[{w}] yedek: "
        pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,None); time.sleep(.4)
        for nm,sel in {"Yedekleri seç":".am-bb:nth-child(1)","Otomatik doldur":".am-bb:nth-child(2)","Yedeksiz devam":".am-bskip","Baştan başla":".restart"}.items():
            res=pg.evaluate(CHECK_JS,sel); ok(res=="ok", tag+f"{nm}: {res}")
        t=pg.evaluate("()=>[...document.querySelectorAll('.am-bb')].map(e=>e.firstElementChild.textContent.trim())")
        ok(t==["Yedekleri seç (7 oyuncu)","Yedekleri otomatik doldur"], tag+f"iki seçenek metni {t}")
        ok(pg.evaluate("()=>document.querySelector('.am-bskip').classList.contains('ghost') && document.querySelector('.am-bskip').getBoundingClientRect().top>document.querySelector('.am-bb:nth-child(2)').getBoundingClientRect().bottom"), tag+"Yedeksiz devam ikincil (ghost) ve seçeneklerin altında")
        ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), tag+"yatay taşma yok")
        pg.screenshot(path=f"{SHOTS}/yedek-secim-{w}.png",full_page=True)
        if w==390:
            pg.locator(".am-bb:nth-child(2)").click(); time.sleep(.5)
            ok(pg.evaluate("()=>S.bench.length===7 && S.phase==='ready'"), tag+"otomatik doldur -> hazır ekranı, 7 yedek")
            ok(pg.locator(".am-note").count()==1, tag+"hazır ekranında 'otomatik dolduruldu' notu")
            pg.screenshot(path=f"{SHOTS}/hazir-otomatik-{w}.png",full_page=True)
            pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,None); time.sleep(.3)
            pg.locator(".am-bb:nth-child(1)").click(); time.sleep(1.6)
            ok(pg.evaluate("()=>S.phase==='bench' && !S.benchAsk")  and pg.locator(".dk").count()>0, tag+"Yedekleri seç -> kart ekranı")
            pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,None); time.sleep(.3)
            pg.locator(".am-bskip").click(); time.sleep(.4)
            ok(pg.evaluate("()=>S.phase==='ready' && S.bench.length===0"), tag+"Yedeksiz devam -> hazır, yedek yok")
        pg.close()
    # ---- kayıttan devam
    pg=page(b,390,844)
    pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,5); time.sleep(.3)
    names=pg.evaluate("()=>S.slots.filter(s=>s.p).map(s=>s.p.n)")
    pg.reload(); time.sleep(.8)
    ok(pg.locator("#devamkart").count()==1, "devam: yarım oyun varken kart çıkıyor")
    ok(pg.evaluate("()=>{const d=document.getElementById('devamkart'),h=document.querySelector('.am-hero'); return !!(d.compareDocumentPosition(h)&Node.DOCUMENT_POSITION_FOLLOWING)}"), "devam: Devam et kartı en üstte (BAŞLA'dan önce)")
    ok(pg.evaluate(CHECK_JS,"#devamkart .btn.gold")=="ok", "devam: Devam et butonu erişilebilir")
    pg.screenshot(path=f"{SHOTS}/devam-390.png")
    pg.locator("#devamkart .btn.gold").click(); time.sleep(.6)
    ok(pg.evaluate("()=>S.slots.filter(s=>s.p).map(s=>s.p.n)")==names, "devam: aynı 5 oyuncu")
    # 11 tamam, seçim ekranındayken devam: seçim ekranı geri gelir
    pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,None); time.sleep(.3)
    pg.reload(); time.sleep(.8); pg.locator("#devamkart .btn.gold").click(); time.sleep(.6)
    ok(pg.locator(".am-bench").count()==1 and pg.evaluate("()=>S.benchAsk===true"), "devam: yedek seçimi ekranında kalan oyun aynı ekrana dönüyor")
    # ESKİ SÜRÜM KAYDI: benchAsk alanı yok, yedek aşamasında -> doğrudan yedek kartları (seçim ekranı çıkmaz, oyun bozulmaz)
    pg.evaluate("()=>{benchChoose(); kayitAl('draft');}")
    pg.evaluate("""()=>{ const k=JSON.parse(localStorage.getItem('sl70:kayit')); for (const [kind,o] of k.S.out) if(kind===0 && 'benchAsk' in o) delete o.benchAsk; localStorage.setItem('sl70:kayit',JSON.stringify(k)); }""")
    pg.reload(); time.sleep(.8)
    ok(pg.locator("#devamkart").count()==1, "eski kayıt: devam kartı çıkıyor")
    pg.locator("#devamkart .btn.gold").click(); time.sleep(.6)
    ok(pg.locator(".dk").count()>0 and pg.locator(".am-bench").count()==0 and pg.evaluate("()=>S.phase==='bench' && !S.benchAsk"), "eski kayıt (benchAsk yok): yedek kartlarına doğrudan açılıyor")
    ok(pg.evaluate("()=>{ let k=0; while(S.phase==='bench'&&S.bench.some(z=>!z.p)&&k++<60){ const i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} break;} pick(i);} return true }"), "eski kayıt: yedek seçmeye devam edilebiliyor")
    # eski sürüm kaydı: hazır ekranı (alan farkı yok) ve silme
    pg.evaluate("()=>{ if(S.phase==='bench') skipBench(); }"); time.sleep(.3)
    pg.reload(); time.sleep(.8); pg.locator("#devamkart .btn.gold").click(); time.sleep(.5)
    ok(pg.evaluate("()=>S.phase==='ready'") and pg.locator("#play .btn").count()>0, "devam: hazır ekranı")
    pg.evaluate(HOME); pg.locator("#devamkart .btn.ghost").click(); time.sleep(.3)
    ok(pg.locator("#devamkart").count()==0 and pg.evaluate("()=>localStorage.getItem('sl70:kayit')===null"), "devam: Sil, yeni oyun")
    pg.close()
    # ---- OYNA sekmesi: oyun sürerken bozmaz, sonuç ekranından ana menüye döner
    pg=page(b,390,844)
    pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,4); time.sleep(.3)
    pg.locator("#n-play").click(); time.sleep(.3)
    ok(pg.evaluate("()=>S.slots.filter(s=>s.p).length===4") and pg.locator(".dk").count()>0, "OYNA sekmesi draft sırasında oyunu bozmuyor")
    pg.evaluate("()=>{ S.speed='Anında'; }")
    pg.evaluate("""async ()=>{ choosePens = async a => kickOrder(a).slice(0,5).map(p=>p.n); S.phase='xi'; startDraft(); let k=0; while(S.phase==='xi'&&k++<80){ const i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } skipBench(); startTournament(); document.getElementById('kskip')?.click(); await new Promise(r=>setTimeout(r,150)); document.getElementById('kgo')?.click(); await new Promise(r=>setTimeout(r,150)); preMatch(); if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove(); while(!S.T.out && S.T.i<7){ await runMatch(); if(S.T.out||S.T.i>=7) break; if(S.T.i===3&&!S.T.R) setupR16(); preMatch(); if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove(); } finish(); }""")
    time.sleep(.5)
    ok(pg.locator(".am-result").count()==1, "sonuç ekranı açıldı")
    pg.locator("#n-play").click(); time.sleep(.4)
    ok(pg.locator(".am-start").count()==1 and pg.locator(".am-result").count()==0, "OYNA sekmesi sonuç ekranındayken ana menüye döndürüyor")
    pg.close()
    # ---- temalar ve diller
    for th in ("klasik","gece"):
        pg=page(b,390,844,theme=th)
        ok(pg.evaluate(CHECK_JS,".am-start")=="ok", f"tema {th}: BAŞLA görünür")
        bg=pg.evaluate("()=>getComputedStyle(document.querySelector('.am-start')).backgroundImage")
        ok("gradient" in bg, f"tema {th}: BAŞLA dolgusu var")
        pg.screenshot(path=f"{SHOTS}/menu-tema-{th}.png"); pg.close()
    for lg,start in (("en","START"),("es","EMPEZAR")):
        pg=page(b,390,844,lang=lg)
        ok(start in pg.evaluate("()=>document.querySelector('.am-start').innerText"), f"dil {lg}: BAŞLA çevrildi")
        t=pg.evaluate("()=>document.getElementById('play').innerText")
        left=[l for l in t.split("\n") if TRW.search(l)]
        ok(not left, f"dil {lg}: ana menüde çevrilmemiş Türkçe satır yok {left[:3]}")
        ok(pg.evaluate(CHECK_JS,".am-start")=="ok", f"dil {lg}: BAŞLA görünür")
        pg.evaluate("()=>pickMode('solo')"); t=pg.evaluate("()=>document.getElementById('play').innerText")
        left=[l for l in t.split("\n") if TRW.search(l)]; ok(not left, f"dil {lg}: kurulum sayfasında çevrilmemiş Türkçe satır yok {left[:3]}")
        pg.evaluate(FILL.replace("(n)=>","(n)=>")+"") if False else None
        pg.evaluate("()=>startDraft()"); pg.evaluate(FILL,None); time.sleep(.4)
        t=pg.evaluate("()=>document.getElementById('play').innerText"); left=[l for l in t.split("\n") if TRW.search(l)]
        ok(not left, f"dil {lg}: yedek seçim ekranında çevrilmemiş Türkçe satır yok {left[:3]}")
        pg.screenshot(path=f"{SHOTS}/yedek-secim-{lg}.png",full_page=True)
        pg.evaluate("()=>benchAuto()"); time.sleep(.4)
        t=pg.evaluate("()=>document.getElementById('play').innerText"); left=[l for l in t.split("\n") if TRW.search(l)]
        ok(not left, f"dil {lg}: hazır ekranında çevrilmemiş Türkçe satır yok {left[:3]}")
        pg.close()
    # ---- yayın modu: giriş ekranı bozulmuyor; deneme modunda draft (yedek dahil) hatasız ilerliyor
    pg=page(b,540,960,url="?yayin")
    ok(pg.evaluate("()=>!!document.querySelector('.st-intro')"), "yayın modu: giriş ekranı açılıyor")
    ok(pg.evaluate(CHECK_JS,".st-intro .btn.gold")=="ok", "yayın modu: Oyunu başlat butonu erişilebilir")
    pg.close()
    pg=page(b,540,960,url="?yayin=test")
    pg.evaluate("()=>{ STREAM.sec=1; for(const k in SPEEDS) SPEEDS[k]=1; }")
    t0=time.time(); okk=False
    while time.time()-t0<150:
        time.sleep(1.5)
        if pg.evaluate("()=>!!(S.T && S.slots && S.slots.every(s=>s.p) && S.phase!=='xi' && S.phase!=='bench')"): okk=True; break
    ok(okk, "yayın modu (deneme): draft + yedek aşaması takılmadan turnuvaya geçti")
    ok(pg.evaluate("()=>!S.benchAsk"), "yayın modu: yedek seçimi ekranında takılmıyor")
    pg.close()
    b.close()
print("kontrol:",nok,"hata:",len(fails),"| konsol hatası:",len(errs))
for e in errs[:8]: print("  konsol:",e)
sys.exit(1 if fails or errs else 0)
