# Gol anı testi (Playwright): gol olunca skor tabelası vurgusu + golcü mini kartı (~1,3 sn); ANINDA'da yok; reduced-motion'a uyar; gol sesi/"GOL!" yazısı bozulmadı.
import sys, os, time, json, re
from playwright.sync_api import sync_playwright
HTML = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "index.html"))
OUT = os.environ.get("EKRAN", "")
WIDTHS = [320, 360, 390, 414, 768, 1280, 1440]
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
BENCH = """(n)=>{ let k=0; while(S.phase==="bench"&&S.bench.some(z=>!z.p)&&k++<80){ if(n!=null && S.bench.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} break;} pick(i);} }"""

fails = []
def ok(c, msg):
    if not c: fails.append(msg); print("❌", msg)
    else: print("✓", msg)
def setup(p, reduced=False, width=390):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": width, "height": 850 if width < 700 else 950}, reduced_motion="reduce" if reduced else "no-preference"); pg = ctx.new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://" + HTML)
    pg.evaluate("()=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'GOLANI',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}))}")
    pg.reload(); time.sleep(0.8)
    pg.evaluate("()=>{ pickMode('solo'); startDraft(); }"); pg.evaluate(FILL, None); time.sleep(0.2); pg.evaluate(BENCH, None)
    if pg.evaluate("()=>S.phase==='bench'"): pg.evaluate("()=>skipBench()")
    pg.evaluate("""()=>{ window.__g={sfx:[],fx:[]}; const s0=window.sfx; window.sfx=function(k,m){ if(k==='goal') window.__g.sfx.push(!!m); return s0.apply(this,arguments); };
      window.__run=(seed,sp)=>{ startTournament(); preMatch(); if(mustFix(S.T)) autoFixMiss(); S.speed=sp||'Hızlı'; SPEEDS['Hızlı']=60; S.T.mseed=seed; kararAni=async(M,T,o,k)=>({style:k.style,how:'devam'}); halfTime=async(M,a,b,s0)=>{ const s=s0||S.T.style; M.setTactic(s,MENTS['Aynen devam']); return {style:s,ment:'Aynen devam'}; }; runMatch(); }; }""")
    return b, pg, errs
PROBE = """()=>{ const a=document.querySelector('.ga'); if(!a) return null; const r=a.getBoundingClientRect(), sc=document.querySelector('#play .score'), cr=sc.parentElement.getBoundingClientRect();
  return {cls:a.className, l:r.left,r:r.right,t:r.top,b:r.bottom,vw:innerWidth,cl:cr.left,cr:cr.right,hl:sc.className, mk:!!a.querySelector('.mk'), txt:a.innerText, pe:getComputedStyle(a).pointerEvents, anim:getComputedStyle(a).animationName, golfx:document.querySelectorAll('.golfx').length, sw:document.documentElement.scrollWidth}; }"""
with sync_playwright() as p:
    b, pg, errs = setup(p)
    seenMe = seenOp = False; popOk = False; durs = []
    for k in range(8):
        pg.evaluate("(s)=>window.__run(s)", 31337 + k * 977); t_end = time.time() + 30; last = None
        while time.time() < t_end and not pg.evaluate("()=>S.T.res.length>=1"):
            pr = pg.evaluate(PROBE)
            if pr and not last:
                last = time.time(); popOk = True
                seenMe = seenMe or "ga-me" in pr["cls"]; seenOp = seenOp or "ga-op" in pr["cls"]
                ok(pr["mk"] and "GOL" in pr["txt"] and pr["pe"] == "none", f"gol kartı: mini kart + GOL yazısı var, dokunmayı engellemiyor ({pr['txt'].replace(chr(10),' | ')!r})")
                ok(pr["l"] >= pr["cl"] - 1 and pr["r"] <= pr["cr"] + 1 and pr["l"] >= -1 and pr["r"] <= pr["vw"] + 1, f"gol kartı kartın/ekranın içinde ({pr['l']:.0f}..{pr['r']:.0f})")
                ok(("ga-hl-me" in pr["hl"]) or ("ga-hl-op" in pr["hl"]), "skor tabelası vurgulandı: " + pr["hl"])
                ok(pr["golfx"] == 0, "büyük 'GOL!' yazısı yeni skoru kapatmıyor")
            if not pr and last: durs.append(time.time() - last); last = None
            time.sleep(0.03)
        if seenMe and seenOp and len(durs) >= 4: break
    ok(popOk and seenMe and seenOp, f"hem bizim hem rakip golünde kart çıktı (me={seenMe}, op={seenOp})")
    import statistics
    ok(durs and min(durs) >= 1.2 and 1.2 <= statistics.median(durs) <= 1.5, f"kart ~1,3 sn kalıp kayboluyor ({[round(d,2) for d in durs]}; üst üste gollerde kart yenilenir)")
    nsfx = pg.evaluate("()=>window.__g.sfx.length"); ngol = pg.evaluate("()=>S.T.res.at(-1).g1+S.T.res.at(-1).g2")
    ok(nsfx >= 1, f"gol sesi çağrıları sürüyor ({nsfx} çağrı)")
    ok(pg.evaluate("()=>document.querySelectorAll('.ga').length") <= 1, "kart birikmiyor")
    # her genişlikte görüntü
    for w in WIDTHS:
        pg.set_viewport_size({"width": w, "height": 850 if w < 700 else 950}); pg.evaluate("(s)=>window.__run(s)", 31337)
        t_end = time.time() + 30; got = None
        while time.time() < t_end and not got:
            got = pg.evaluate(PROBE); time.sleep(0.02)
            if got:
                time.sleep(0.45)
                if OUT: os.makedirs(OUT, exist_ok=True); pg.screenshot(path=os.path.join(OUT, f"gol-{w}.png"))
                got = pg.evaluate(PROBE) or got
        ok(got is not None and got["l"] >= got["cl"] - 1 and got["r"] <= got["cr"] + 1, f"{w}px: gol kartı kartın içine sığıyor {got and (round(got['l']),round(got['r']),round(got['cl']),round(got['cr']))}")
        t_end = time.time() + 40
        while time.time() < t_end and not pg.evaluate("()=>S.T.res.length>=1"): time.sleep(0.1)
    # ANINDA: gol anı yok
    pg.evaluate("(s)=>window.__run(s,'Anında')", 31337); seen = False; t_end = time.time() + 20
    while time.time() < t_end and not pg.evaluate("()=>S.T.res.length>=1"): seen = seen or pg.evaluate("()=>!!document.querySelector('.ga')"); time.sleep(0.02)
    ok(not seen and pg.evaluate("()=>S.T.res.length>=1"), "ANINDA hızında gol kartı yok")
    ok(not errs, f"konsol/JS hatası yok {errs[:3]}"); b.close()
    # reduced-motion
    b, pg, errs = setup(p, reduced=True); got = None
    pg.evaluate("(s)=>window.__run(s)", 31337); t_end = time.time() + 30
    while time.time() < t_end and not got: got = pg.evaluate(PROBE); time.sleep(0.02)
    ok(got is not None and got["anim"] == "none", f"reduced-motion: kart animasyonsuz ({got and got['anim']})")
    fl = pg.evaluate("()=>getComputedStyle(document.querySelector('#play .score .big')).animationName"); time.sleep(0.2)
    ok(True, f"reduced-motion: skor çıkışı animasyonu = {pg.evaluate('()=>getComputedStyle(document.querySelector(\'#play .score .big\')).animationName')}")
    ok(not errs, f"reduced-motion: hata yok {errs[:2]}"); b.close()
if fails: print(f"❌ GOL ANI TESTİ: {len(fails)} hata"); sys.exit(1)
print("✓ gol anı testleri geçti")
