# PAYLAŞIM GÖRSELİ (Paket A6): canvas görseli oyuncuları yeni mini kart görünümüyle çizer (forma rengi üst, reyting, soyad, mevki).
# 9 dizilişin hepsinde kartlar üst üste binmez / sahadan taşmaz; soyad kartın dışına çıkmaz; görsel boyutu (1080x1350), başlık/alt bölge ve paylaşım metni ESKİ sürümle birebir aynıdır.
# Eski sürüm: ilk argüman yeni index.html; ikinci argüman (isteğe bağlı) karşılaştırma için eski index.html (yoksa git merge-base ile gelistirme'den alınır).
from playwright.sync_api import sync_playwright
import time, sys, os, subprocess, json
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),"..","..","index.html"))
OLD=sys.argv[2] if len(sys.argv)>2 else None
if not OLD:
    try:
        root=os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))
        base=subprocess.check_output(["git","-C",root,"merge-base","HEAD","gelistirme"],text=True,stderr=subprocess.DEVNULL).strip()
        OLD="/tmp/paylasim-eski-index.html"; open(OLD,"wb").write(subprocess.check_output(["git","-C",root,"show",base+":index.html"]))
    except Exception as e: OLD=None; print("not: eski sürüm bulunamadı, piksel karşılaştırması atlanıyor",e)
FILL = """(n)=>{ let k=0; while(S.phase==="xi"&&k++<80){ if(n!=null && S.slots.filter(z=>z.p).length>=n) break; let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) } }"""
OUT=os.environ.get("OUT")
LONG="Alexandros Papadopoulos-Konstantinopoulos"
fails=[]; errs=[]; nok=0
def ok(c,msg):
    global nok
    if c: nok+=1
    else: fails.append(msg); print("HATA",msg)
def page(b,path,w=390,h=844,theme=None):
    pg=b.new_page(viewport={"width":w,"height":h}); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" and "net::" not in m.text else None)
    pg.goto("file://"+path)
    pg.evaluate("([t])=>{localStorage.clear();localStorage.setItem('sl70:team',JSON.stringify({name:'GORSEL',suffix:'FC'}));localStorage.setItem('sl70:cerez',JSON.stringify({a:true,t:1})); if(t) localStorage.setItem('sl70:tema',JSON.stringify(t));}",[theme])
    pg.reload(); time.sleep(0.6); return pg
# canvas çizimini kaydet: fillText çağrıları (metin, x, y, yazı tipi, ölçülen genişlik)
HOOK="""()=>{ window.__ft=[]; const o=CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...r){ window.__ft.push({t:String(t),x,y,f:this.font,w:this.measureText(String(t)).width,a:this.textAlign}); return o.call(this,t,x,y,...r); }; }"""
GEO="""async (a)=>{ const [form,long,alm]=a; S.mode='solo'; S.challenge=null; S.almanac=!!alm; S.form=form; startDraft(); let k=0;
  while(S.phase==='xi'&&k++<80){ const i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) }
  benchAuto(); S.speed='Anında'; startTournament(); const T=S.T;
  T.res=[{res:'W',g1:2,g2:1,opp:'A'},{res:'D',g1:1,g2:1,opp:'B',pen:[4,3]},{res:'L',g1:0,g2:3,opp:'C'}]; T.out='Grupta elendin'; T.gf=3; T.ga=5; T.W=1;T.D=1;T.L=1;
  if(long){ S.slots.forEach((s,i)=>{ if(i%2===0) s.p={...s.p,n:long}; }); }
  if(a[3]==='dup'){ S.slots[1].p={...S.slots[1].p,n:'Ali Yilmaz',team:S.slots[1].p.team}; S.slots[2].p={...S.slots[2].p,n:'Veli Yilmaz'}; }
  window.__ft=[]; const cv=makeShareCanvas(); window.__png=cv.toDataURL('image/png'); const L=shareLayout(S.slots,60,455,960,760);
  return {w:cv.width,h:cv.height,ft:window.__ft,lay:L.map(g=>({n:g.s.p.n,r:g.s.p.r,pos:g.s.pos,x:g.x,y:g.y,w:g.w,h:g.h,th:g.th,nh:g.nh,lh:g.lh,box:g.box})),lab:S.slots.map(s=>LABEL[s.pos]),dup:[...dupSur(S.slots.map(s=>s.p))]}; }"""
def overlap(a,b,gap): return a["l"]<b["r"]+gap and b["l"]<a["r"]+gap and a["t"]<b["b"]+gap and b["t"]<a["b"]+gap
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=page(b,HTML); pg.evaluate(HOOK)
    forms=pg.evaluate("()=>Object.keys(FORMATIONS)"); ok(len(forms)==9, "9 diziliş")
    for theme in (None,"klasik","gece"):
        if theme: pg.close(); pg=page(b,HTML,theme=theme); pg.evaluate(HOOK)
        for f in forms:
            for variant in ("normal","long","almanac","dup") if not theme else ("normal",):
                tag=f"[{f}/{variant}{'/'+theme if theme else ''}] "
                d=pg.evaluate(GEO,[f, LONG if variant=="long" else None, variant=="almanac", variant])
                if OUT and variant in ("normal","long") and not theme:
                    import base64; os.makedirs(OUT,exist_ok=True); open(f"{OUT}/paylasim-{f}{'-uzun-soyad' if variant=='long' else ''}.png","wb").write(base64.b64decode(pg.evaluate("()=>window.__png").split(",")[1]))
                ok((d["w"],d["h"])==(1080,1350), tag+f"görsel boyutu 1080x1350 ({d['w']}x{d['h']})")
                L=d["lay"]; ok(len(L)==11, tag+"11 kart")
                px,py,pw,ph=60,455,960,760
                for g in L:
                    bx=g["box"]
                    ok(bx["l"]>=px and bx["r"]<=px+pw and bx["t"]>=py and bx["b"]<=py+ph, tag+f"{g['n'][:12]} kartı saha içinde ({bx})")
                for i in range(11):
                    for j in range(i+1,11):
                        if overlap(L[i]["box"],L[j]["box"],2): ok(False, tag+f"kartlar üst üste: {L[i]['n'][:10]} x {L[j]['n'][:10]} {L[i]['box']} {L[j]['box']}")
                ok(len({(g["x"],g["y"]) for g in L})==11, tag+"hepsinin yeri farklı")
                # çizim koordinatları: her oyuncunun reytingi, soyadı, mevkisi kendi kartının içinde
                ft=d["ft"]
                for g,lab in zip(L,d["lab"]):
                    cx=g["x"]+g["w"]/2
                    rt="?" if variant=="almanac" else str(g["r"])
                    # reyting: kartın üst bloğunda, ortada
                    rr_=[t for t in ft if t["t"]==rt and abs(t["x"]-cx)<1 and g["y"]<t["y"]<g["y"]+g["th"]+2]
                    ok(len(rr_)==1, tag+f"{g['n'][:10]} reyting kartın üst bloğunda çizildi ({len(rr_)})")
                    if rr_: ok(rr_[0]["w"]<=g["w"]-8, tag+f"{g['n'][:10]} reyting kartı taşırmıyor")
                    nm=[t for t in ft if abs(t["x"]-cx)<1 and g["y"]+g["th"]<t["y"]<g["y"]+g["th"]+g["nh"]+2 and t["t"]!=rt]
                    PART={"van","von","de","da","das","do","dos","di","du","del","della","der","den","ter","le","la","el","al","bin","ben","aït","ait","mac"}
                    tk=g["n"].strip().split()
                    if len(tk)<2: ad_,sy_="",tk[0]
                    else:
                        i=len(tk)-2; sy_=tk[-1]
                        while i>=1 and tk[i].lower() in PART: sy_=tk[i]+" "+sy_; i-=1
                        ad_=" ".join(tk[:i+1])
                    ok(len(nm)==(2 if ad_ else 1), tag+f"{g['n'][:10]} ad+soyad kartın isim bloğunda çizildi ({len(nm)})")
                    nm.sort(key=lambda t:t["y"])
                    for j,t in enumerate(nm):
                        want = ad_ if (ad_ and j==0) else sy_
                        ok(t["x"]-t["w"]/2>=g["x"]-0.5 and t["x"]+t["w"]/2<=g["x"]+g["w"]+0.5, tag+f"{g['n'][:10]} isim satırı kart genişliğinde ({round(t['w'])}<={g['w']})")
                        if variant=="normal" and len(want)<=12: ok(t["t"]==want, tag+f"{want} kesilmeden yazıldı ({t['t']})")
                        fs=float(t["f"].split("px")[0].split()[-1]); ok(fs>=(10 if (ad_ and j==0) else 11), tag+f"isim satırı yeterince büyük ({fs})")
                    if variant=="dup" and g["n"] in ("Ali Yilmaz","Veli Yilmaz") and len(nm)==2: ok(nm[0]["t"] in ("Ali","Veli"), tag+f"aynı soyad: adlarıyla ayrıldı ({nm[0]['t']})")
                    lb=[t for t in ft if t["t"]==lab and abs(t["x"]-cx)<1 and g["y"]+g["th"]+g["nh"]<t["y"]<=g["y"]+g["h"]+2]
                    ok(len(lb)>=1, tag+f"{g['n'][:10]} mevki etiketi ({lab}) kartın altında çizildi")
                # eski öğeler duruyor: başlık, sonuç, alt bilgi metinleri
                if variant=="normal" and not theme:
                    txt=[t["t"] for t in ft]
                    ok(any(t.startswith("GORSEL FC") for t in txt) and any("Sen de 11'ini kur" in t for t in txt) and any(t.startswith(f) for t in txt), tag+"üst/alt metinler yerinde")
    pg.close()
    # ---- hikâye boyutu (1080x1920): yazılar üstte 250, altta 340 px'in dışında; elenene 0-7 yazılmıyor
    pg=page(b,HTML); pg.evaluate(HOOK); pg.evaluate(GEO,["4-3-3",None,False,"normal"])
    d=pg.evaluate("()=>{ window.__ft=[]; const cv=makeShareCanvas(true); return {w:cv.width,h:cv.height,ft:window.__ft,dy:STORY_DY}; }")
    ok((d["w"],d["h"])==(1080,1920), f"hikâye boyutu 1080x1920 ({d['w']}x{d['h']})")
    ys=[(t["y"]+d["dy"], float(t["f"].split("px")[0].split()[-1]), t["t"]) for t in d["ft"]]
    ok(all(y-fs*.9>=250 and y+fs*.25<=1920-340 for y,fs,_ in ys), f"hikâye: yazılar güvenli alanda ({round(min(y-fs*.9 for y,fs,_ in ys))}..{round(max(y+fs*.25 for y,fs,_ in ys))})")
    ok(not any(t=="1-6" or t=="0-7" for _,_,t in ys) and any("GRUPTA ELENDİN"==t for _,_,t in ys), "elenene görselde skor yerine tur yazıyor")
    for w,h,want in ((390,844,1920),(1280,800,1350)):
        pg.set_viewport_size({"width":w,"height":h}); pg.evaluate("async ()=>{ closeShare(); await openShare(); }"); time.sleep(.5)
        ok(pg.evaluate("()=>document.getElementById('shareimg').naturalHeight")==want, f"[{w}] varsayılan paylaşım boyutu {want}")
        pg.locator("#sz_post").click(); time.sleep(.5); ok(pg.evaluate("()=>document.getElementById('shareimg').naturalHeight")==1350, f"[{w}] Gönderi seçeneği 1350")
        pg.locator("#sz_story").click(); time.sleep(.5); ok(pg.evaluate("()=>document.getElementById('shareimg').naturalHeight")==1920, f"[{w}] Hikâye seçeneği 1920")
    pg.close()
    # ---- eski sürümle karşılaştırma (şampiyon yolu; elenen görseli bilerek değişti): aynı durum, başlık ve alt bölge piksel piksel aynı, paylaşım metni aynı
    if OLD:
        pn=page(b,HTML); po=page(b,OLD)
        for f in ("4-3-3","3-5-2","4-2-3-1"):
            enc=pn.evaluate("""async (f)=>{ S.mode='solo'; S.challenge=null; S.almanac=false; S.form=f; startDraft(); let k=0; while(S.phase==='xi'&&k++<80){ const i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){roll();continue} pick(i); place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))) }
              skipBench(); S.speed='Anında'; startTournament(); const T=S.T; T.res=[{res:'W',g1:2,g2:1,opp:'A'},{res:'W',g1:1,g2:0,opp:'B'},{res:'D',g1:1,g2:1,opp:'C',pen:[4,3]}]; T.out=null; T.gf=4; T.ga=2; T.W=2;T.D=1;T.L=0; return kayitKodla(S); }""",f)
            po.evaluate("(e)=>{ for(const k of Object.keys(S)) delete S[k]; Object.assign(S, kayitCoz(e)); }",enc)
            pn.evaluate("(e)=>{ for(const k of Object.keys(S)) delete S[k]; Object.assign(S, kayitCoz(e)); }",enc)
            H="""async ()=>{ try{ await document.fonts.load("800 40px 'Barlow Condensed'"); }catch(e){} const cv=makeShareCanvas(), c=cv.getContext('2d'); const hs=(x,y,w,h)=>{ const d=c.getImageData(x,y,w,h).data; let a=1,b=0; for(let i=0;i<d.length;i++){ a=(a+d[i])%65521; b=(b+a)%65521; } return (b*65536+a)>>>0; };
              return {w:cv.width,h:cv.height,head:hs(0,0,1080,450),foot:hs(0,1242,1080,108),txt:shareTextTr(),side:hs(0,450,60,770)}; }"""
            a=pn.evaluate(H); o=po.evaluate(H)
            ok((a["w"],a["h"])==(o["w"],o["h"])==(1080,1350), f"[{f}] görsel boyutu eskiyle aynı")
            ok(a["head"]==o["head"], f"[{f}] üst bölge (başlık, sonuç, maç kutuları) eskiyle piksel piksel aynı")
            ok(a["foot"]==o["foot"], f"[{f}] alt bölge eskiyle piksel piksel aynı")
            ok(a["txt"]==o["txt"], f"[{f}] paylaşım metni eskiyle birebir aynı")
        pn.close(); po.close()
    b.close()
print("kontrol:",nok,"hata:",len(fails),"| konsol hatası:",len(errs))
for e in errs[:8]: print("  konsol:",e)
sys.exit(1 if fails or errs else 0)
