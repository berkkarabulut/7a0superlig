# SAHA MİNİ KARTLARI: hiçbir oyuncu kartı sahadan taşmamalı, birbirine binmemeli (kartlar arası en az 4px boşluk; kutu = kartın tamamı + mevki etiketi + canlı reyting),
# 9 karaktere kadar soyadlar kesilmemeli (ellipsis sadece 10+ karakterde), isim yazısı en az 9px olmalı.
# 9 diziliş x 9 genişlik x ekranlar (draft sahası, hazır ekranı, gerçek takım, santra, maç önü, maç ekranı iki takım, quiz)
# + 9 tema ve 3 dilde (telefon). Uzun soyadlı oyuncularla da denenir.
# (Eski sürüm sadece maç ekranındaki .shirt/.nm/.lr kutularına bakıyordu; forma kaldırılıp mini kart gelince DOM değişti, test yeni yapıya göre
#  yeniden yazıldı ve kapsamı genişletildi: artık her kart kutusu saha içinde ve diğer kartlarla örtüşmüyor mu diye bakıyor.)
from playwright.sync_api import sync_playwright
import time, sys, os
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
LONG="Alexandros Papadopoulos-Konstantinopoulos"
WIDTHS=[320,360,375,390,414,768,1024,1280,1440]
CHK="""(SEL)=>{ const P=document.querySelector(SEL); if(!P) return ['saha yok: '+SEL]; const pr=P.getBoundingClientRect(); const sl=[...P.querySelectorAll('.slot.full')]; const bad=[];
 if(!sl.length) return ['kart yok: '+SEL];
 const rs=sl.map(e=>[e,e.getBoundingClientRect()]); const nm=e=>e.getAttribute('aria-label')||e.textContent.trim().slice(0,20);
 for(const [e,r] of rs){ if(r.left<pr.left+1||r.right>pr.right-1||r.top<pr.top+1||r.bottom>pr.bottom-1) bad.push('taşma '+nm(e)+' '+[r.left-pr.left,pr.right-r.right,r.top-pr.top,pr.bottom-r.bottom].map(Math.round));
   const n=e.querySelector('.mk-nm'); if(!n) bad.push('mini kart yok '+nm(e)); else { if(parseFloat(getComputedStyle(n).fontSize)<8.99) bad.push('isim <9px '+nm(e)); const q=(n.title||'').trim().split(/\\s+/), sn=q.length>1?q.slice(1).join(' '):q[0]; if(sn.length<=9 && n.scrollWidth>n.clientWidth+1) bad.push('isim kesildi '+sn+' '+n.scrollWidth+'>'+n.clientWidth); } }
 for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i][1],b=rs[j][1]; if(a.left<b.right+3.5&&b.left<a.right+3.5&&a.top<b.bottom+3.5&&b.top<a.bottom+3.5) bad.push('örtüşme/aralık<4px '+nm(rs[i][0])+' x '+nm(rs[j][0]));}
 return bad;}"""
SANTRA="""(f)=>{S.runId=(S.runId||0)+1; const L=saTeams(); S.santra={me:L.find(t=>t.id.includes('2026-27|Galatasaray')).id,op:L.find(t=>t.id.includes('2026-27|Fenerbahçe')).id,pk:false}; santraGo(); realSetForm(f); }"""
LONGN="()=>{ S.slots.forEach((s,i)=>{ if(i%3==0) s.p={...s.p,n:'"+LONG+"'}; }); renderReady(); }"
errs=[]; tot=0
def mk(b,w,h=900,lang=None,theme=None):
    pg=b.new_page(viewport={"width":w,"height":h})
    pg.on("pageerror",lambda e:errs.append(f"[{w}] "+str(e))); pg.on("console",lambda m: errs.append(f"[{w}] "+m.text) if m.type=="error" else None)
    pg.goto("file://"+HTML)
    pg.evaluate("([l,t])=>{localStorage.setItem('sl70:team',JSON.stringify({name:'DENEM',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(l) localStorage.setItem('sl70:dil',JSON.stringify(l)); if(t) localStorage.setItem('sl70:tema',JSON.stringify(t));}",[lang,theme])
    pg.reload(); time.sleep(0.6); return pg
def check(pg,sel,tag):
    global tot
    bad=pg.evaluate(CHK,sel); tot+=len(bad)
    if bad: print("HATA",tag,bad[:3])
def screens(pg,w,forms,with_mp=True,with_quiz=False):
    for f in forms:
        pg.evaluate(SANTRA,f); pg.evaluate(LONGN)
        check(pg,".pitch","hazır "+str(w)+" "+f)
        pg.evaluate("()=>{S.phase='xi'; S.cur=findTeam(S.realId); S.rolls=1; S.rerolls=2; S.used=new Set(); S.drawn=new Set(); S.deck=null; S.spent=0; renderDraft();}")
        check(pg,".side .pitch","draft "+str(w)+" "+f)
        pg.evaluate("()=>{S.phase='ready'; renderReady();}")
        pg.evaluate("()=>{startSantra(); if(mustFix(S.T)) autoFixMiss(); S.T.xi.forEach((s,i)=>{ if(i%3==1) s.p={...s.p,n:'"+LONG+"'}; }); preStep(1);}")
        check(pg,".pitch.lp","maç önü "+str(w)+" "+f)
        if with_mp:
            pg.evaluate("()=>{S.speed='Anında'; setTimeout(()=>runMatch(),0)}")
            for _ in range(80):
                time.sleep(0.2)
                if pg.evaluate("()=>!!document.querySelector('#mpitch .slot.full') && !!document.querySelector('#after .btn, .result')"): break
            check(pg,"#mpitch .pitch","maç ekranı "+str(w)+" "+f)
    if with_quiz:
        for k in range(12):
            pg.evaluate("()=>startQuiz(true)"); 
            if pg.locator(".qz-pitch").count(): check(pg,".qz-pitch","quiz "+str(w))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    forms=None
    for w in WIDTHS:
        pg=mk(b,w); forms=pg.evaluate("()=>Object.keys(FORMATIONS)")
        screens(pg,w,forms,with_mp=True,with_quiz=(w in (320,390,1280)))
        pg.close()
    # maç önü başlığı: uzun tek kelimelik ve çok kelimeli takım adları taşmamalı, kelime ortasından kırılmamalı
    for w in (320,360,390,414):
        pg=mk(b,w); pg.evaluate(SANTRA,"4-3-3")
        for nm in ("Karta"+"l"*22+"FC","Galatasarayspor Uzun Isimli Atletik Kulübü","Kuddusimuftuoglugalatasarayspor"):
            pg.evaluate("(nm)=>{startSantra(); if(mustFix(S.T)) autoFixMiss(); S.T.o.name=nm; localStorage.setItem('sl70:team',JSON.stringify({name:nm,suffix:'FC'})); preStep(0);}",nm)
            r=pg.evaluate("""()=>{ const sc=document.querySelector('.score.pre').getBoundingClientRect(); const bad=[];
              document.querySelectorAll('.score.pre .tn').forEach(t=>{ const r=t.getBoundingClientRect(); if(r.left<sc.left-1||r.right>sc.right+1) bad.push('başlık kutudan taşıyor'); const n=t.querySelector('.tn-n'); if(n){ const w=n.textContent.trim().split(/\\s+/); if(n.classList.contains('tn-1w')){ if(getComputedStyle(n).whiteSpace!=='nowrap') bad.push('tek kelime kırılabilir'); const l=n.getBoundingClientRect(); if(l.height>parseFloat(getComputedStyle(n).fontSize)*1.6) bad.push('tek kelime birden çok satır'); } else if(n.scrollWidth>n.clientWidth+1) bad.push('kelime ortasından kesildi'); } }); return bad; }""")
            tot+=len(r)
            if r: print("HATA başlık",w,nm[:20],r)
        pg.close()
    n=0
    for lang in ("en","es"):
        pg=mk(b,360,900,lang=lang); screens(pg,"dil-"+lang,forms[:3],with_mp=False); pg.close(); n+=1
    themes=None
    pg=mk(b,390); themes=pg.evaluate("()=>Object.keys(THEMES)"); pg.close()
    for th in themes:
        pg=mk(b,390,900,theme=th); screens(pg,"tema-"+th,["3-5-2","5-3-2"],with_mp=False); pg.close()
    print("saha:",len(forms),"diziliş x",len(WIDTHS),"genişlik x 5 ekran + 3 dil + ",len(themes),"tema; kart çakışma/taşma/yazı hatası:",tot,"; konsol hatası:",len(errs))
    for e in errs[:5]: print("  ",e)
    b.close()
    if tot or errs: sys.exit(1)
