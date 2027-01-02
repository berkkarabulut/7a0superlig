# 3D hareket ölçümü: çizmeden adımlar, her oyuncunun ayağını ve koşusunu ölçer, kuşbakışı iz haritası çıkarır.
# Kullanım: 3d-olcum.py [html] [çıktı klasörü] [pozisyon,pozisyon… | hepsi | akis]
from playwright.sync_api import sync_playwright
import sys,os,json,math,http.server,threading,functools
HTML=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'../../index.html'); OUT=sys.argv[2] if len(sys.argv)>2 else '/tmp/olcum'; SEC=sys.argv[3] if len(sys.argv)>3 else 'hepsi'
os.makedirs(OUT,exist_ok=True); HTML=os.path.abspath(HTML)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.dirname(HTML))); threading.Thread(target=sv.serve_forever,daemon=True).start()
KUR="""()=>{ window.requestAnimationFrame=()=>1; const A=CUR.find(t=>t.team==='Fenerbahçe'),B=CUR.find(t=>t.team==='Galatasaray');S.mode='real';S.realId=A.id;realFill(realBest(A).form);S.speed='Normal';startTournament();S.T.o=opp(B);S.T.ref='H';const T=S.T;T.matchXi=T.xi.map(s=>s.p.n);
 document.getElementById('play').innerHTML='<div class="m3" id="m3d" style="height:60px"></div><div class="m3-kum" id="m3kum"></div><div id="mgrid"></div>';const L=T.xi.map(s=>({...s.p,pos:LINE(s.pos),role:s.pos}));const M=makeMatch(teamPower(L,'Dengeli'),T.o.pw,L,T.o.pl,{myName:'K',oppName:'G'});
 window.olc=(sure,dt)=>{const A=[...M3._p[0],...M3._p[1]],F=[],V=new (A[0].G.position.constructor)();const al=()=>{const r=A.map(p=>{p.G.updateMatrixWorld(true);const ay=[11,12].map(b=>{const t=V.set(0,-.07,.13).applyMatrix4(p.b[b].matrixWorld).toArray(),h=V.set(0,-.085,-.05).applyMatrix4(p.b[b].matrixWorld).toArray();return [...t,...h].map(x=>+x.toFixed(3))});return [+p.x.toFixed(3),+p.z.toFixed(3),+p.dir.toFixed(3),+(p.sp||0).toFixed(2),p.act?p.act.k:'',p.kilit?1:0,ay]});const b=M3._b;F.push([+(M3._vt).toFixed(3),r,[b.x,b.y,b.z].map(x=>+x.toFixed(2)),M3._pos.own?A.indexOf(M3._pos.own):-1])};al();for(let t=0;t<sure;t+=dt){M3._adim(dt);al()}return {F,ad:A.map(p=>[p.n,p.side,p.gk?1:0,p.boy])}};
 return M3.start($('m3d'),M,T,T.o)}"""
def olc(d):
    F=d['F'];n=len(d['ad']);R=[]
    for i in range(n):
        kay=0;tem=0;top=0;ivme=0;ani=0;yol=0;donus=0;ters=0
        for a,b in zip(F[2:],F[3:]):
            dt=b[0]-a[0]; p,q=a[1][i],b[1][i]
            if dt<=0: continue
            s=math.hypot(q[0]-p[0],q[1]-p[1]); yol+=s
            if s/dt>9.8: ani=max(ani,s/dt)
            for A,B in zip(p[6],q[6]):
                for o in(0,3):  # burun, topuk
                    if A[o+1]<.02*d['ad'][i][3]+.012 and B[o+1]<.02*d['ad'][i][3]+.012 and q[4] not in('kay','ucus','dus','kalk2','ayak') and p[4]==q[4]:
                        v=math.hypot(B[o]-A[o],B[o+2]-A[o+2])
                        if v/dt<1.25*q[3]+.25: tem+=dt; kay+=v  # daha hızlısı havada öne giden ayak
        R.append(dict(ad=d['ad'][i][0],side=d['ad'][i][1],kay=kay/tem if tem else 0,tem=tem,hiz=ani,yol=yol))
    return R
def ciz(d,ad,out):
    from PIL import Image,ImageDraw
    K=14;W,H=int(109*K),int(72*K); im=Image.new('RGB',(W,H),'#2c6e36'); g=ImageDraw.Draw(im); X=lambda x:(x+54.5)*K; Z=lambda z:(z+36)*K
    for r in((-52.5,-34,52.5,34),(-52.5,-20.2,-36,20.2),(36,-20.2,52.5,20.2),(-52.5,-9.2,-47,9.2),(47,-9.2,52.5,9.2)): g.rectangle([X(r[0]),Z(r[1]),X(r[2]),Z(r[3])],outline='white')
    g.line([X(0),Z(-34),X(0),Z(34)],fill='white'); F=d['F']
    for i,(n,s,gk,_) in enumerate(d['ad']):
        c='#ffe04a' if s==0 else '#ff5a5a'; pts=[(X(f[1][i][0]),Z(f[1][i][1])) for f in F]; g.line(pts,fill=c,width=3)
        for k in range(0,len(F),30): x,y=pts[k]; g.ellipse([x-3,y-3,x+3,y+3],fill=c)
        x,y=pts[-1]; a=F[-1][1][i][2]; g.ellipse([x-8,y-8,x+8,y+8],fill=c,outline='black'); g.line([x,y,x+math.sin(a)*16,y+math.cos(a)*16],fill='black',width=2); g.text((x+9,y-6),n.split()[-1][:9],fill='white')
    b=[(X(f[2][0]),Z(f[2][2])) for f in F]; g.line(b,fill='#00e5ff',width=2)
    for k in range(0,len(F),30): x,y=b[k]; g.ellipse([x-4,y-4,x+4,y+4],outline='#00e5ff',width=2)
    g.text((10,10),ad,fill='white'); im.save(out)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(locale='tr-TR',viewport={'width':400,'height':500}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300])); g.goto(f'http://127.0.0.1:{sv.server_port}/{os.path.basename(HTML)}')
    g.evaluate("()=>{localStorage.setItem('sl70:cerez',JSON.stringify({a:false,t:1}));localStorage.setItem('sl70:macizle',JSON.stringify('ozet'));localStorage.setItem('sl70:team',JSON.stringify({name:'KAHIR',suffix:'SK'}))}"); g.reload(); g.wait_for_timeout(500)
    assert g.evaluate(KUR),er
    liste=g.evaluate("()=>M3_POZ.liste")+['ortakes','korneral','ofsayt','calimat','faul','kart','sakat']; top=[]; kotu=0
    if SEC!='akis':
        for id in (liste if SEC=='hepsi' else SEC.split(',')):
            ak=id in('ortakes','korneral','ofsayt','calimat','faul','kart','sakat')
            d=g.evaluate("""([id,k])=>{M3.end();M3.pause(false);const X=M3._p[0].filter(p=>!p.gk);const e={type:k==='akis'?(id==='kart'?'yellow':'flow'):k,side:0,p:S.T.xi.map(s=>s.p).find(p=>p.n===X[X.length-1].n),a:null,text:''};const h=M3.sahne(e,k,id);const r=olc(h.te+1.6,1/30);r.ts=h.ts;r.te=h.te;return r}""",[id,'akis' if ak else 'goal'])
            R=olc(d); ciz(d,f"{id} ts {d['ts']:.2f} te {d['te']:.2f}",f'{OUT}/{id}.png'); json.dump(d,open(f'{OUT}/{id}.json','w'))
            o=sum(r['kay']*r['tem'] for r in R)/max(.01,sum(r['tem'] for r in R)); mx=sorted(R,key=lambda r:-r['kay'])[:3]; hz=[r for r in R if r['hiz']]
            print(f"{id:10s} ayak kayması ort {o:.2f} m/s, en kötü "+', '.join(f"{r['ad'].split()[-1]} {r['kay']:.2f}" for r in mx)+(' | IŞIK HIZI '+', '.join(f"{r['ad'].split()[-1]} {r['hiz']:.0f}" for r in hz) if hz else '')); top.append(o)
    if SEC in('hepsi','akis'):
        d=g.evaluate("()=>{M3.end();M3.pause(false);return olc(40,1/30)}"); R=olc(d); o=sum(r['kay']*r['tem'] for r in R)/sum(r['tem'] for r in R); json.dump(d,open(f'{OUT}/akis.json','w'))
        T=d['F'][-1][0]-d['F'][0][0]; print(f"akış 40 sn: ayak kayması {o:.2f} m/s, oyuncu başı koşu {sum(r['yol'] for r in R)/len(R)/T*60:.0f} m/dk (gerçekte 110-130), en çok {max(r['yol'] for r in R)/T*60:.0f}")
        for k in range(0,4): ciz(dict(d,F=d['F'][k*300:k*300+300]),f'akış {k*10}-{k*10+10} sn',f'{OUT}/akis{k}.png')
        top.append(o)
    print(f"ORTALAMA ayak kayması {sum(top)/len(top):.3f} m/s", 'hata:',er)
    b.close()
