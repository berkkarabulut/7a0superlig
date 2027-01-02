// ---------- 3D maç: pozisyon kitabı (gol, kurtarış, direk, aut nasıl gelişir) ----------
// Saf hesap: çizim yok, motorun sonucuna dokunmaz. Kale +x'te (52,5), z sağ-sol, metre ve saniye. Ana dosya (52) bunu sahaya çevirir.
// sh: vuran oyuncu, as: asist, o1…: arkadaşlar, d1…: rakipler, gk: kaleci
const M3_POZ = (() => {
  const L = 52.5, GW = 3.66, GH = 2.44;
  // hangi pozisyon hangi sonuçta çıkabilir, cümlede ne geçince ona gider, sıklığı
  const KITAP = {
    karsi:    {w:3, re:/karşı karşıya|arkasına sarktı|hatayı/},
    calim:    {w:3, re:/çalım/},
    uzak:     {w:3, re:/uzaktan|distance|lejos/},
    ortakafa: {w:3, re:/kafa|head|cabe/, kafa:1},
    gericikar:{w:3, re:/bek bindirdi|tamamladı/},
    asirtma:  {w:1.6, yok:["save"]},
    frikik:   {w:2, re:/duran top/, dur:1},
    korner:   {w:2, re:/kafa|duran top/, kafa:1, dur:1},
    karambol: {w:1.5, yok:["save"], dur:1},
    seken:    {w:1.8, yok:["post"]},
    vole:     {w:1.8, re:/vole|volley|volea/},
    kontra:   {w:2, re:/kontra|hızlı çıktı|counter|contra/},
    duvar:    {w:2.5, re:/pas pas|tiki/},
    uzuntop:  {w:2, re:/uzun top|uzun vurdu|long ball/},
    kapma:    {w:1.8, re:/bastılar|baskı|kapıldı|press/},
    kalecigec:{w:1.4, yok:["save","post"]},
    plase:    {w:3, re:/köşeye|corner of/},
    balik:    {w:1.4, re:/kafa|head/, kafa:1},
    capraz:   {w:2.5},
  };
  const AKIS = {ortakes:/orta kesildi|ortaladı/, faul:/faul/, ofsayt:/ofsayt/, korneral:/korner kazandırdı/, calimat:/çalımla/, pasoyun:/./};

  function sec(kind, metin, son, q3){
    const tx = String(metin||"").toLocaleLowerCase("tr"), ok = Object.entries(KITAP).filter(([,o])=>!(o.yok||[]).includes(kind)), uy = ok.filter(([,o])=>o.re && o.re.test(tx));
    const kafa = /kafa|head|cabe/.test(tx), yer = (uy.length ? uy : ok.filter(([,o])=>!o.kafa || !tx)).filter(([k])=>kafa ? KITAP[k].kafa : true); let l = yer.filter(([k])=>!son.includes(k)); if (!l.length) l = yer.length ? yer : ok;
    let r = q3()*l.reduce((a,[,o])=>a+o.w,0); for (const [k,o] of l){ r -= o.w; if (r<=0) return k; } return l[0][0];
  }

  function kur(id, kind, q3){
    const r = (a,b) => a+(b-a)*q3(), yz = () => q3()<.5?-1:1, P = {}, E = [], B = []; let u = 0, el = null, top = [0,.13,0], yon = [1,0];
    const s = {id, kind, P, E, B, kam:null, dur:!!(KITAP[id]||{}).dur, kl:[], gec:{}};
    const wp = (w,t,x,z) => { (P[w] = P[w]||[]).push([t,x,z]); }, d2 = (a,b) => Math.hypot(a[0]-b[0], a[a.length-1]-b[b.length-1]);
    // top oyuncuda başlar; (x,z) topun yeri
    const bas = (w,x,z,yx=1,yzz=0) => { el = w; top = [x,.13,z]; const n = Math.hypot(yx,yzz); yon = [yx/n,yzz/n]; wp(w,0,x-yon[0]*.55,z-yon[1]*.55); };
    const kos = (w,...l) => l.forEach(a=>wp(w,...a));
    // topu sürer
    const sur = (dt,x,z) => { const n = Math.hypot(x-top[0],z-top[2])||1; yon = [(x-top[0])/n,(z-top[2])/n]; B.push({t0:u,t1:u+dt,tip:"sur",w:el}); u += dt; top = [x,.13,z]; wp(el,u,x-yon[0]*.55,z-yon[1]*.55); };
    const vurus = (k, to, D, o={}) => { const e = {t:u, w:el, k, at:top.slice(), to, ...(o.e||{})}; E.push(e); B.push({t0:u,t1:u+D,tip:"uc",a:top.slice(),b:to,hava:!!o.hava,egri:o.egri||0}); u += D; top = to.slice(); return e; };
    // pas: karşılayan w, (x,z)'ye gelir; tek:1 ise kontrol etmeden vuracak
    const pas = (w,x,z,o={}) => { const y = o.y||.13, D = o.D || d2(top,[x,z])/(o.v||(o.hava?17:15.5)); vurus(o.k||"pas", [x,y,z], D, o); el = w; if (!o.tek){ const a = o.g||yon, n = Math.hypot(a[0],a[1])||1; yon = [a[0]/n,a[1]/n]; wp(w,u,x-yon[0]*.45,z-yon[1]*.45); E.push({t:u,w,k:"stop",y}); if (y>.5){ B.push({t0:u,t1:u+.34,tip:"in",a:[x,y,z],b:[x+yon[0]*.6,.13,z+yon[1]*.6]}); u += .34; top = [x+yon[0]*.6,.13,z+yon[1]*.6]; } } };
    // rakip, hedefi geriden kovalar
    const golge = (w, kim, dx, dz, lag=.18) => { for (const a of (P[kim]||[]).slice()) wp(w, a[0]===0?0:a[0]+lag, a[1]+dx, a[2]+dz); };
    // son vuruş
    const tz = yz(); s.tz = tz;
    const hedef = (o={}) => { const y = o.y ?? (q3()<.45 ? r(.15,.6) : r(.9,2.1)), t = o.tz||tz; s.tz = t;
      return kind==="goal" ? [L+.12, y, t*r(o.z0||2.2,3.2)] : kind==="save" ? [L-.9, Math.min(y,1.75), t*r(.9,2.6)] : kind==="post" ? (q3()<.55||/üst/.test(s.metin||"") ? [L, GH, t*r(.6,2.6)] : [L, r(.4,1.9), t*GW]) : q3()<.55 ? [L+3.2, GH+r(.5,1.7), t*r(.4,3.4)] : [L+3.2, r(.3,1.4), t*(GW+r(.7,2.2))]; };
    const sut = (k, o={}) => { const to = o.to || hedef(o), D = o.D || d2(top,to)/(o.v||r(24,27)); s.ts = u; s.from = top.slice(); s.to = to; s.D = D; vurus(k, to, D, {hava:o.hava, egri:o.egri||0, e:{son:1}}); s.te = u; s.sut = k; };
    const KV = () => ["vur1","vur2","vur3"][Math.floor(q3()*3)];
    const kaleci = (...l) => l.forEach(a=>wp("gk",...a));
    const kutu = (t, px, pz) => { // duran topta ceza sahası: eşleşen oyuncular
      [[px-7,pz+5,px-1.5,pz+3.4],[px-8,pz-4,px-.8,pz-4.2],[px-5,pz-8,px-2.4,pz-7.5]].forEach((a,i)=>{ const b = 1.15+i*.12; kos("o"+(i+1),[0,a[0],a[1]],[b,a[0]+.5,a[1]-.3],[Math.max(t,b+.9),a[2],a[3]]); kos("d"+(i+2),[0,a[0]+1.4,a[1]-.6],[b+.17,a[0]+1.8,a[1]-.8],[Math.max(t,b+.9)+.17,a[2]+1,a[3]-.8]); }); kos("d5",[0,L-1.2,-3],[t,L-1.8,-2.8]); kos("d6",[0,L-5.5,2.5],[t,L-5,1.6]); kos("o4",[0,33,3],[t,35,2]); };

    if (id==="karsi"){ const z = r(-7,7), y = Math.sign(z||1); bas("as",17,z+y*9,1,-.15); sur(.75,22.5,z+y*8); kos("sh",[0,24,z],[.75,29.5,z-.2]); pas("sh",38.5,z*.7,{g:[1,-.1*y]}); sur(.85,43,z*.55); golge("d1","sh",-1.9,y*1.1); kos("d2",[0,31,z+y*5],[1.6,37,z+y*3.4],[2.4,42,z+y*2.6]); kos("o1",[0,21,-z-9],[2.4,40,-z*.5-8]); kaleci([0,L-3,0],[1.3,L-3.4,z*.1],[2.3,L-5.2,z*.28]); sut(KV(),{y:r(.15,.7),v:22}); s.yakin = 1; }
    else if (id==="calim"){ const y = yz(); bas("sh",23,y*11,1,-.3); sur(1.05,31.5,y*8); E.push({t:u-.25,w:"sh",k:"feyk",mir:y<0}); sur(.9,35.6,y*4.2); sur(.5,37.6,y*3.2); kos("d1",[0,37.5,y*6.6],[1.0,33.6,y*8.4],[1.55,31.6,y*9.8]); E.push({t:1.15,w:"d1",k:"kay",d:1.25}); kos("d2",[0,41,y*1],[1.3,40.6,y*1.6],[2.4,38.9,y*2.6]); kos("as",[0,18,y*3],[2,33,-y*5]); kos("o1",[0,30,-y*12],[2,43,-y*9]); kaleci([0,L-1.4,y*.6],[1.9,L-1.7,y*.5]); sut(KV(),{v:25}); }
    else if (id==="uzak"){ const y = yz(), x = r(26.5,30.5); bas("as",30,y*13,1,-.4); sur(.95,32.5,y*11.8); kos("sh",[0,x-7,-y*3]); pas("sh",x,y*1.2,{tek:1,v:15}); kos("d1",[0,x+6.5,y*2.5],[u,x+3,y*1.8],[u+.35,x+2.2,y*1.5]); kos("d2",[0,38,-y*4],[u,38.5,-y*3]); kos("o1",[0,34,-y*9],[u+.3,40,-y*8]); kaleci([0,L-2.5,0],[u,L-1.6,y*.1]); sut(q3()<.5?"vur1":"vur2",{v:r(28,31),y:kind==="goal"?r(1.1,2.2):undefined,hava:1,egri:tz*-r(.4,1.5)}); s.kl = ["arka"]; }
    else if (id==="ortakafa"){ const y = yz(); bas("as",32,y*25,1,.05); sur(1.15,42.5,y*27.2); const X = r(44.6,46.4), Z = -y*r(.5,2.4); kos("sh",[0,33.5,-y*8],[1.5,42.3,-y*3.6]); pas("sh",X,Z,{tek:1,hava:1,y:2.1,D:r(1.12,1.3),egri:-y*1.2}); kos("d1",[0,36.5,-y*6],[1.5,43.8,-y*2],[u,X+.85,Z+y*.95]); E.push({t:u+.05,w:"d1",k:"kafa",bos:1}); kos("d2",[0,37,y*23],[1.15,41.6,y*25.2],[1.5,43.4,y*26]); kos("o1",[0,36,y*6],[u,45,y*4]); kos("d3",[0,38,y*5],[u,45.8,y*3.4]); kaleci([0,L-.9,y*1.6],[u,L-1,Z*.25]); sut("kafa",{v:16,y:r(.3,1.9)}); }
    else if (id==="gericikar"){ const y = yz(); bas("as",33.5,y*22,1,-.1); sur(1.0,43.5,y*19.5); sur(1.15,49.2,y*14); const X = r(40.5,43), Z = y*r(-1,3); kos("sh",[0,27.5,-y*2],[1.2,35.5,-y*.6]); pas("sh",X,Z,{tek:1,v:17}); golge("d2","as",-.6,-y*1.5,.1); kos("d1",[0,33,-y*1],[1.5,43.6,y*1.6],[u,X+1.7,Z+y*.4]); kos("o1",[0,35,-y*5],[u,48,-y*3.2]); kos("d3",[0,38,-y*4],[u,48.4,-y*1.9]); kaleci([0,L-1,y*1.4],[1.6,L-.6,y*2.9],[u,L-.8,y*1.3]); sut(q3()<.6?"vur3":"pas",{v:22}); }
    else if (id==="asirtma"){ const z = r(-5,5), y = Math.sign(z||1); bas("as",15,z+y*6,1,-.1); sur(.6,19.5,z+y*5.2); kos("sh",[0,22.5,z],[.6,27.5,z]); pas("sh",37,z*.7,{g:[1,0]}); sur(.8,40.2,z*.6); golge("d1","sh",-2.3,y*.9); kos("d2",[0,29,z-y*7],[2.2,40,z-y*4]); kaleci([0,L-3.5,0],[1.1,L-4,z*.1],[u,L-8,z*.5],[u+.5,L-9,z*.5]); sut("pas",{D:1.28,hava:1,to: kind==="goal"?[L+.12,r(.9,1.7),-y*r(.6,2)]:kind==="post"?[L,GH,-y*1.4]:[L+3,GH+r(.5,1),-y*1.6]}); s.yakin = 1; s.kl = ["yan"]; }
    else if (id==="frikik"){ const X = r(26,31.5), Z = r(-9,9), y = Z<0?-1:1; s.ust = 1; el = "sh"; top = [X,.13,Z]; const a = Math.atan2(Z*-1,L-X), uz = y*.35; u = 1.75; wp("sh",0,X-3.1,Z+y*1.5); wp("sh",.55,X-3.1,Z+y*1.5); B.push({t0:0,t1:u,tip:"dur",a:top.slice()}); const bx = X+Math.cos(a+uz*.25)*9.15, bz = Z+Math.sin(a+uz*.25)*9.15; s.baraj = [bx,bz]; for (let i=0;i<4;i++) wp("d"+(i+1),0,bx-Math.sin(a)*(i-1.5)*.56,bz+Math.cos(a)*(i-1.5)*.56); kos("as",[0,X-.8,Z-y*1.6]); kos("o1",[0,X+9,Z-y*9],[1.3,X+9.2,Z-y*9],[2.9,46,-y*4]); kos("d5",[0,X+10.2,Z-y*8.4],[1.42,X+10.3,Z-y*8.4],[3.0,46.6,-y*3.2]); kos("o2",[0,X+11,Z+y*5],[1.25,X+11.1,Z+y*5],[2.8,46,y*4]); kos("d6",[0,X+12,Z+y*4.5],[1.4,X+12.1,Z+y*4.5],[2.95,47,y*3.4]); kos("o3",[0,X+10,-Z*.4],[1.35,X+10.2,-Z*.4],[2.9,45.4,0]); kaleci([0,L-.5,-y*1.1],[u+.15,L-.5,-y*.9]);
      const t = kind==="save"?-y:y; sut("vur1",{D:r(1.08,1.2),hava:1,egri:-t*r(1.2,2.1),tz:t,y:kind==="goal"?r(1.5,2.2):undefined}); s.kl = ["arkaduran","kalearka"]; }
    else if (id==="korner"||id==="karambol"){ const y = yz(); s.ust = 1; el = "as"; top = [L-.3,.13,y*33.6]; u = 1.35; wp("as",0,L+.6,y*36.4); wp("as",.35,L+.6,y*36.4); B.push({t0:0,t1:u,tip:"dur",a:top.slice()}); const X = r(45.4,47), Z = y*r(-1.5,3);
      if (id==="korner"){ kos("sh",[0,X-8,Z-y*5],[1.5,X-3.2,Z-y*2]); pas("sh",X,Z,{tek:1,hava:1,y:2.1,D:r(1.25,1.4),egri:y*1.6}); kutu(u,X,Z); kos("d1",[0,X-6.8,Z-y*4],[u+.05,X+.7,Z-y*.5]); E.push({t:u+.06,w:"d1",k:"kafa",bos:1}); kaleci([0,L-.8,y*.6],[u,L-1,Z*.2]); sut("kafa",{v:16}); }
      else { kos("o1",[0,X-7,Z+y*2],[1.5,X-4.2,Z+y*1]); pas("o1",X,Z,{tek:1,hava:1,y:2.1,D:1.3,egri:y*1.6}); const t = -y, gz = t*r(1.2,2.2); vurus("kafa",[L-.8,1.1,gz],.42); E.push({t:u-.36,w:"gk",k:"ucus",z:gz,y:1.1,d:.36}); const sx = r(46.5,48), sz = gz*.3+t*r(-1,1.2); el = "gk"; B.push({t0:u,t1:u+.55,tip:"uc",a:[L-.8,1.1,gz],b:[sx,.13,sz],hava:1,egri:0}); u += .55; top = [sx,.13,sz]; el = "sh"; kos("sh",[0,X-8,Z-y*4.5],[1.6,X-4.4,sz-y*1]); kos("d1",[0,X-6,Z+y*1],[u,sx+1.6,sz+1.4]); kutu(1.35+1.3,X,Z); delete P.o1; kos("o1",[0,X-7,Z+y*2],[1.5,X-4.2,Z+y*1]); kaleci([0,L-.7,y*.4],[2.6,L-.8,gz*.5]); s.gkyok = 1; sut("vur3",{v:20,y:r(.2,1.4),tz:-Math.sign(gz)}); }
      s.kl = ["kornerkam","kalearka"]; }
    else if (id==="seken"){ const y = yz(); bas("as",27,y*9,1,-.2); sur(.75,33,y*7); const gz = -y*r(1,2.2); kaleci([0,L-1.3,y*.5],[.75,L-1.3,y*.4]); vurus("vur1",[L-.9,.7,gz],.74); E.push({t:u-.42,w:"gk",k:"ucus",z:gz,y:.7,d:.42}); const sx = r(44,46.5), sz = -y*r(2.5,5); B.push({t0:u,t1:u+.62,tip:"uc",a:[L-.9,.7,gz],b:[sx,.13,sz],hava:1,egri:0}); u += .62; top = [sx,.13,sz]; el = "sh"; kos("sh",[0,31,-y*9],[.9,39.8,-y*6.2]); kos("d1",[0,36,-y*5],[1.2,40,-y*4.4],[u+.1,sx+.3,sz+y*1.7]); kos("d2",[0,37,y*4],[.75,35.6,y*5.2],[1.2,38.5,y*3.6],[u+.25,46.8,sz*.3]); kos("o1",[0,30,0],[u,42,y*3]); s.gkyok = kind!=="save"; sut("vur3",{v:21,y:r(.25,1.2),tz:y}); }
    else if (id==="vole"){ const y = yz(); bas("as",34,y*21,1,.05); sur(.85,41,y*22.5); const X = r(40,42.5), Z = -y*r(1,4); kos("sh",[0,31,-y*7],[1.2,36.4,-y*4.6]); pas("sh",X,Z,{tek:1,hava:1,y:1.15,D:1.2,egri:-y*1}); kos("d1",[0,37,-y*1],[u,X+1.9,Z+y*1.2]); kos("d2",[0,38,y*19],[.9,42,y*20.8]); kos("o1",[0,35,y*3],[u,45,y*3]); kaleci([0,L-.9,y*1.2],[u,L-1,-y*.4]); sut("vole",{v:25}); s.kl = ["yan"]; }
    else if (id==="kontra"){ const y = yz(); bas("as",-6,y*5,1,0); sur(1.0,2.2,y*4.6); sur(.9,10,y*4); kos("sh",[0,-3,-y*12],[1.0,5.5,-y*12.5],[1.9,13.5,-y*11.5]); kos("o1",[0,-8,y*17],[1.9,9,y*18],[3.6,24,y*15]); pas("sh",25.5,-y*8.7,{v:14,g:[1,.15*y]}); sur(.75,32.5,-y*6.6); sur(.7,38.6,-y*4.2); kos("d1",[0,10,y*1],[1.9,19,y*.5],[u-.7,32.8,-y*3.4],[u,38.8,-y*2]); kos("d2",[0,2,-y*6],[1.9,10,-y*6],[u,34.6,-y*5.2]); kaleci([0,L-6,0],[2,L-3.5,-y*.3],[u,L-2.4,-y*.9]); sut(KV(),{v:24}); s.hizbas = 1; }
    else if (id==="duvar"){ const y = yz(); bas("o1",20,y*12,1,-.4); sur(.3,21.4,y*11.3); kos("sh",[0,22,y*1.5]); pas("sh",25.4,y*3,{g:[1,-.3*y],v:17}); sur(.42,28.4,y*2); kos("as",[0,33.5,-y*6],[u,34.2,-y*3.6]); pas("as",34.6,-y*3,{tek:1,v:13}); const bt = u; pas("sh",40,y*1.4,{tek:1,v:9.5}); kos("d1",[0,30.5,y*3],[bt-.2,32,y*.2],[u,38,y*.1]); kos("d2",[0,36.5,-y*4.6],[bt,36,-y*3.2],[u,39.5,-y*1.6]); kos("o2",[0,29,y*15],[u,39,y*13]); kaleci([0,L-1.6,0],[u,L-2.2,y*.2]); sut(KV(),{v:23,y:r(.15,1.2)}); }
    else if (id==="uzuntop"){ const y = yz(); bas("as",-22,y*6,1,0); sur(.6,-18.5,y*6.2); kos("sh",[0,13,-y*4],[.9,17.5,-y*4]); pas("sh",32.5,-y*3,{k:"vur1",hava:1,y:1.3,D:1.95,g:[1,0]}); s.hizbas = 1; sur(.55,37.6,-y*2); golge("d1","sh",-1.3,-y*1.2,.15); kos("d2",[0,17,y*4],[2.4,30.5,y*1],[u,37.5,y*.3]); kaleci([0,L-7,0],[1.6,L-4.5,-y*.2],[u,L-3.6,-y*.6]); sut(KV(),{v:24}); s.yakin = 1; }
    else if (id==="kapma"){ const y = yz(); bas("d1",30,y*9,-.2,-1); sur(.5,30.4,y*5.4); sur(.5,31,y*2.6); kos("sh",[0,23,-y*1.5],[.6,28,y*.6],[1.0,30.3,y*1.9]); E.push({t:1.0,w:"sh",k:"stop",y:.1}); el = "sh"; top = [31,.13,y*2.6]; P.sh.pop(); wp("sh",1.0,30.5,y*2.3); sur(.55,35,y*2); sur(.6,40.2,y*1.2); kos("d1",[1.35,30.6,y*3.6],[u,36.6,y*3]); kos("d2",[0,35,-y*7],[1.1,36.5,-y*5.4],[u,40,-y*1.8]); kos("as",[0,24,y*12],[u,38,y*9]); kos("o1",[0,25,-y*12],[u,39,-y*9]); kaleci([0,L-4,0],[1,L-3,0],[u,L-3,y*.3]); sut(KV(),{v:24}); }
    else if (id==="kalecigec"){ const z = r(-4,4), y = Math.sign(z||1); bas("as",16,z+y*7,1,-.1); sur(.6,20.5,z+y*6); kos("sh",[0,23,z],[.6,28,z]); pas("sh",37,z*.6,{g:[1,0]}); sur(.5,41,z*.5); const a = u; sur(.75,45.4,y*3.7); sur(.35,47.6,y*4.3); golge("d1","sh",-2.5,-y*.7); kos("d2",[0,30,-y*6],[u-.3,46,y*.6],[u+.4,49.6,y*1.3]); kaleci([0,L-4,0],[1.1,L-5,0],[a,L-9.2,z*.5]); E.push({t:a+.12,w:"gk",k:"ucus",z:y*2.2,x:L-9,y:.45,d:.5,al:1}); s.gkyok = 1; sut("pas",{v:15,to: kind==="goal"?[L+.12,.13,y*r(.6,1.8)]:[L+3,.3,-y*r(.1,.5)+y*(GW+1)]}); }
    else if (id==="plase"||id==="capraz"){ const y = yz(), ic = id==="plase"; bas("as",26,-y*3,1,y*.3); sur(.45,28.4,-y*2); kos("sh",[0,27,y*16],[.45,30,y*16]); pas("sh",ic?35:36.4,ic?y*14.6:y*13.5,{v:18,g:[1,-.1*y]}); if (ic) sur(.85,38.2,y*8.6); else { sur(.6,42.2,y*11); } kos("d1",[0,34,y*13],[1.1,38.6,y*13],[u,ic?40.6:42.8,ic?y*7.6:y*8.8]); kos("d2",[0,37,y*3],[u,43,y*3.4]); kos("o1",[0,31,-y*7],[u,42.2,-y*5]); kaleci([0,L-1.2,y*.8],[u,L-1.3,y*1.6]); sut(ic?"vur3":"vur1",{v:ic?19.5:27,hava:ic,egri:ic?y*r(1.3,2.2):0,tz:ic||q3()<.6?-y:y,y:ic?r(1.1,2.1):undefined}); if (ic) s.kl = ["arka"]; }
    else if (id==="balik"){ const y = yz(); bas("as",36,y*22,1,-.05); sur(.95,44,y*19.5); const X = r(45.8,47), Z = -y*r(.4,1.6); kos("sh",[0,36,-y*4.6],[1.2,40,-y*3.2]); pas("sh",X,Z,{tek:1,hava:1,y:1.94,D:.98}); kos("d1",[0,37,-y*3],[u,X+.6,Z+y*1.1]); kos("d2",[0,39,y*18],[1,43.6,y*17.6]); kos("o1",[0,37,y*6],[u,44,y*5]); kaleci([0,L-.8,y*1.8],[u,L-.9,-y*.2]); sut("kafa2",{v:18,y:r(.2,1.5)}); }
    // ---- gol olmayan akış anları (90 dakika modu) ve kartlar ----
    else if (id==="ortakes"){ const y = yz(); bas("sh",31,y*24,1,0); sur(1.1,41.5,y*26.5); pas("d1",45.5,y*1,{tek:1,hava:1,y:2.1,D:1.25}); kos("o1",[0,34,-y*3],[u,44.2,y*.4]); kos("d1",[0,39,y*1],[1.6,43.6,y*.8]); kos("d2",[0,36,y*22],[1.1,40.8,y*24.4]); kaleci([0,L-1,y*1],[u,L-1.2,y*.5]); E.push({t:u+.05,w:"o1",k:"kafa",bos:1}); s.ts = u; vurus("kafa",[30,.13,-y*9],1.25,{hava:1}); s.te = u; s.biter = .5; }
    else if (id==="korneral"){ const y = yz(); bas("sh",33,y*12,1,-.2); sur(.9,39.6,y*9); kos("d1",[0,46,y*3.2],[.9,42.8,y*7.2]); s.ts = u; vurus("vur3",[43.2,.5,y*7.2],.17); E.push({t:u-.1,w:"d1",k:"kay",d:1.1}); B.push({t0:u,t1:u+.95,tip:"uc",a:[43.2,.5,y*7.2],b:[L+3,.5,y*13],hava:1,egri:0}); u += .95; s.te = u; s.biter = .7; kaleci([0,L-1.2,y*1],[u,L-1.2,y*2]); }
    else if (id==="ofsayt"){ const z = r(-8,8); bas("as",14,z,1,0); sur(.7,18,z); kos("sh",[0,28,-z*.5],[.7,33.5,-z*.5]); pas("sh",43,-z*.4,{g:[1,0],v:17}); kos("d1",[0,27.5,-z*.5+3],[1,28.5,-z*.5+3],[2.5,33,-z*.4+2]); s.ts = .7; s.te = u+.15; s.biter = 1.7; s.bayrak = 1; kaleci([0,L-4,0],[u,L-6,0]); }
    else if (id==="calimat"){ const y = yz(); bas("sh",12,y*14,1,0); sur(1.0,20,y*14.5); E.push({t:u-.25,w:"sh",k:"feyk",mir:y>0}); sur(.65,25,y*17.5); sur(.5,28.4,y*18); kos("d1",[0,26.5,y*15.6],[1.05,21.6,y*14.3],[1.65,19.4,y*13.5]); E.push({t:1.05,w:"d1",k:"kay",d:1.2}); kos("d2",[0,33,y*15],[1.9,30,y*17.4],[2.3,29.2,y*18]); s.ts = u; E.push({t:u-.15,w:"d2",k:"stop",y:.1}); s.te = u+.1; s.biter = .5; s.kapan = "d2"; }
    else if (id==="faul"||id==="kart"||id==="sakat"){ // sh: faul yapılan, d1: yapan
      const y = yz(), X = r(-12,22); bas("sh",X,y*r(3,14),1,-.1*y); const z0 = top[2]; sur(.95,X+6.5,z0-y*.6); const a = [X+6.5,z0-y*.6]; kos("d1",[0,X+9,z0+y*6.2],[.7,a[0]+.9,a[1]+y*2],[1.05,a[0]+.25,a[1]+y*.45]); E.push({t:.62,w:"d1",k:"kay",d:1.45}); E.push({t:.98,w:"sh",k:"dus",tut:id==="sakat"?24:null}); B.push({t0:u,t1:u+1.1,tip:"uc",a:top.slice(),b:[a[0]+5,.13,a[1]-y*4],hava:0,egri:0}); u += 1.1; s.ts = .98; s.te = id==="faul" ? 2.3 : 2.1; s.biter = id==="faul"?.6:id==="sakat"?1.6:2.1; s.hakem = id==="kart"; s.yer = a; s.kl = ["faul"]; }
    if (!s.te){ s.ts = u; s.te = u; }
    for (const w in P) P[w].sort((a,b)=>a[0]-b[0]); E.sort((a,b)=>a.t-b.t);
    return s;
  }
  const akis = tx => { tx = String(tx||"").toLocaleLowerCase("tr"); return Object.keys(AKIS).find(k=>AKIS[k].test(tx)); };
  return {sec, kur, akis, liste:Object.keys(KITAP), KITAP};
})();
