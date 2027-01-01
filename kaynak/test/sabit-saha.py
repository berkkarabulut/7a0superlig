# TELEFONDA SABİT SAHA (draft ekranı): saha en üstte ve kaydırınca ekranda kalıyor, kartlar altından akıyor.
# Her diziliş x telefon genişliği x telefon yüksekliği için:
#  - saha kartları sahadan taşmıyor / birbirine binmiyor (saha-cakisma.py ile aynı ölçü),
#  - ilk açılışta saha tamamen ekranda, kartlar aşağı kaydırınca saha hâlâ ekranın üstünde ve altta kart görmeye yer kalıyor,
#  - sayfa yana taşmıyor, açık kartlarda 9 harfe kadar soyadlar kesilmiyor,
#  - karta basınca oyuncu gerçekten sahaya ekleniyor (saha sabitken),
#  - 3 dil ve tüm temalarda sahanın arka planı opak (kartlar sahanın arkasından görünmüyor),
#  - yatay telefon ve bilgisayarda eski düzen aynen duruyor (sabit üst saha yok).
from playwright.sync_api import sync_playwright
import time, sys, os
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
WIDTHS=[320,360,375,390,414,430]; HEIGHTS=[568,640,667,740,800,844,932]
CHK="""(SEL)=>{ mkFit(true); const P=document.querySelector(SEL); if(!P) return ['saha yok']; const pr=P.getBoundingClientRect(); const sl=[...P.querySelectorAll('.slot.full')]; const bad=[];
 const rs=sl.map(e=>[e,e.getBoundingClientRect()]); const nm=e=>e.getAttribute('aria-label')||e.textContent.trim().slice(0,20);
 for(const [e,r] of rs){ if(r.left<pr.left+1||r.right>pr.right-1||r.top<pr.top+1||r.bottom>pr.bottom-1) bad.push('taşma '+nm(e));
   for(const x of e.querySelectorAll('.mk-nm span')){ if(parseFloat(getComputedStyle(x).fontSize)<6.49) bad.push('isim <6.5px '+x.textContent); if(x.scrollWidth>x.clientWidth+1) bad.push('isim kesildi '+x.textContent); } }
 for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i][1],b=rs[j][1]; if(a.left<b.right+3.5&&b.left<a.right+3.5&&a.top<b.bottom+3.5&&b.top<a.bottom+3.5) bad.push('örtüşme '+nm(rs[i][0])+' x '+nm(rs[j][0]));}
 return bad;}"""
LONGS=["Tim Jabol-Folcarelli","Saidou Panandétiguiri","Amir Hadžiahmetović","Halil İbrahim Akçay","Youssef Aït Bennasser","Colin Kazim-Richards"]
SETUP="""(f)=>{S.runId=(S.runId||0)+1; const L=saTeams(); S.santra={me:L.find(t=>t.id.includes('2026-27|Galatasaray')).id,op:L.find(t=>t.id.includes('2026-27|Fenerbahçe')).id,pk:false}; santraGo(); realSetForm(f);
 S.phase='xi'; S.cur=findTeam(S.realId); S.rolls=1; S.rerolls=2; S.used=new Set(); S.drawn=new Set(); S.deck=null; S.spent=0; S.slots.forEach((s,i)=>{ if(i%2==0) s.p={...s.p,n:LONGS[(i/2)%LONGS.length]}; }); renderDraft(); scrollTo(0,0); }""".replace("(f)=>{","(f)=>{ const LONGS="+__import__("json").dumps(LONGS,ensure_ascii=False)+";",1)
GEO="""()=>{ const s=document.querySelector('.grid.draft>.side'), p=s.querySelector('.pitch'), g=document.getElementById('dkgrid');
 const r=p.getBoundingClientRect(), sr=s.getBoundingClientRect(); return {pt:r.top,pb:r.bottom,sb:sr.bottom,ih:innerHeight,iw:innerWidth,sw:document.documentElement.scrollWidth,
 gt:g.getBoundingClientRect().top+scrollY, gb:g.getBoundingClientRect().bottom+scrollY, pos:getComputedStyle(s).position, ord:getComputedStyle(s).order}; }"""
NAMES="""()=>{ dkOpenAll&&dkOpenAll(); const bad=[]; for(const n of document.querySelectorAll('#dkgrid .dk-n')){ const t=(n.title||n.textContent).trim().split(/\\s+/); const sn=t.length>1?t.slice(1).join(' '):t[0];
 if(sn.length<=9 && n.scrollWidth>n.clientWidth+1) bad.push(sn+' '+n.scrollWidth+'>'+n.clientWidth); } return bad; }"""
errs=[]; tot=0; n=0; ALL=[]
def fail(m):
    global tot; tot+=1; ALL.append(m)
    if tot<=40 or "örtüşme" not in m: print("HATA",m)
def mk(b,w,h,lang=None,theme=None):
    pg=b.new_page(viewport={"width":w,"height":h},is_mobile=w<700,has_touch=w<700)
    pg.on("pageerror",lambda e:errs.append(f"[{w}x{h}] "+str(e))); pg.on("console",lambda m: errs.append(f"[{w}x{h}] "+m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://"+HTML)
    pg.evaluate("([l,t])=>{localStorage.setItem('sl70:team',JSON.stringify({name:'DENEM',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(l) localStorage.setItem('sl70:dil',JSON.stringify(l)); if(t) localStorage.setItem('sl70:tema',JSON.stringify(t));}",[lang,theme])
    pg.reload(); time.sleep(0.5); return pg
def phone(pg,w,h,f,tag):
    global n; n+=1
    pg.evaluate(SETUP,f); time.sleep(0.25)
    # otomatik sığdırma (MutationObserver) elle çağırmadan çalışmış olmalı
    auto=pg.evaluate("()=>{const sp=[...document.querySelectorAll('.grid.draft>.side .mk-nm span')]; return [sp.length, sp.filter(x=>!x.hasAttribute('data-f')).length, sp.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent)]}")
    if auto[0]==0 or auto[1] or auto[2]: fail(f"{tag} isimler kendiliğinden sığdırılmadı {auto}")
    for b in pg.evaluate(CHK,".grid.draft>.side .pitch"): fail(f"{tag} saha: {b}")
    g=pg.evaluate(GEO)
    if g["sw"]>g["iw"]+1: fail(f"{tag} sayfa yana taşıyor {g['sw']}>{g['iw']}")
    if g["pos"]!="sticky" or g["ord"]!="-2": fail(f"{tag} saha üstte sabit değil {g['pos']} {g['ord']}")
    if h>=740 and g["pb"]>g["ih"]+1: fail(f"{tag} ilk açılışta saha ekrana sığmıyor ({round(g['pb'])}>{g['ih']})")
    if g["pt"]>g["ih"]-120: fail(f"{tag} ilk açılışta saha görünmüyor (top={round(g['pt'])})")
    # kartların ortasına kaydır: saha ekranın üstünde kalmalı, altta kart görmeye en az 1 sıra yer olmalı
    pg.evaluate(f"scrollTo(0,{(g['gt']+g['gb'])/2-200})"); time.sleep(0.1)
    g2=pg.evaluate(GEO)
    if g2["pt"]<-1 or g2["pt"]>12: fail(f"{tag} kaydırınca saha üstte durmuyor (top={round(g2['pt'])})")
    if g2["ih"]-g2["sb"]<100: fail(f"{tag} kaydırınca kartlara yer kalmıyor ({round(g2['ih']-g2['sb'])}px)")
def main():
    with sync_playwright() as p:
        b=p.chromium.launch()
        pg=mk(b,390,844); forms=pg.evaluate("()=>Object.keys(FORMATIONS)"); themes=pg.evaluate("()=>Object.keys(THEMES)"); pg.close()
        for w in WIDTHS:
            for h in HEIGHTS:
                pg=mk(b,w,h)
                for f in forms: phone(pg,w,h,f,f"{w}x{h} {f}")
                bad=pg.evaluate(NAMES)
                for x in bad[:3]: fail(f"{w}x{h} kart ismi kesildi {x}")
                pg.close()
        # gerçek dokunuş: sabit sahanın altında görünen karta bas -> seçili kart kutusu sahanın arkasında kalmasın -> sahada parlayan yere bas -> oyuncu sahaya girsin
        for (w,h) in [(390,844),(375,667),(320,568),(430,932)]:
            pg=mk(b,w,h); pg.evaluate(SETUP,"4-4-2"); pg.evaluate("()=>{S.slots.forEach(s=>s.p=null); S.used=new Set(); renderDraft(); dkOpenAll();}"); time.sleep(0.6)
            i=pg.evaluate("()=>S.cur.players.findIndex(p=>canPick(p))")
            pg.evaluate(f"()=>{{const e=document.querySelector('#dkgrid .dk[data-i=\"{i}\"]'), s=document.querySelector('.grid.draft>.side'); scrollTo(0,e.getBoundingClientRect().top+scrollY-s.offsetHeight-20);}}"); time.sleep(0.2)
            xy=pg.evaluate(f"()=>{{const r=document.querySelector('#dkgrid .dk[data-i=\"{i}\"]').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]}}")
            hit=pg.evaluate(f"([x,y])=>!!document.elementFromPoint(x,y)?.closest('.dk')",xy)
            if not hit: fail(f"{w}x{h} görünen kart sahanın arkasında kaldı, basılamıyor")
            pg.mouse.click(*xy); time.sleep(1.0)
            if pg.evaluate("S.sel")!=i: fail(f"{w}x{h} karta basınca seçilmedi")
            g=pg.evaluate("()=>{const c=document.getElementById('selcard'), s=document.querySelector('.grid.draft>.side'); if(!c) return null; return [c.getBoundingClientRect().top, s.getBoundingClientRect().bottom, c.getBoundingClientRect().bottom, innerHeight]}")
            if g and (g[0]<g[1]-2 or (h>=600 and g[2]>g[3]+2)): fail(f"{w}x{h} seçili kart kutusu görünmüyor (kutu {round(g[0])}-{round(g[2])}, saha alt {round(g[1])}, ekran {g[3]})")
            sl=pg.query_selector(".grid.draft>.side .slot.ok")
            if not sl: fail(f"{w}x{h} sahada parlayan yer yok")
            else:
                r=sl.bounding_box(); pg.mouse.click(r["x"]+r["width"]/2,r["y"]+r["height"]/2); time.sleep(1.2)
                if pg.evaluate("()=>S.slots.filter(s=>s.p).length")!=1: fail(f"{w}x{h} sahaya basınca oyuncu yerleşmedi")
                pt=pg.evaluate("()=>document.querySelector('.grid.draft>.side .pitch').getBoundingClientRect().top")
                if pt<-1 or pt>h-120: fail(f"{w}x{h} yerleştirdikten sonra saha görünmüyor (top={round(pt)})")
            if w==390: pg.screenshot(path="/tmp/sabit-saha-secim.png")
            pg.close()
        # yedek seçimi ve günün meydan okuması: düzen bozulmasın, kartlara ulaşılsın
        pg=mk(b,390,844); pg.evaluate(SETUP,"4-3-3"); pg.evaluate("()=>{startBench(); benchChoose&&benchChoose(); scrollTo(0,0);}"); time.sleep(0.6)
        g=pg.evaluate(GEO)
        if g["sw"]>g["iw"]+1: fail("yedek seçimi sayfa yana taşıyor")
        if g["pos"]=="sticky": fail("yedek seçiminde saha+kulübe sabit kalmamalı (kartlara yer kalmaz)")
        if not pg.query_selector(".grid.draft>.side .bench"): fail("yedek seçiminde kulübe görünmüyor")
        pg.screenshot(path="/tmp/sabit-saha-yedek.png"); pg.close()
        pg=mk(b,375,667); pg.evaluate(SETUP,"4-4-2"); pg.evaluate("()=>{S.mode='daily'; renderDraft(); scrollTo(0,0);}"); time.sleep(1.0)
        if not pg.query_selector(".grid.draft .budget"): fail("günlük modda bütçe satırı yok")
        if pg.query_selector(".grid.draft"):
            g=pg.evaluate(GEO)
            if g["pos"]!="sticky" or g["sw"]>g["iw"]+1: fail("günün meydan okumasında sabit saha bozuk")
            for bb in pg.evaluate(CHK,".grid.draft>.side .pitch"): fail("günlük saha: "+bb)
            pg.screenshot(path="/tmp/sabit-saha-gunluk.png")
        else: print("not: günlük mod bu yoldan açılmadı, atlandı")
        pg.close()
        # dil ve tema: saha arka planı opak, kartlar arkasından görünmesin; yazılar taşmasın
        for lang in ["tr","en","es"]:
            pg=mk(b,360,740,lang=lang)
            for f in ["5-3-2","3-4-3"]: phone(pg,360,740,f,f"dil-{lang} {f}")
            pg.close()
        for th in themes:
            pg=mk(b,390,844,theme=th); phone(pg,390,844,"5-3-2",f"tema-{th} 5-3-2")
            a=pg.evaluate("()=>getComputedStyle(document.querySelector('.grid.draft>.side')).backgroundColor")
            if "rgba" in a and not a.endswith(", 1)"): fail(f"tema-{th} saha arka planı saydam {a}")
            pg.close()
        # yatay telefon ve bilgisayar: eski düzen (sabit üst saha yok)
        for (w,h) in [(740,360),(844,390),(1024,768),(1280,800)]:
            pg=mk(b,w,h); pg.evaluate(SETUP,"4-3-3"); g=pg.evaluate(GEO)
            if g["ord"]=="-2": fail(f"{w}x{h} yeni telefon düzeni burada açılmamalıydı")
            if g["sw"]>g["iw"]+1: fail(f"{w}x{h} sayfa yana taşıyor")
            for bb in pg.evaluate(CHK,".grid.draft>.side .pitch"): fail(f"{w}x{h} saha: {bb}")
            pg.close()
        b.close()
    print("sabit saha:",n,"senaryo (",len(WIDTHS),"genişlik x",len(HEIGHTS),"yükseklik x",len(forms),"diziliş + dil/tema ), hata:",tot,"; konsol hatası:",len(errs))
    import collections; c=collections.Counter(" ".join(m.split()[:1])+" "+(m.split(":")[1].split()[0] if ":" in m else m.split()[2]) for m in ALL)
    for k,v in sorted(c.items()): print("  özet",k,v)
    for e in errs[:5]: print("HATA konsol",e)
    if tot or errs: sys.exit(1)
main()
