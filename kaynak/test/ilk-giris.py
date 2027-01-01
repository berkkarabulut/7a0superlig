# İLK GİRİŞ: ilk gelen ana sayfayı görür; adsızken sıralamaya hiçbir şey gönderilmez; sonuç ekranında verilen adla tek kayıt gider.
# Meydan okuma (?m=) ve kadro (?takim=) linkleri adsız da açılır. Firebase yerine fbmock.js, dış ağ kapalı.
from playwright.sync_api import sync_playwright
import time, sys, os, re
HERE=os.path.dirname(os.path.abspath(__file__))
HTML=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,"..","..","index.html"))
FILL=re.search(r'FILL = """(.*?)"""',open(os.path.join(HERE,"sonuc-ekrani.py"),encoding="utf-8").read(),re.S).group(1)
REAL=re.search(r'REAL = """(.*?)"""',open(os.path.join(HERE,"sonuc-ekrani.py"),encoding="utf-8").read(),re.S).group(1)
MOCK=open(os.path.join(HERE,"fbmock.js"),encoding="utf-8").read()
fails=[]; errs=[]; nok=0
def ok(c,msg):
    global nok
    if c: nok+=1
    else: fails.append(msg); print("HATA",msg)
def page(b,q="",w=390,h=844,store=None):
    ctx=b.new_context(viewport={"width":w,"height":h}); ctx.route(re.compile(r"^https?://"),lambda r:r.abort())
    ctx.add_init_script(MOCK)
    pg=ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("file://"+HTML); pg.evaluate("(st)=>{localStorage.clear(); for(const [k,v] of Object.entries(st||{})) localStorage.setItem('sl70:'+k,JSON.stringify(v));}",store)
    pg.goto("file://"+HTML+q); time.sleep(1.6)
    pg.evaluate("()=>{FBready=Promise.resolve(firebase.database())}"); return pg   # file:// açılışında fb() kapalıdır: testte sahte veritabanı bağlanır
KAYIT="()=>{ const D=window.__DB, n=o=>Object.values(o||{}).reduce((a,d)=>a+Object.keys(d).length,0); return {solo:n(D.solo), daily:n(D.daily), adlar:[...Object.values(D.solo||{}),...Object.values(D.daily||{})].flatMap(d=>Object.values(d).map(x=>x.name))}; }"
def oyna(pg,mode="solo",force="group"):
    pg.evaluate("()=>{ pickMode('"+mode+"'); startDraft(); }"); pg.evaluate(FILL,None); pg.evaluate("()=>benchAuto()"); pg.evaluate(REAL,force); time.sleep(.8)
def ad_ver(pg,ad):
    pg.fill("#adk_n",ad); pg.click("#adk_go"); time.sleep(1.2)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h in ((360,640),(360,740),(390,844),(1280,800)):
        pg=page(b,w=w,h=h); tag=f"[{w}x{h}] "
        ok(pg.locator("#tname").count()==0 and pg.locator(".am-start").count()==1, tag+"ilk giriş: ana sayfa, ad formu yok")
        ok(pg.evaluate("()=>{const e=document.querySelector('.am-start'), r=e.getBoundingClientRect(); const a=document.elementFromPoint(r.left+r.width/2,r.bottom-4); return r.bottom<=innerHeight && e.contains(a) && !!document.getElementById('cerezbar')}"), tag+"BAŞLA çerez bandı varken tam görünüyor")
        ok(pg.evaluate("()=>{const a=document.getElementById('cz_ok').getBoundingClientRect(), b=document.getElementById('cz_no').getBoundingClientRect(); return Math.abs(a.width-b.width)<60 && Math.abs(a.height-b.height)<2}"), tag+"çerez butonları eşit boyda")
        ok(pg.evaluate("()=>myName()")=="Takımım", tag+"geçici ad Takımım")
        pg.context.close()
    for lg,ad in (("en","My Team"),("es","Mi equipo")):
        pg=page(b,store={"dil":lg}); ok(pg.evaluate("()=>myName()")==ad, f"geçici ad {lg}: {ad}"); pg.context.close()
    # draft modu: adsız sonuç gitmez, ad verince tek kayıt
    pg=page(b,store={"cerez":{"a":False,"t":1}}); oyna(pg)
    ok(pg.locator("#snad").count()==1, "sonuç ekranında ad kutusu var")
    k=pg.evaluate(KAYIT); ok(k["solo"]==0, f"adsız sonuç sıralamaya gitmedi {k}")
    ad_ver(pg,"Orospu"); ok(pg.locator("#adk_n").count()==1 and pg.evaluate("()=>getTeam()") is None, "yasaklı ad reddedildi")
    ad_ver(pg,"TAKEN"); pg.select_option("#adk_s","FC"); ad_ver(pg,"TAKEN"); ok("alınmış" in pg.evaluate("()=>$('adk_err').textContent"), "alınmış ad reddedildi")
    ad_ver(pg,"DENEME"); k=pg.evaluate(KAYIT)
    ok(k["solo"]==1 and k["adlar"]==["DENEME FC"], f"ad verilince o oyun tek kayıt gitti {k}")
    ok("DENEME FC" in pg.evaluate("()=>$('myteam').textContent") and "DENEME FC" in pg.evaluate("()=>$('snad').textContent"), "ekrandaki ad güncellendi")
    ok(pg.evaluate("()=>!!S.T.table['DENEME FC'] && !S.T.table['Takımım']"), "grup tablosundaki ad güncellendi")
    ok("sıradasın" in pg.evaluate("()=>$('solorank').textContent"), "sıra yazısı geldi")
    pg.context.close()
    # günlük meydan okuma: ad verince tek kayıt; ikinci oyunda kutu yok, kayıt artmaz
    pg=page(b,store={"cerez":{"a":False,"t":1}}); oyna(pg,"daily")
    k=pg.evaluate(KAYIT); ok(k["daily"]==0, f"adsız günlük sonuç gitmedi {k}")
    ad_ver(pg,"GUNLUK"); k=pg.evaluate(KAYIT); ok(k["daily"]==1 and k["solo"]==0, f"günlük tek kayıt {k}")
    oyna(pg,"daily"); k=pg.evaluate(KAYIT); ok(k["daily"]==1 and pg.locator("#snad").count()==0, f"ikinci günlük oyun sayılmadı {k}")
    pg.context.close()
    # menüden (üst başlık) ad verme: bekleyen sonuç bir kez gider
    pg=page(b,store={"cerez":{"a":False,"t":1}}); oyna(pg)
    pg.click("#myteam"); pg.fill("#tname","MENUDEN"); pg.click("#tgo"); time.sleep(1.2)
    k=pg.evaluate(KAYIT); ok(k["solo"]==1 and pg.locator("#tname").count()==0, f"menüden ad verme: tek kayıt, ad ekranı kapandı {k}")
    pg.context.close()
    # ad vermeden yeni oyuna geçince eski sonuç sonradan gönderilmez
    pg=page(b,store={"cerez":{"a":False,"t":1}}); oyna(pg); pg.evaluate("()=>{ pickMode('solo'); startDraft(); }")
    pg.click("#myteam"); pg.fill("#tname","SONRADAN"); pg.click("#tgo"); time.sleep(1.2)
    ok(pg.evaluate(KAYIT)["solo"]==0, "yarım yeni oyundan sonra eski sonuç gitmedi"); pg.context.close()
    # linkler
    pg=page(b,"?m=k3x9z&d=4-4-2&s=0-7&n=TESTCI"); t=pg.evaluate("()=>$('play').innerText")
    ok(pg.locator(".chal").count()==1 and pg.locator("#tname").count()==0, "meydan linki: ad sormadan meydan ekranı")
    ok("0-7" not in t, "meydan bandında elenen için 0-7 yazmıyor")
    pg.locator(".chal .btn.gold").click(); time.sleep(.5); ok(pg.locator("#dkgrid").count()==1, "meydan okuması başladı"); pg.context.close()
    pg=page(b,"?takim=1998-99%7CGalatasaray"); ok(pg.locator("#rl-sz").count()==1 and pg.evaluate("()=>S.realPick")=="1998-99|Galatasaray", "kadro linki: ad sormadan kadro ekranı"); pg.context.close()
    pg=page(b); oyna(pg)
    l=pg.evaluate("()=>challengeLink()"); ok("&s=1-6" in l and "&n=" not in l, f"adsız meydan linki: s= aynen, ad yok {l}")
    ok("Takımım" not in pg.evaluate("()=>challengeText()") and "1-6" not in pg.evaluate("()=>challengeText()"), "adsız elenen meydan metni")
    pg.context.close()
    # yasaklı kayıtlı ad: eskisi gibi silinir ve yeni ad istenir
    pg=page(b,store={"team":{"name":"Orospu","suffix":"FC"}}); ok(pg.locator("#tname").count()==1 and pg.evaluate("()=>getTeam()") is None and "silindi" in pg.evaluate("()=>$('terr').textContent"), "yasaklı ad silindi akışı duruyor"); pg.context.close()
    b.close()
print("kontrol:",nok,"hata:",len(fails),"| sayfa hatası:",len(errs))
for e in errs[:8]: print("  ",e)
sys.exit(1 if fails or errs else 0)
