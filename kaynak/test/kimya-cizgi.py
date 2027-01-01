# Kimya çizgileri testi: 9 diziliş x 7 genişlik x 3 ekran (draft sahası, hazır ekranı, maç önü kadro).
# Çizgiler sahanın içinde mi, kartların ALTINDA mı, dokunmayı engelliyor mu, rozet kartlara biniyor mu, hesap (chemistry) değişmedi mi.
import sys, os, time, json
from playwright.sync_api import sync_playwright
HTML = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "index.html"))
OUT = os.environ.get("EKRAN", "")          # doluysa ekran görüntüleri buraya
WIDTHS = [320, 360, 390, 414, 768, 1280, 1440]
FORMS = ["4-3-3","4-4-2","3-5-2","4-2-3-1","4-1-4-1","4-4-1-1","4-3-1-2","3-4-3","5-3-2"]
SETUP = """(form)=>{
 S.form=form; startDraft();
 const g=POOL.filter(t=>t.team==='Galatasaray'), f=POOL.filter(t=>t.team==='Fenerbahçe'), bj=POOL.filter(t=>t.team==='Beşiktaş'), tr=POOL.filter(t=>t.team==='Trabzonspor');
 const teams=[g[3],g[3],g[3],g[8],g[8],f[2],f[2],f[2],bj[4],bj[4],tr[1]];
 const pat=[0,1,5,3,6,2,0,7,8,4,9]; const used=new Set();
 S.slots.forEach((sl,i)=>{ let t=teams[pat[i]%teams.length]; const order=[t,...POOL.slice(i*3,i*3+60)];
   for(const tt of order){ const p=tt.players.find(p=>!used.has(p.n)&&natural(p,sl.pos)); if(p){ used.add(p.n); sl.p={...p,r:p.r,base:p.r,team:tt.team,season:tt.season,key:tt.id}; break; } } });
 return S.slots.every(s=>s.p);
}"""
# sayfadaki saha için ölçüm: ilk .pitch (ya da kök seçici)
MEASURE = """(sel)=>{
 const pit=document.querySelector(sel); if(!pit) return {err:'saha yok'};
 const pr=pit.getBoundingClientRect(), svg=pit.querySelector('.kc-svg'), pill=pit.querySelector('.kc-pill');
 const r={lines:0,inside:true,under:false,svgNone:false,pillNone:false,pillHit:false,blocked:0,cards:0,legend:!!(pit.nextElementSibling&&pit.nextElementSibling.classList.contains('kc-leg')),pillTxt:pill?pill.textContent:''};
 if(svg){ r.lines=svg.querySelectorAll('.kc-l').length; const sr=svg.getBoundingClientRect();
   r.inside = sr.left>=pr.left-1 && sr.right<=pr.right+1 && sr.top>=pr.top-1 && sr.bottom<=pr.bottom+1;
   svg.querySelectorAll('line').forEach(l=>{ for(const a of ['x1','x2']){ const v=+l.getAttribute(a); if(v<0||v>100) r.inside=false; } for(const a of ['y1','y2']){ const v=+l.getAttribute(a); if(v<0||v>100) r.inside=false; } });
   r.svgNone = getComputedStyle(svg).pointerEvents==='none';
   const z = e=>+getComputedStyle(e).zIndex||0; const sl=pit.querySelector('.slot'); r.under = sl && z(svg) < z(sl);
 }
 if(pill){ r.pillNone = getComputedStyle(pill).pointerEvents==='none'; const q=pill.getBoundingClientRect();
   pit.querySelectorAll('.slot .mk').forEach(m=>{ const c=m.getBoundingClientRect(); if(!(q.right<=c.left||q.left>=c.right||q.bottom<=c.top||q.top>=c.bottom)) r.pillHit=true; }); }
 pit.querySelectorAll('.slot.full').forEach(sl=>{ const mk=sl.querySelector('.mk'); if(!mk) return; r.cards++; mk.scrollIntoView({block:'center'}); const c=mk.getBoundingClientRect();
   const e=document.elementFromPoint(c.left+c.width/2, c.top+c.height/2); if(!e || !sl.contains(e)){ r.blocked++; r.by=(e?e.className||e.tagName:'null'); } });
 if(svg){ r.lineHit=0; const sr=svg.getBoundingClientRect(); svg.querySelectorAll('.kc-l').forEach(l=>{ const mx=(+l.getAttribute('x1')+ +l.getAttribute('x2'))/2, my=(+l.getAttribute('y1')+ +l.getAttribute('y2'))/2;
   const px=sr.left+sr.width*mx/100, py=sr.top+sr.height*my/100; window.scrollTo(0, window.scrollY+py-innerHeight/2); const q=svg.getBoundingClientRect(); const e=document.elementFromPoint(q.left+q.width*mx/100, q.top+q.height*my/100); if(e && (e===svg || svg.contains(e))) r.lineHit++; }); }
 return r;
}"""
fails = []
def ok(c, msg):
    if not c: fails.append(msg); print("❌", msg)
def go_pre(pg):
    pg.evaluate("()=>{ S.speed='Anında'; startTournament(); }"); time.sleep(0.2)
    pg.evaluate("()=>{ const s=document.getElementById('kskip'); if(s) s.click(); }"); time.sleep(0.2)
    pg.evaluate("()=>{ const g=document.getElementById('kgo'); if(g) g.click(); }"); time.sleep(0.3)
    pg.evaluate("()=>{ preStep(1); }"); time.sleep(0.2)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://" + HTML)
    pg.evaluate("()=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'KIMYA',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1}))}")
    pg.reload(); time.sleep(0.8)
    n = 0
    for form in FORMS:
        for w in WIDTHS:
            pg.set_viewport_size({"width": w, "height": 900 if w < 700 else 1000})
            for ctx in ("draft", "ready", "pre"):
                pg.evaluate("()=>{ pickMode('solo'); }")
                full = pg.evaluate(SETUP, form); ok(full, f"{form} {w}: kadro kuruldu")
                if ctx == "draft":
                    pg.evaluate("()=>{ S.phase='xi'; renderDraft(); }")
                elif ctx == "ready":
                    pg.evaluate("()=>{ S.bench=[]; S.phase='ready'; renderReady(); }")
                else:
                    pg.evaluate("()=>{ S.bench=[]; S.phase='ready'; }"); go_pre(pg)
                time.sleep(0.12)
                sel = "#lpbox .pitch" if ctx == "pre" else "#play .pitch"
                m = pg.evaluate(MEASURE, sel); tag = f"{form} {w}px {ctx}"
                ok(not m.get("err"), f"{tag}: saha bulunamadı")
                if m.get("err"): continue
                ok(m["lines"] >= 4, f"{tag}: çizgi sayısı {m['lines']}")
                ok(m["lines"] <= 14, f"{tag}: çok fazla çizgi ({m['lines']})")
                ok(m["inside"], f"{tag}: çizgiler sahanın dışına taşıyor")
                ok(m["under"], f"{tag}: çizgi katmanı kartların altında değil")
                ok(m["svgNone"] and m["pillNone"], f"{tag}: pointer-events:none değil")
                ok(m.get("lineHit",0) == 0, f"{tag}: çizgi üstüne dokunma svg'ye gidiyor")
                ok(m["blocked"] == 0 and m["cards"] == 11, f"{tag}: {m['blocked']}/{m['cards']} kartın dokunması engelli ({m.get('by')})")
                ok(not m["pillHit"], f"{tag}: kimya rozeti bir kartın üstüne biniyor")
                ok(m["legend"], f"{tag}: açıklama satırı yok")
                ok(re_ok := ("⚗" in m["pillTxt"] and "/5" in m["pillTxt"]), f"{tag}: rozet metni {m['pillTxt']!r}")
                n += 1
                if OUT and ((form == "4-3-3") or (w == 390 and ctx == "draft") or (w in (320, 1440) and ctx != "pre" and form in ("3-5-2","5-3-2"))):
                    os.makedirs(OUT, exist_ok=True)
                    pg.locator(sel).first.screenshot(path=os.path.join(OUT, f"kimya-{ctx}-{form}-{w}.png"))
    # hesap değişmedi: statsHTML'deki kimya = chemistry(), rozet de aynı sayıyı gösteriyor
    pg.set_viewport_size({"width": 390, "height": 900}); pg.evaluate("()=>{ pickMode('solo'); }"); pg.evaluate(SETUP, "4-3-3")
    pg.evaluate("()=>{ S.bench=[]; S.phase='ready'; renderReady(); }"); time.sleep(0.2)
    a = pg.evaluate("()=>[chemistry(myPlayers()).total, teamPower(myPlayers(),S.style).chem, document.querySelector('.kc-pill').textContent]")
    ok(a[0] == a[1] and f"+{a[0]:g}" in a[2].replace(" ", ""), f"rozet={a[2]!r} chemistry={a[0]} teamPower={a[1]}")
    # anahtarı olmayan oyuncularla (ör. gerçek takım modu) çizgi/rozet çıkmamalı, hata vermemeli
    pg.evaluate("()=>{ S.slots.forEach(s=>{ if(s.p) delete s.p.key; }); renderReady(); }"); time.sleep(0.1)
    ok(pg.locator(".kc-pill").count() == 0 and pg.locator(".kc-svg").count() == 0, "anahtarsız kadroda çizgi/rozet yok")
    # boş saha: katman yok
    pg.evaluate("()=>{ startDraft(); renderDraft(); }"); time.sleep(0.1)
    ok(pg.locator(".kc-svg").count() == 0, "boş sahada çizgi yok")
    # draft sırasında oyuncu ekledikçe rozet sayısı büyür (kısmi kadro)
    pg.evaluate(SETUP, "4-3-3"); pg.evaluate("()=>{ for(let i=3;i<11;i++) S.slots[i].p=null; S.phase='xi'; renderDraft(); }"); time.sleep(0.1)
    ok(pg.locator(".kc-pill").count() == 1, "kısmi kadroda rozet var")
    ok(not errs, f"konsol/JS hatası: {errs[:3]}")
    b.close()
print(f"{n} senaryo ölçüldü")
if fails: print(f"❌ KİMYA ÇİZGİSİ TESTİ: {len(fails)} hata"); sys.exit(1)
print("✓ kimya çizgileri: tüm senaryolar geçti")
