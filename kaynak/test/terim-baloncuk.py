# TERİM BALONCUKLARI (Paket A4): "?" düğmeleri kısa açıklama açar. 7 genişlikte ekrandan taşmaz; klavye (Enter, Esc) ve ekran okuyucu (aria) erişilebilir.
# Ekranlar: draft (renk/★, takım sayıları), günlük bütçe (M), hazır ekranı, maç önü, canlı maç (ATAK çubuğu), sonuç (6-1). Diller: TR/EN/ES.
from playwright.sync_api import sync_playwright
import time, sys, os, re
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
SHOTS=os.environ.get("OUT","/tmp/terim-baloncuk"); os.makedirs(SHOTS,exist_ok=True)
SIZES=[(320,640),(360,740),(390,844),(414,896),(768,1024),(1280,800),(1440,900)]
if os.environ.get("ONLY"): SIZES=[s for s in SIZES if str(s[0]) in os.environ["ONLY"].split(",")]
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
fails=[]; errs=[]; nok=0
def ok(c,msg):
    global nok
    if c: nok+=1
    else: fails.append(msg); print("HATA",msg)
def page(b,w,h,lang=None):
    pg=b.new_page(viewport={"width":w,"height":h}); pg.on("pageerror",lambda e:errs.append(f"[{w}] "+str(e)+" @ "+" | ".join((getattr(e,"stack","") or "").split("\n")[1:3]))); pg.on("console",lambda m: errs.append(f"[{w}] "+m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://"+HTML)
    pg.evaluate("([l])=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'BALON',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(l) localStorage.setItem('sl70:dil',JSON.stringify(l));}",[lang])
    pg.reload(); time.sleep(0.7); return pg
VIS="""(sel)=>{ const e=document.querySelector(sel); if(!e) return 'yok'; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(), cs=getComputedStyle(e);
  if(cs.display==='none'||cs.visibility==='hidden') return 'gizli'; if(r.width<16||r.height<16) return 'küçük '+Math.round(r.width)+'x'+Math.round(r.height);
  if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight) return 'ekran dışı '+[r.left,r.right,r.top,r.bottom].map(Math.round);
  const x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y); if(!(h===e||e.contains(h))) return 'üstü kapalı '+(h?h.tagName+'.'+h.className:'yok'); return 'ok'; }"""
POP="""()=>{ const t=document.getElementById('am-tip'); if(!t) return null; const r=t.getBoundingClientRect(); return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height,vw:document.documentElement.clientWidth,vh:innerHeight,txt:t.innerText,role:t.getAttribute('role')}; }"""
def tip_check(pg,sel,tag,w,shot=None):
    """sel: '?' düğmesi. Aç, konumu ölç, klavye/dış tıklama/scroll ile kapat."""
    res=pg.evaluate(VIS,sel); ok(res=="ok", tag+f"? düğmesi erişilebilir: {res}")
    if res!="ok": return
    ok(pg.evaluate("(s)=>document.querySelector(s).getAttribute('aria-expanded')",sel)=="false", tag+"kapalıyken aria-expanded=false")
    ok(len(pg.evaluate("(s)=>document.querySelector(s).getAttribute('aria-label')",sel) or "")>6, tag+"düğmenin aria-label'ı var")
    sw0=pg.evaluate("()=>document.documentElement.scrollWidth"); time.sleep(.5)
    pg.locator(sel).first.click(); time.sleep(.15)
    po=pg.evaluate(POP); ok(po is not None, tag+"tıklayınca baloncuk açıldı")
    if not po: return
    m=4
    ok(po["l"]>=m-0.5 and po["r"]<=po["vw"]-m+0.5, tag+f"baloncuk yatayda ekranda ({round(po['l'])}..{round(po['r'])} / {po['vw']})")
    ok(po["t"]>=m-0.5 and po["b"]<=po["vh"]-m+0.5, tag+f"baloncuk dikeyde ekranda ({round(po['t'])}..{round(po['b'])} / {po['vh']})")
    ok(len(po["txt"])>30 and po["role"]=="dialog", tag+"baloncukta metin var, role=dialog")
    ok(pg.evaluate("(s)=>document.querySelector(s).getAttribute('aria-expanded')",sel)=="true" and pg.evaluate("(s)=>document.querySelector(s).getAttribute('aria-describedby')",sel)=="am-tip", tag+"açıkken aria-expanded=true + aria-describedby")
    ok(len(pg.evaluate("()=>document.getElementById('am-live').textContent"))>30, tag+"ekran okuyucu canlı bölgesine yazıldı")
    ok(pg.evaluate("(a)=>document.documentElement.scrollWidth<=Math.max(a,innerWidth)+1",sw0), tag+f"baloncuk açıkken sayfa genişlemiyor (önce {sw0})")
    # düğmeyle üst üste binmeme (baloncuk düğmeyi kapatmasın): düğme merkezi baloncuğun içinde olmamalı
    c=pg.evaluate("(s)=>{const r=document.querySelector(s).getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]}",sel)
    ok(not (po["l"]<=c[0]<=po["r"] and po["t"]<=c[1]<=po["b"]), tag+"baloncuk düğmenin üstünü kapatmıyor")
    if shot: pg.screenshot(path=f"{SHOTS}/{shot}.png")
    pg.keyboard.press("Escape"); time.sleep(.1)
    ok(pg.evaluate(POP) is None, tag+"Esc baloncuğu kapatıyor")
    ok(pg.evaluate("(s)=>document.activeElement===document.querySelector(s)",sel), tag+"Esc sonrası odak düğmede")
    # klavye: odak + Enter açar, Enter yine kapatır
    pg.evaluate("(s)=>document.querySelector(s).focus()",sel); pg.keyboard.press("Enter"); time.sleep(.1)
    ok(pg.evaluate(POP) is not None, tag+"klavye Enter ile açılıyor")
    pg.keyboard.press("Enter"); time.sleep(.1); ok(pg.evaluate(POP) is None, tag+"klavye Enter ile kapanıyor")
    # dış tıklama
    pg.locator(sel).first.click(); time.sleep(.1); pg.mouse.click(2,2); time.sleep(.1)
    ok(pg.evaluate(POP) is None, tag+"dışarı dokununca kapanıyor")
    # kaydırınca kapanır
    pg.locator(sel).first.click(); time.sleep(.5)
    sc=pg.evaluate("()=>{ const m=document.documentElement.scrollHeight-innerHeight; if(m<20) return false; window.scrollTo(0, scrollY>m/2 ? scrollY-30 : scrollY+30); return true; }"); time.sleep(.3)
    if sc: ok(pg.evaluate(POP) is None, tag+"kaydırınca kapanıyor")
    else: pg.mouse.click(2,2)
    pg.evaluate("()=>window.scrollTo(0,0)")
def count_q(pg): return pg.evaluate("()=>document.querySelectorAll('#play .am-q').length")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h in SIZES:
        tag=f"[{w}] "
        pg=page(b,w,h)
        # 1) draft: renk/★ ve takım sayıları
        pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,5); time.sleep(1.8)
        ok(count_q(pg)<=3, tag+f"draft ekranında en fazla 3 '?' ({count_q(pg)})")
        tip_check(pg,"#play .legend .am-q",tag+"draft renk: ",w,f"draft-renk-{w}")
        tip_check(pg,"#play .stats .am-q",tag+"draft sayılar: ",w,f"draft-sayilar-{w}")
        # 2) günlük bütçe: önce kurulum sayfasındaki ilk "70 M" (açıklama satırında), sonra draft'taki bütçe satırı
        pg.evaluate("()=>{pickMode('daily');}"); time.sleep(.3)
        tip_check(pg,"#play > p.mut .am-q",tag+"günlük kurulum M: ",w,f"gunluk-kurulum-{w}")
        pg.evaluate("()=>{pickMode('daily');startDraft();}"); pg.evaluate(FILL,3); time.sleep(1.5)
        tip_check(pg,"#play .budget + .mut + .am-q, #play p .am-q",tag+"bütçe M: ",w,f"butce-{w}")
        # 3) hazır ekranı
        pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,None); pg.evaluate("()=>benchAuto()"); time.sleep(.5)
        tip_check(pg,"#play .stats .am-q",tag+"hazır sayılar: ",w,f"hazir-{w}")
        # 4) maç önü + 5) canlı maç
        pg.evaluate("()=>{ for(const k in SPEEDS) SPEEDS[k]=Math.min(SPEEDS[k],60); S.speed='Normal'; startTournament(); }"); time.sleep(.3)
        pg.evaluate("()=>{ document.getElementById('kskip')?.click(); }"); time.sleep(.5); pg.evaluate("()=>{ document.getElementById('kgo')?.click(); }"); time.sleep(.5)
        tip_check(pg,"#play .stats .am-q",tag+"maç önü: ",w,f"mac-onu-{w}")
        pg.evaluate("()=>{ if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove(); runMatch(); }")
        t0=time.time()
        while time.time()-t0<25 and pg.locator(".atk-w .am-q").count()==0: time.sleep(.3)
        ok(pg.locator(".atk-w .am-q").count()==1, tag+"canlı maçta ATAK çubuğunda tek '?'")
        ok(pg.locator("#ms-atk-a").count()==0 or pg.evaluate("()=>document.querySelectorAll('.minisc .am-q').length")==0, tag+"mini skorbordda '?' yok")
        if pg.locator(".atk-w .am-q").count()==1: tip_check(pg,".atk-w .am-q",tag+"ATAK: ",w,f"atak-{w}")
        # 6) sonuç (sayfa yenilenir: canlı maçtan kalan zamanlayıcılar karışmasın)
        pg.reload(); time.sleep(.7)
        pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,None); pg.evaluate("()=>benchAuto()")
        pg.evaluate("""async ()=>{ choosePens = async a => kickOrder(a).slice(0,5).map(p=>p.n); S.speed='Anında'; startTournament();
          document.getElementById('kskip')?.click(); await new Promise(r=>setTimeout(r,200)); document.getElementById('kgo')?.click(); await new Promise(r=>setTimeout(r,200));
          preMatch(); if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove();
          while(!S.T.out && S.T.i<7){ await runMatch(); if(S.T.out||S.T.i>=7) break; if(S.T.i===3&&!S.T.R) setupR16(); preMatch(); if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove(); }
          S.T.out=null;   // "6-1" açıklaması sadece şampiyon ekranında var (elenende büyük yazı tur adıdır)
          finish(); }"""); time.sleep(.6)
        tip_check(pg,".am-recx .am-q",tag+"sonuç 6-1: ",w,f"sonuc-{w}")
        ok(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), tag+"sonuç ekranında yatay taşma yok")
        ok(pg.evaluate("()=>document.getElementById('am-tip')")  is None, tag+"baloncuk kapalı kaldı")
        # yeniden çizimde (ekran değişince) açık baloncuk yetim kalmaz
        pg.locator(".am-recx .am-q").click(); time.sleep(.1); pg.evaluate("()=>renderStart()"); time.sleep(.3)
        ok(pg.evaluate(POP) is None, tag+"ekran değişince açık baloncuk kapanıyor")
        pg.close()
    # diller: baloncuk metni çevrilmiş
    for lg,pat in (("en",r"Overall|Attack"),("es",r"General|Ataque")):
        pg=page(b,390,844,lang=lg)
        pg.evaluate("()=>{pickMode('solo');startDraft();}"); pg.evaluate(FILL,5); time.sleep(1.8)
        pg.evaluate("(s)=>document.querySelector(s).scrollIntoView({block:'center'})","#play .stats .am-q"); time.sleep(.6); pg.locator("#play .stats .am-q").first.click(); time.sleep(.2); po=pg.evaluate(POP)
        ok(po and re.search(pat,po["txt"]) and not re.search(r"(?i)\b(takım|oyuncu|reyting|ortalaması)\b",po["txt"]), f"dil {lg}: baloncuk metni çevrilmiş ({(po or {}).get('txt','')[:60]!r})")
        ok(re.search(r"[A-Za-z]{4}",pg.evaluate("()=>document.querySelector('#play .stats .am-q').getAttribute('aria-label')")) is not None and "Açıklama" not in pg.evaluate("()=>document.querySelector('#play .stats .am-q').getAttribute('aria-label')"), f"dil {lg}: aria-label çevrilmiş")
        pg.screenshot(path=f"{SHOTS}/dil-{lg}.png"); pg.close()
    b.close()
print("kontrol:",nok,"hata:",len(fails),"| konsol hatası:",len(errs))
for e in errs[:8]: print("  konsol:",e)
sys.exit(1 if fails or errs else 0)
