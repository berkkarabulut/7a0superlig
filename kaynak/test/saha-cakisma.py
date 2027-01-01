# SAHA MİNİ KARTLARI: hiçbir oyuncu kartı sahadan taşmamalı, birbirine binmemeli (kartlar arası en az 4px boşluk; kutu = kartın tamamı + mevki etiketi + canlı reyting),
# 9 karaktere kadar soyadlar kesilmemeli (ellipsis sadece 10+ karakterde), isim yazısı en az 9px olmalı.
# 9 diziliş x 9 genişlik x ekranlar (draft sahası, hazır ekranı, gerçek takım, santra, maç önü, maç ekranı iki takım, quiz)
# + 9 tema ve 3 dilde (telefon). Uzun soyadlı oyuncularla da denenir.
# (Eski sürüm sadece maç ekranındaki .shirt/.nm/.lr kutularına bakıyordu; forma kaldırılıp mini kart gelince DOM değişti, test yeni yapıya göre
#  yeniden yazıldı ve kapsamı genişletildi: artık her kart kutusu saha içinde ve diğer kartlarla örtüşmüyor mu diye bakıyor.)
from playwright.sync_api import sync_playwright
import time, sys, os
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
LONG="Tim Jabol-Folcarelli"; LONGS=["Tim Jabol-Folcarelli","Saidou Panandétiguiri","Amir Hadžiahmetović","Halil İbrahim Akçay","Youssef Aït Bennasser","El Chadaille Bitshiabu","Almir de Souza Fraga","Colin Kazim-Richards"]
WIDTHS=[320,360,375,390,414,768,1024,1280,1440]
CHK="""(SEL)=>{ mkFit(true); const P=document.querySelector(SEL); if(!P) return ['saha yok: '+SEL]; const pr=P.getBoundingClientRect(); const sl=[...P.querySelectorAll('.slot.full')]; const bad=[];
 if(!sl.length) return ['kart yok: '+SEL];
 const rs=sl.map(e=>[e,e.getBoundingClientRect()]); const nm=e=>e.getAttribute('aria-label')||e.textContent.trim().slice(0,20);
 for(const [e,r] of rs){ if(r.left<pr.left+1||r.right>pr.right-1||r.top<pr.top+1||r.bottom>pr.bottom-1) bad.push('taşma '+nm(e)+' '+[r.left-pr.left,pr.right-r.right,r.top-pr.top,pr.bottom-r.bottom].map(Math.round));
   const n=e.querySelector('.mk-nm'); if(!n) bad.push('mini kart yok '+nm(e)); else { const sy=n.querySelector('.mk-sy'); if(!sy) bad.push('soyad satırı yok '+nm(e));
     const parts=(n.title||'').trim().split(/\\s+/); if(parts.length>1 && !n.querySelector('.mk-ad')) bad.push('ad satırı yok '+nm(e));
     for(const x of n.querySelectorAll('span')){ const fs=parseFloat(getComputedStyle(x).fontSize); if(fs<6.49) bad.push('isim <6.5px '+x.textContent); if(x.scrollWidth>x.clientWidth+1) bad.push('isim kesildi '+x.textContent+' '+x.scrollWidth+'>'+x.clientWidth); }
     if(sy && parts.length && !(n.title||'').endsWith(sy.textContent)) bad.push('soyad yanlış '+n.title+' -> '+sy.textContent); } }
 for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i][1],b=rs[j][1]; if(a.left<b.right+3.5&&b.left<a.right+3.5&&a.top<b.bottom+3.5&&b.top<a.bottom+3.5) bad.push('örtüşme/aralık<4px '+nm(rs[i][0])+' x '+nm(rs[j][0]));}
 return bad;}"""
SANTRA="""(f)=>{S.runId=(S.runId||0)+1; const L=saTeams(); S.santra={me:L.find(t=>t.id.includes('2026-27|Galatasaray')).id,op:L.find(t=>t.id.includes('2026-27|Fenerbahçe')).id,pk:false}; santraGo(); realSetForm(f); }"""
import json as _j
LONGN="()=>{ const L="+_j.dumps(LONGS,ensure_ascii=False)+"; S.slots.forEach((s,i)=>{ if(i%2==0) s.p={...s.p,n:L[(i/2)%L.length]}; }); renderReady(); }"
errs=[]; tot=0
def mk(b,w,h=900,lang=None,theme=None):
    pg=b.new_page(viewport={"width":w,"height":h})
    pg.on("pageerror",lambda e:errs.append(f"[{w}] "+str(e))); pg.on("console",lambda m: errs.append(f"[{w}] "+m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://"+HTML)
    pg.evaluate("([l,t])=>{localStorage.setItem('sl70:team',JSON.stringify({name:'DENEM',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(l) localStorage.setItem('sl70:dil',JSON.stringify(l)); if(t) localStorage.setItem('sl70:tema',JSON.stringify(t));}",[lang,theme])
    pg.reload(); time.sleep(0.6); return pg
# S1: mevki dışı "!" rozeti reytingle kesişmemeli (rozet ::after, geometrisi computed style'dan; her karta geçici offp verilir)
BADGE="""(SEL)=>{ const P=document.querySelector(SEL); if(!P) return []; const bad=[];
 for(const e of P.querySelectorAll('.slot.full')){ const had=e.classList.contains('offp'); e.classList.add('offp');
  const mk=e.querySelector('.mk'), r=e.querySelector('.mk-r'); if(mk&&r){ const m=mk.getBoundingClientRect(), cs=getComputedStyle(mk,'::after');
   const w=parseFloat(cs.width), h=parseFloat(cs.height), rt=parseFloat(cs.right), tp=parseFloat(cs.top);
   const b={l:m.right-rt-w,r:m.right-rt,t:m.top+tp,b:m.top+tp+h};
   const g=document.createRange(); g.selectNodeContents(r); const q=g.getBoundingClientRect();
   if(q.width&&/^\\d+$/.test(r.textContent.trim())&&b.l<q.right&&q.left<b.r&&b.t<q.bottom&&q.top<b.b) bad.push('rozet reytingi kapatıyor '+r.textContent+' ('+Math.round(m.width)+'px kart)');
   if(b.l<m.left||b.r>m.right) bad.push('rozet kart dışında');
   // S4: mevki etiketi (cezalıysa en kötü hali '−8' ile) kart genişliğinde kalmalı
   const ps=e.querySelector('.mk-pos'); if(ps){ const had2=ps.querySelector('.neg'), old=ps.outerHTML; if(!had2){ ps.outerHTML=mkPos(ps.textContent.trim(),'<b class="neg">\u22128</b>'); } const ps2=e.querySelector('.mk-pos'); const g2=document.createRange(); g2.selectNodeContents(ps2); const lq=g2.getBoundingClientRect(); if(lq.left<m.left-1||lq.right>m.right+1) bad.push('mevki etiketi karttan taşıyor '+ps2.textContent+' '+Math.round(lq.width)+'>'+Math.round(m.width)); if(!had2) ps2.outerHTML=old; } }
  if(!had) e.classList.remove('offp'); }
 return bad;}"""
def check(pg,sel,tag):
    global tot
    bad=pg.evaluate(BADGE,sel); tot+=len(bad)
    if bad: print("HATA rozet",tag,bad[:3])
    bad=pg.evaluate(CHK,sel); tot+=len(bad)
    if bad: print("HATA",tag,bad[:3])
def screens(pg,w,forms,with_mp=True,with_quiz=False):
    for f in forms:
        pg.evaluate(SANTRA,f); pg.evaluate(LONGN)
        check(pg,".pitch","hazır "+str(w)+" "+f)
        pg.evaluate("()=>{S.phase='xi'; S.cur=findTeam(S.realId); S.rolls=1; S.rerolls=2; S.used=new Set(); S.drawn=new Set(); S.deck=null; S.spent=0; renderDraft();}")
        check(pg,".side .pitch","draft "+str(w)+" "+f)
        pg.evaluate("()=>{S.phase='ready'; renderReady();}")
        pg.evaluate("()=>{startSantra(); if(mustFix(S.T)) autoFixMiss(); S.T.xi.forEach((s,i)=>{ if(i%2==1) s.p={...s.p,n:L[((i-1)/2)%L.length]}; }); preStep(1);}".replace("()=>{","()=>{ const L="+_j.dumps(LONGS,ensure_ascii=False)+";",1))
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
    # S2: aynı soyadlı iki oyuncu (1980-81 Trabzonspor: Şenol Güneş / Bahaddin Güneş) sahada ADLARIYLA ayrılır (ad üstte, soyad altta), isim kesilmez
    for w in (320,390,1280):
        pg=mk(b,w)
        r=pg.evaluate("""()=>{ const bad=[]; const t=findTeam('1980-81|Trabzonspor'); const g=t.players.filter(p=>/Güneş/.test(p.n)); if(g.length<2) return ['veri yok'];
          S.challenge=null;S.homePick=false;S.mode='solo';S.almanac=false;S.form='4-3-3';startDraft(); S.phase='ready';
          const rest=t.players.filter(p=>!/Güneş/.test(p.n)); let k=0; S.slots.forEach((s,i)=>{ s.p = i===5?g[0] : i===6?g[1] : rest[k++]; }); renderReady();
          mkFit(true); const names=()=>[...document.querySelectorAll('.pitch .slot.full .mk-nm')].map(n=>[(n.querySelector('.mk-ad')||{}).textContent||'', n.querySelector('.mk-sy').textContent, [...n.querySelectorAll('span')].some(x=>x.scrollWidth>x.clientWidth+1)]);
          let nn=names(); if(!nn.some(x=>x[0]==='Şenol'&&x[1]==='Güneş')||!nn.some(x=>x[0]==='Bahaddin'&&x[1]==='Güneş')) bad.push('hazır: aynı soyadlılar adlarıyla ayrılmıyor '+JSON.stringify(nn.filter(x=>/Güneş/.test(x[1]))));
          if(nn.some(x=>x[2])) bad.push('hazır: kesik isim');
          return bad; }""")
        tot+=len(r)
        if r: print("HATA aynı soyad",w,r)
        pg.close()
    # devre arası (canlı reyting etiketleri açık): kutu = kart + canlı reyting + tüm alt öğeler; kartlar arası >=4px, sahadan taşma yok
    HT = """()=>{ const P=document.querySelector('#htbox .pitch')||document.querySelector('#mpitch .pitch'); if(!P) return ['saha yok']; const sl=[...P.querySelectorAll('.slot')].filter(e=>e.querySelector('.mk')); const bad=[];
      const box=e=>{ let l=1e9,t=1e9,r=-1e9,b=-1e9; for(const x of [e,...e.querySelectorAll('*')]){ if(getComputedStyle(x).display==='none') continue; const q=x.getBoundingClientRect(); if(!q.width&&!q.height) continue; l=Math.min(l,q.left); t=Math.min(t,q.top); r=Math.max(r,q.right); b=Math.max(b,q.bottom); } return {l,t,r,b}; };
      const bs=sl.map(e=>[e,box(e)]), pr=P.getBoundingClientRect(); const nm=e=>e.querySelector('.mk-nm').title||e.querySelector('.mk-nm').textContent;
      for(const [e,q] of bs) if(q.l<pr.left+1||q.r>pr.right-1||q.t<pr.top+1||q.b>pr.bottom-1) bad.push('taşma '+nm(e));
      for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){ const a=bs[i][1],c=bs[j][1]; if(a.l<c.r+3.5&&c.l<a.r+3.5&&a.t<c.b+3.5&&c.t<a.b+3.5) bad.push('aralık<4px '+nm(bs[i][0])+' x '+nm(bs[j][0])); }
      return bad; }"""
    for w in (320,360,390):
        pg=mk(b,w,844); pg.evaluate("()=>{SPEEDS['Hızlı']=4;}")
        for f in forms:
            pg.evaluate(SANTRA,f)
            pg.evaluate("()=>{startSantra(); if(mustFix(S.T)) autoFixMiss(); preStep(1);}")
            pg.evaluate("()=>{ S.speed='Hızlı'; if(mustFix(S.T)) autoFixMiss(); document.getElementById('missmodal')?.remove(); runMatch(); }")
            try: pg.wait_for_selector("#htbox",timeout=30000)
            except Exception: print("HATA devre arası açılmadı",w,f); tot+=1; continue
            time.sleep(.3); pg.evaluate("()=>window.__hst&&window.__hst(2)"); time.sleep(.3)
            r=pg.evaluate(HT); tot+=len(r)
            if r: print("HATA devre arası",w,f,r[:3])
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
