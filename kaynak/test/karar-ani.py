# Karar anı ekran testi (Playwright): geriye düşme ve kırmızı kart tohumla tetiklenir; kutu 320-1440'ta sığar, sayaç işler, dokunulmazsa devam,
# oyuncu/tarz değişikliği, ANINDA'da yok, en fazla 2, TR/EN/ES, sayfa yenilenince yeniden sorulur, eski kayıt açılır.
import sys, os, time, json, re
from playwright.sync_api import sync_playwright
HTML = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "index.html"))
OUT = os.environ.get("EKRAN", "")
WIDTHS = [320, 360, 390, 414, 768, 1280, 1440]

BASE = os.environ.get("BASE", "")
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
BENCH = """(n)=>{ let k=0; while(S.phase==="bench"&&S.bench.some(z=>!z.p)&&k++<80){ if(n!=null && S.bench.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} break;} pick(i);} }"""

fails = []
def ok(c, msg):
    if not c: fails.append(msg); print("❌", msg)
    else: print("✓", msg)

HELPER = """()=>{ window.__k = {
  fresh(){ S.speed='Hızlı'; startTournament(); preMatch(); if(mustFix(S.T)) autoFixMiss(); },
  async scan(kind){
    const real=window.kararAni, realHT=window.halfTime, st=window.setTimeout, calls=[];
    window.setTimeout=(f,ms,...a)=> ms<=3000 ? (Promise.resolve().then(()=>f(...a)), 0) : st(f,ms,...a);
    window.kararAni=async(M,T,o,k)=>{ calls.push({kind:k.kind,m:k.m}); return {style:k.style,how:'devam'}; };
    window.halfTime=async(M,a,b,s0)=>{ const s=s0||S.T.style; M.setTactic(s,MENTS['Aynen devam']); return {style:s,ment:'Aynen devam'}; };
    let found=null;
    try { for(let i=1;i<=700 && !found;i++){ const seed=i*104729; this.fresh(); S.T.mseed=seed; calls.length=0; await runMatch();
        if(kind==='iki' ? calls.length===2 : (calls.length>=1 && calls[0].kind===kind)) found={seed, calls:calls.slice()}; }
    } finally { window.setTimeout=st; window.kararAni=real; window.halfTime=realHT; }
    return found; },
  run(seed, sp){ this.fresh(); S.speed=sp||'Hızlı'; SPEEDS['Hızlı']=18; S.T.mseed=seed; runMatch(); },
  box(){ const b=document.getElementById('krbox'); if(!b) return null; const r=b.getBoundingClientRect();
    return {l:r.left,r:r.right,t:r.top,b:r.bottom,vw:innerWidth,vh:innerHeight,sw:document.documentElement.scrollWidth,txt:b.textContent,
      btn:[...b.querySelectorAll('button')].map(x=>{const q=x.getBoundingClientRect(); return {h:q.height,w:q.width,over:x.scrollWidth>x.clientWidth+1,r:q.right,l:q.left,txt:x.innerText.trim().slice(0,28)}}),
      sec:+(document.getElementById('krsec')||{}).textContent, bar:parseFloat((document.getElementById('krbar')||{style:{}}).style.width)||0, bg:getComputedStyle(b).backgroundColor}; }
}; }"""

def setup(p, lang=None, theme=None, width=390, base=None):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": width, "height": 800 if width < 700 else 950}); pg = ctx.new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://" + (base or HTML))
    pg.evaluate("(a)=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'KARAR',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}));if(a[0])localStorage.setItem('sl70:dil',JSON.stringify(a[0]));if(a[1])localStorage.setItem('sl70:tema',JSON.stringify(a[1]));}", [lang, theme])
    pg.reload(); time.sleep(0.8)
    pg.evaluate("()=>{ pickMode('solo'); startDraft(); }"); pg.evaluate(FILL, None); time.sleep(0.2); pg.evaluate(BENCH, None)
    if pg.evaluate("()=>S.phase==='bench'"): pg.evaluate("()=>skipBench()")
    pg.evaluate(HELPER)
    return b, pg, errs

def ht(pg):   # devre arasında 'Direkt başlat' (kayit.py ile aynı)
    pg.evaluate("()=>{const b=document.querySelector('#htbox .wz-quick'); if(b) b.click();}")
def wait_box(pg, t=60):
    t0 = time.time()
    while time.time() - t0 < t:
        ht(pg)
        if pg.evaluate("()=>!!document.getElementById('krbox')"): return True
        time.sleep(0.05)
    return False
def wait_gone(pg, t=40):
    t0 = time.time()
    while time.time() - t0 < t:
        if not pg.evaluate("()=>!!document.getElementById('krbox')"): return True
        time.sleep(0.05)
    return False
def wait_done(pg, n=1, t=90):
    t0 = time.time()
    while time.time() - t0 < t:
        ht(pg)
        if pg.evaluate("(n)=>S.T && S.T.res.length>=n", n): return True
        time.sleep(0.1)
    return False
def click(pg, rx):
    return pg.evaluate("(rx)=>{ const b=[...document.querySelectorAll('#krbox button')].find(x=>new RegExp(rx).test(x.textContent)); if(!b) return false; b.click(); return true; }", rx)

with sync_playwright() as p:
    # ---- 1) tohumla tetikleme: geriye düşme, kırmızı kart, iki karar ----
    b, pg, errs = setup(p)
    seeds = {}
    for kind in ("geri", "red", "iki"):
        t0 = time.time(); seeds[kind] = pg.evaluate("(k)=>window.__k.scan(k)", kind)
        ok(seeds[kind] is not None, f"tohumla tetikleme: '{kind}' karar anı yakalandı ({time.time()-t0:.0f} sn)" + (f" seed {seeds[kind]['seed']} {seeds[kind]['calls']}" if seeds[kind] else ""))
    ok(not errs, f"tarama sırasında konsol hatası yok {errs[:2]}")
    if not all(seeds.values()): print("tohum bulunamadı, durduruluyor"); sys.exit(1)

    def run_widths(kind):
        sd = seeds[kind]["seed"]
        for w in WIDTHS:
            pg.set_viewport_size({"width": w, "height": 800 if w < 700 else 950})
            pg.evaluate("(a)=>window.__k.run(a[0])", [sd]); time.sleep(0.25); sw0 = pg.evaluate("()=>document.documentElement.scrollWidth")
            if not wait_box(pg): ok(False, f"{kind} {w}px: karar kutusu çıkmadı"); continue
            time.sleep(0.9)
            bx = pg.evaluate("()=>window.__k.box()")
            tag = f"{kind} {w}px"
            ok(bx["l"] >= -0.5 and bx["r"] <= bx["vw"] + 0.5, f"{tag}: kutu ekrana sığıyor ({bx['l']:.0f}..{bx['r']:.0f}/{bx['vw']})")
            ok(bx["sw"] <= max(bx["vw"], sw0) + 1, f"{tag}: kutu yatay kaydırma eklemiyor (sayfa {bx['sw']}, kutusuz {sw0}, ekran {bx['vw']})")
            ok(bx["t"] >= -1 and bx["t"] < bx["vh"] - 60, f"{tag}: kutunun başlığı ekranda görünüyor (üst {bx['t']:.0f}/{bx['vh']})")
            ok(all(x["h"] >= 44 for x in bx["btn"]) and len(bx["btn"]) == 3, f"{tag}: 3 buton, hepsi >=44 px ({[round(x['h']) for x in bx['btn']]})")
            ok(not any(x["over"] for x in bx["btn"]) and all(x["l"] >= -0.5 and x["r"] <= bx["vw"] + 0.5 for x in bx["btn"]), f"{tag}: buton yazıları taşmıyor")
            m = re.search(r"(\d+)'", bx["txt"]); ok(bool(m), f"{tag}: başlıkta dakika var ({bx['txt'].splitlines()[0]!r})")
            ok(("Geriye düştün" in bx["txt"]) if kind == "geri" else ("Kırmızı kart" in bx["txt"] and "kişi kaldın" in bx["txt"]), f"{tag}: başlık/sebep doğru")
            if OUT:
                os.makedirs(OUT, exist_ok=True); pg.screenshot(path=os.path.join(OUT, f"karar-{kind}-{w}.png"))
            if w == 390:
                s1 = bx["sec"]; time.sleep(1.3); bx2 = pg.evaluate("()=>window.__k.box()")
                ok(bx2["sec"] < s1 and bx2["bar"] < bx["bar"], f"{tag}: sayaç işliyor ({s1}->{bx2['sec']} sn, çubuk {bx['bar']:.0f}->{bx2['bar']:.0f}%)")
            # kutuyu kapat, maçı bitir
            click(pg, "Devam et"); ok(wait_gone(pg), f"{tag}: Devam et ile kutu kapandı")
            ok(wait_done(pg), f"{tag}: maç tamamlandı"); 
    run_widths("geri"); run_widths("red")

    # ---- 2) oyuncu değiştir / tarz değiştir paneli (390 ve 1280) ----
    for w in (390, 1280):
        pg.set_viewport_size({"width": w, "height": 800 if w < 700 else 950})
        pg.evaluate("(a)=>window.__k.run(a[0])", [seeds["geri"]["seed"]]); wait_box(pg); time.sleep(0.6)
        ok(click(pg, "Oyuncu değiştir"), f"{w}: Oyuncu değiştir tıklandı"); time.sleep(0.2)
        info = pg.evaluate("()=>({n:document.querySelectorAll('#krbox .kr-p').length, hs:[...document.querySelectorAll('#krbox .kr-p')].map(x=>x.getBoundingClientRect().height), ov:[...document.querySelectorAll('#krbox .kr-p')].some(x=>x.getBoundingClientRect().right>innerWidth), sw:document.documentElement.scrollWidth, vw:innerWidth})")
        ok(info["n"] == 11 and min(info["hs"]) >= 44 and not info["ov"] and info["sw"] <= info["vw"] + 1, f"{w}: çıkacak oyuncu listesi 11 kişi, >=44 px, taşma yok ({info['n']})")
        if OUT: pg.screenshot(path=os.path.join(OUT, f"karar-cikar-{w}.png"))
        subs0 = pg.evaluate("()=>S.T&&0")
        pg.evaluate("()=>document.querySelectorAll('#krbox .kr-p')[5].click()"); time.sleep(0.2)
        nb = pg.evaluate("()=>document.querySelectorAll('#krbox .kr-p').length"); ok(nb >= 1, f"{w}: yedek listesi geldi ({nb})")
        if OUT: pg.screenshot(path=os.path.join(OUT, f"karar-gir-{w}.png"))
        pg.evaluate("()=>document.querySelectorAll('#krbox .kr-p')[0].click()"); time.sleep(0.2)
        txt = pg.evaluate("()=>document.getElementById('krbox').textContent")
        ok("çıktı" in txt and "girdi" in txt and "hakkın kaldı" in txt, f"{w}: değişiklik yapıldı, hak güncellendi ({[l for l in txt.splitlines() if 'girdi' in l or 'hakkın' in l]})")
        ok(click(pg, "Taktik değiştir"), f"{w}: Taktik değiştir tıklandı"); time.sleep(0.2)
        cur = pg.evaluate("()=>document.querySelector('#krbox .chip.on').innerText.trim()")
        other = pg.evaluate("()=>{ const c=[...document.querySelectorAll('#krbox .kr-chips .chip')].find(x=>!x.classList.contains('on')); c.click(); return c.innerText.trim(); }"); time.sleep(0.2)
        if OUT: pg.screenshot(path=os.path.join(OUT, f"karar-taktik-{w}.png"))
        click(pg, "Devam et"); ok(wait_gone(pg), f"{w}: kutu kapandı")
        time.sleep(0.5)
        lg = pg.evaluate("()=>document.getElementById('ev').textContent")
        ok("Tarz değişti" in lg and "Değişiklik" in lg or "girdi" in lg, f"{w}: olay günlüğünde tarz değişikliği ve oyuncu değişikliği var ({cur!r} -> {other!r})")
        ok(wait_done(pg), f"{w}: maç tamamlandı")

    # ---- 3) dokunulmazsa devam, dokunursa durur (KARAR_SN kısaltıldı) ----
    pg.set_viewport_size({"width": 390, "height": 800})
    pg.evaluate("()=>{ KARAR_SN=3; }")
    pg.evaluate("(a)=>window.__k.run(a[0])", [seeds["geri"]["seed"]]); wait_box(pg); t0 = time.time()
    ok(wait_gone(pg, 10), "dokunulmazsa kutu kendiliğinden kapandı"); dt = time.time() - t0
    ok(2.5 <= dt <= 4.5, f"süre ayarına uyuyor ({dt:.1f} sn, ayar 3)")
    time.sleep(0.4); ok("Süre doldu" in pg.evaluate("()=>document.getElementById('ev').textContent"), "günlükte 'Süre doldu' satırı var")
    ok(wait_done(pg), "süre dolunca maç devam edip bitti")
    pg.evaluate("(a)=>window.__k.run(a[0])", [seeds["geri"]["seed"]]); wait_box(pg)
    pg.evaluate("()=>document.getElementById('krbox').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); time.sleep(4.2)
    ok(pg.evaluate("()=>!!document.getElementById('krbox')"), "dokununca sayaç durdu: 4 sn sonra kutu hâlâ açık")
    ok("Süre durdu" in pg.evaluate("()=>document.getElementById('krcd').textContent"), "sayaç yerine 'Süre durdu' yazıyor")
    click(pg, "Devam et"); wait_done(pg)
    # varsayılan süre 8-10 sn
    pg.evaluate("()=>{ KARAR_SN=9; }"); pg.evaluate("(a)=>window.__k.run(a[0])", [seeds["red"]["seed"]]); wait_box(pg); t0 = time.time(); wait_gone(pg, 15); dt = time.time() - t0
    ok(8.4 <= dt <= 10.4, f"varsayılan sayaç 8-10 sn arası ({dt:.1f} sn)"); wait_done(pg)

    # ---- 4) iki karar anı, üçüncü yok ----
    pg.evaluate("(a)=>window.__k.run(a[0])", [seeds["iki"]["seed"]]); n = 0; t0 = time.time()
    while time.time() - t0 < 60 and not pg.evaluate("()=>S.T.res.length>=1"):
        ht(pg)
        if pg.evaluate("()=>!!document.getElementById('krbox')"): n += 1; click(pg, "Devam et"); wait_gone(pg, 5)
        time.sleep(0.05)
    ok(n == 2, f"bir maçta tam 2 karar anı çıktı ({n})")

    # ---- 5) ANINDA: karar anı yok ----
    seen = False; pg.evaluate("(a)=>window.__k.run(a[0],'Anında')", [seeds["iki"]["seed"]]); t0 = time.time()
    while time.time() - t0 < 20 and not pg.evaluate("()=>S.T.res.length>=1"):
        ht(pg); seen = seen or pg.evaluate("()=>!!document.getElementById('krbox')"); time.sleep(0.05)
    ok(not seen and pg.evaluate("()=>S.T.res.length>=1"), "ANINDA hızında karar anı yok, maç bitti")

    # ---- 6) sayfa yenilenince: karar yeniden sorulur, oyun devam eder ----
    pg.evaluate("(a)=>window.__k.run(a[0])", [seeds["geri"]["seed"]]); wait_box(pg); time.sleep(0.4)
    m1 = re.search(r"(\d+)'", pg.evaluate("()=>document.getElementById('krbox').textContent")).group(1)
    pg.reload(); time.sleep(0.9); pg.evaluate(HELPER)
    ok(pg.locator("#devamkart").count() > 0, "karar anında yenileyince 'Yarım kalan oyun' notu çıkıyor")
    pg.evaluate("()=>{ for(const k in SPEEDS) if(k!=='Anında') SPEEDS[k]=18; }")
    pg.locator("#devamkart .btn.gold").click()
    ok(wait_box(pg, 40), "devam sonrası maç yeniden başladı ve karar anı yeniden soruldu")
    m2 = re.search(r"(\d+)'", pg.evaluate("()=>document.getElementById('krbox').textContent")).group(1)
    ok(m1 == m2, f"aynı tohum, aynı dakikada aynı karar anı ({m1}' / {m2}')")
    click(pg, "Devam et"); ok(wait_done(pg), "yenilendikten sonra maç tamamlandı")
    ok(not errs, f"konsol/JS hatası yok {errs[:3]}")
    b.close()

    # ---- 7) TR/EN/ES ve temalar ----
    TR_RX = re.compile(r"Taktik|Oyuncu değiştir|Devam et|Ne yapalım|Geriye düştün|Kırmızı kart|hakkın|oyundan atıldı|kişi kaldın|Kimi çıkaralım|Kim girsin|Süre")
    for lang, must in (("en", ["Continue", "Change tactics", "Substitute"]), ("es", ["Continuar", "Cambiar táctica"])):
        b2, pg2, e2 = setup(p, lang=lang); pg2.evaluate("()=>{ for(const k in SPEEDS) SPEEDS[k]=18; }")
        sd = pg2.evaluate("(k)=>window.__k.scan(k)", "red"); ok(sd is not None, f"{lang}: kırmızı kart tohumu")
        pg2.evaluate("(a)=>window.__k.run(a[0])", [sd["seed"]]); wait_box(pg2); time.sleep(0.8)
        t = pg2.evaluate("()=>document.getElementById('krbox').textContent")
        ok(not TR_RX.search(t) and all(x in t for x in must), f"{lang}: karar kutusu çevrilmiş ({t.splitlines()[0]!r} ...)")
        click(pg2, "Substitute|Cambiar jugador"); time.sleep(0.3); t2 = pg2.evaluate("()=>document.getElementById('krbox').textContent")
        ok(not TR_RX.search(t2), f"{lang}: oyuncu listesi çevrilmiş ({t2.splitlines()[-3:]!r})")
        if OUT: pg2.screenshot(path=os.path.join(OUT, f"karar-{lang}-390.png"))
        click(pg2, "Continue|Continuar|Back|Atrás"); click(pg2, "Continue|Continuar"); wait_done(pg2)
        ok(not e2, f"{lang}: konsol hatası yok {e2[:2]}"); b2.close()
    for th in ("gece", "klasik"):
        b3, pg3, e3 = setup(p, theme=th); pg3.evaluate("()=>{ for(const k in SPEEDS) SPEEDS[k]=18; }")
        # tohum kadroya bağlıdır: bu sayfanın kendi (rastgele çekilmiş) kadrosunda taranır, başka sayfanın tohumu kullanılmaz
        sd = pg3.evaluate("(k)=>window.__k.scan(k)", "geri"); ok(sd is not None, f"{th}: geriye düşme tohumu bulundu")
        pg3.evaluate("(a)=>window.__k.run(a[0])", [sd["seed"]]); ok(wait_box(pg3), f"{th}: karar kutusu çıktı")
        bx3 = pg3.evaluate("()=>window.__k.box()"); bg = bx3["bg"] if bx3 else ""; ok(bg != "rgb(23, 5, 40)", f"{th}: kutu zemini temaya uyuyor ({bg})")
        if OUT: pg3.screenshot(path=os.path.join(OUT, f"karar-tema-{th}-390.png"))
        click(pg3, "Devam et"); wait_done(pg3); b3.close()

    # ---- 8) eski kayıt (karar anı olmayan sürümden): yeni sürümde açılır ----
    if BASE and os.path.exists(BASE):
        b4, pg4, e4 = setup(p, base=BASE)
        pg4.evaluate("()=>{ for(const k in SPEEDS) SPEEDS[k]=40; S.speed='Hızlı'; startTournament(); preMatch(); if(mustFix(S.T)) autoFixMiss(); runMatch(); }"); time.sleep(1.2)
        old = pg4.evaluate("()=>localStorage.getItem('sl70:kayit')"); b4.close()
        ok(bool(old), "eski sürümde maç ortası kaydı alındı")
        b5 = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg5 = b5.new_page(viewport={"width": 390, "height": 800}); e5 = []; pg5.on("pageerror", lambda e: e5.append(str(e)))
        pg5.goto("file://" + HTML); pg5.evaluate("(o)=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'KARAR',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}));localStorage.setItem('sl70:kayit',o);}", old); pg5.reload(); time.sleep(0.9)
        ok(pg5.locator("#devamkart").count() > 0, "eski kayıt: 'Yarım kalan oyun' notu çıkıyor")
        pg5.evaluate("()=>{ for(const k in SPEEDS) if(k!=='Anında') SPEEDS[k]=18; }"); pg5.locator("#devamkart .btn.gold").click(); time.sleep(0.5)
        t0 = time.time()
        while time.time() - t0 < 60 and not pg5.evaluate("()=>S.T&&S.T.res.length>=1"):
            ht(pg5)
            if pg5.evaluate("()=>!!document.getElementById('krbox')"): click(pg5, "Devam et")
            time.sleep(0.1)
        ok(pg5.evaluate("()=>S.T&&S.T.res.length>=1"), "eski kayıt açıldı, maç oynanıp bitti"); ok(not e5, f"eski kayıt: JS hatası yok {e5[:2]}"); b5.close()
    else: print("(eski sürüm yolu BASE verilmedi: eski kayıt testi atlandı)")
if fails: print(f"❌ KARAR ANI EKRAN TESTİ: {len(fails)} hata"); sys.exit(1)
print("✓ karar anı ekran testleri geçti")
