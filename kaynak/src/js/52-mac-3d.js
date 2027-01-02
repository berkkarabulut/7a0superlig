// ---------- 3D maç: sahada koşan oyuncular, top, tribün; gol, kurtarış, direk, aut, kart ve penaltılar canlandırılır ----------
// Maçın sonucunu DEĞİŞTİRMEZ: motorun (09) ürettiği olayları oynatır, zarına dokunmaz (kendi rastgeleliği var: q3).
// Hareket kayıtları 52a, topçu tipleri 52b, pozisyon kitabı 52c. three.js sadece maç açılınca yüklenir. WebGL yoksa, dosya inmezse ya da eski mod seçiliyse eski ekran aynen çalışır.
// İzleme modu: ozet (önemli anlar), tam (90 dakika, oyun hiç kesilmeden akar), eski (3D yok)
const M3_MOD = () => { const m = store.get("macizle", null); return m==="ozet"||m==="tam"||m==="eski" ? m : store.get("mac3d", true)===false ? "eski" : "ozet"; };
const M3_MODYAZ = m => { store.set("macizle", m); store.set("mac3d", m!=="eski"); };
const M3_ACIK = () => M3_MOD()!=="eski";
const M3_MODLAR = () => [["ozet",I3("3D özet","3D highlights","Resumen 3D"),I3("Önemli anlar, yaklaşık 1,5 dakika","Key moments, about 1.5 minutes","Momentos clave, 1,5 minutos")],["tam",I3("90 dakika","Full 90 minutes","90 minutos"),I3("Maçın tamamı, yaklaşık 8 dakika, 4 kata kadar hızlanır","The whole match, about 8 minutes, up to 4x speed","Todo el partido, unos 8 minutos, hasta 4x")],["eski",I3("Eski mod","Classic mode","Modo clásico"),I3("3D yok, yazılı anlatım ve diziliş","No 3D, text and line-ups","Sin 3D, texto y alineaciones")]];
// seçim: maç sürüyorsa hemen uygulanır, değilse sıradaki maç için kaydedilir
const M3_SEC = m => { if (M3.macta()) m==="eski" ? M3.kapat() : M3.on ? M3.mod(m) : M3.ac(m); else M3_MODYAZ(m); };
const M3_MODHTML = tik => `<div class="izle">${M3_MODLAR().map(([k,a,b])=>`<button type="button" class="izle-b ${M3_MOD()===k?"on":""}" aria-pressed="${M3_MOD()===k}" onclick="M3_SEC('${k}');${tik}"><b>${esc(a)}</b><small>${esc(b)}</small></button>`).join("")}<p class="izle-a">${esc((M3_MODLAR().find(x=>x[0]===M3_MOD())||["","",""])[2])}</p></div>`;
// görüntü ayarları: kamera (tv: hep aynı kenardan, taktik: tepeden geniş, sinema: açı değiştirir), isimler, radar
const M3_KAMLAR = ["tv","taktik","sinema"], M3_ISIMLER = ["yakin","hepsi","yok"];
const M3_AYAR = k => { const v = store.get("m3g_"+k, null); return k==="kam" ? (M3_KAMLAR.includes(v)?v:"tv") : k==="isim" ? (M3_ISIMLER.includes(v)?v:"yakin") : v!==false; };
const M3 = (() => {
  const SRC = ["uc-boyut/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"];
  const L = 52.5, W = 34, GW = 3.66, GH = 2.44, R0 = .125;            // yarı boy, yarı en, yarı kale, kale yüksekliği, top yarıçapı (metre)
  let T, rd, scene, cam, sun, ball, led, crowdU, O, hash, nets = [], P = [[],[]], HK = [], ort = {}, box = null, hud = {}, raf = 0, last = 0, live = false, io = null, seen = true;
  let V = 0, hold = false, poss = {side:0, own:null, next:0}, fly = null, hl = null, kur = null, rp = null, camM = {mode:"tv", cut:true, p:null, l:null, fov:30}, slow = 0, frames = 0, quality = 3, seed = 1;
  let agir = 0, vt = 1, hiz = 1, bekle = [], son = [], sonKam = "", kartM = null, devam = null, TAM = false;
  const kurCoz = () => { const k = kur; kur = null; if (k) k.coz(); }; // yerleşme yarıda kesilirse bekleyen maç kilitlenmesin
  const q3 = () => { seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; };
  const clamp = (x,a,b) => Math.max(a, Math.min(b, x)), mix = (a,b,t) => a+(b-a)*t, ease = t => t*t*(3-2*t), now = () => performance.now()/1000, hyp = Math.hypot;
  const HEP = () => [...P[0],...P[1]];

  // sonuç saklanır: her çağrıda yeni çizim bağlamı açılırsa tarayıcı 16'ncıda en eskisini (maçı) kapatır, görüntü donar
  let GL = null, YAZ = false, FPS = 0, atla = 0, ort1 = 0, dusTop = 0, iyi = 0, KAM = "tv", ISIM = "yakin", RAD = true, RNK = [["#ffb703","#1a0b2b"],["#e30a17","#fff"]], halka = null, topM = null, ppm = 20, altT = 0, ust = null, uc = null, radT = 0;
  function webgl(){ if (GL!=null) return GL; try { const c = document.createElement("canvas"), g = window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")); GL = !!g;
      if (g && g.getExtension){ const e = g.getExtension("WEBGL_debug_renderer_info"); YAZ = /swiftshader|llvmpipe|software|basic render/i.test(String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : "")); const k = g.getExtension("WEBGL_lose_context"); if (k) k.loseContext(); } } catch(e){ GL = false; } return GL; }
  let LIB = null; const lib = () => LIB || (LIB = lib0().catch(e => { LIB = null; throw e; }));
  async function lib0(){
    if (window.THREE) return window.THREE;
    for (const s of (IS_WEB ? SRC : [...SRC].reverse())){ if (location.protocol==="file:" && !/^http/.test(s)) continue; try { await loadScript(s); if (window.THREE) return window.THREE; } catch(e){} }
    throw new Error("3d yok");
  }
  const cv = (w,h,f) => { const c = document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, rd.capabilities.getMaxAnisotropy()); return t; };

  // ---- sahne ----
  function grass(){
    return cv(2048, 1400, (c,w,h) => {
      const M = 6, sx = w/(2*(L+M)), sy = h/(2*(W+M)), X = x => (x+L+M)*sx, Y = z => (z+W+M)*sy;
      for (let i=0;i<20;i++){ c.fillStyle = i%2 ? "#2c5c25" : "#234c1d"; c.fillRect(i*w/20, 0, w/20+1, h); }
      const im = c.getImageData(0,0,w,h), d = im.data; for (let i=0;i<d.length;i+=4){ const n = (q3()-.5)*22; d[i]+=n*.7; d[i+1]+=n; d[i+2]+=n*.5; } c.putImageData(im,0,0);
      for (let i=0;i<26;i++){ const x=X((q3()-.5)*100), y=Y((q3()-.5)*60), g=c.createRadialGradient(x,y,0,x,y,70); g.addColorStop(0,"#5d6b2a22"); g.addColorStop(1,"#5d6b2a00"); c.fillStyle=g; c.fillRect(x-70,y-70,140,140); }
      c.strokeStyle = "#f3f7f0e8"; c.lineWidth = .13*sx; c.fillStyle = "#f3f7f0e8";
      const R = (x0,z0,x1,z1) => c.strokeRect(X(x0),Y(z0),(x1-x0)*sx,(z1-z0)*sy), A = (x,z,r,a,b) => { c.beginPath(); c.ellipse(X(x),Y(z),r*sx,r*sy,0,a,b); c.stroke(); }, D = (x,z) => { c.beginPath(); c.ellipse(X(x),Y(z),.11*sx,.11*sy,0,0,7); c.fill(); };
      R(-L,-W,L,W); c.beginPath(); c.moveTo(X(0),Y(-W)); c.lineTo(X(0),Y(W)); c.stroke(); A(0,0,9.15,0,7); D(0,0);
      for (const s of [-1,1]){ const a = s<0 ? -L : L-16.5, b = s<0 ? -L : L-5.5; R(a,-20.16,a+16.5,20.16); R(b,-9.16,b+5.5,9.16); D(s*(L-11),0); const k = .925; s<0 ? A(-L+11,0,9.15,-k,k) : A(L-11,0,9.15,Math.PI-k,Math.PI+k); }
      for (const [x,z,a] of [[-L,-W,0],[L,-W,Math.PI/2],[L,W,Math.PI],[-L,W,-Math.PI/2]]) A(x,z,1,a,a+Math.PI/2);
    });
  }
  // yakın planda da çim dokusu görünsün: küçük desen sahaya defalarca döşenir
  function grassMat(){
    const det = cv(256,256,(c,w)=>{ c.fillStyle="#808080"; c.fillRect(0,0,w,w); for (let i=0;i<9000;i++){ const x=q3()*w, y=q3()*w, l=3+q3()*6, v=90+q3()*90|0; c.strokeStyle=`rgba(${v},${v+14},${v-6},.55)`; c.lineWidth=.9; for (const ox of [0,w,-w]) { c.beginPath(); c.moveTo(x+ox,y); c.lineTo(x+ox+(q3()-.5)*3,y-l); c.stroke(); } } }); det.encoding = T.LinearEncoding; det.wrapS = det.wrapT = T.RepeatWrapping;
    const m = new T.MeshStandardMaterial({map:grass(), roughness:1}); m.onBeforeCompile = s => { s.uniforms.uD = {value:det}; s.fragmentShader = "uniform sampler2D uD;\n"+s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\nfloat gd = texture2D(uD, vUv*vec2(75.,52.)).g*.65+texture2D(uD, vUv*vec2(19.,13.)).g*.35; diffuseColor.rgb *= .5+gd;"); }; return m;
  }
  // ekran kartı bağlantısı koptuysa eski sahneyi bırak, baştan kurulsun
  function olu(){ if (!rd || !rd.getContext().isContextLost()) return; try { rd.dispose(); } catch(e){} rd = null; nets = []; ort = {}; stands.g = null; stands.im = null; led = null; P = [[],[]]; HK = []; K3 = null; hl = null; fly = null; halka = null; kartM = null; for (const k of ["v"]) topHL[k] = null; }
  function build(){
    T = window.THREE;
    rd = new T.WebGLRenderer({antialias:!YAZ, powerPreference:"high-performance"}); quality = YAZ ? 0 : 3;
    rd.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); if (live){ api.stop(); const b = $("m3ac"); if (b && devam) b.hidden = false; if (api.degis) api.degis(); } });
    { const c = rd.domElement; c.addEventListener("webglcontextrestored", () => setTimeout(()=>{ if (rd && rd.domElement===c && devam && !live && M3_ACIK()) api.ac(M3_MOD()); },300)); } // ekran kartı bağlantıyı keserse donmuş resim kalmasın, maç yazılı sürsün
    rd.outputEncoding = T.sRGBEncoding; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = .92;
    rd.shadowMap.enabled = !YAZ; rd.shadowMap.type = T.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false;
    scene = new T.Scene(); scene.background = new T.Color("#070b18"); scene.fog = new T.Fog("#070b18", 110, 240); O = M3_OYUNCU(T, scene, cv); hash = O.hash;
    cam = new T.PerspectiveCamera(30, 16/9, .3, 400);
    ort.hemi = new T.HemisphereLight("#dfe6f5", "#2a3330", .55); scene.add(ort.hemi);
    sun = new T.DirectionalLight("#fff4e0", 2.3); sun.castShadow = !YAZ; sun.shadow.mapSize.set(...(Math.min(innerWidth,innerHeight)<700 ? [1024,1024] : [1536,1536])); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, {left:-34, right:34, top:28, bottom:-28, near:5, far:110}); scene.add(sun, sun.target);
    const rim = new T.DirectionalLight("#9fb8ff", .55); rim.position.set(-30,35,-60); scene.add(rim); ort.rim = rim;
    const g = new T.Mesh(new T.PlaneGeometry(2*(L+6), 2*(W+6)), ort.cim = grassMat()); g.rotation.x = -Math.PI/2; g.receiveShadow = true; scene.add(g);
    const out = new T.Mesh(new T.PlaneGeometry(260,200), new T.MeshBasicMaterial({color:"#0a0e12"})); out.rotation.x = -Math.PI/2; out.position.y = -.03; scene.add(out);
    // kaleler
    const post = new T.MeshStandardMaterial({color:"#ffffff", roughness:.35});
    const netT = cv(256,256,(c,w)=>{ c.clearRect(0,0,w,w); c.strokeStyle="#ffffff"; c.lineWidth=7; for(let i=0;i<=8;i++){ const k=i*w/8; c.beginPath(); c.moveTo(k,0); c.lineTo(k,w); c.moveTo(0,k); c.lineTo(w,k); c.stroke(); } }); netT.wrapS = netT.wrapT = T.RepeatWrapping;
    for (const s of [-1,1]){
      const G = new T.Group(); G.position.x = s*L;
      const cyl = (len) => new T.Mesh(new T.CylinderGeometry(.06,.06,len,10), post);
      for (const z of [-GW,GW]){ const a = cyl(GH); a.position.set(0,GH/2,z); a.castShadow = true; G.add(a); const b = cyl(Math.hypot(1.2,GH)); b.position.set(s*1.5,GH/2,z); b.rotation.z = s*.46; b.scale.set(.5,1,.5); G.add(b); }
      const bar = cyl(2*GW+.12); bar.rotation.x = Math.PI/2; bar.position.y = GH; bar.castShadow = true; G.add(bar);
      const nm = (rx,ry) => { const t = netT.clone(); t.needsUpdate = true; t.repeat.set(rx,ry); return new T.MeshBasicMaterial({map:t, transparent:true, side:T.DoubleSide, depthWrite:false, opacity:.8}); };
      const back = new T.Mesh(new T.PlaneGeometry(2*GW, GH+.1, 22, 9), nm(7,2.4)); back.rotation.y = Math.PI/2; back.position.set(s*2.05, GH/2, 0); back.userData.o = back.geometry.attributes.position.array.slice(); back.userData.s = s; G.add(back); nets.push(back);
      const top = new T.Mesh(new T.PlaneGeometry(2.05, 2*GW), nm(2,7)); top.rotation.x = -Math.PI/2; top.position.set(s*1.02, GH, 0); G.add(top);
      for (const z of [-GW,GW]){ const sd = new T.Mesh(new T.PlaneGeometry(2.05,GH), nm(2,2.4)); sd.position.set(s*1.02,GH/2,z); G.add(sd); }
      scene.add(G);
    }
    for (const x of [-L,L]) for (const z of [-W,W]){ const f = new T.Mesh(new T.CylinderGeometry(.025,.025,1.5,6), post); f.position.set(x,.75,z); scene.add(f); const fl = new T.Mesh(new T.PlaneGeometry(.45,.3), new T.MeshStandardMaterial({color:"#e30a17", side:T.DoubleSide})); fl.position.set(x+.23,1.35,z); scene.add(fl); }
    // reklam panoları (sadece kendi adımız)
    led = cv(2048,128,(c,w,h)=>{ c.fillStyle="#12051f"; c.fillRect(0,0,w,h); c.font="800 84px 'Barlow Condensed','Arial Narrow',sans-serif"; c.textBaseline="middle"; const s=["SÜPER LİG 7-0","7A0SUPERLIG.COM","EFSANE 11'İNİ KUR","7 MAÇ 7 GALİBİYET"]; s.forEach((t,i)=>{ c.fillStyle=i%2?"#e30a17":"#12051f"; c.fillRect(i*w/4,0,w/4,h); c.fillStyle=i%2?"#fff":"#ffb703"; c.textAlign="center"; c.fillText(t,(i+.5)*w/4,h/2+4,w/4-30); }); });
    led.wrapS = T.RepeatWrapping;
    const pano = (len,x,z,ry) => { const t = led.clone(); t.needsUpdate = true; t.repeat.set(len/36,1); const m = new T.Mesh(new T.PlaneGeometry(len,1), new T.MeshBasicMaterial({map:t, toneMapped:false, color:"#d8d8d8"})); m.position.set(x,.52,z); m.rotation.y = ry; scene.add(m); (led.user = led.user||[]).push(t); };
    pano(108,0,-W-4.4,0); pano(64,-L-5.4,0,Math.PI/2); pano(64,L+5.4,0,-Math.PI/2);
    stands();
    ort.gok = new T.Mesh(new T.CylinderGeometry(150,150,120,40,1,true), new T.MeshBasicMaterial({side:T.BackSide, fog:false})); ort.gok.position.y = 52; scene.add(ort.gok);
    // ışık direkleri
    const glow = cv(128,128,(c,w)=>{ const r=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); r.addColorStop(0,"#ffffff"); r.addColorStop(.18,"#e8f0ffcc"); r.addColorStop(1,"#a8c4ff00"); c.fillStyle=r; c.fillRect(0,0,w,w); });
    for (const x of [-46,-16,16,46]){ const s = new T.Sprite(new T.SpriteMaterial({map:glow, blending:T.AdditiveBlending, depthWrite:false, fog:false, opacity:.85})); s.position.set(x,26.5,-64); s.scale.set(15,8,1); scene.add(s); (ort.isik = ort.isik||[]).push(s); }
    // top
    const bt = cv(512,256,(c,w,h)=>{ c.fillStyle="#fbfbfb"; c.fillRect(0,0,w,h); c.fillStyle="#17181c"; for (let r=0;r<4;r++) for (let i=0;i<6;i++){ const x=(i+(r%2)*.5)*w/6+20, y=(r+.5)*h/4; c.beginPath(); for(let k=0;k<5;k++){ const a=k*1.2566-1.57; c.lineTo(x+Math.cos(a)*19, y+Math.sin(a)*17); } c.fill(); } });
    ball = new T.Object3D(); topM = new T.Mesh(new T.SphereGeometry(R0,22,16), new T.MeshStandardMaterial({map:bt, roughness:.4})); topM.castShadow = true; scene.add(topM);
    halka = new T.Mesh(new T.RingGeometry(.56,.74,40), new T.MeshBasicMaterial({color:"#fff", transparent:true, opacity:.85, depthWrite:false, toneMapped:false})); halka.rotation.x = -Math.PI/2; halka.position.y = .025; halka.visible = false; scene.add(halka); { const k = new T.Mesh(new T.RingGeometry(.74,.8,40), new T.MeshBasicMaterial({color:"#fff", transparent:true, opacity:.8, depthWrite:false, toneMapped:false})); halka.add(k); halka.k = k; }
  }
  function stands(){
    const col = new T.MeshStandardMaterial({color:"#171b29", roughness:1}), per = [];
    const slope = (len, x, z, ry) => { const G = new T.Group(); (stands.g = stands.g||[]).push(G); G.position.set(x,0,z); G.rotation.y = ry;
      for (let r=0;r<15;r++){ const m = new T.Mesh(new T.BoxGeometry(len,.95,1.25), col); m.position.set(0, 1.2+r*.82, -r*1.2); G.add(m); for (let i=0;i<len/.6;i++) if (q3()<.94) per.push([G, (i+.5)*.6-len/2+(q3()-.5)*.2, 1.68+r*.82, -r*1.2]); }
      const wall = new T.Mesh(new T.BoxGeometry(len,1.6,.3), new T.MeshStandardMaterial({color:"#11131c"})); wall.position.set(0,.8,.9); G.add(wall);
      const roof = new T.Mesh(new T.BoxGeometry(len+4,.5,17), new T.MeshStandardMaterial({color:"#141826"})); roof.position.set(0,20.5,-12); roof.rotation.x = -.08; G.add(roof);
      const back = new T.Mesh(new T.BoxGeometry(len+4,22,.6), new T.MeshStandardMaterial({color:"#0c0f1a"})); back.position.set(0,10,-19.5); G.add(back);
      const strip = new T.Mesh(new T.BoxGeometry(len,.25,.4), new T.MeshBasicMaterial({color:"#dfe9ff", fog:false})); strip.position.set(0,20,-3.8); G.add(strip);
      scene.add(G); G.updateMatrixWorld(true); };
    slope(112, 0, -W-8, 0); slope(66, -L-9, 0, Math.PI/2); slope(66, L+9, 0, -Math.PI/2); const farN = per.length; slope(112, 0, W+8, Math.PI); stands.farN = farN;
    // seyirci: tek çizim çağrısı, golde zıplar
    const body = new T.BoxGeometry(.46,.62,.3), head = new T.IcosahedronGeometry(.16,0); head.translate(0,.48,0);
    const geo = merge([[body, "#ffffff"],[head, "#d9a98a"]]);
    crowdU = {value:0}; const tm = {value:0}; crowdU.t = tm;
    const mat = new T.MeshLambertMaterial({vertexColors:true});
    mat.onBeforeCompile = s => { s.uniforms.uJ = crowdU; s.uniforms.uT = tm; s.vertexShader = "uniform float uJ;uniform float uT;\n"+s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat sd=instanceMatrix[3][0]*1.7+instanceMatrix[3][2]*2.3; transformed.y+=abs(sin(uT*(5.+fract(sd)*3.)+sd))*(.05+uJ*.5);"); };
    const im = new T.InstancedMesh(geo, mat, per.length), m = new T.Matrix4(), l = new T.Matrix4();
    per.forEach(([G,x,y,z],i)=>{ l.makeTranslation(x,y,z); m.multiplyMatrices(G.matrixWorld,l); im.setMatrixAt(i,m); im.setColorAt(i,new T.Color("#888")); }); im.frustumCulled = false; scene.add(im); stands.im = im; stands.all = per.length;
  }
  function crowdColors(a, b){
    const im = stands.im, n = stands.all, k = new T.Color(), nt = ["#e8e8ee","#2b2f3d","#5b6273","#8d2b2b","#2d4a7a","#c9c2b0"];
    for (let i=0;i<n;i++){ const r = q3(); k.set(r<.42 ? a[0] : r<.56 ? a[1] : r<.7 ? b[0] : r<.74 ? b[1] : nt[Math.floor(q3()*nt.length)]); k.multiplyScalar(.3+q3()*.4); im.setColorAt(i,k); } im.instanceColor.needsUpdate = true;
  }

  function merge(parts){ const pos=[], nor=[], col=[], c = new T.Color(); for (const [g0,color] of parts){ const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; c.set(color).convertSRGBToLinear(); for (let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); col.push(c.r,c.g,c.b); } } const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(pos,3)); G.setAttribute("normal", new T.Float32BufferAttribute(nor,3)); G.setAttribute("color", new T.Float32BufferAttribute(col,3)); return G; }
  // ---- hava ve saat: gündüz, akşamüstü, gece, yağmur ----
  const ORT = {
    gece:  {gok:["#050814","#0c1530","#1b2444"], sis:"#070b18", hemi:.62, hc:"#dfe6f5", gun:2.3, gc:"#fff4e0", rim:.6, isik:1, poz:[16,46,26], exp:.95, sehir:1},
    gunduz:{gok:["#3f7fc4","#86b7e2","#b4d4ee"], sis:"#a6c6e0", hemi:.95, hc:"#e4f0ff", gun:3.1, gc:"#fff3da", rim:.25, isik:0, poz:[-24,44,18], exp:.64, sehir:0},
    aksam: {gok:["#2b3566","#b0658a","#ffb066"], sis:"#8a6a80", hemi:.7, hc:"#ffdcd0", gun:2.7, gc:"#ffc48a", rim:.5, isik:.55, poz:[34,26,20], exp:.78, sehir:.5},
    yagmur:{gok:["#0a0e18","#1a2233","#2c3646"], sis:"#141b28", hemi:.72, hc:"#cfdcf0", gun:1.7, gc:"#eaf1ff", rim:.45, isik:1, poz:[10,48,22], exp:.95, sehir:.6}
  };
  function ortam(k){
    const o = ORT[k]; ort.k = k; ort.o = o; scene.background.set(o.sis); scene.fog.color.set(o.sis); ort.hemi.intensity = o.hemi; ort.hemi.color.set(o.hc); sun.intensity = o.gun; sun.color.set(o.gc); ort.rim.intensity = o.rim; rd.toneMappingExposure = o.exp;
    for (const s of ort.isik){ s.visible = o.isik>0; s.material.opacity = .85*o.isik; }
    if (ort.gok.material.map) ort.gok.material.map.dispose();
    ort.gok.material.map = cv(1024,512,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h*.62); o.gok.forEach((r,i)=>q.addColorStop(i/2,r)); c.fillStyle=q; c.fillRect(0,0,w,h);
      if (k==="gunduz"||k==="aksam") for (let i=0;i<46;i++){ const x=q3()*w, y=h*(.12+q3()*.38), r=18+q3()*46, g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,k==="aksam"?"#ffe0c84a":"#ffffff66"); g.addColorStop(1,"#ffffff00"); c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); }
      if (o.sehir) for (let i=0;i<420*o.sehir;i++){ c.fillStyle=["#ffd89a66","#cfe0ff55","#ffb07a55"][i%3]; c.fillRect(q3()*w, h*.56+q3()*h*.05, 1.5, 1.5); } }); ort.gok.material.needsUpdate = true;
    ort.cim.roughness = k==="yagmur" ? .9 : 1; ort.cim.color.set(k==="yagmur" ? "#c9d4cf" : "#ffffff");
    if (k==="yagmur" && !ort.yag){ const a = []; for (let i=0;i<1500;i++){ const x=(q3()-.5)*70, y=q3()*24, z=(q3()-.5)*56; for (const d of [0,24]) a.push(x,y+d,z, x+.05,y+d-.55,z); } const g = new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(a,3)); ort.yag = new T.LineSegments(g, new T.LineBasicMaterial({color:"#bcd0ea", transparent:true, opacity:.42, depthWrite:false, fog:false})); ort.yag.frustumCulled = false; scene.add(ort.yag); }
    if (ort.yag) ort.yag.visible = k==="yagmur";
  }

  // ---- kadro ----
  function kits(o){
    const op = kitC(o.t.team); let me = S.mode==="real" ? kitC((findTeam(S.realId)||{}).team) : ["#ffb703","#1a0b2b"];
    if (renkYakin(me[0], op[0])) me = S.mode==="real" && !renkYakin(me[1], op[0]) ? [me[1], me[0]] : renkYakin("#f4f4f6", op[0]) ? ["#1a0b2b","#ffb703"] : ["#f4f4f6","#e30a17"];
    return [me, op];
  }
  const ESKI = s => { const y = parseInt(s,10); return y>0 && y<1997; };
  function kitObj(c, p, gk, side, des){ const lum = x => inkOn(x)==="#fff", tp = O.tip(p.n, p.no, gk, ESKI(p.season)); let a = gk ? (side ? ["#2fb7c9","#e8e04a"] : ["#39b54a","#8f5bff"])[hash(c[0])%2] : c[0]; const b = gk ? "#101418" : c[1]; if (gk) des = 0;
    const koyu = lum(a) ? a : b, sr = gk ? "#101418" : des ? (lum(a)||lum(b) ? koyu : b) : c[1];
    return {ad:p.n, tip:tp, t:tp.ten, h:tp.sac, a, b, desen:des, kol:des===4||des===6||!des ? a : a, yaka:b, s:sr, ss: renkYakin(sr,a)?b:a, o: gk ? a : a, ob:b, cb:hash(c[0])%2, eski:ESKI(p.season), kaptan:p.kaptan, g: gk ? "#f4f4f4" : null,
      n: lum(a) ? (renkYakin(a,b)||!lum(b) ? b==="#111111"?"#fff":b : "#fff") : (lum(b) ? b : "#14161c"), nz: des===1||des===2||des===3||des===6 ? a : null}; }
  function squads(M, TT, o){
    const c = kits(o), mine = TT.xi.map((s,k)=>({p:slotPlayer(M,TT,k), l:(s.x-50)/100, d:clamp((93-s.y)/86,0,1), gk:s.pos==="GK"})).filter(x=>x.p);
    const LD = {GK:0, DF:.2, MF:.5, FW:.84}, gone = new Set(M.ev.slice(0,M._shown??0).filter(e=>e.side===1&&e.type==="red"&&e.p).map(e=>e.p.n)), op = oppXI(o).filter(z=>!gone.has(z.p.n)).map(z=>({p:{...z.p, season:z.p.season||o.t.season}, l:(z.x-50)/100, d:LD[z.p.pos]??.5, gk:z.p.pos==="GK"}));
    const mt = S.mode==="real" ? (findTeam(S.realId)||{}).team : null, des = [mt && c[0][0]===kitC(mt)[0] ? O.desen(mt) : 0, O.desen(o.t.team)];
    return {c, s:[mine, op], des};
  }
  function setSquads(M, TT, o, first){
    const q = squads(M,TT,o); RNK = renkSec(q.c); if (halka) halka.s = null;
    for (const side of [0,1]){
      const old = P[side], kp = first ? (q.s[side].filter(x=>!x.gk).sort((a,b)=>b.p.r-a.p.r)[0]||{}).p : null;
      P[side] = q.s[side].map((x,i)=>{ const key = x.p.n+"|"+q.c[side].join()+x.gk; let e = old.find(z=>z.key2===key); if (e){ old.splice(old.indexOf(e),1); Object.assign(e,{l:x.l,d:x.d}); return e; }
        const no = x.gk ? 1 : i+1, k = kitObj(q.c[side],{n:x.p.n, season:x.p.season, no, kaptan:x.p===kp},x.gk,side,q.des[side]); return {key2:key, gr:k.a, n:x.p.n, side, l:x.l, d:x.d, gk:x.gk, x:side?8:-8, z:W+2, vx:0, vz:0, dir:0, ph:q3()*6, faz:q3(), sp:0, act:null, pace:.9+q3()*.2, ...O.man(k, no, sur(x.p.n))}; });
      old.forEach(O.kill);
    }
    if (first){
      HK.forEach(O.kill); HK = [0,1,2].map(i=>{ const t = O.tip("hakem"+Math.floor(q3()*900)+i, null, false, false); t.boy = 180; t.bant = false; const a = ["#15171c","#f2e04a","#19c3c9","#ff6fae"].find(x=>!renkYakin(q.c[0][0],x)&&!renkYakin(q.c[1][0],x)&&!(q.des[0]&&renkYakin(q.c[0][1],x))&&!(q.des[1]&&renkYakin(q.c[1][1],x)))||"#15171c"; return {hk:1, yan:i, n:"", x:i===1?10:i===2?-10:0, z:i===1?-W-1.2:i===2?W+1.2:5, vx:0, vz:0, dir:i===2?Math.PI:0, ph:i*2, faz:0, sp:0, act:null, pace:1, gk:0, d:.5, l:0, ...O.man({ad:"h"+i, tip:t, t:t.ten, h:t.sac, a, b:"#f4f4f4", desen:0, kol:a, yaka:"#f4f4f4", s:"#15171c", ss:"#15171c", o:"#15171c", ob:"#15171c", g:null, n:"#fff"}, null)}; });
      for (const i of [1,2]){ const f = new T.Group(), s = new T.Mesh(new T.CylinderGeometry(.01,.01,.55,5), new T.MeshStandardMaterial({color:"#222"})), b = new T.Mesh(new T.PlaneGeometry(.34,.28), new T.MeshStandardMaterial({color:"#ff5a1f", side:T.DoubleSide, emissive:"#7a2200"})); b.position.set(.17,-.16,0); f.add(s,b); f.position.set(0,-.5,.02); HK[i].b[6].add(f); }
      kartM = new T.Mesh(new T.PlaneGeometry(.11,.15), new T.MeshBasicMaterial({color:"#ffd400", side:T.DoubleSide, toneMapped:false})); kartM.position.set(0,-.36,.03); kartM.visible = false; HK[0].b[6].add(kartM);
      crowdColors(q.c[0], q.c[1]); for (const p of HEP()){ const b = basla(p); p.x = b[0]; p.z = b[1]; p.dir = p.side ? -Math.PI/2 : Math.PI/2; } kickoff(q3()<.5?0:1); }
    else if (poss.own && !HEP().includes(poss.own)) poss.own = P[poss.side].find(p=>!p.gk) || null;
  }
  // takım bloğu topla birlikte kayar
  function home(p, bx, bz){
    const m = p.side ? -1 : 1, x = bx*m, z = bz*m; let X, Z;
    if (p.gk){ X = -L+1.6+clamp((x+34)*.13,0,10); Z = clamp(z*.12,-3,3); }
    else { X = -42+p.d*62+clamp(x*.42,-13,21); Z = p.l*62*(.86)+z*.22; X = Math.min(X, 47); }
    return [X*m, clamp(Z*m,-W+1.5,W-1.5)];
  }
  function kickoff(side){ hl = null; fly = null; kurCoz(); poss = {side, own:P[side].filter(p=>!p.gk).sort((a,b)=>b.d-a.d)[0]||P[side][0], next:vt+.9}; tbKur(0,0); kosu = null; kosuT = vt+3; for (const p of HEP()){ p.act = null; p.kok = null; p.hd = null; p.kt = 0; } if (poss.own && !hl){ poss.own.x = poss.own.side?.5:-.5; poss.own.z = 0; } }

  // ---- olaylar arası akan oyun ----
  const vec = d => [Math.sin(d), Math.cos(d)], yakinlik = (a,b) => hyp(a.x-b.x,a.z-b.z);
  // ---- takım aklı: herkesin bir görevi var. Savunma çizgi tutar, bir kişi basar, bir kişi kademeye girer, forvet ofsayta bakar, arada biri koşu atar; işi olmayan durur ya da yürür ----
  let tb = {x:0,z:0}, tr = {x:0,z:0}, ht = [0,1,2].map(()=>({x:0,z:0})), bask = null, hucS = 0, hucT = 0, kosu = null, kosuT = 0, cizgi = [0,0];
  const tbKur = (x,z) => { tb = {x,z}; tr = {x,z}; ht = [0,1,2].map(()=>({x,z})); };
  const HAT = p => p.d<.35 ? 0 : p.d<.7 ? 1 : 2;
  // oyuncunun görev yeri (tb: topun yumuşatılmış yeri, hucum: top bizde mi)
  function yeri(p, hucum){
    const m = p.side ? -1 : 1, h = HAT(p), q = p.gk ? tb : ht[h], bx = q.x*m, bz = q.z*m, l = p.l, kanat = Math.abs(l)>.27; let X, Z;
    if (p.gk) return [(-L+1.1+clamp((bx+22)*.17,0,11))*m, clamp(bz*.1,-2.3,2.3)*m];
    if (hucum){
      if (h===0){ X = clamp(bx-18,-40,6)+(kanat ? (l*bz>0?13:5) : 0); Z = l*(kanat?66:46)+bz*.1; }
      else if (h===1){ X = clamp(bx+(p.d-.5)*36-(kanat?-4:2),-28,38); Z = l*(kanat?66:56)+bz*.14; }
      else { X = clamp(bx+14,-10,45); Z = l*(kanat?62:44)+bz*.12; }
      X = Math.min(X, Math.max(cizgi[1-p.side], bx, 0)-.8);
    } else {
      if (h===0){ X = clamp(bx-15,-L+8.5,-3); Z = l*(kanat?46:40)+bz*.36; }
      else if (h===1){ X = clamp(bx-5+(p.d-.5)*14,-L+15,14); Z = l*50+bz*.32; }
      else { X = clamp(bx+11,-22,24); Z = l*44+bz*.16; }
    }
    return [X*m, clamp(Z,-W+2,W-2)*m];
  }
  // başlama vuruşu dizilişi: herkes kendi yarısında
  function basla(p){ const m = p.side ? -1 : 1; if (p.gk) return [(-L+1.5)*m,0]; const h = HAT(p); return [Math.min(-1.6, h===0 ? -27 : h===1 ? -14+(p.d-.5)*12 : -3)*m, p.l*(h===0?50:56)*m]; }
  const hedefle = (p,x,z,v) => { p.hd = [x,z]; p.hv = v; };
  const tempo = (d, acil) => acil>1 ? 7 : acil ? (d>4?5.4:3) : d>16 ? 4.9 : d>7 ? 3.3 : d>3.5 ? 2.2 : 1.4;
  // c: topu süren/alacak oyuncu, s: topa sahip takım, basan: presi yapay zekâ mı yönetir
  function akil(t, dt, s, c, liste, basan){
    const B = ball.position, k = 1-Math.exp(-dt*1.1); const hx = hl && hl.ileri!=null ? Math.max(B.x*hl.m, hl.ileri)*hl.m : B.x; tr.x += Math.max(0,hx-tr.x-3.5)+Math.min(0,hx-tr.x+3.5); tr.z += Math.max(0,B.z-tr.z-5)+Math.min(0,B.z-tr.z+5); // blok, top birkaç metre oynadı diye yerinden kalkmaz
    tb.x = mix(tb.x,tr.x,k); tb.z = mix(tb.z,tr.z,k); for (let i=0;i<3;i++){ const g = 1-Math.exp(-dt*[1.3,.8,.55][i]); ht[i].x = mix(ht[i].x,tb.x,g); ht[i].z = mix(ht[i].z,tb.z,g); }
    for (const sd of [0,1]){ const m = sd ? -1 : 1, x = P[sd].filter(p=>!p.gk).map(p=>p.x*m).sort((a,b)=>a-b)[0]; cizgi[sd] = -(x??-30); } // ofsayt çizgisi (hücum yönünde)
    if (hucS!==s){ hucT += dt; if (hucT>1.1 || hl){ hucS = s; hucT = 0; } } else hucT = 0;
    const D = P[1-s], A = P[s], mD = s ? 1 : -1; let kad = null;
    if (basan && c){ const uz = p => yakinlik(p,c)-(p===bask?3:0)+(HAT(p)===0&&hyp(p.x-yeri(p,false)[0],p.z-yeri(p,false)[1])>11?6:0)+(p.gk?99:0)+(p.act?6:0); const sr = D.slice().sort((a,b)=>uz(a)-uz(b)); bask = sr[0]; kad = sr[1]; } else bask = null;
    if (kosu && (t>kosu.son || kosu.p.side!==s || kosu.p===c)) kosu = null;
    if (!kosu && t>kosuT && c && Math.min(...D.map(q=>yakinlik(q,c)))>2.6){ kosuT = t+3.5+q3()*4; const m = s?-1:1, a = A.filter(p=>!p.gk && p!==c && !p.act && HAT(p)>0 && liste.has(p) && p.x*m>c.x*m-6 && yakinlik(p,c)<32); if (a.length){ const p = a[Math.floor(q3()*a.length)], lim = Math.max(cizgi[1-s],B.x*m)-.6; kosu = {p, son:t+2.4, x:Math.min(p.x*m+15,lim+.4,46)*m, z:clamp(p.z+(c.z>p.z?1:-1)*3*(Math.abs(p.l)>.27?-.4:1),-W+2,W-2)}; } }
    const tutulan = new Set();
    for (const p of HEP()){
      if (!liste.has(p)) continue; const m = p.side ? -1 : 1;
      if (p===c && basan){ surdur(p, D, t); continue; }
      if (p===bask && c){ const gx = -L*mD, dx = gx-c.x, dz = -c.z*.6, n = hyp(dx,dz)||1, d = yakinlik(p,c); hedefle(p, c.x+dx/n*1.7, c.z+dz/n*1.7, d>9?6.8:d>3?5:2.6); p.kt = 0; continue; }
      if (p===kad && c){ const gx = -L*mD, dx = gx-c.x, dz = -c.z, n = hyp(dx,dz)||1, x = c.x+dx/n*6.5, z = c.z+dz/n*6.5, d = hyp(x-p.x,z-p.z); if (d>1.6 || p.sp>1) hedefle(p, x, z, d>7?5.2:d>2?3.2:1.5); p.kt = 0; continue; }
      if (kosu && kosu.p===p){ hedefle(p, kosu.x, kosu.z, 6.9); p.kt = 0; continue; }
      if (t<(p.kt||0)) continue; p.kt = t+.4+((p.ph*7)%1)*.5;
      let [x,z] = yeri(p, p.side===hucS), acil = 0; // top el değiştirince takım hemen değil, bir nefes sonra yer değiştirir
      if (p.side!==s && !p.gk && HAT(p)<2){ // adam tut: bölgesindeki rakibin kale tarafında dur
        let en = p.adam && t<p.adamT && !tutulan.has(p.adam) && p.adam.side===s && p.adam!==c && hyp(p.adam.x-x,p.adam.z-z)<12 ? p.adam : null, ed = HAT(p)?6:8.5; if (!en) for (const a of A){ if (a.gk||a===c||tutulan.has(a)) continue; const d = hyp(a.x-x,a.z-z); if (d<ed){ ed = d; en = a; } }
        if (en){ if (p.adam!==en){ p.adam = en; p.adamT = t+2.5; } tutulan.add(en); const cx = x*m, sap = HAT(p) ? 3.5 : 1.6; x = clamp(en.x*m-1.4, cx-sap-(en.x*m<-22?2:0), cx+sap)*m; z = en.z*.95+z*.05; if (kosu && en===kosu.p) acil = 2; } }
      if (hl && hl.sc.hizbas && p.side!==s && !p.gk) acil = 2;
      // takım arkadaşının dibine, sahnede de topla oynayanın yoluna girme
      for (const o of P[p.side]) if (o!==p && o.hd && !o.gk && hyp(o.hd[0]-x,o.hd[1]-z)<4.5 && o.ph<p.ph){ z = clamp(z+(z>=o.hd[1]?4.5:-4.5),-W+2,W-2); break; }
      if (hl) for (const r in hl.rol){ const o = hl.rol[r], I = hl.iz.get(o); if (o===p || o.gk || !(r==="sh"||r==="as")) continue; for (const w of [0,.7,1.4]){ const g = I && izde(I,hl.u+w) || [o.x,o.z], ex = x-g[0], ez = z-g[1], e = hyp(ex,ez); if (e<5.5){ x = g[0]+(e>.1?ex/e:0)*5.5; z = g[1]+(e>.1?ez/e:(p.ph>3?1:-1))*5.5; } } }
      if (p.side===s && !p.gk){ const lim = Math.max(cizgi[1-s],B.x*m,0)-.5; if (x*m>lim) x = lim*m; if (p.x*m>lim+.4) acil = Math.max(acil,1); }
      const d = hyp(x-p.x,z-p.z), dar = p.gk ? (p.sp<.3?1.6:.3) : p.sp<.5 ? (hl?1:2) : .6; if (d<dar){ hedefle(p,p.x,p.z,0); continue; }
      if (d>22 && !p.gk) acil = Math.max(acil,1); hedefle(p, x, z, p.gk ? (d>5?3.4:1.9) : tempo(d, acil));
    }
  }
  // topu süren: önü boşsa götürür, sıkışınca yavaşlayıp topu saklar
  function surdur(p, D, t){ const m = p.side ? -1 : 1; if (p.gk){ hedefle(p,p.x,p.z,0); return; } let en = 99, yn = 0; for (const q of D){ const dx = (q.x-p.x)*m, dz = q.z-p.z, d = hyp(dx,dz); if (dx>-1 && d<en){ en = d; yn = dz; } }
    if (t>(p.kt||0)){ p.kt = t+.5; p.kay2 = en<7 ? (yn>0?-1:1)*Math.min(1,(7-en)/4) : clamp((p.l*50*m-p.z)*.03,-.4,.4); } const x = clamp(p.x+m*(en<3?1.5:6), -46, 45), z = clamp(p.z+(p.kay2||0)*6, -W+2, W-2); hedefle(p, x, z, en>8?5.2:en>3.4?3.6:1.9); }
  function yurut(liste, dt){ for (const p of liste){ if (hold){ go(p,p.x,p.z,0,dt); continue; } if (p.kok && kokYuru(p,dt)) continue; if (p.act && (p.act.k==="dus"||p.act.k==="kalk2")){ go(p,p.x,p.z,0,dt); continue; } if (p.act && p.act.k==="kay"){ kayma(p,dt); continue; } const h = p.hd || [p.x,p.z]; go(p, h[0], h[1], p.hv||0, dt); } }
  // vuruş ve pas hareketinde gövde kayıttaki adımlarla ilerler
  function kokYuru(p, dt){ const A = p.act, K = p.kok; if (!A || A!==K.A){ p.kok = null; return false; } const f = (vt-A.t)*30*(A.h||1), a = O.yol(A.k,Math.max(0,f-dt*30),A.mir), b = O.yol(A.k,Math.min(f,O.H[A.k].n-1),A.mir), [sn,cs] = vec(p.dir), dx = (b[0]-a[0])*p.boy, dz = (b[1]-a[1])*p.boy; turn(p, K.th, dt*11);
    const x = cs*dx+sn*dz, z = -sn*dx+cs*dz; p.x += x; p.z += z; p.vx = mix(p.vx,x/dt,.3); p.vz = mix(p.vz,z/dt,.3); p.sp = hyp(p.vx,p.vz); return true; }
  function kayma(p, dt){ const f = Math.exp(-dt*3.2); p.vx *= f; p.vz *= f; p.x += p.vx*dt; p.z += p.vz*dt; p.sp = hyp(p.vx,p.vz); }
  // ---- top dolaşımı ----
  // ayakla top sürme: her adımda dokunur, top öne açılır, oyuncu yetişir
  function surus(p){ const f = ((p.faz*1)%1+1.06)%1, g = .2+Math.min(.62,p.sp*.085), d = .4+g*4*f*(1-f)*(p.sp>.6?1:.1), s = (p.tip.sol?1:-1)*.1*(1-4*f*(1-f)*.6), [a,b] = vec(p.dir); return [p.x+(a*d+b*s)*p.boy, p.z+(b*d-a*s)*p.boy]; }
  // pas koşulan yere atılır; alıcı topun geleceği noktaya gider
  function pasVer(o, to, t, yer){
    const ds0 = yakinlik(o,to), uz = ds0>21, k = uz ? "vur3" : "pas", c = O.H[k], mir = o.tip.sol, ht = t+c.c/30, hz = uz ? 18 : 14.5; let d = clamp(ds0/hz,.35,2.1), y = yer;
    if (!y){ const kk = kosu && kosu.p===to, w = (ht-t)+d; y = [to.x+clamp(to.vx*w*(kk?1:.55),-9,9), to.z+clamp(to.vz*w*(kk?1:.55),-9,9)]; y = [clamp(y[0],-50,50), clamp(y[1],-W+1.2,W-1.2)]; }
    d = clamp(hyp(y[0]-o.x,y[1]-o.z)/hz,.35,2.2); const th = Math.atan2(y[0]-o.x,y[1]-o.z); o.act = {k, t, mir, yum: uz ? .2 : clamp(1.15-ds0/22,.15,.8)}; o.kok = {A:o.act, th}; fly = {o, to, t:ht, d, h:uz, k, mir, y, th}; poss.pend = to; if (kosu && kosu.p===to) kosu = null; }
  function ambient(t){
    const O1 = poss.own; if (!O1 || fly || hold) return; if (ball.position.x*(poss.side?-1:1)>24){ if (!poss.son3) poss.son3 = t; } else poss.son3 = 0; const D = P[1-poss.side], sikis = Math.min(...D.map(q=>yakinlik(q,O1))); if (t<=poss.next && !(sikis<1.9 && t>poss.next-1)) return;
    const m0 = kur ? kur.h.s : null, want = m0!=null ? m0 : q3() < .5+V*.43 ? 0 : 1, lose = (want!==poss.side || (m0==null && poss.son3 && t-poss.son3>8)) && (m0!=null || (q3()<.32 || (ball.position.x*(poss.side?-1:1)>24 && t-(poss.son3||t)>8))), m = poss.side ? -1 : 1;
    if (kur && poss.side===m0 && kur.bas){ if (O1===kur.bas) return; if (t-kur.t>.5 && yakinlik(O1,kur.bas)<34){ pasVer(O1, kur.bas, t); return; } }
    let best = null, bs = -1e9; for (const p of P[poss.side]){ const d = yakinlik(p,O1); if (p===O1 || p.act || d>36 || d<5 || (p.gk && O1.x*m>-22) || p.x*m>Math.max(cizgi[1-poss.side],ball.position.x*m)) continue;
      let hat = 9; for (const q of D){ const e = clamp(((q.x-O1.x)*(p.x-O1.x)+(q.z-O1.z)*(p.z-O1.z))/(d*d),.1,1); hat = Math.min(hat, hyp(O1.x+(p.x-O1.x)*e-q.x, O1.z+(p.z-O1.z)*e-q.z)); } // pas yolu açık mı
      const s = (p.x-O1.x)*m*(.05+V*m*.05)+Math.min(hat,5)*.75-Math.abs(d-14)*.07+(kosu&&kosu.p===p?2.2:0)+(p===poss.onceki?-1.2:0)+q3()*2; if (s>bs){ bs = s; best = p; } }
    if (!best){ poss.next = t+.4; return; }
    poss.onceki = O1;
    if (lose){ // rakip pas yoluna girer
      if (kur && kur.bas && yakinlik(kur.bas,O1)<30){ pasVer(O1, kur.bas, t, [kur.bas.x,kur.bas.z]); return; }
      let en = null, ed = 1e9, yy = null; for (const q of D){ if (q.gk||q.act) continue; for (const e of [.5,.65,.8,.95]){ const x = O1.x+(best.x-O1.x)*e, z = O1.z+(best.z-O1.z)*e, d = hyp(x-q.x,z-q.z)/(.35+hyp(x-O1.x,z-O1.z)/14.5); if (d<ed){ ed = d; en = q; yy = [x,z]; } } }
      if (en && ed<5.6){ pasVer(O1, en, t, yy); return; } if (m0!=null && en){ pasVer(O1, en, t, yy); return; } }
    pasVer(O1, best, t);
  }
  function moveAmbient(t, dt){
    const c = fly ? (t<fly.t ? fly.o : fly.to) : poss.own, s = fly && t>=fly.t ? fly.to.side : poss.side, liste = new Set(HEP());
    akil(t, dt, s, c, liste, true);
    if (fly && t>=fly.t-.1){ const p = fly.to, d = hyp(fly.y[0]-p.x,fly.y[1]-p.z), kal = Math.max(.15,fly.t+fly.d-t); hedefle(p, fly.b&&t>fly.t+fly.d?fly.b[0]:fly.y[0], fly.b&&t>fly.t+fly.d?fly.b[1]:fly.y[1], clamp(d/kal*1.15, d>.4?1.4:0, 7.6)); }
    if (kur) for (const [p,q] of kur.yer){ const d = hyp(q[0]-p.x,q[1]-p.z); if (fly && fly.to===p) continue; if (p===poss.own && p===kur.bas && d<1.2) hedefle(p,p.x+(p.side?-1:1)*2,p.z,1.5); else if (d>1) hedefle(p, q[0], q[1], d>9?6.8:d>4?5:2.4); else hedefle(p,p.x,p.z,0); }
    yurut(HEP(), dt); ayir(dt);
  }
  // kimse kimsenin içinden geçmesin
  function ayir(dt){ const A = HEP(); for (let i=0;i<A.length;i++) for (let j=i+1;j<A.length;j++){ const a=A[i], b=A[j], dx=a.x-b.x, dz=a.z-b.z, d=hyp(dx,dz); if (d<.8 && d>.01){ const k=(.8-d)*Math.min(1,dt*4)/d*.5; if (!a.kilit){ a.x+=dx*k; a.z+=dz*k; } else if (!a.ana){ a.ix=(a.ix||0)+dx*k*2; a.iz=(a.iz||0)+dz*k*2; } if (!b.kilit){ b.x-=dx*k; b.z-=dz*k; } else if (!b.ana){ b.ix=(b.ix||0)-dx*k*2; b.iz=(b.iz||0)-dz*k*2; } } } }
  // hedefe koş: ivmesi ve freni insan gibi, yoluna çıkanın etrafından dolanır, varınca durur
  function go(p, tx, tz, vmax, dt){
    const dx = tx-p.x, dz = tz-p.z, d = hyp(dx,dz), want = d<.22 ? 0 : Math.min(vmax, Math.sqrt(2*3.2*Math.max(0,d-.12))); let ax = d>.01?dx/d*want:0, az = d>.01?dz/d*want:0;
    const ara = hl ? 2.2 : 1.6; if (want>.6 && !p.hk) for (const q of HEP()){ if (q===p) continue; const ex = p.x-q.x, ez = p.z-q.z, e = hyp(ex,ez); if (e<ara && e>.01){ const g = (ara-e)*1.6/e; ax += ex*g; az += ez*g; } }
    let ex = ax-p.vx, ez = az-p.vz; const e = hyp(ex,ez), lim = (want<p.sp ? 8 : 5.2+(vmax>6?1.6:0))*dt; if (e>lim){ ex *= lim/e; ez *= lim/e; } p.vx += ex; p.vz += ez; p.sp = hyp(p.vx,p.vz); if (want===0 && p.sp<.12) p.vx = p.vz = p.sp = 0; p.x += p.vx*dt; p.z += p.vz*dt;
    bak(p, dt, p===poss.own);
  }
  const acf = (a,b) => { const f = (a-b)%(Math.PI*2); return f>Math.PI ? f-Math.PI*2 : f<-Math.PI ? f+Math.PI*2 : f; };
  // nereye bakar: koşarken gittiği yöne, yavaşken topa; dururken top iyice yana kaymadıkça dönüp durmaz
  function bak(p, dt, toplu, hiz=5){
    const top = Math.atan2(ball.position.x-p.x, ball.position.z-p.z), yol = Math.atan2(p.vx,p.vz);
    if (p.sp<.35){ const f = Math.abs(acf(top,p.dir)); if (f>.75) p.don = 1; if (f<.12) p.don = 0; p.adim = p.don ? 1 : 0; if (p.don) p.dir += clamp(acf(top,p.dir),-dt*3.2,dt*3.2); p.egim = (p.egim||0)*.9; return; }
    p.adim = 0; p.don = 0; const f = Math.abs(acf(top,yol)); const e = p===bask || p.gk ? 4.2 : 2.3; p.yuz = toplu || p.sp>e || (p.sp>e*.8 && p.yuz) || f<.6; turn(p, p.yuz ? yol : top, dt*hiz);
  }
  function turn(p, to, k){ const d = acf(to,p.dir), a = clamp(d*Math.min(1,k), -(turn.dt||.016)*7.5, (turn.dt||.016)*7.5); p.dir += a; p.egim = mix(p.egim||0, clamp(a/Math.max(.001,turn.dt||.016)*p.sp*-.011,-.2,.2), .15); }
  function hakemler(t, dt){
    const B = ball.position; HK.forEach((h,i)=>{ if (h.kilit) return;
      if (i===0){ const s = poss.side ? -1 : 1, x = clamp(B.x-s*9,-40,40), z = clamp(B.z*.55+(B.z>0?-7:7),-24,24); const d = hyp(h.x-x,h.z-z); h.git = d>6 || (h.git && d>1.5); go(h, h.git?x:h.x, h.git?z:h.z, d>12?5.2:d>5?3.3:1.6, dt); }
      else { const sd = i===1 ? 1 : 0, mm = sd ? -1 : 1, son2 = P[sd].filter(p=>!p.gk).map(p=>p.x*mm).sort((a,b)=>a-b)[0] ?? 0, x = clamp(Math.min(son2,B.x*mm),-L,0)*mm; const d = Math.abs(h.x-x); h.git = d>2.2 || (h.git && d>.5); go(h, h.git?x:h.x, i===1?-W-1.3:W+1.3, d>9?6.5:d>3?3.4:1.6, dt); } }); }

  // ---- pozisyonu sahaya kurma ----
  function rolDagit(s, e, sc){ // kitaptaki rollere gerçek oyuncular
    const A = P[s].filter(p=>!p.gk), D = P[1-s].filter(p=>!p.gk), m = s ? -1 : 1, rol = {gk: P[1-s].find(p=>p.gk) || P[1-s][0]}, by = (l,n) => l.find(p=>p.n===n), al = new Set();
    const ver = (r,p) => { if (p){ rol[r] = p; al.add(p); } };
    if (sc.hakem!=null && /kart|faul|sakat/.test(sc.id)){ if (sc.sakatAt){ ver("sh", by(A,e.p&&e.p.n)); } else ver("d1", by(D,e.p&&e.p.n)||D[0]); if (!rol.sh) ver("sh", A.slice().sort((a,b)=>b.d-a.d)[Math.floor(q3()*4)]); if (!rol.d1) ver("d1", D[Math.floor(q3()*D.length)]); }
    else { ver("sh", by(A, e.p && e.p.n) || A.slice().sort((a,b)=>b.d-a.d)[0]); const as = e.a && by(A, e.a.n); if (sc.P.as) ver("as", as && !al.has(as) ? as : A.filter(p=>!al.has(p)).sort((a,b)=>b.d-a.d)[Math.floor(q3()*3)] || rol.sh); else if (as && !al.has(as) && sc.P.o1) ver("o1", as); }
    for (const r in sc.P) if (!rol[r]){ const q = sc.P[r][0], l = (r[0]==="d" ? D : A).filter(p=>!al.has(p)); l.sort((a,b)=>{ const f = p => { const h = home(p,q[1]*m*.6,q[2]*m); return hyp(h[0]-q[1]*m,h[1]-q[2]*m); }; return f(a)-f(b); }); if (l[0]) ver(r, l[0]); }
    return rol;
  }
  const TEMPO_K = {pas:1.2,vur1:1.2,vur2:1.2,vur3:1.2}; // koşarken vuruş, kayıttaki duran vuruştan biraz seri
  const STR = {pas:1,vur1:1,vur2:1,vur3:1,vole:1,kafa:1,kafa2:1};
  function yolKur(h){ // her oyuncunun zaman çizelgesi; vuruş hareketlerinde ayak tam topa gelir
    const {sc, rol, m} = h, dur = sc.dur || sc.id==="pen", w = (x,z) => [x*m, z*m]; h.iz = new Map(); h.olay = [];
    for (const r in rol){ const p = rol[r]; if (h.iz.has(p)) continue; const pts = (sc.P[r]||[]).map(a=>{ const q = w(a[1],a[2]); return {t:a[0], x:q[0], z:q[1]}; }); h.iz.set(p, {pts, kl:[], son:sc.te+.25}); }
    for (const E of sc.E){ const p = rol[E.w]; if (!p) continue; const I = h.iz.get(p), A = {k:E.k, t0:E.t, E};
      if (STR[E.k] && !E.bos){
        const c = O.H[E.k], at = w(E.at[0],E.at[2]), to = w(E.to[0],E.to[2]), th = Math.atan2(to[0]-at[0],to[1]-at[1]), mir = E.k==="kafa"||E.k==="kafa2" ? false : p.tip.sol, f = O.temas(E.k,mir,p.boy), ges = E.k==="kafa"||E.k==="kafa2" ? 0 : .1, [sn,cs] = vec(th), kx = at[0]-(cs*f[0]+sn*(f[2]+ges)), kz = at[1]-(-sn*f[0]+cs*(f[2]+ges));
        const hh = TEMPO_K[E.k]||1, t0 = E.t-c.c/30/hh, t1 = E.t+(c.n-2-c.c)/30/hh, yer = t => { const q = O.yol(E.k,(t-t0)*30*hh,mir); const g = (t-E.t), il = dur ? 0 : g<0 ? 1.3*g : 1.1*(1-Math.exp(-g/.4)); return [kx+(cs*q[0]+sn*q[1])*p.boy+sn*il, kz+(-sn*q[0]+cs*q[1])*p.boy+cs*il]; }, a = yer(t0), b = yer(t1);
        I.pts = I.pts.filter(q=>q.t<t0-.12 || q.t>t1+.1 || (I.sabit||[]).some(g=>Math.abs(g-q.t)<.02 && q.t<t0)); const s1 = I.kl.find(q=>q.t1>t0); if (s1) s1.t1 = t0; I.pts.push({t:t0,x:a[0],z:a[1]},{t:t1,x:b[0],z:b[1]}); I.pts.sort((a,b)=>a.t-b.t); I.kl.push({t0,t1,yer,th,tc:E.t}); Object.assign(A,{t0, mir, h:hh, yum: E.k==="pas"&&!E.son ? clamp(1.1-hyp(at[0]-to[0],at[1]-to[1])/22,.1,.7) : 0}); }
      else if (E.k==="kafa") A.t0 = E.t-O.H.kafa.c/30; else if (E.k==="stop"){ A.t0 = E.t-.16; (I.sabit = I.sabit||[]).push(E.t); } else if (E.k==="feyk") A.mir = !!E.mir!==(m<0&&false);
      h.olay.push([p,A]); }
    for (const [,I] of h.iz) if (I.pts.length && I.pts[0].t>0) I.pts.unshift({...I.pts[0], t:0, x:I.pts[0].x-(I.pts[1]?clamp(I.pts[1].x-I.pts[0].x,-1,1)*Math.min(6,I.pts[0].t*5):0)});
    for (const [,I] of h.iz) duzle(I);
    h.top = sc.B.map(b=>({...b, p:rol[b.w], a:b.a&&[...w(b.a[0],b.a[2]),b.a[1]], b:b.b&&[...w(b.b[0],b.b[2]),b.b[1]]}));
  }
  // çizelgeyi insan koşusuna çevirir: ham yolu örnekler, topa temas anlarını sabit tutup arayı en az ivmeyle birleştirir (beş köşegenli denklem)
  function duzle(I){
    const p = I.pts; if (p.length<2) return; const N = Math.max(4,Math.ceil(p[p.length-1].t*60)), ham = [], w = [], la = 30000; for (let i=0;i<=N;i++){ const t = i/60, q = izde(I, Math.min(t,p[p.length-1].t)); ham.push(q); let a = 1; if (i<2) a = 1e6; for (const k of I.kl){ if (t>k.t0 && t<k.t1) a = Math.max(a,2); if (Math.abs(t-k.tc)<.026) a = 1e7; } for (const s of I.sabit||[]) if (Math.abs(t-s)<.026) a = Math.max(a,3e4); w.push(a); }
    const n = N+1, coz = j => { const d = new Float64Array(n), e = new Float64Array(n), f = new Float64Array(n), b = new Float64Array(n); for (let i=0;i<n;i++){ d[i] = w[i]; b[i] = w[i]*ham[i][j]; } for (let i=1;i<n-1;i++){ d[i-1] += la; d[i] += 4*la; d[i+1] += la; e[i-1] -= 2*la; e[i] -= 2*la; f[i-1] += la; }
      for (let i=0;i<n;i++){ if (i+1<n){ const g = e[i]/d[i]; d[i+1] -= g*e[i]; if (i+2<n) e[i+1] -= g*f[i]; b[i+1] -= g*b[i]; } if (i+2<n){ const g = f[i]/d[i]; d[i+2] -= g*f[i]; b[i+2] -= g*b[i]; } }
      for (let i=n-1;i>=0;i--){ if (i+1<n) b[i] -= e[i]*b[i+1]; if (i+2<n) b[i] -= f[i]*b[i+2]; b[i] /= d[i]; } return b; };
    I.X = coz(0); I.Z = coz(1);
  }
  function izde(I, t){ // yumuşak yol
    if (I.X){ const son = I.pts[I.pts.length-1].t; if (t>son) return null; const f = clamp(t*60,0,I.X.length-1), i = Math.min(Math.floor(f),I.X.length-2), g = f-i, k = I.kl.find(q=>t>=q.t0&&t<=q.t1), r = [mix(I.X[i],I.X[i+1],g), mix(I.Z[i],I.Z[i+1],g)]; if (k) r.push(k.th); return r; }
    const k = I.kl.find(q=>t>=q.t0&&t<=q.t1); if (k) return [...k.yer(t), k.th]; const p = I.pts, n = p.length; if (!n) return null; if (n===1) return t<(I.son||1.5) ? [p[0].x,p[0].z] : null; if (t<=p[0].t) return [p[0].x,p[0].z]; if (t>p[n-1].t) return null;
    let i = 0; while (i<n-2 && t>p[i+1].t) i++; const a=p[i], b=p[i+1], d=b.t-a.t, s=(t-a.t)/d, q=p[i-1], r=p[i+2], ta = q ? [(b.x-q.x)/(b.t-q.t),(b.z-q.z)/(b.t-q.t)] : [(b.x-a.x)/d,(b.z-a.z)/d], tb = r ? [(r.x-a.x)/(r.t-a.t),(r.z-a.z)/(r.t-a.t)] : [(b.x-a.x)/d,(b.z-a.z)/d], s2=s*s, s3=s2*s;
    return [(2*s3-3*s2+1)*a.x+(s3-2*s2+s)*d*ta[0]+(-2*s3+3*s2)*b.x+(s3-s2)*d*tb[0], (2*s3-3*s2+1)*a.z+(s3-2*s2+s)*d*ta[1]+(-2*s3+3*s2)*b.z+(s3-s2)*d*tb[1]];
  }
  // kimseden insanüstü koşu isteme: bir aralıkta gereken hız fazlaysa o aralık uzar, herkes ona göre ayarlanır
  function esnet(h){
    const sc = h.sc, VM = 8.8, rolK = h.rol.gk; if (!sc.B.length) return;
    for (let d=0;d<7;d++){
      const son = sc.B.find(b=>b.tip==="uc" && Math.abs(b.t0-sc.ts)<1e-6 && sc.sut), K = [...new Set([0,...sc.B.flatMap(b=>[b.t0,b.t1]).filter(t=>t<=sc.ts+1e-6),sc.ts].map(t=>+t.toFixed(5)))].sort((a,b)=>a-b), F = K.slice(1).map(()=>1); let kotu = 0;
      for (const [p,I] of h.iz) if (I.X){ for (let i=6;i<I.X.length;i+=3){ const v = hyp(I.X[i]-I.X[i-6],I.Z[i]-I.Z[i-6])*10, t = (i-3)/60; if (v>VM) for (let j=0;j<F.length;j++) if (t>=K[j]-.12 && t<=K[j+1]+.12){ F[j] = Math.max(F[j], Math.min(1.35, v/VM*1.02)); kotu = 1; }
        if (i>=18 && i+6<I.X.length && p!==rolK){ const g = 5, ax = (I.X[i]-I.X[i-12])*g-(I.X[i-6]-I.X[i-18])*g, az = (I.Z[i]-I.Z[i-12])*g-(I.Z[i-6]-I.Z[i-18])*g, iv = hyp(ax,az)*10; if (iv>11.5) for (let j=0;j<F.length;j++) if (i/60-.15>=K[j]-.1 && i/60-.15<=K[j+1]+.1){ F[j] = Math.max(F[j], Math.min(1.16, Math.sqrt(iv/11.5))); kotu = 1; } } } }
      for (const e of sc.E) if (e.k==="stop"){ const n = sc.E.find(o=>o.w===e.w && o.t>e.t+.01 && STR[o.k] && !o.bos); if (n && n.t-e.t<.78) for (let j=0;j<F.length;j++) if (K[j]>=e.t-.01 && K[j+1]<=n.t+.01){ F[j] = Math.max(F[j], .8/(n.t-e.t)); kotu = 1; } }
      if (!kotu) break; const Y = [0]; for (let j=0;j<F.length;j++) Y.push(Y[j]+(K[j+1]-K[j])*F[j]); const w = t => { if (t<=0) return t; let j = 0; while (j<F.length-1 && t>K[j+1]) j++; return t>K[K.length-1] ? t+Y[Y.length-1]-K[K.length-1] : Y[j]+(t-K[j])*F[j]; };
      for (const r in sc.P) for (const a of sc.P[r]) a[0] = w(a[0]); for (const e of sc.E) e.t = w(e.t); for (const b of sc.B){ b.t0 = w(b.t0); b.t1 = w(b.t1); } sc.ts = w(sc.ts); sc.te = w(sc.te); h.ts = sc.ts; h.te = sc.te; yolKur(h);
    }
  }
  function kamSec(h){ if (KAM!=="sinema") return "tv"; const k = (h.sc.kl||[]).slice(); let l = k.length && q3()<.62 ? k : ["tv","yakin","tv"]; if (h.sc.dur && k.length) l = k; l = l.filter(x=>x!==sonKam).length ? l.filter(x=>x!==sonKam) : l; return sonKam = l[Math.floor(q3()*l.length)]; }
  function sahne(e, kind, id, yumusak){
    const ters = /^(kart|sakat|faul)$/.test(id), s = id==="faul"||id==="sakat" ? e.side : ters ? 1-e.side : e.side, sc = M3_POZ.kur(id, kind, q3); sc.metin = e.text; if (ters){ sc.hakem = sc.hakem||false; sc.sakatAt = id!=="kart"; }
    const h = {e, id, kind, s, m:s?-1:1, sc, t0:vt, ts:sc.ts, te:sc.te, u:0, kay:[]}; h.rol = rolDagit(s, e, sc); h.sh = h.rol.sh; h.K = h.rol.gk; h.as = h.rol.as||h.sh; yolKur(h); esnet(h);
    if (sc.baraj) for (const q of ["d1","d2","d3","d4"]) if (h.rol[q]) h.baraj = (h.baraj||[]).concat(h.rol[q]);
    h.to = sc.to; h.kam = ters && KAM==="sinema" ? "faul" : kamSec(h); if (yumusak) h.kam = sc.dur ? h.kam : "tv";
    const gir = h.gir = TAM || yumusak || sc.dur || !sc.sut ? 0 : Math.max(0, sc.ts-(HIZ()<.7?2.2:3.4)); h.t0 = vt-gir; for (const o of h.olay) if (o[1].t0<gir-.5) o.ok = 1;
    const bas = h.top.find(b=>gir>=b.t0&&gir<b.t1)||h.top[0], bk = clamp((gir-bas.t0)/(bas.t1-bas.t0),0,1), b0 = bas.tip==="uc" ? [mix(bas.a[0],bas.b[0],bk),mix(bas.a[1],bas.b[1],bk)] : bas.a ? [bas.a[0],bas.a[1]] : izde(h.iz.get(bas.p),gir) || [0,0];
    if (!yumusak){ const il = (sc.ts-gir)*(sc.dur?0:3.2); if (sc.hizbas) tbKur(b0[0],b0[1]*.9); else { tbKur(clamp(b0[0]+il*h.m,-44,44), b0[1]*.9); h.ileri = tb.x*h.m; } const dx = [...h.iz].filter(([p])=>p.side!==s && !p.gk).map(([,I])=>izde(I,gir)).filter(Boolean).map(q=>q[0]*h.m); cizgi[1-s] = dx.length ? Math.max(...dx) : 36; }
    for (const p of HEP()){ p.hd = null; p.kt = 0; p.kok = null; } kosu = null; kosuT = vt+1.2;
    if (!yumusak) for (const p of HEP()){ const I = h.iz.get(p), q = I && izde(I,gir); p.act = null; p.kay = p.dus = null; p.kilit = false; p.hedefT = 0; p.of = null; p.ix = p.iz = 0; if (q){ p.x = q[0]; p.z = q[1]; } else { const b = yeri(p, p.side===s); if (sc.hizbas && p.side!==s && !p.gk) b[0] = b0[0]+(q3()*13-7)*h.m; p.x = b[0]+(q3()-.5)*2.4; p.z = b[1]+(q3()-.5)*2.4; } p.vx = p.vz = 0; const ak = !q && !p.gk && !sc.dur && !sc.hizbas && !ters; if (ak){ p.x = clamp(p.x-h.m*(2+q3()*2.5),-50,50); p.vx = h.m*(1.6+q3()*1.4); p.sp = Math.abs(p.vx); } p.dir = Math.atan2(b0[0]-p.x,b0[1]-p.z); if (q){ const r = izde(I,gir+.1); if (r && hyp(r[0]-q[0],r[1]-q[1])>.2){ p.vx=(r[0]-q[0])*10; p.vz=(r[1]-q[1])*10; p.sp=hyp(p.vx,p.vz); p.dir = Math.atan2(p.vx,p.vz); } } else if (ak && p.sp>2.3) p.dir = h.m*Math.PI/2; }
    else for (const p of HEP()){ const I = h.iz.get(p), q = I && izde(I,0); p.hedefT = 0; p.of = q ? [p.x-q[0],p.z-q[1]] : null; }
    if (!yumusak || sc.dur){ HK[0].x = b0[0]-h.m*8; HK[0].z = clamp(b0[1]*.5-6,-24,24); }
    // kaleci planı
    if (!sc.gkyok && sc.sut && h.K){ const z = sc.to[2], y = sc.to[1], D = sc.D; h.gk = kind==="save" ? {t:sc.ts+Math.max(0,D-.52), k:Math.abs(z)<1.15&&y<1.6?(sc.yakin?"ayak":"tut"):"ucus", z, y, d:Math.min(.5,D*.9)} : D>1.05 && q3()<.35 ? {t:sc.ts+.35, k:"ucus", z:z*.8, y, d:.6} : sc.yakin && q3()<.5 ? {t:sc.ts-.1, k:"acil", z, y, d:.8} : q3()<.16 ? {t:sc.ts+.25, k:"ucus", z:-z*.6, y:.6, d:.5} : {t:sc.ts+Math.max(.06,D-.5), k:"ucus", z:z*.82, y:clamp(y,.4,1.9), d:clamp(D*.9,.34,.6)}; }
    h.tutar = kind==="save" && !sc.gkyok && (h.gk && h.gk.k==="tut" || (!/korner/.test(String(e.text)) && q3()<.45)); h.korner = /korner/.test(String(e.text));
    if (!yumusak) ball.position.set(b0[0],R0,b0[1]);
    fly = null; kurCoz(); poss.own = null; poss.side = s; hl = h; camM.mode = "hl"; camM.cut = !yumusak || h.kam!=="tv"; tag(bas && bas.p || h.sh); if (kartM) kartM.visible = false; return h;
  }
  function pen3(k){
    const s = k.side, m = 1, K = P[1-s].find(p=>p.gk) || P[1-s][0], sh = P[s].find(p=>p.n===k.p.n) || P[s].find(p=>!p.gk), tz = q3()<.5?-1:1, same = q3()<.45, r = (a,b) => a+(b-a)*q3();
    const kind = k.goal ? "goal" : k.save ? "save" : q3()<.45 ? "post" : "wide", panenka = kind==="goal" && !same && q3()<.12, kosu = r(1.1,1.6), kl = panenka ? "pas" : ["vur1","vur2","vur3"][Math.floor(q3()*3)], D = panenka ? .95 : r(.42,.52);
    const to = kind==="goal" ? panenka ? [L+.1,1.5,r(-.4,.4)] : [L+.1,r(.2,2.1),tz*r(2.1,3.3)] : kind==="save" ? [L-.7,r(.3,1.4),tz*r(1.6,2.7)] : kind==="post" ? q3()<.5 ? [L,GH,tz*r(.5,2)] : [L,r(.5,1.8),tz*GW] : [L+3,q3()<.6?GH+r(.6,2):r(.4,1.4),q3()<.6?tz*r(.3,3):tz*(GW+r(.5,1.4))];
    const ts = kosu+.55, yn = sh.tip.sol?-1:1, sc = {id:"pen", P:{sh:[[0,L-14.6,yn*-2],[.45,L-14.6,yn*-2]], gk:[[0,L-.2,0],[ts,L-.2,0]]}, E:[{t:ts,w:"sh",k:kl,at:[L-11,R0,0],to,son:1}], B:[{t0:0,t1:ts,tip:"dur",a:[L-11,R0,0]},{t0:ts,t1:ts+D,tip:"uc",a:[L-11,R0,0],b:to,hava:panenka,egri:0}], ts, te:ts+D, to, from:[L-11,R0,0], D, sut:kl, kl:[]};
    const h = {e:{side:s,p:k.p}, id:"pen", kind, pen:true, s, m, sc, rol:{sh,gk:K}, sh, as:sh, K, t0:vt, ts, te:ts+D, u:0, kay:[], to, kam:"pen", gk:{t:ts-.06, k:"ucus", z: kind==="save"?to[2]:(panenka?tz:same||kind!=="goal"?tz:-tz)*2.3, y:kind==="save"?to[1]:r(.5,1.3), d:.52}};
    yolKur(h); let i = 0; for (const p of HEP()){ p.act=null; p.of=null; p.kay=p.dus=null; p.kilit=false; p.hedefT=0; p.vx=p.vz=p.sp=0; const I = h.iz.get(p), q = I && izde(I,0); if (q){ p.x=q[0]; p.z=q[1]; p.dir = p===K ? -Math.PI/2 : Math.PI/2; continue; } p.x = -2+(p.side?4:-4); p.z = -14+(i++%11)*1.3+(p.side?14:0); p.dir = Math.PI/2; p.sarili = 1; }
    HK[0].x = L-13; HK[0].z = -9; h.tutar = kind==="save" && q3()<.25; fly = null; kurCoz(); poss.own = null; hl = h; camM.mode = "hl"; camM.cut = true; tag(sh); return h;
  }
  function kalede(h, g, t){ // kaleci müdahalesi
    const K = h.K, zw = g.z*h.m, xw = g.x!=null ? g.x*h.m : null, dz = zw-K.z, uz = Math.abs(dz); K.dir = -h.m*Math.PI/2;
    if (g.k==="ucus" && uz>.45){ const yon = Math.sign(dz*-Math.sin(K.dir))||1, er = (g.y>1.4?1.55:1.95)*K.boy; K.act = {k:"ucus", t, d:g.d, y:g.y, yon, al:g.al}; K.kay = {t, d:g.d, x0:K.x, z0:K.z, x1:xw!=null?xw:K.x-h.m*-.25, z1:zw-Math.sign(dz)*Math.min(er,uz)}; }
    else if (g.k==="ucus"||g.k==="tut"){ K.act = {k:g.y>1.9?"elle":"tut", t, d:1.5, y:g.y}; K.kay = {t, d:g.d, x0:K.x, z0:K.z, x1:K.x, z1:zw}; }
    else if (g.k==="ayak"){ K.act = {k:"ayak", t, d:.75, yon:Math.sign(dz*-Math.sin(K.dir))||1}; K.kay = {t, d:.4, x0:K.x, z0:K.z, x1:K.x, z1:zw-Math.sign(dz)*.45}; }
    else { K.act = {k:"acil", t, d:g.d}; K.kay = {t, d:.5, x0:K.x, z0:K.z, x1:K.x-h.m*1.2, z1:K.z+dz*.15}; }
  }
  function runHL(t, dt){
    const h = hl, sc = h.sc, u = t-h.t0, m = h.m, B = ball.position; h.u = u; turn.dt = dt;
    for (const o of h.olay){ const A = o[1]; if (o.ok || u<A.t0) continue; o.ok = 1; const p = o[0], E = A.E; if (E.k==="ucus"){ kalede(h, {...E, z:E.z}, h.t0+A.t0); continue; }
      p.act = {k:E.k, t:h.t0+A.t0, h:A.h, mir:A.mir, yum:A.yum, d:E.k==="stop"?(E.y>.8?.6:.5):E.d||1, y:E.y, tut:E.tut}; if (E.k!=="stop" && p!==h.K && p.side===h.s) tag(p); if (E.k==="dus") p.dus = {x:p.x, z:p.z, d:p.dir, t:h.t0+A.t0}; }
    if (h.baraj && !h.brj){ h.brj = 1; for (const p of h.baraj) p.act = {k:"baraj", t, zip:h.t0+sc.ts+.12+q3()*.08}; } if (h.baraj && u>sc.ts+.95 && h.brj===1){ h.brj = 2; for (const p of h.baraj) p.act = null; }
    if (h.gk && !h.gkOk && u>=h.gk.t){ h.gkOk = 1; kalede(h, h.gk, t); }
    const ser = new Set(), bt2 = h.top.find(q=>u>=q.t0&&u<q.t1&&q.tip==="sur");
    for (const p of HEP()){
      const I = h.iz.get(p), q = I && izde(I,u); p.kilit = !!q;
      if (p.kay){ const k = clamp((t-p.kay.t)/p.kay.d,0,1), e = k<.25 ? k*k*2.9 : 1-(1-k)*(1-k)*1.456; p.x = mix(p.kay.x0,p.kay.x1,e); p.z = mix(p.kay.z0,p.kay.z1,e); p.vx = p.vz = p.sp = 0; p.kilit = true; if (!p.act) p.kay = null; continue; }
      if (p.dus){ const c = O.H.dus, f = (t-p.dus.t)*30, y = O.yol("dus", Math.min(f, p.act&&p.act.tut!=null?p.act.tut:c.n-1), false), [a,b] = vec(p.dus.d); p.x = p.dus.x+(b*y[0]+a*y[1])*.75; p.z = p.dus.z+(-a*y[0]+b*y[1])*.75; p.sp = 0; p.vx = p.vz = 0; p.kilit = true; if (!p.act) p.dus = null; continue; }
      if (q){ let x = q[0], z = q[1]; if (p.of){ const n = hyp(p.of[0],p.of[1]), k = n<.02 ? 0 : Math.max(0,1-(p===h.sh||p===h.as?3.2:2.2)*dt/n); p.of[0] *= k; p.of[1] *= k; x += p.of[0]; z += p.of[1]; if (!k) p.of = null; } p.ana = p===h.sh || p===h.as || p===h.K || I.kl.some(c=>u>c.t0-.4&&u<c.t1+.1); if (p.ix||p.iz){ x += p.ix; z += p.iz; const s = Math.exp(-dt*(p.ana?5:.8)); p.ix *= s; p.iz *= s; } const vx = (x-p.x)/Math.max(dt,.001), vz = (z-p.z)/Math.max(dt,.001), a = Math.min(1,dt*14); if (hyp(vx,vz)<14){ p.vx = mix(p.vx,vx,a); p.vz = mix(p.vz,vz,a); } p.x = x; p.z = z; p.sp = hyp(p.vx,p.vz);
        const kl = I.kl.find(c=>u>c.t0-.22&&u<c.t1), top = Math.atan2(B.x-x,B.z-z), yol = Math.atan2(p.vx,p.vz); if (p===h.K) turn(p, top, dt*9); else if (kl) turn(p, kl.th, dt*(u>kl.t0?16:9)); else { let f = Math.abs(top-yol)%(Math.PI*2); if (f>Math.PI) f = Math.PI*2-f; if (p.sp<.35) bak(p, dt, false); else { p.adim = 0; p.yuz = (bt2 && bt2.p===p) || p.sp>2.5 || (p.sp>2 && p.yuz) || f<.6; turn(p, p.yuz ? yol : top, dt*8); } } }
      else if (h.kind==="goal" && u>h.te+.15 && sc.sut) sevin(p, h, u, dt);
      else if (h.pen){ go(p, p.x, p.z, 0, dt); if (p!==h.sh && p!==h.K && !p.act) p.act = {k:"sarıl", t:0, d:9}; }
      else if (p===h.K) go(p, p.x, p.z, 0, dt);
      else if (sc.hakem!=null && u>1.6){ const y = [sc.yer[0]*m,sc.yer[1]*m]; if (sc.hakem && p===h.rol.d1){ go(p, y[0]+m*2.2, y[1]+1.2, 2.4, dt); if (u>sc.te-.2 && !p.act) p.act = {k:"isyan", t, d:9}; } else if (yakinlik(p,{x:y[0],z:y[1]})<15 && p.ph<3) go(p, y[0]+Math.sin(p.ph*9)*3.4, y[1]+Math.cos(p.ph*9)*3-1.6, 3, dt); else go(p,p.x,p.z,0,dt); }
      else { ser.add(p); if (u>h.te+.3 && !p.act && sc.sut && !h.tepki) tepki(h, t); }
    }
    { const bb = h.top.find(q=>u>=q.t0&&u<q.t1), c = bb && bb.p || h.sh; if (ser.size){ akil(t, dt, h.s, c, ser, false); if (u>h.te+.2) for (const p of ser) p.hv = Math.min(p.hv||0, 1.7); yurut(ser, dt); } }
    ayir(dt); if (!h.pen) hakemHL(h, u, t, dt);
    topHL(h, u, t, dt);
  }
  // kaçan pozisyonda el başa, kurtarışta kaleciye tebrik
  function tepki(h, t){ h.tepki = 1; if (h.kind==="goal") return; h.sh.act = {k:"uzgun", t:t+.15, d:9}; if (h.as!==h.sh && q3()<.5) h.as.act = {k:"uzgun", t:t+.3, d:9}; if (h.kind==="save"){ const d = P[1-h.s].filter(p=>!p.gk).sort((a,b)=>yakinlik(a,h.K)-yakinlik(b,h.K))[0]; if (d) d.act = {k:"sevinc", v:3, t:t+.3, d:9}; } }
  function hakemHL(h, u, t, dt){ const H = HK[0], sc = h.sc, B = ball.position; if (sc.hakem==null){ hakemler(t,dt); if (sc.bayrak && u>sc.te-.35){ const y = HK[h.s?2:1]; if (!y.act) y.act = {k:"bayrak", t, d:9}; if (!H.act && u>sc.te+.1) H.act = {k:"duduk", t, d:2, ok:1}; } return; }
    hakemler(t,dt); const y = [sc.yer[0]*h.m,sc.yer[1]*h.m]; if (u>1.05){ H.kilit = true; if (h.krt) go(H,H.x,H.z,0,dt); else go(H, y[0]+h.m*.6, y[1]+2.2, 6.6, dt); if (!h.krt && H.sp<1.5 && h.rol.d1) turn(H, Math.atan2(h.rol.d1.x-H.x,h.rol.d1.z-H.z), dt*7); if (!h.ddk){ h.ddk = 1; H.act = {k:"duduk", t, d:.7}; } if (sc.hakem && u>sc.te && !h.krt){ h.krt = 1; H.act = {k:"kart", t, d:9}; kartM.material.color.set(h.e.type==="red"?"#e01020":"#ffd400").convertSRGBToLinear(); kartM.visible = true; } } }
  function topHL(h, u, t, dt){
    const B = ball.position, sc = h.sc, set = (x,y,z) => roll(x,Math.max(R0,y),z), b = h.top.find(q=>u>=q.t0&&u<q.t1);
    if (b){ if (h.sonB!==b){ h.sonB = b; h.bb = [B.x,B.y,B.z]; }
      const k = (u-b.t0)/(b.t1-b.t0), g = clamp((u-b.t0)/.2,0,1);
      if (b.tip==="dur") set(b.a[0],b.a[2],b.a[1]);
      else if (b.tip==="in"){ const e = 1-(1-k)*(1-k); set(mix(b.a[0],b.b[0],e), b.a[2]-(b.a[2]-R0)*k*k, mix(b.a[1],b.b[1],e)); }
      else if (b.tip==="sur"){ const p = b.p; if (!p) return; let [x,z] = surus(p), y = R0; const nx = h.top[h.top.indexOf(b)+1]; if (nx && nx.a && nx.tip==="uc"){ const s = ease(clamp((u-(b.t1-.42))/.34,0,1)); x = mix(x,nx.a[0],s); z = mix(z,nx.a[1],s); } if (u<.9 && p.of) { } set(mix(h.bb[0],x,g), mix(h.bb[1],y,g), mix(h.bb[2],z,g)); }
      else ucusTop(b, k, set); return; }
    // kitap bitti: sonuç
    const k = u-h.te, g = h.to && [h.to[0]*h.m,h.to[1],h.to[2]*h.m]; if (!g || !sc.sut){ const sb = h.top[h.top.length-1]; if (sb && sb.b){ if (h.id==="calimat" || h.id==="ofsayt"){ } else set(B.x,Math.max(R0,B.y-dt*3),B.z); } if (h.rol[sc.kapan]){ const q = surus(h.rol[sc.kapan]); set(mix(B.x,q[0],Math.min(1,dt*9)),R0,mix(B.z,q[1],Math.min(1,dt*9))); } else if (h.id==="ofsayt"){ const q = surus(h.sh); set(mix(B.x,q[0],Math.min(1,dt*7)),R0,mix(B.z,q[1],Math.min(1,dt*7))); } return; }
    if (!h.hit){ h.hit = 1; if (h.kind==="goal"){ crowdU.go = 1; net(g); } else if (h.kind!=="wide") crowdU.go = .4; else crowdU.go = .22; h.yz = Math.sign(g[2])||1; }
    const X = L*h.m;
    if (h.kind==="goal"){ const q = Math.min(1,k/.15), hz = sc.D>1 ? .8 : 1; set(X+h.m*(.1+q*1.72*hz), Math.max(R0, g[1]-4.9*k*k*.9+(k>.5?0:0)), g[2]*(1+q*.03)); }
    else if (h.kind==="save"){
      if (h.tutar){ const K = h.K, v = topHL.v||(topHL.v=new T.Vector3()); let x=0,y=0,z=0; for (const i of [4,6]){ v.set(0,-.3,.05); K.b[i].updateWorldMatrix(true,false); v.applyMatrix4(K.b[i].matrixWorld); x+=v.x/2; y+=v.y/2; z+=v.z/2; } const s = Math.min(1,k/.08); set(mix(B.x,x,s),mix(B.y,y,s),mix(B.z,z,s)); }
      else if (h.korner) set(X-h.m*.9+h.m*k*5.5, Math.max(R0,g[1]+3.2*k-5.5*k*k), h.yz*(Math.abs(g[2])+k*6.5)); else set(X-h.m*(.9+k*5.5*Math.exp(-k*.5)), zip(g[1],2.4,k), h.yz*(Math.abs(g[2])+k*7*Math.exp(-k*.45))); }
    else if (h.kind==="post"){ const ust = g[1]>2.3; set(X-h.m*(k*(ust?6.5:9)*Math.exp(-k*.5)), zip(g[1],ust?1.6:.6,k), g[2]+(ust?h.yz*k*1.5:-h.yz*k*4.5)); }
    else set(g[0]+h.m*k*8*Math.exp(-k*.7), zip(g[1],1.2,k), g[2]*(1+k*.28));
  }
  // zıplayan top: yere değince enerjisinin yarısını kaybeder
  function zip(y, v, k){ let T0 = 0; for (let i=0;i<5;i++){ const g = 9.8, s = (v+Math.sqrt(v*v+2*g*Math.max(0,y-R0)))/g; if (k-T0<s){ const d = k-T0; return y+v*d-g/2*d*d; } T0 += s; v = (g*s-v)*.55; y = R0; if (v<.5) break; } return R0; }
  function ucusTop(b, k, set){ const D = b.t1-b.t0, n = hyp(b.b[0]-b.a[0],b.b[1]-b.a[1])||1, px = -(b.b[1]-b.a[1])/n, pz = (b.b[0]-b.a[0])/n, e = Math.sin(k*Math.PI)*(b.egri||0), s = b.hava ? k*(1.12-.12*k) : k*(1.26-.26*k), yer = b.a[2]<.3&&b.b[2]<.3&&!b.hava, y = yer ? R0+Math.abs(Math.sin(k*D*9))*.05*(1-k) : b.hava ? mix(b.a[2],b.b[2],k)+4.9*D*D*k*(1-k) : mix(b.a[2],b.b[2],k)+Math.min(.6,4.9*D*D)*k*(1-k)*1.2; set(mix(b.a[0],b.b[0],s)+px*e, y, mix(b.a[1],b.b[1],s)+pz*e); }
  function sevin(p, h, u, dt){
    const k = u-h.te, S0 = h.sh; if (!h.sv){ const r = q3(); h.sv = {v: r<.26?0:r<.44?1:r<.66?2:r<.86?3:4, x:(L-3.5-q3()*5)*h.m, z:(Math.sign(S0.z)||1)*(W-4-q3()*4)}; h.svt = vt; }
    const v = h.sv.v, ek = vt-(h.svt||vt);
    if (p===S0){ const kay = v===2 && ek>.95; go(p, h.sv.x, h.sv.z, kay?Math.max(0,5.5-(ek-.95)*4.4):v===3?5:6.6, dt); if (k>.3 && (!p.act || p.act.k!=="sevinc")) p.act = {k:"sevinc", v, t:v===2?h.svt+.4:vt, d:9}; }
    else if (p.side===h.s && !p.gk){ if (!h.kutla) h.kutla = P[h.s].filter(q=>!q.gk&&q!==S0).sort((a,b)=>yakinlik(a,S0)-yakinlik(b,S0)); const d = yakinlik(p,S0), i = h.kutla.indexOf(p), a = S0.dir+Math.PI+(i-2)*.62; if (i<5) go(p, S0.x+Math.sin(a)*(1.5+(i%2)*.5), S0.z+Math.cos(a)*(1.5+(i%2)*.5), d<2.4?S0.sp+.6:6.9, dt); else go(p, S0.x, S0.z, d>16?4.6:0, dt); if (k>.35 && (!p.act || p.act.k!=="sevinc")) p.act = {k:"sevinc", v:[0,3,0,4,3][i%5], t:vt, d:9}; }
    else if (p.side===h.s) { go(p,p.x,p.z,0,dt); if (k>.5 && !p.act) p.act = {k:"sevinc", v:3, t:vt, d:9}; }
    else { if (!p.kay && (p.act || p.ph>1.4)) go(p, p.x, p.z, 0, dt); if (k>.35+(p.ph%1.3) && !p.act && p!==h.K && p.ph>1.4) p.act = {k:"uzgun", t:vt, d:9}; if (!p.act && !p.kay && p.ph<=1.4){ const b = basla(p); go(p, b[0], b[1], 1.5, dt); } }
  }
  function net(g){ const n = nets.find(x=>x.userData.s===Math.sign(g[0])); if (!n) return; n.userData.hit = {t:vt, y:g[1]-GH/2, z:g[2]}; }
  function netStep(t){ for (const n of nets){ const H = n.userData.hit; if (!H) continue; const k = t-H.t, a = n.geometry.attributes.position, o = n.userData.o, amp = k>1.6 ? 0 : Math.exp(-k*2.6)*Math.cos(k*9)*.75+.12*Math.exp(-k);
      for (let i=0;i<a.count;i++){ const dz = -o[i*3]-H.z, dy = o[i*3+1]-H.y; a.setZ(i, o[i*3+2]+n.userData.s*amp*Math.exp(-(dz*dz+dy*dy)/1.6)); } a.needsUpdate = true; if (k>1.6) n.userData.hit = null; } }
  function roll(x,y,z){ const b = ball.position, dx = x-b.x, dz = z-b.z, d = hyp(dx,dz); if (d>1e-4 && d<6){ roll.ax = roll.ax||new T.Vector3(); roll.q = roll.q||new T.Quaternion(); roll.ax.set(dz/d,0,-dx/d); roll.q.setFromAxisAngle(roll.ax, d/R0*.55); ball.quaternion.premultiply(roll.q); } b.set(x,y,z); }

  // ---- tekrar: sahne kaydedilir, ağır çekim başka açıdan oynar ----
  function kaydet(h, t){ if (h.kay.length && t-h.kay[h.kay.length-1].t<.022) return; const A = [...HEP(),...HK], n = O.NB*4, w = n+10, a = new Float32Array(A.length*w); A.forEach((p,i)=>{ a.set([p.x,p.z,p.dir,p.ry,p.uu,p.tl,p.eg,0,0,0], i*w); a.set(p.cq, i*w+10); }); h.kay.push({t, u:h.u, a, b:ball.position.toArray(), q:ball.quaternion.clone()}); if (h.kay.length>260) h.kay.shift(); }
  function tekrarKare(dt){
    const r = rp, K = r.h.kay, n = O.NB*4, w = n+10; r.u += dt*(r.u>r.h.ts-.12 && r.u<r.h.ts+.16 ? r.hz*.62 : r.hz); let i = r.i||0; while (i<K.length-2 && K[i+1].u<r.u) i++; r.i = i; const a = K[i], b = K[i+1]||a, k = clamp((r.u-a.u)/Math.max(.001,b.u-a.u),0,1);
    [...HEP(),...HK].forEach((p,j)=>{ const A = a.a, B = b.a, o = j*w, g = x => mix(A[o+x],B[o+x],k); if (o+w>A.length) return; p.x = g(0); p.z = g(1); let d = B[o+2]-A[o+2]; d = Math.atan2(Math.sin(d),Math.cos(d)); p.dir = A[o+2]+d*k; p.ry = g(3); p.uu = g(4); p.tl = g(5); p.eg = g(6); for (let q=0;q<n;q+=4){ let s = 0; for (let z=0;z<4;z++) s += A[o+10+q+z]*B[o+10+q+z]; const f = s<0?-k:k; let l = 0; for (let z=0;z<4;z++){ const v = A[o+10+q+z]*(1-k)+B[o+10+q+z]*f; p.cq[q+z] = v; l += v*v; } l = 1/Math.sqrt(l||1); for (let z=0;z<4;z++) p.cq[q+z] *= l; } O.uygula(p); });
    ball.position.set(mix(a.b[0],b.b[0],k),mix(a.b[1],b.b[1],k),mix(a.b[2],b.b[2],k)); ball.quaternion.copy(a.q).slerp(b.q,k); if (!r.net && r.h.kind==="goal" && r.u>=r.h.te){ r.net = 1; net([r.h.to[0]*r.h.m,r.h.to[1],r.h.to[2]*r.h.m]); }
  }
  async function tekrar(h, hz){ if (!live || gorunmez() || h.kay.length<20 || rp || quality===0 && !TAM) return; const a = Math.max(h.kay[0].u, h.ts-(h.sc.sut==="kafa"||h.sc.sut==="vole"?.95:.75)), b = Math.min(h.te+.42, h.kay[h.kay.length-1].u); const l = ["kalearka","yan","arka","tepe","direk"].filter(x=>x!==h.kam && !(x==="tepe"&&cam.aspect<1.35)); rp = {h, u:a, hz, kam: h.pen ? ["kalearka","yan","direk"][Math.floor(q3()*3)] : l[Math.floor(q3()*l.length)]}; camM.cut = true; rozet(I3("TEKRAR","REPLAY","REPETICIÓN")); tag(h.sh); await wait((b-a)/hz+.12+.3/hz*.3); rp = null; rozet(""); camM.cut = true; }
  function rozet(x){ const e = box && box.querySelector(".m3-tekrar"); if (e){ e.textContent = x; e.classList.toggle("on", !!x); } }

  // ---- kamera ----
  function acilar(k, h, B, tall){ // hücum çerçevesinden dünya
    const m = h.m, sc = h.sc, f = sc.from || [B.x*m,0,B.z*m], to = sc.to || [L,1,0], a = Math.atan2(to[2]-f[2],to[0]-f[0]), bx = B.x*m, bz = B.z*m, q = Math.sqrt(tall);
    switch (k){
      case "arka": return [[clamp(bx,-9,f[0])-9.5*Math.cos(a), 2.9, clamp(bz,f[2]-9,f[2]+9)-9.5*Math.sin(a)], [mix(bx,L,.45),1.3,mix(bz,to[2]*.3,.35)], 32*q, 4];
      case "arkaduran": return [[f[0]-8.5*Math.cos(a)-1.2*Math.sin(a), 2.5, f[2]-8.5*Math.sin(a)+1.2*Math.cos(a)], [L,1.5,to[2]*.25], 30*q, 5];
      case "kalearka": return [[L+8.6,4.6,(f[2]>0?-4:4)], [mix(bx,42,.4),.9,bz*.55], 40*q, 5];
      case "direk": return [[L+2.9,.95,(to[2]>0?-1:1)*5.4], [mix(bx,46,.25),1.1,bz*.8], 42*q, 6];
      case "kornerkam": { const y = sc.P.as&&sc.P.as[0][2]>0?1:-1; return [[L-9,8.2,y*29], [mix(bx,47.5,.55),1.1,mix(bz,0,.72)], 27*q, 4]; };
      case "yan": return [[clamp(bx,24,48)-1.5,1.9,(f[2]>=0?1:1)*Math.min(31,f[2]+13)], [mix(bx,L-3,.25),1.25,bz*.9], 30*q, 5];
      case "tepe": return [[mix(bx,42,.35)-7,24,bz*.6], [mix(bx,44,.35),0,bz*.75], 30*q, 6];
      case "yakin": return [[clamp(mix(bx,34,.45),12,38), 8.2, 37*m], [mix(bx,L-5,.24),1,bz*.9], 20.5*Math.min(1.2,tall), 4];
      case "faul": { const y = sc.yer||[0,0]; return [[y[0]-5.5,2.1,y[1]+(m>0?1:-1)*8.5], [mix(bx,y[0],.8),.9,mix(bz,y[1],.8)], 34*q, 4]; }
      case "pen": return [[L-11-8.4-(1-Math.min(1,h.u||0))*1.4,2.45,(h.sh.tip.sol?-1:1)*2.2], [L,1.3,0], 32*q, 6];
      default: return [[29,9.5,41*m], [mix(bx,48,.36),1.1,bz*.86], 18.5*Math.min(1.16,tall), 4];
    } }
  // maçın ana kamerası: hep aynı kenardan bakar, biz hep sağa hücum ederiz; taktik açıda sahanın yarısından fazlası görünür
  function kenar(B, on){ const dar = cam.aspect<1.35; let bx = B.x, ac = 1;
    if (hl && hl.sc.sut && KAM!=="taktik"){ const u = hl.u||0, e = ease(clamp((u-hl.sc.ts+1.5)/1.1,0,1)), g = Math.max(0,L-B.x*hl.m), f0 = hl.sc.from ? L-hl.sc.from[0] : g, y = e*clamp((f0-9)/14,0,1)*(1-ease(clamp((u-hl.te-.5)/1.2,0,1))); bx = B.x+hl.m*y*Math.min(dar?clamp(box.clientWidth/2/ppm*.6,4,14):10, g*(dar?.5:.42)); ac = 1+y*(dar?clamp(g/24,.35,1):.22); }
    if (KAM==="taktik"){ const x = clamp(B.x,-34,34); return [[x*.9, 50, 50], [x, 0, clamp(B.z*.5,-13,13)], dar?31:29, 2]; }
    const x = clamp(bx,-46,46), y = clamp((Math.abs(B.x)-22)/20,0,1); return [[x*.86, 20, 56.5], [x+on, .5, clamp(B.z*.85,-24,26)], (16.6-1.4*y)*(dar?.9:1)*ac, 2.8]; }
  function camera(t, dt){
    const B = ball.position, tall = clamp(1.78/cam.aspect,.9,1.7); let p, l, f = 27, k = 3; const h = rp ? rp.h : hl;
    if (rp){ const c = acilar(rp.kam, h, B, tall), m = h.m; p = [c[0][0]*m,c[0][1],c[0][2]*m]; l = [c[1][0]*m,c[1][1],c[1][2]*m]; f = c[2]*.92; k = c[3]+2; }
    else if (camM.mode==="hl" && h){ const u = h.u||0, m = h.m, S1 = h.sh, sc = h.sc;
      if (h.kind==="goal" && sc.sut && u>h.te+(h.pen?.75:.62)){ if (!h.cc){ h.cc = 1+Math.floor(q3()*3); camM.cut = true; } const d = S1.dir, [a,b] = vec(d), s = h.sv&&h.sv.v===2;
        p = h.cc===1 ? [S1.x+a*5+b*1.6,s?1:1.65,S1.z+b*5-a*1.6] : h.cc===2 ? [S1.x+a*3.9-b*2.2,1.2,S1.z+b*3.9+a*2.2] : [S1.x+a*7+b*3,3.1,S1.z+b*7-a*3]; l = [S1.x,s&&S1.sp<4?.95:1.32,S1.z]; f = 30*Math.sqrt(tall); k = 4.5; }
      else if (sc.hakem && u>sc.te-.15){ if (!h.cc){ h.cc = 1; camM.cut = true; } const H = HK[0], D = h.rol.d1 || S1, ox = D.x-H.x, oz = D.z-H.z, n = hyp(ox,oz)||1, i = ox>0?1:-1, mx = (H.x+D.x)/2, mz = (H.z+D.z)/2, u2 = 5.2+Math.min(3,n*.5); p = [mx-oz/n*i*u2, 1.9, mz+ox/n*i*u2]; l = [mx,1.45,mz]; f = 32*Math.sqrt(tall); k = 5; if (hud.tp!==D) tag(D); }
      else if (sc.bayrak && u>sc.te+.1){ if (!h.cc){ h.cc = 1; camM.cut = true; } const H = HK[h.s?2:1], i = H.z>0?-1:1; p = [H.x+2.4*m,1.7,H.z+5.5*i]; l = [H.x,1.5,H.z]; f = 30*Math.sqrt(tall); }
      else if (sc.hakem===false && h.id==="sakat" && u>1.5){ p = [S1.x+3.2,2,S1.z+4.6]; l = [S1.x,.45,S1.z]; f = 30*Math.sqrt(tall); k = 2.5; }
      else { const c = acilar(h.kam, h, B, tall); p = [c[0][0]*m,c[0][1],c[0][2]*m]; l = [c[1][0]*m,c[1][1],c[1][2]*m]; f = c[2]; k = c[3]; if (h.kam==="tv" && (TAM || KAM!=="sinema") && !h.pen) [p,l,f,k] = kenar(B, m*3); } }
    else [p,l,f,k] = kenar(B, poss.side?-2:2);
    if (camM.sabit){ [p,l,f] = camM.sabit; camM.cut = true; }
    // sevinç kamerasının önünü kapatan olmasın
    { const yk = !rp && h && h.cc && h.sh; for (const q of HEP()){ let g = true; if (yk && q!==h.sh){ const ax=h.sh.x-p[0], az=h.sh.z-p[2], n=hyp(ax,az)||1, bx2=q.x-p[0], bz2=q.z-p[2], o=(bx2*ax+bz2*az)/n, y=Math.abs(bx2*az-bz2*ax)/n; if (o>-1 && o<n-.5 && y<.35+o*.16) g = false; } q.G.visible = g; } }
    const near = !(p[2]>W+4); if (stands.g[3].visible!==near){ stands.g[3].visible = near; stands.im.count = near ? stands.all : stands.farN; }
    const a = camM.cut ? 1 : 1-Math.exp(-dt*k); if (camM.cut) camM.kes = true; camM.cut = false;
    camM.p = camM.p ? camM.p.map((v,i)=>mix(v,p[i],a)) : p; camM.l = camM.l ? camM.l.map((v,i)=>mix(v,l[i],a)) : l; camM.fov = mix(camM.fov,f,a);
    cam.position.set(...camM.p); cam.lookAt(...camM.l); if (Math.abs(cam.fov-camM.fov)>.01){ cam.fov = camM.fov; cam.updateProjectionMatrix(); }
    const s = ort.o.poz; sun.target.position.set(camM.l[0],0,camM.l[2]); sun.position.set(camM.l[0]+s[0],s[1],camM.l[2]+s[2]); if (ort.yag && ort.yag.visible) ort.yag.position.set(mix(camM.p[0],camM.l[0],.45),-((t*24)%24),mix(camM.p[2],camM.l[2],.45));
  }
  function tag(p){ hud.tp = p; if (hud.tag) hud.tag.textContent = p && p.n ? short(p.n) : ""; }
  function tagStep(){
    if (!hud.tag) return; const p = hud.tp, H = hl; if (!p || (H && H.pen && !H.cc) || (H && !H.cc && H.u>H.te+.3)){ hud.tag.style.opacity = 0; return; }
    const v = tagStep.v || (tagStep.v = new T.Vector3()); v.set(p.x,2.2*p.boy+(p.G.position.y||0),p.z).project(cam); const w = box.clientWidth, h = box.clientHeight, x = (v.x+1)/2*w, y = (1-v.y)/2*h, hw = hud.tag.offsetWidth/2+4, yy = Math.max(y, y<62 && w<700 ? 62 : 0);
    hud.tag.style.opacity = x>-20 && x<w+20 && y>26 && v.z<1 ? 1 : 0; hud.tx = [x-hw,yy-26,x+hw,yy]; hud.tag.style.transform = `translate(${clamp(x,hw,w-hw).toFixed(1)}px,${yy.toFixed(1)}px) translate(-50%,-100%)`;
  }

  // ---- kim nerede: isimler, top sahibinin halkası, radar ----
  function tutan(){ const B = ball.position;
    if (!hl) return fly ? (vt<fly.t ? [fly.o,1] : [fly.to,.4]) : [poss.own,1];
    const h = hl, u = h.u||0, i = h.top.findIndex(q=>u>=q.t0&&u<q.t1), b = h.top[i]; if (h.pen || h.cc || h.sc.hakem!=null || !b || (h.sc.sut && u>=h.sc.ts-.02)) return null;
    if (b.tip==="sur") return [b.p,1]; if (b.tip==="dur") return [P[h.s].filter(p=>!p.gk).sort((a,c)=>hyp(a.x-B.x,a.z-B.z)-hyp(c.x-B.x,c.z-B.z))[0],1];
    const n = h.top.slice(i+1).find(q=>q.tip==="sur"); return [n && n.p || h.sh, .4]; }
  const ekranda = () => !rp && !(hl && hl.cc) && !(hl && hl.pen);
  function isaret(){ let gz = .9; if (!rp){ const q = tutan(); if (q && q[0]){ gz = q[1]; if (q[0]!==hud.tp) tag(q[0]); } } const p = hud.tp, g = halka && p && ekranda() && !(hl && hl.sc.sut && hl.u>hl.te+.3); if (!halka) return; halka.visible = !!g; if (g){ halka.material.opacity = gz; halka.k.material.opacity = gz*.8; halka.scale.setScalar(KAM==="taktik"?1.5:1); halka.position.x = p.x; halka.position.z = p.z; if (halka.s!==p.side){ halka.s = p.side; halka.material.color.set(RNK[p.side][0]).convertSRGBToLinear(); } } }
  // sahada seçilen renk: koyu lacivert gibi çimde kaybolan renk yerine formanın öbür rengi; iki takım birbirine benzemesin
  const rgb = c => { const k = String(c).replace("#",""), h = k.length===3 ? k.replace(/./g,"$&$&") : k; return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0); }, uzk = (a,b) => { const x = rgb(a), y = rgb(b); return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2]); };
  const ac2 = (c,k) => "#"+rgb(c).map(v=>Math.round(v+(255-v)*k).toString(16).padStart(2,"0")).join("");
  // koyu renk önce kendi tonunda açılır (lacivert mavi kalsın), siyah/beyazda öbür renge geçilir
  function renkSec(c){ const C = "#1d4a23", aday = ([a,b]) => { const o = []; for (const k of [a,b]){ if (uzk(k,C)>=170) o.push(k); else { const q = rgb(k), mx = Math.max(...q); if (mx-Math.min(...q)>28){ const z = q.map(v=>v/mx*235), h = "#"+z.map(v=>Math.round(v).toString(16).padStart(2,"0")).join(""); for (const w of [.12,.3,.5]){ const g = ac2(h,w); if (uzk(g,C)>=190){ o.push(g); break; } } } } } return o; }; const B1 = aday(c[1])[0]||"#ffffff", A1 = [...aday(c[0]),"#ffffff","#ffb703","#4fc3f7"].find(k=>uzk(k,B1)>=180)||"#ffffff"; return [[A1,c[0]],[B1,c[1]]].map(([k,[a,b]])=>[k, uzk(k,a)<=uzk(k,b)?b:a]); }
  function ustBoy(w, h){ if (!ust) return; const k = Math.min(2, window.devicePixelRatio||1); ust.width = Math.round(w*k); ust.height = Math.round(h*k); uc = ust.getContext("2d"); uc.k = k; }
  function ustCiz(dt){
    if (!uc || !box) return; const w = box.clientWidth, h = box.clientHeight, c = uc; c.setTransform(c.k,0,0,c.k,0,0); if (ust.dolu){ c.clearRect(0,0,w,h); ust.dolu = false; }
    const dar = w<700, B = ball.position, goster = ISIM!=="yok" && ekranda(), v = ustCiz.v||(ustCiz.v = new T.Vector3()), L1 = HEP(), px = dar?11:13; for (const p of L1) p.ub = hyp(p.x-B.x,p.z-B.z); L1.sort((a,b)=>(a.ub-(a.ua>.5?2:0))-(b.ub-(b.ua>.5?2:0)));
    const dolu = [[0,0,Math.min(w*.72,430),42]]; if (RAD) dolu.push([w-(dar?142:222),h-(dar?112:164),w,h]); { const t = hud.tag; if (t && t.style.opacity==="1" && hud.tx) dolu.push(hud.tx); }
    const sn = now(), gov = goster ? L1.slice(0,14).map(p=>{ v.set(p.x,0,p.z).project(cam); const a = (v.x+1)/2*w, b = (1-v.y)/2*h; return [a-.32*ppm,b-1.5*ppm,a+.32*ppm,b-2,p]; }) : []; let n = 0; const enc = ISIM==="hepsi" ? 22 : dar ? 4 : 7; c.font = `700 ${px}px 'Barlow Condensed','Arial Narrow',sans-serif`; c.textBaseline = "middle"; c.textAlign = "left";
    for (const p of L1){ let ok = goster && p!==hud.tp && n<enc && (ISIM==="hepsi" || p.ub<19), x = 0, y = 0;
      if (ok || p.ua>.02){ v.set(p.x,0,p.z).project(cam); x = (v.x+1)/2*w; y = (1-v.y)/2*h+(dar?10:12); if (p.uk!==px+c.k){ p.uk = px+c.k; p.us = soy(p.n); p.uw = c.measureText(p.us).width; } const g = p.uw/2+8, q = [x-g,y-px*.75,x+g,y+px*.75]; if (v.z>1 || x<-g || x>w+g || y>h+6 || y<30) ok = false; const cak = dolu.some(d=>q[0]<d[2]&&q[2]>d[0]&&q[1]<d[3]&&q[3]>d[1]); if (cak) ok = false; if (!p.ug && ok && (sn<(p.uson||0)+.8 || gov.some(d=>d[4]!==p&&q[0]+4<d[2]&&q[2]-4>d[0]&&q[1]+3<d[3]&&q[3]>d[1]))) ok = false; else if (p.ug && !ok && sn<p.uilk+1.2 && goster && !cak && p!==hud.tp && v.z<1) ok = true; if (ok!==!!p.ug){ p.ug = ok; if (ok) p.uilk = sn; else p.uson = sn; } if (ok){ n++; dolu.push(q); } } else if (p.ug){ p.ug = false; p.uson = sn; }
      p.ua = goster && p!==hud.tp ? clamp((p.ua||0)+(ok?dt*6:-dt*8),0,1) : 0; if (p.ua<.03) continue; ust.dolu = true; const g = p.uw/2+4; c.globalAlpha = p.ua*.9; c.fillStyle = "#0b0312b8"; c.fillRect(x-g-3,y-px*.68,p.uw+11,px*1.36); c.fillStyle = RNK[p.side][0]; c.fillRect(x-g-3,y-px*.68,3,px*1.36); c.fillStyle = "#fff"; c.fillText(p.us,x-g+3,y+.5); }
    c.globalAlpha = 1; radar();
  }
  const soy = n => { const a = String(n||"").split(" "); return a.length>1 ? a.slice(1).join(" ") : n; };
  function radar(){
    const e = hud.rad; if (!e) return; const g = RAD && !rp && !(hl && (hl.pen || hl.cc)); if (e.ac!==g){ e.ac = g; e.kutu.style.opacity = g?1:0; } if (!g) return; const s = now(); if (s-radT<.045) return; radT = s;
    const k = Math.min(2, window.devicePixelRatio||1), w = e.clientWidth, h = e.clientHeight; if (!w) return; if (e.width!==Math.round(w*k)){ e.width = Math.round(w*k); e.height = Math.round(h*k); } const c = e.getContext("2d"); c.setTransform(k,0,0,k,0,0);
    const X = x => (x+L+1.5)/(2*L+3)*w, Y = z => (z+W+1.5)/(2*W+3)*h, kx = w/(2*L+3), dik = (a,b,d,f) => c.strokeRect(X(a),Y(b),(d-a)*kx,(f-b)*h/(2*W+3)); c.fillStyle = "#1d4a23"; c.fillRect(0,0,w,h); c.strokeStyle = "#ffffff80"; c.lineWidth = 1;
    dik(-L,-W,L,W); dik(-L,-20.16,-L+16.5,20.16); dik(L-16.5,-20.16,L,20.16); c.beginPath(); c.moveTo(X(0),Y(-W)); c.lineTo(X(0),Y(W)); c.stroke(); c.beginPath(); c.arc(X(0),Y(0),9.15*kx,0,7); c.stroke();
    { const x = X(clamp(camM.l[0],-L,L)), a = Math.min(w*.5, box.clientWidth/2/ppm*kx); c.fillStyle = "#ffffff14"; c.fillRect(x-a,0,a*2,h); } // kameranın gördüğü yer
    const rr = w>160 ? 4.6 : 3.3; for (const p of HEP()){ const [a,b] = RNK[p.side]; c.beginPath(); c.arc(X(p.x),Y(p.z),p===hud.tp?rr+1.2:rr,0,7); c.fillStyle = p.gk ? p.gr : a; c.fill(); c.lineWidth = 1.3; c.strokeStyle = p===hud.tp ? "#fff" : p.gk ? a : b; c.stroke(); }
    const B = ball.position; c.beginPath(); c.arc(X(clamp(B.x,-L-1,L+1)),Y(clamp(B.z,-W-1,W+1)),rr*.62,0,7); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "#000"; c.stroke();
  }
  // maç bilgisi: ekranda oynanmış olaylardan sayılır
  function bilgi(){ const e = $("m3ist"); if (!e || !devam) return; const M = devam[0], E = (M.ev||[]).slice(0,M._shown||0), say = (s,...t) => E.filter(x=>x.side===s && t.includes(x.type)).length, sat = [[I3("Şut","Shots","Tiros"),["goal","save","post","wide"]],[I3("İsabetli","On target","A puerta"),["goal","save"]],[I3("Sarı","Yellow","Amarillas"),["yellow"]],[I3("Kırmızı","Red","Rojas"),["red"]]];
    e.innerHTML = sat.filter(([,t])=>t[0]!=="red"||say(0,"red")+say(1,"red")).map(([a,t])=>`<span><b>${say(0,...t)}</b><i>${esc(a)}</i><b>${say(1,...t)}</b></span>`).join(""); }

  let tk = 0, tkS = 0, tkO = 0, adimK = 1, boyut = false;
  function frame(ts){
    if (!live || !box || !box.isConnected){ live = false; raf = 0; if (wake) wake(); return; } raf = requestAnimationFrame(frame);
    const r = ts>0 ? ts/1000 : now(), tik = r-tkS; tkS = r; if (tik>0 && tik<.05) tkO = tkO ? mix(tkO,tik,.04) : tik; adimK = tkO<.0052 ? 2 : tkO>.0058 ? 1 : adimK;
    if (tik<.03 && ++tk%adimK) return; // 240-280 Hz ekranda iki karede bir çizilir: aralık eşit kalır, ekran kartı boşa ısınmaz
    const ham = Math.max(0,r-last); last = r; if (gorunmez()) return; kalite(ham); if (boyut){ boyut = false; size(); }
    if (ham<.06) ort1 = ort1 ? mix(ort1,ham,.12) : ham; const dt = (ham>.6 ? .016 : Math.min(.1, ham<.06 ? mix(ham,ort1,.5) : ham))*(TAM?hiz:1); let kalan = dt; // ufak oynamalar yumuşar; uzun duraklamadan sonra hızlı sarma olmaz
    while (kalan>1e-5){ const d = Math.min(.05, kalan); kalan -= d; vt += d; const t = vt; if (rp) tekrarKare(d); else adim(t, d); netStep(t); }
    for (let i=bekle.length-1;i>=0;i--) if (vt>=bekle[i].v) bekle[i].bit();
    if (!live) return;
    crowdU.value = mix(crowdU.value, crowdU.go||0, 1-Math.exp(-dt*(crowdU.go?6:1.2))); crowdU.go = (crowdU.go||0)*Math.exp(-dt*.55); if (crowdU.go<.03) crowdU.go = 0; crowdU.t.value = vt%1000;
    for (const x of led.user) x.offset.x = (vt*.02)%1;
    camera(vt,dt); { const d = hyp(camM.p[0]-ball.position.x, camM.p[1], camM.p[2]-ball.position.z); ppm = box.clientHeight/(2*d*Math.tan(cam.fov*Math.PI/360)); const b = clamp((box.clientWidth<700?8.5:12)/(2*R0*ppm),1,2.6); topM.scale.setScalar(b); topM.position.copy(ball.position); topM.position.y += R0*(b-1); topM.quaternion.copy(ball.quaternion); }
    if (altT && now()>altT){ altT = 0; const a = $("m3-alt"); if (a) a.classList.remove("on"); } isaret(); atla++; if (quality>=3 && ort1>.0095 || atla%2===0 || camM.kes){ rd.shadowMap.needsUpdate = true; camM.kes = false; } rd.render(scene,cam); tagStep(); ustCiz(dt);
  }
  // yavaş cihaz: çözünürlük kademe kademe iner, rahatlayınca geri çıkar. Sekme arkadayken gelen seyrek kareler sayılmaz.
  function kalite(ham){
    if (ham>.3){ frames = slow = 0; return; } frames++; slow += ham; if (frames<40) return; const o = slow/frames; frames = slow = 0;
    if (o>.036 && quality>0){ quality = Math.max(0, quality-(o>.06?2:1)); dusTop++; iyi = 0; size(); } else if (o>.05 && quality===0){ if (++agir===3) kumanda(); } else if (o<.0185 && quality<3 && !YAZ && dusTop<3){ if (++iyi>9){ iyi = 0; quality++; size(); } } else iyi = 0;
  }
  function adim(t, dt){
    turn.dt = dt;
    if (hl) runHL(t,dt); else {
      if (fly){ const o = fly.o, to = fly.to; if (t<fly.t){ const q = surus(o), f = O.temas(fly.k,fly.mir,o.boy), [a,b] = vec(fly.th), w = ease(clamp(1-(fly.t-t)/.3,0,1)), x = o.x+(b*f[0]+a*(f[2]+.1)), z = o.z+(-a*f[0]+b*(f[2]+.1)); roll(mix(q[0],x,w),R0,mix(q[1],z,w)); }
        else { if (!fly.a){ fly.a = ball.position.toArray(); poss.own = null; const n = hyp(fly.y[0]-fly.a[0],fly.y[1]-fly.a[2])||1; fly.b = [fly.y[0]-(fly.y[0]-fly.a[0])/n*.45, fly.y[1]-(fly.y[1]-fly.a[2])/n*.45]; } const k = clamp((t-fly.t)/fly.d,0,1), s = fly.h ? k : k*(1.26-.26*k); roll(mix(fly.a[0],fly.b[0],s), fly.h ? R0+4.9*fly.d*fly.d*k*(1-k) : R0+Math.abs(Math.sin(k*14))*.03*(1-k), mix(fly.a[2],fly.b[1],s)); if (k>.8 && !fly.al){ fly.al = 1; if (!to.act) to.act = {k:"stop", t, d:.45, y:fly.h?1:.1}; } if (k>=1 && (hyp(to.x-fly.b[0],to.z-fly.b[1])<1.35 || t>fly.t+fly.d+3)){ fly = null; poss.own = to; poss.side = to.side; poss.next = t+.7+q3()*1.5; to.kt = 0; } } }
      else if (poss.own){ const q = surus(poss.own), g = Math.min(1,dt*(hyp(q[0]-ball.position.x,q[1]-ball.position.z)>1?4:13)); roll(mix(ball.position.x,q[0],g), mix(ball.position.y,R0,Math.min(1,dt*8)), mix(ball.position.z,q[1],g)); }
      ambient(t); moveAmbient(t,dt); hakemler(t,dt);
      if (kur){ const gec = t-kur.t, d = kur.bas && hyp(kur.bas.x-kur.b0[0],kur.bas.z-kur.b0[1]); if ((poss.own===kur.bas && !fly && gec>1.3 && d<2 && [...kur.yer].every(([p,q])=>p.gk || hyp(p.x-q[0],p.z-q[1])<3.2)) || (gec>5.5 && poss.own===kur.bas && !fly) || gec>7.5){ const f = kur.ok; f(); } } }
    for (const p of HEP()) O.poz(p,t,dt,ball.position); for (const p of HK) O.poz(p,t,dt,ball.position);
    if (hl) kaydet(hl, t);
  }
  function size(){ if (!box || !rd) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; rd.setPixelRatio(Math.min(window.devicePixelRatio||1, [YAZ?.55:.7,1,1.25,1.8][quality])); rd.setSize(w,h,false); if (Math.abs(cam.aspect-w/h)>.01) camM.cut = true; cam.aspect = w/h; cam.updateProjectionMatrix(); ustBoy(w,h); }

  const HIZ = () => TAM && S.speed!=="Anında" ? 1 : ({ "Yavaş":1, "Normal":.82, "Hızlı":.5 }[S.speed] || 0);
  let wake = null; // dokununca an atlanır
  // süre sahne saatiyle işler (hızlandırınca kısalır); sekme gizlenirse gerçek saat devreye girer
  const gorunmez = () => !seen || document.hidden;
  function birak(){ if (!live) return; for (const b of bekle.slice()) b.bit(); const k = kur; if (k){ kur = null; k.bit ? k.bit() : k.coz(); } } // ekranda değilken sahne beklenmez, maç akar
  if (typeof document!=="undefined" && document.addEventListener) document.addEventListener("visibilitychange", () => { if (document.hidden) birak(); });
  const wait = (s, atla=true) => gorunmez() ? new Promise(r => setTimeout(r, atla ? 30 : s*1000/(TAM?hiz:1))) : new Promise(r => { let id = 0; const o = {v:vt+Math.max(0,s), bit(){ clearTimeout(id); const i = bekle.indexOf(o); if (i>=0) bekle.splice(i,1); if (wake===o.bit) wake = null; r(); }}; id = setTimeout(o.bit, Math.max(0,s)*1000/(TAM?hiz:1)*1.7+500); bekle.push(o); if (atla) wake = o.bit; });
  // ---- şampiyonluk kupası (kendi tasarımımız): dönen altın kupa + konfeti ----
  let K3 = null;
  async function kupa(el){
    if (!el || !M3_ACIK() || !webgl()) return false;
    try { await lib(); if (!el.isConnected) return false; T = window.THREE; live = false; olu(); if (!rd) build();
      if (!K3){ const sc = new T.Scene(), c = new T.PerspectiveCamera(30,1,.1,50), pmrem = new T.PMREMGenerator(rd), env = new T.Scene(); env.background = new T.Color("#8a7a66");
        for (const [x,y,z,w,h,q] of [[0,6,-4,8,3,"#fff4d8"],[-6,2,3,3,7,"#ffffff"],[6,3,2,2.5,7,"#ffd9a0"],[0,-5,3,9,2,"#5a3a7a"],[3,5,6,4,2,"#ffffff"],[0,1.5,7,5,1.6,"#fff6e0"],[-3.5,-1,6,2,5,"#3a2a4a"]]){ const m = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({color:new T.Color(q).multiplyScalar(3), side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m); }
        sc.environment = pmrem.fromScene(env,.03).texture; const g = new T.Group(), V2 = (x,y)=>new T.Vector2(x,y), gold = new T.MeshStandardMaterial({color:"#ffc43a", metalness:1, roughness:.24, envMapIntensity:1.25}), dark = new T.MeshStandardMaterial({color:"#1b0b26", metalness:.3, roughness:.35});
        g.add(new T.Mesh(new T.LatheGeometry([[0,.34],[.1,.34],[.13,.4],[.1,.52],[.085,.68],[.12,.78],[.2,.84],[.36,.98],[.5,1.2],[.58,1.5],[.62,1.82],[.66,1.98],[.7,2.02],[.68,2.05],[.63,1.99],[.56,1.55],[.46,1.24],[.3,1.02],[0,.95]].map(a=>V2(...a)),72), gold));
        for (const [r,h,y,m] of [[.46,.2,.1,dark],[.4,.14,.27,dark],[.43,.03,.205,gold]]){ const q = new T.Mesh(new T.CylinderGeometry(r,r*1.06,h,64), m); q.position.y = y; g.add(q); }
        for (const s of [1,-1]){ const cu = new T.CatmullRomCurve3([[.6,1.82],[.92,1.9],[1.02,1.62],[.84,1.3],[.48,1.12]].map(a=>new T.Vector3(a[0]*s,a[1],0))); g.add(new T.Mesh(new T.TubeGeometry(cu,40,.045,12), gold)); }
        const st = new T.Shape(); for (let i=0;i<10;i++){ const a = i*Math.PI/5+Math.PI/2, r = i%2?.1:.23; i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r); } for (const q of [1,-1]){ const m = new T.Mesh(new T.ExtrudeGeometry(st,{depth:.04,bevelSize:.015,bevelThickness:.015,bevelSegments:2}), dark); m.position.set(0,1.58,q>0?.56:-.56); m.rotation.y = q>0?0:Math.PI; m.rotation.x = q>0?-.14:.14; g.add(m); }
        const pl = cv(512,128,(x,w,h)=>{ x.fillStyle="#ffc43a"; x.fillRect(0,0,w,h); x.fillStyle="#1b0b26"; x.font="800 92px 'Barlow Condensed',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("SÜPER LİG 7-0",w/2,h/2+6); }); const pm = new T.Mesh(new T.CylinderGeometry(.475,.49,.13,48,1,true,-.75,1.5), new T.MeshStandardMaterial({map:pl, metalness:.5, roughness:.35})); pm.position.y = .1; g.add(pm);
        sc.add(g); const l = new T.DirectionalLight("#ffffff",1.2); l.position.set(2,4,5); sc.add(l);
        const n = 130, cf = new T.InstancedMesh(new T.PlaneGeometry(.07,.11), new T.MeshStandardMaterial({side:T.DoubleSide, roughness:.5}), n), q = []; for (let i=0;i<n;i++){ q.push([(Math.random()-.5)*4.6,Math.random()*4.5,(Math.random()-.5)*2.6-.3,Math.random()*6,.5+Math.random()*.7]); cf.setColorAt(i,new T.Color(["#ffb703","#00d9b8","#ff4d6d","#b388ff","#ffffff"][i%5])); } sc.add(cf); K3 = {sc,c,g,cf,q,d:new T.Object3D()}; }
      K3.sc.background = new T.Color(TH("#1f0a33"));
      el.hidden = false; el.innerHTML = ""; el.append(rd.domElement); rd.domElement.onclick = null; let w = 0, drag = 0, vx = 0, px = null; const on = el; on.onpointerdown = e => { px = e.clientX; }; on.onpointermove = e => { if (px!=null){ vx = (e.clientX-px)*.012; drag += vx; px = e.clientX; } }; on.onpointerup = on.onpointerleave = () => { px = null; };
      const still = typeof matchMedia!=="undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches;
      const fr = () => { if (!el.isConnected || live){ return; } requestAnimationFrame(fr); if (document.hidden || el.closest("[hidden]")) return; if (el.clientWidth!==w){ w = el.clientWidth; rd.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); rd.setSize(w,el.clientHeight,false); K3.c.aspect = w/el.clientHeight; K3.c.updateProjectionMatrix(); }
        const t = now(); if (px==null){ drag += vx; vx *= .95; } K3.g.rotation.y = (still?0:Math.sin(t*.7)*.9)+drag; K3.g.position.y = still?0:Math.sin(t*1.6)*.03; K3.c.position.set(0,1.45,5.1); K3.c.lookAt(0,1.1,0);
        K3.q.forEach((a,i)=>{ const y = 4.2-((a[1]+(still?0:t)*a[4])%4.6), d = K3.d; d.position.set(a[0]+Math.sin(t+a[3])*.15,y,a[2]); d.rotation.set(t*2*a[4]+a[3],t*1.3+a[3],0); d.updateMatrix(); K3.cf.setMatrixAt(i,d.matrix); }); K3.cf.instanceMatrix.needsUpdate = true; const sh = rd.shadowMap.enabled; rd.render(K3.sc,K3.c); };
      fr(); return true;
    } catch(e){ el.hidden = true; return false; }
  }
  const kis = n => { const a = String(n).trim(); return a.length<=7 ? a : a.split(/\s+/)[0].slice(0,11); };
  const ayarOku = () => { KAM = M3_AYAR("kam"); ISIM = M3_AYAR("isim"); RAD = M3_AYAR("radar"); };
  const SONUC = {goal:"goal", save:"save", post:"post", wide:"wide", penS:"save", penM:"wide"};
  function kumanda(){ const k = $("m3kum"); if (!k) return; { const g = $("mgrid"); if (g) g.classList.toggle("m3-var", live); } if (!live || !devam){ k.hidden = true; return; } k.hidden = false; const m = M3_MOD();
    k.innerHTML = `<button type="button" class="m3-k" aria-pressed="${m==="ozet"}" onclick="M3.mod('ozet')">${esc(I3("Özet","Highlights","Resumen"))}</button><button type="button" class="m3-k" aria-pressed="${m==="tam"}" onclick="M3.mod('tam')">${esc(I3("90 dakika","90 minutes","90 minutos"))}</button>${TAM?`<button type="button" class="m3-k m3-hz" aria-label="${esc(I3("Hız","Speed","Velocidad"))}" onclick="M3.hizla()">${hiz}x ${esc(I3("hız","speed","vel."))}</button>`:""}<span class="m3-ara"></span><button type="button" class="m3-k m3-g" onclick="M3.ayar('kam')">${esc(I3("Kamera","Camera","Cámara"))}: <b>${esc({tv:I3("TV","TV","TV"),taktik:I3("Taktik","Tactical","Táctica"),sinema:I3("Sinema","Cinematic","Cine")}[M3_AYAR("kam")])}</b></button><button type="button" class="m3-k m3-g" onclick="M3.ayar('isim')">${esc(I3("İsimler","Names","Nombres"))}: <b>${esc({yakin:I3("Yakın","Near","Cerca"),hepsi:I3("Hepsi","All","Todos"),yok:I3("Kapalı","Off","No")}[M3_AYAR("isim")])}</b></button><button type="button" class="m3-k m3-g" aria-pressed="${M3_AYAR("radar")}" onclick="M3.ayar('radar')">${esc(I3("Radar","Radar","Radar"))}</button><button type="button" class="m3-k m3-eski" onclick="M3.kapat()">${esc(I3("Eski modda devam et","Continue in classic mode","Seguir en modo clásico"))}</button>${YAZ?`<p class="m3-not">${esc(I3("Tarayıcının donanım hızlandırması kapalı, görüntü ondan takılıyor. Tarayıcı ayarlarından açarsan maç akıcı olur.","Hardware acceleration is off in your browser, so 3D will stutter. Turn it on in the browser settings.","La aceleración por hardware del navegador está desactivada. Actívala en los ajustes para que vaya fluido."))}</p>`:agir>=3?`<p class="m3-not">${esc(I3("Cihazın 3D'de zorlanıyor. Eski modda maç daha akıcı olur.","3D is heavy for this device. Classic mode will run smoother.","El 3D va justo en este dispositivo. El modo clásico irá más fluido."))}</p>`:store.get("m3ipucu",0)<3?`<p class="m3-not">${esc(I3("Beklemek istemezsen ekrana dokun, pozisyon geçilir.","Tap the screen to skip a scene.","Toca la pantalla para saltar la jugada."))}</p>`:""}<div class="m3-ist" id="m3ist"></div>`; bilgi(); }
  const api = {
    kupa, ORT, ortam:k=>live&&ortam(k), sahne:(e,k,id)=>sahne(e,k,id), get _h(){ return hl; }, _kam(x){ camM.sabit = x; }, _dur(f){ hold = true; const A=[...P[0],...P[1],...HK]; f(A); }, _adim(d){ vt += d; adim(vt,d); for (let i=bekle.length-1;i>=0;i--) if (vt>=bekle[i].v) bekle[i].bit(); }, get _hk(){ return HK; }, get _pos(){ return poss; }, get _x(){ return {fly,kosu,bask,hucS,cizgi}; }, get _vt(){ return vt; }, get _p(){ return P; }, get _b(){ return ball.position; },
    get on(){ return live; }, get tam(){ return live && TAM; },
    async start(el, M, TT, o){
      live = false; if (!el || !M3_ACIK() || S.speed==="Anında" || typeof requestAnimationFrame==="undefined" || !webgl()) return false;
      try { if (!window.THREE){ const ok = await Promise.race([lib().then(()=>1), new Promise(r=>setTimeout(()=>r(0),5000))]); if (!ok){ // ağ yavaş: maç yazılı başlasın, dosya inince 3D kendiliğinden açılsın
            const d = devam; if ($("m3ac")) $("m3ac").hidden = false; lib().then(()=>{ if (devam && devam===d && !live && M3_ACIK()) api.ac(M3_MOD()); }).catch(()=>{}); return false; } }
        if (!el.isConnected) return false; olu(); if (!rd) build(); seed = (hash(o.name)+Math.floor(Math.random()*1e6))%2147483646+1; TAM = M3_MOD()==="tam";
        box = el; el.hidden = false; el.innerHTML = `<div class="m3-tag" aria-hidden="true"></div><div class="m3-bug" aria-hidden="true"><span class="m3-r0">${esc(myName())}</span><b id="m3-sc">0-0</b><span class="m3-r1">${esc(shortName(o.name))}</span><i id="m3-ck">0'</i></div><div class="m3-rad" aria-hidden="true"><div><span>${esc(kis(myName()))} ▶</span><span>◀ ${esc(kis(o.t.team))}</span></div><canvas></canvas></div><div class="m3-tekrar" aria-hidden="true"></div><div class="m3-alt" id="m3-alt" aria-hidden="true"></div>`;
        ust = document.createElement("canvas"); ust.className = "m3-ust"; ust.setAttribute("aria-hidden","true"); el.prepend(rd.domElement, ust); hud = {tag:el.querySelector(".m3-tag"), tp:null, rad:el.querySelector(".m3-rad canvas")}; hud.rad.kutu = hud.rad.parentNode; ayarOku(); rd.domElement.onclick = () => { if (wake) wake(); };
        devam = [M,TT,o]; rp = null; kurCoz(); camM = {mode:"tv", cut:true, p:null, l:null, fov:27}; hold = false; hl = null; V = 0; for (const b of bekle.slice()) b.bit();
        { const r = q3(); ortam(r<.42?"gece":r<.68?"gunduz":r<.85?"aksam":"yagmur"); }
        setSquads(M,TT,o,true); [0,1].forEach(i=>{ el.style.setProperty("--r"+i, RNK[i][0]); el.style.setProperty("--r"+i+"b", RNK[i][1]); }); ort1 = 0; frames = slow = dusTop = iyi = agir = 0; if (!YAZ) quality = Math.min(3,quality+1); tkO = 0; size(); last = now(); live = true; store.set("m3ipucu", Math.min(3,store.get("m3ipucu",0)+1)); kumanda();
        if (!raf) frame(); if (!api.ro && typeof ResizeObserver!=="undefined") api.ro = new ResizeObserver(()=>{ boyut = true; }); if (api.ro){ api.ro.disconnect(); api.ro.observe(el); }
        if (io) io.disconnect(); if (typeof IntersectionObserver!=="undefined"){ io = new IntersectionObserver(x=>{ seen = x[x.length-1].intersectionRatio>=.04; if (!seen) birak(); }, {threshold:[0,.04,.1]}); io.observe(el); }
        return true;
      } catch(e){ live = false; if (el){ el.hidden = true; el.innerHTML = ""; } kumanda(); return false; }
    },
    bagla(...x){ devam = x; hiz = 1; api.ck = "0'"; },
    macta(){ return !!(devam && $("m3d") && $("m3ac") && S.speed!=="Anında"); },
    // panel kapanınca (devre arası, karar anı) sahne yeniden ekrana gelsin
    gel(){ if (!live) return; const k = y => { try { if (live && Math.abs($("m3d").getBoundingClientRect().top)>24) $("m3d").scrollIntoView({block:"start",behavior:y}); } catch(e){} }; setTimeout(()=>k("smooth"),30); setTimeout(()=>k("auto"),900); },
    // maç önünde boş anda sahne hazırlanır, maça girince takılma olmaz
    hazir(){ if (rd || !M3_ACIK() || S.speed==="Anında" || typeof requestIdleCallback!=="function" || api.hz1 || !webgl()) return; api.hz1 = 1; requestIdleCallback(()=>lib().then(()=>requestIdleCallback(()=>{ try { if (!rd){ build(); ortam("yagmur"); const t = O.tip("ali",5,false,false), m = O.man({ad:"ali",tip:t,t:t.ten,h:t.sac,a:"#e30a17",b:"#fff",desen:1,kol:"#e30a17",yaka:"#fff",s:"#fff",ss:"#fff",o:"#e30a17",ob:"#fff",g:null,n:"#fff",nz:"#e30a17"},5,"ali"), k = new T.Mesh(new T.PlaneGeometry(.1,.1), new T.MeshBasicMaterial({color:"#ffd400", side:T.DoubleSide, toneMapped:false})); scene.add(k); halka.visible = true;
        rd.setSize(64,36,false); cam.position.set(0,20,57); cam.lookAt(0,0,0); rd.shadowMap.needsUpdate = true; rd.render(scene,cam); halka.visible = false; scene.remove(k); O.kill(m); ortam("gece"); rd.render(scene,cam); } } catch(e){} },{timeout:2500})).catch(()=>{ api.hz1 = 0; }),{timeout:2500}); },
    // kamera / isim / radar düğmeleri
    ayar(k){ if (k==="radar") store.set("m3g_radar", !M3_AYAR("radar")); else { const l = k==="kam" ? M3_KAMLAR : M3_ISIMLER; store.set("m3g_"+k, l[(l.indexOf(M3_AYAR(k))+1)%l.length]); } ayarOku(); if (k==="kam"){ if (hl && !hl.pen) hl.kam = "tv"; camM.cut = true; } kumanda(); },
    bar(v){ V = clamp(v||0,-1,1); },
    hud(sc, ck, txt, side){ if (ck!=null) api.ck = ck; if (!live) return; if (sc!=null) bilgi(); const a=$("m3-sc"), b=$("m3-ck"), c=$("m3-alt"); if (a && sc!=null) a.textContent = sc; if (b && ck!=null) b.textContent = ck; if (c && txt!=null){ c.textContent = txt; c.className = "m3-alt on "+(side?"op":"me"); altT = now()+4.5; } },
    pause(x){ hold = !!x; },
    squads(M,TT,o){ if (live) setSquads(M,TT,o,false); },
    // 90 dakika modunda bir maç dakikası (sahne saatiyle)
    dakika(){ return wait(3.1, false); },
    // olayı oynatır; top kaleye/dışarı varınca döner. Görünmüyorsa beklemez.
    async play(e){
      if (!live || !seen || document.hidden) return false; const hz = HIZ(); if (!hz) return false; const kind = SONUC[e.type];
      if (kind && $("m3-alt")) $("m3-alt").classList.remove("on"); if (kind && (e.pen || /^pen/.test(e.type))){ const h = pen3({side:e.side, p:e.p, goal:e.type==="goal", save:e.type==="penS"}); await api.bitir(h, .12); return true; }
      let id, k2 = kind; if (kind){ id = M3_POZ.sec(kind, e.text, son, q3); son.push(id); if (son.length>7) son.shift(); }
      else if (e.type==="yellow"||e.type==="red"){ id = "kart"; k2 = "akis"; } else if (e.type==="inj"){ if (!TAM) return false; id = "sakat"; k2 = "akis"; }
      else if (e.type==="flow" && TAM && e.p){ id = M3_POZ.akis(e.text); if (!id || id==="pasoyun") return false; k2 = "akis"; } else return false;
      { const a = $("m3-alt"); if (a){ a.classList.remove("on"); if (kind){ a.textContent = I3(`${e.side?kis(devam[2].t.team):myName()} atakta`,`${e.side?kis(devam[2].t.team):myName()} attacking`,`Ataca ${e.side?kis(devam[2].t.team):myName()}`); a.className = "m3-alt on "+(e.side?"op":"me"); altT = 0; } } } const kes = !TAM || {frikik:1,korner:1,karambol:1}[id]; if (TAM && !kes) await hazirla(e, k2, id); if (!live) return false;
      const h = hl && hl.e===e ? hl : sahne(e, k2, id, false);
      await api.bitir(h, .12); return true;
    },
    async bitir(h, ek){ await wait(h.te+ek-(vt-h.t0)); if (hl===h && vt-h.t0<h.te) { for (const o of h.olay) if (!o.ok && o[1].t0<h.ts-.6) o.ok = 1; h.t0 = Math.min(h.t0, vt-h.te-ek); } },
    async after(e){
      if (!live || !hl) return; const h = hl, hz = HIZ(), gol = h.kind==="goal" && h.sc.sut; 
      if (gol){ await wait(TAM ? 4.4 : 2.3*hz); if (live) await tekrar(h, TAM?.42:hz<.7?.95:.62); if (live && TAM) { await tekrar(h, .5); } }
      else if (h.sc.sut){ await wait(TAM ? 1.9 : 1.1*hz); if (live && TAM && h.kind!=="wide") await tekrar(h, .5); }
      else await wait(h.sc.biter*(TAM?1.25:hz<.7?.6:.85));
      if (!live) return; for (const p of HEP()){ p.act = null; p.kay = null; p.dus = null; p.kilit = false; p.of = null; } for (const p of HK){ p.act = null; p.kilit = false; } kartM.visible = false;
      camM.mode = "tv"; camM.cut = gol || h.pen || h.kam!=="tv" || !TAM || !!h.cc; hl = null; fly = null; const s = h.s;
      if (gol || h.pen){ for (const p of HEP()){ const b = basla(p); p.x = b[0]; p.z = b[1]; p.vx = p.vz = p.sp = 0; p.dir = p.side ? -Math.PI/2 : Math.PI/2; } roll(0,R0,0); kickoff(gol ? 1-s : s); }
      else { const A = h.sc.sut ? P[1-s].find(p=>p.gk) : h.id==="ortakes"||h.id==="calimat" ? P[1-s].filter(p=>!p.gk).sort((a,b)=>hyp(a.x-ball.position.x,a.z-ball.position.z)-hyp(b.x-ball.position.x,b.z-ball.position.z))[0] : h.id==="ofsayt" ? P[1-s].find(p=>p.gk) : P[s].filter(p=>!p.gk).sort((a,b)=>hyp(a.x-ball.position.x,a.z-ball.position.z)-hyp(b.x-ball.position.x,b.z-ball.position.z))[0]; poss = {side:A.side, own:A, next:vt+.7}; if (camM.cut){ ball.position.set(A.x,R0,A.z); } }
    },
    async kick(k){ if (!live || !seen || document.hidden) return false; const h = pen3(k); await api.bitir(h, .15); return true; },
    async kickAfter(){ if (live){ const h = hl; await wait(1.15*Math.max(.6,HIZ())); if (TAM && h) await tekrar(h,.55); } },
    end(){ devam = null; { const b = $("m3ac"), a = $("m3-alt"), g = $("mgrid"); if (b) b.hidden = true; if (a) a.classList.remove("on"); if (g) g.classList.remove("m3-var"); } hold = true; camM.mode = "tv"; rp = null; rozet(""); if (hl){ hl = null; kickoff(0); } if ($("m3kum")) $("m3kum").hidden = true; },
    stop(){ live = false; rp = null; kurCoz(); for (const b of bekle.slice()) b.bit(); if (wake) wake(); if (box){ box.hidden = true; } kumanda(); },
    hizla(){ hiz = hiz>=4 ? 1 : hiz*2; kumanda(); },
    mod(m){ if (M3_MOD()===m && live) return; M3_MODYAZ(m); TAM = m==="tam"; if (!TAM) hiz = 1; for (const b of bekle.slice()) if (m!=="tam") b.bit(); kumanda(); if (api.degis) api.degis(); },
    // maçın ortasında eski ekrana geç; maç kaldığı dakikadan sürer
    kapat(){ M3_MODYAZ("eski"); api.stop(); const b = $("m3ac"); if (b) b.hidden = false; if (api.degis) api.degis(); },
    async ac(m){ if (!devam) return; M3_MODYAZ(m||"ozet"); const el = $("m3d"), b = $("m3ac"); if (el && await api.start(el, ...devam)){ if (b) b.hidden = true; if (devam) api.hud((devam[0]._sc||[0,0]).join("-"), api.ck); if (api.degis) api.degis(); try { el.scrollIntoView({block:"start",behavior:"smooth"}); } catch(e){} } }
  };
  // 90 dakika modu: kamera kesilmeden pozisyona giriş; oyuncular yerlerini alırken top hücum başlatana gider
  function hazirla(e, kind, id){ return new Promise(r => {
    const s0 = seed; sahne(e, kind, id, true); const h = hl; hl = null; camM.mode = "tv"; camM.cut = false; const yer = new Map(); for (const [p,I] of h.iz){ const q = izde(I,0); if (q) yer.set(p,q); p.of = null; } const ilk = h.top[0], bas = ilk && ilk.p || h.rol.d1, b0 = yer.get(bas) || [0,0];
    const bit = () => { if (kur && kur.bit===bit) kur = null; if (!live){ r(); return; } h.t0 = vt; h.kay = []; for (const p of HEP()){ const q = yer.get(p); p.ix = p.iz = 0; p.kay = p.dus = null; p.of = q ? [p.x-q[0],p.z-q[1]] : null; p.hedefT = 0; } hl = h; poss.own = null; poss.side = h.s; fly = null; camM.mode = "hl"; if (hyp(ball.position.x-b0[0],ball.position.z-b0[1])>9){ camM.cut = true; for (const p of HEP()) p.of = null; } r(); };
    if (hyp(ball.position.x-b0[0],ball.position.z-b0[1])>46 || !bas){ seed = s0; for (const p of HEP()) p.of = null; hl = null; r(); return; }
    poss.side = poss.side; if (!poss.own) poss.own = P[h.s].filter(p=>!p.gk).sort((a,b)=>hyp(a.x-ball.position.x,a.z-ball.position.z)-hyp(b.x-ball.position.x,b.z-ball.position.z))[0]; poss.side = poss.own.side; poss.next = vt+.2; kur = {h, yer, bas, b0, t:vt, ok:bit, bit, coz:r}; setTimeout(()=>{ if (kur && kur.bit===bit) bit(); }, 12000/hiz); }); }
  return api;
})();
