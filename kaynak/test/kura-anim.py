# Kura animasyonu testi (Playwright): torbadan top çekme animasyonu, "Kurayı atla", ANINDA/tekrar oynayanda hızlı, sonuç değişmiyor.
import sys, os, time, json, re
from playwright.sync_api import sync_playwright
HTML = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "index.html"))
OUT = os.environ.get("EKRAN", "")
WIDTHS = [320, 360, 390, 414, 768, 1280, 1440]
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
BENCH = """(n)=>{ let k=0; while(S.phase==="bench"&&S.bench.some(z=>!z.p)&&k++<80){ if(n!=null && S.bench.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} break;} pick(i);} }"""

import unicodedata
def norm(x): return re.sub(r'[^a-z0-9 ]', '', ''.join(c for c in unicodedata.normalize('NFD', re.sub(r'\s+', ' ', x)) if unicodedata.category(c) != 'Mn').replace('ı','i').replace('İ','I').lower())
fails = []
def ok(c, msg):
    if not c: fails.append(msg); print("❌", msg)
    else: print("✓", msg)
def setup(p, reduced=False, width=390, speed=None):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": width, "height": 850 if width < 700 else 950}, reduced_motion="reduce" if reduced else "no-preference"); pg = ctx.new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://" + HTML)
    pg.evaluate("()=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'KURA',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}))}")
    pg.reload(); time.sleep(0.8)
    pg.evaluate("()=>{ pickMode('solo'); startDraft(); }"); pg.evaluate(FILL, None); time.sleep(0.2); pg.evaluate(BENCH, None)
    if pg.evaluate("()=>S.phase==='bench'"): pg.evaluate("()=>skipBench()")
    return b, pg, errs
NAMES = "()=>S.T.group.map(g=>g.t.season.slice(2)+' '+g.t.team)"
def reveals(pg):   # kaç top açıldı ve metinleri
    return pg.evaluate("()=>[...document.querySelectorAll('.ball')].map(b=>b.classList.contains('rev')?b.innerText.replace(/\\s+/g,' ').trim():null)")
def draw_all_timed(pg, t_max=8):
    """üç topu art arda 'Top çek' ile çek, ilk tıklamadan son topun açılmasına kadar geçen süre"""
    t0 = time.time(); t_open = []
    for i in range(3):
        pg.evaluate("()=>document.getElementById('kdraw').click()")
        while time.time() - t0 < t_max and reveals(pg)[i] is None: time.sleep(0.01)
        t_open.append(time.time() - t0)
    return t_open
with sync_playwright() as p:
    # 1) ilk kez: animasyon var, toplam <= ~3 sn, sonuç = grup
    b, pg, errs = setup(p)
    pg.evaluate("()=>{ S.speed='Normal'; startTournament(); }"); time.sleep(0.15)
    names = pg.evaluate(NAMES)
    ok(pg.locator(".kz").count() == 3 and pg.locator(".kz-b").count() == 15, "üç torba, her birinde top görseli var (ilk gösterim)")
    ok(pg.locator("#kdraw").count() == 1 and pg.locator("#kskip").count() == 1, "#kdraw ve #kskip duruyor")
    if OUT: os.makedirs(OUT, exist_ok=True); pg.screenshot(path=os.path.join(OUT, "kura-once-390.png"))
    pg.evaluate("()=>document.getElementById('kdraw').click()"); time.sleep(0.28)
    ok(pg.locator(".ball.kz-shake").count() == 1, "çekilirken torba sallanıyor")
    if OUT: pg.screenshot(path=os.path.join(OUT, "kura-cekiliyor-390.png"))
    while reveals(pg)[0] is None: time.sleep(0.01)
    t = [0] + draw_all_timed(pg)[1:]   # 2. ve 3. top
    pg.evaluate("()=>0")
    r = reveals(pg)
    ok(all(r) and [norm(x) for x in names] == [norm(x.split(" TD:")[0]) for x in r], f"açılan takımlar kura sonucuyla birebir aynı ({r})")
    ok(pg.locator("#kgo").count() == 1, "bitince 'Grup maçlarına geç' çıktı")
    ok(pg.evaluate(NAMES) == names, "kura sonucu animasyondan etkilenmedi")
    # süre: ilk gösterim 3 top <= 3,4 sn (ilk top zaten açıldı: yeni ölçüm için yeniden)
    b.close()
    b, pg, errs = setup(p)
    pg.evaluate("()=>{ S.speed='Normal'; startTournament(); }"); time.sleep(0.15)
    to = draw_all_timed(pg); ok(to[-1] <= 3.4, f"ilk gösterim: üç top toplam {to[-1]:.2f} sn (<= ~3 sn), top başına {[round(x,2) for x in to]}")
    ok(to[0] >= 0.5, f"ilk gösterim animasyonu görünür süre ({to[0]:.2f} sn)")
    pg.locator("#kgo").click(); time.sleep(0.4)
    # 2) tekrar oynayan: ikinci kura hızlı
    pg.evaluate("()=>{ startTournament(); }"); time.sleep(0.15)
    tq = draw_all_timed(pg); ok(tq[-1] <= 1.6, f"tekrar oynayanda hızlı: üç top toplam {tq[-1]:.2f} sn (ilk gösterimde {to[-1]:.2f})")
    ok(tq[-1] < to[-1] * 0.7, "tekrar oynayanda belirgin şekilde daha kısa")
    # 3) Atla: animasyon sürerken kes, hepsi açılsın
    b.close()
    b, pg, errs = setup(p)
    pg.evaluate("()=>{ S.speed='Normal'; startTournament(); }"); time.sleep(0.15); names = pg.evaluate(NAMES)
    pg.evaluate("()=>document.getElementById('kdraw').click()"); time.sleep(0.25)
    t0 = time.time(); pg.evaluate("()=>document.getElementById('kskip').click()")
    while time.time() - t0 < 3 and not (all(reveals(pg)) and pg.locator("#kgo").count()): time.sleep(0.01)
    dt = time.time() - t0; r = reveals(pg)
    ok(all(r) and pg.locator("#kgo").count() == 1 and dt < 0.6, f"animasyon sürerken 'Kurayı atla': hepsi açıldı ve devam butonu çıktı ({dt:.2f} sn)")
    ok([norm(x) for x in names] == [norm(x.split(" TD:")[0]) for x in r], "atlayınca da sonuç aynı")
    ok(pg.locator(".ball.kz-shake").count() == 0, "atlayınca sallanma kalmadı")
    pg.locator("#kgo").click(); time.sleep(0.3); ok(pg.evaluate("()=>S.T.i===0 && !!document.getElementById('play').innerText.match(/maç önü/i)"), "kura bitince maç önü açıldı")
    # atla, hiç çekmeden
    pg.evaluate("()=>{ startTournament(); }"); time.sleep(0.15); pg.evaluate("()=>document.getElementById('kskip').click()"); time.sleep(0.3)
    ok(all(reveals(pg)) and pg.locator("#kgo").count() == 1, "hiç top çekmeden atla: hepsi açıldı")
    # 4) ANINDA hızı: animasyonsuz hemen açılır
    pg.evaluate("()=>{ S.speed='Anında'; startTournament(); }"); time.sleep(0.15)
    t0 = time.time(); pg.evaluate("()=>document.getElementById('kdraw').click()")
    while reveals(pg)[0] is None and time.time() - t0 < 2: time.sleep(0.005)
    ok(time.time() - t0 < 0.45, f"ANINDA: top hemen açıldı ({time.time()-t0:.2f} sn)")
    # 5) Son 16 kurası: 8 top, hızlı, atlanabilir
    pg.evaluate("()=>{ S.speed='Normal'; startTournament(); document.getElementById('kskip').click(); }"); time.sleep(0.3)
    pg.evaluate("()=>{ const T=S.T; T.i=3; T.R=null; T.out=null; nextStep(); }"); time.sleep(0.2)
    ok(pg.locator(".ball").count() == 8 and pg.locator(".kz").count() == 0, "Son 16 kurası: 8 top, torba görseli yok (eski düzen)")
    t0 = time.time(); pg.evaluate("()=>document.getElementById('kdraw').click()")
    while reveals(pg)[0] is None and time.time() - t0 < 3: time.sleep(0.01)
    ok(time.time() - t0 < 0.8, f"Son 16: top çekme hızlı ({time.time()-t0:.2f} sn)")
    pg.evaluate("()=>document.getElementById('kskip').click()"); time.sleep(0.5)
    ok(all(reveals(pg)) and pg.locator("#kgo").count() == 1, "Son 16 atla çalışıyor")
    ok(not errs, f"konsol/JS hatası yok {errs[:3]}"); b.close()
    # 6) görünüm: tüm genişlikler (kura ekranı ve açılmış hali)
    for w in WIDTHS:
        b, pg, errs = setup(p, width=w)
        pg.evaluate("()=>{ S.speed='Normal'; startTournament(); }"); time.sleep(0.2)
        m = pg.evaluate("()=>{ const k=document.querySelector('.kura').getBoundingClientRect(); return {l:k.left,r:k.right,vw:innerWidth,pots:[...document.querySelectorAll('.pot')].map(x=>{const r=x.getBoundingClientRect(); return [r.left,r.right]}), kz:[...document.querySelectorAll('.kz')].map(x=>{const r=x.getBoundingClientRect(); return [r.left,r.right,r.width]}), pw:[...document.querySelectorAll('.pot')].map(x=>x.scrollWidth>x.clientWidth+1)}}")
        ok(m["l"] >= -1 and m["r"] <= m["vw"] + 1 and all(a >= -1 and bb <= m["vw"] + 1 for a, bb in m["pots"]) and not any(m["pw"]), f"{w}px: kura ekranı sığıyor, torbalar taşmıyor")
        if OUT: pg.screenshot(path=os.path.join(OUT, f"kura-{w}.png"))
        pg.evaluate("()=>document.getElementById('kdraw').click()"); time.sleep(0.3)
        if OUT and w in (390, 1280): pg.screenshot(path=os.path.join(OUT, f"kura-cekiliyor-{w}.png"))
        pg.evaluate("()=>document.getElementById('kskip').click()"); time.sleep(0.4)
        m2 = pg.evaluate("()=>({b:[...document.querySelectorAll('.ball')].map(x=>x.scrollWidth>x.clientWidth+1), vw:innerWidth, r:Math.max(...[...document.querySelectorAll('.pot')].map(x=>x.getBoundingClientRect().right))})")
        ok(not any(m2["b"]) and m2["r"] <= m2["vw"] + 1, f"{w}px: açılmış kura sonucu taşmıyor")
        if OUT: pg.screenshot(path=os.path.join(OUT, f"kura-acik-{w}.png"))
        ok(not errs, f"{w}px: hata yok {errs[:2]}"); b.close()
    # 7) reduced-motion: animasyonsuz
    b, pg, errs = setup(p, reduced=True); pg.evaluate("()=>{ S.speed='Normal'; startTournament(); }"); time.sleep(0.2)
    an = pg.evaluate("()=>[getComputedStyle(document.querySelector('.kz-b')).animationName]")
    ok(an == ["none"], f"reduced-motion: torba animasyonu kapalı {an}")
    t0 = time.time(); pg.evaluate("()=>document.getElementById('kdraw').click()")
    while reveals(pg)[0] is None and time.time() - t0 < 2: time.sleep(0.005)
    ok(time.time() - t0 < 0.6, f"reduced-motion: kısa süre ({time.time()-t0:.2f} sn)"); b.close()
    # 8) yayın modunun kullandığı akış: kskip -> bekle -> kgo
    b, pg, errs = setup(p); pg.evaluate("()=>{ S.speed='Normal'; startTournament(); }"); time.sleep(0.2)
    pg.evaluate("()=>document.getElementById('kskip').click()"); time.sleep(0.8)
    ok(pg.locator("#kgo").count() == 1, "yayın modu akışı: kskip sonrası 0,8 sn içinde kgo hazır"); b.close()
if fails: print(f"❌ KURA ANİMASYONU TESTİ: {len(fails)} hata"); sys.exit(1)
print("✓ kura animasyonu testleri geçti")
