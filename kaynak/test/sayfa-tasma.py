# Statik sayfalar (kadro/*.html, kulüp sayfaları) telefonda yatay taşmasın: 320 ve 390 genişlikte belge genişliği = ekran genişliği.
# (kadro/trabzonspor.html 390'da tabloyla taşıyordu; şablon build'in sayfalar.js dosyasında.)
from playwright.sync_api import sync_playwright
import glob, os, sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))
fs=sorted(glob.glob(ROOT+"/kadro/*.html"))
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w in (320,390):
        pg=b.new_page(viewport={"width":w,"height":800})
        for f in fs:
            pg.goto("file://"+f)
            sw,iw=pg.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]")
            if sw>iw: bad.append(f"{os.path.basename(f)} @{w}: {sw}>{iw}")
        pg.close()
    b.close()
for x in bad[:10]: print("HATA taşıyor:",x)
print(f"statik sayfalar: {len(fs)} sayfa x 2 genişlik, taşan: {len(bad)}")
if bad: sys.exit(1)
