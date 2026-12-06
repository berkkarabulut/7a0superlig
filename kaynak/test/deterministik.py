# Meydan okuma linki ve günlük mod determinizmi: aynı link / aynı gün iki kez oynanınca takım çekimleri ve rakipler birebir aynı;
# canlı sürümle (LIVE=origin/main index.html) de aynı. Kimya çizgileri, karar anı, gol anı ve kura animasyonu bu akışı kaydırmamalı.
import sys, os, time, json
from playwright.sync_api import sync_playwright
HTML = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "index.html"))
LIVE = os.environ.get("LIVE", "")
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
BENCH = """(n)=>{ let k=0; while(S.phase==="bench"&&S.bench.some(z=>!z.p)&&k++<80){ if(n!=null && S.bench.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} break;} pick(i);} }"""

fails = []
def ok(c, msg):
    if not c: fails.append(msg); print("❌", msg)
    else: print("✓", msg)
SNAP = """()=>{ const T=S.T; const nm=t=>t.season+' '+t.team; const o={form:S.form, seed:S.seed, mode:S.mode, deck:(S.deck||[]).slice(0,40).map(t=>t.id), picks:S.slots.map(s=>s.p&&s.p.n), bench:(S.bench||[]).map(s=>s.p&&s.p.n),
   group:T.group.map(g=>g.name), pots:T.pots.map(p=>p.slice(0,4).map(nm)), rest15:T.rest15.map(nm)}; setupR16(); o.r16=T.R[0].map(x=>x.name); return o; }"""
def run(p, path, query, daily, ceremony):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = b.new_page(viewport={"width": 390, "height": 800}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("file://" + path); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'DETER',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}))}")
    pg.goto("file://" + path + query); time.sleep(0.9)
    if daily: pg.evaluate("()=>{ pickMode('daily'); startDraft(); }")
    else: pg.evaluate("()=>{ S.challenge ? startDraft() : (pickMode('solo'), startDraft()); }")
    pg.evaluate(FILL, None); pg.evaluate(BENCH, None)
    if pg.evaluate("()=>S.phase==='bench'"): pg.evaluate("()=>skipBench()")
    pg.evaluate("()=>{ S.speed='Anında'; startTournament(); }"); time.sleep(0.2)
    if ceremony:   # kuranın animasyonla açılması sonucu değiştirmemeli
        for i in range(3): pg.evaluate("()=>document.getElementById('kdraw').click()"); time.sleep(1.1)
    snap = pg.evaluate(SNAP); b.close(); return snap, errs
with sync_playwright() as p:
    for tag, query, daily in (("meydan okuma linki (4-4-2)", "?m=k3x9z&d=4-4-2&s=5-2&n=TESTCI", False), ("meydan okuma linki (3-5-2)", "?m=1dq7a&d=3-5-2", False), ("günlük mod", "", True)):
        a1, e1 = run(p, HTML, query, daily, False); a2, e2 = run(p, HTML, query, daily, True)
        # günlük modda turnuva rakipleri canlı sürümde de tohumsuzdur (startTournament: daily -> Math.random); orada sadece draft kısmı karşılaştırılır
        keys = ["form","seed","mode","deck","picks","bench"] + ([] if daily else ["group","pots","rest15","r16"])
        pick = lambda a: {k: a[k] for k in keys}
        ok(pick(a1) == pick(a2), f"{tag}: aynı kurulum iki kez (biri kura animasyonuyla) birebir aynı: {', '.join(keys)} ({len(a1['deck'])} takım" + ("" if daily else f", grup {a1['group']}") + ")")
        ok(not e1 and not e2, f"{tag}: JS hatası yok {e1[:1]} {e2[:1]}")
        if LIVE and os.path.exists(LIVE):
            l1, el = run(p, LIVE, query, daily, False)
            ok(pick(l1) == pick(a1), f"{tag}: canlı sürümle birebir aynı ({', '.join(keys)})" + ("" if pick(l1) == pick(a1) else f" (fark: {[k for k in keys if l1[k] != a1[k]]})"))
            if daily:
                l2, _ = run(p, LIVE, query, daily, False)
                print(f"   bilgi: günlük modda turnuva rakipleri canlı sürümde de tohumsuz: canlı iki oyunda grup aynı mı = {l1['group'] == l2['group']} (eski davranış, değiştirilmedi)")
        else: print("(LIVE verilmedi, canlı karşılaştırma atlandı)")
if fails: print(f"❌ DETERMİNİZM TESTİ: {len(fails)} hata"); sys.exit(1)
print("✓ determinizm testleri geçti")
