// ---------- 3D maç: sahada koşan oyuncular, top, tribün; gol, kurtarış, direk, aut ve penaltılar canlandırılır ----------
// Maçın sonucunu DEĞİŞTİRMEZ: motorun (09) ürettiği olayları oynatır, zarına dokunmaz (kendi rastgeleliği var: q3).
// three.js sadece maç açılınca yüklenir. WebGL yoksa, dosya inmezse ya da oyuncu kapatırsa eski ekran aynen çalışır.
const M3_ACIK = () => store.get("mac3d", true) !== false;
const M3 = (() => {
  const SRC = ["uc-boyut/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"];
  const L = 52.5, W = 34, GW = 3.66, GH = 2.44;            // yarı boy, yarı en, yarı kale, kale yüksekliği (metre)
  let T, rd, scene, cam, sun, ball, led, crowdU, nets = [], P = [[],[]], box = null, hud = {}, raf = 0, last = 0, live = false, io = null, seen = true;
  let V = 0, hold = false, poss = {side:0, own:null, next:0}, fly = null, hl = null, camM = {mode:"tv", cut:true, p:null, l:null, fov:30}, slow = 0, frames = 0, quality = 2, seed = 1;
  const q3 = () => { seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; };
  const clamp = (x,a,b) => Math.max(a, Math.min(b, x)), mix = (a,b,t) => a+(b-a)*t, ease = t => t*t*(3-2*t), now = () => performance.now()/1000;

  function webgl(){ try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch(e){ return false; } }
  async function lib(){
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
      const R = (x0,z0,x1,z1) => c.strokeRect(X(x0),Y(z0),(x1-x0)*sx,(z1-z0)*sy), A = (x,z,r,a,b) => { c.beginPath(); c.ellipse(X(x),Y(z),r*sx,r*sy,0,a,b); c.stroke(); }, D = (x,z) => { c.beginPath(); c.ellipse(X(x),Y(z),.2*sx,.2*sy,0,0,7); c.fill(); };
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
  function build(){
    T = window.THREE;
    rd = new T.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
    rd.outputEncoding = T.sRGBEncoding; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = .92;
    rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.background = new T.Color("#070b18"); scene.fog = new T.Fog("#070b18", 110, 240);
    cam = new T.PerspectiveCamera(30, 16/9, .3, 400);
    scene.add(new T.HemisphereLight("#dfe6f5", "#2a3330", .55));
    sun = new T.DirectionalLight("#fff4e0", 2.3); sun.castShadow = true; sun.shadow.mapSize.set(1536,1536); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, {left:-34, right:34, top:28, bottom:-28, near:5, far:110}); scene.add(sun, sun.target);
    const rim = new T.DirectionalLight("#9fb8ff", .55); rim.position.set(-30,35,-60); scene.add(rim);
    const g = new T.Mesh(new T.PlaneGeometry(2*(L+6), 2*(W+6)), grassMat()); g.rotation.x = -Math.PI/2; g.receiveShadow = true; scene.add(g);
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
    // arka plan: gece göğü, uzakta şehir ışıkları
    const sky = new T.Mesh(new T.CylinderGeometry(150,150,120,40,1,true), new T.MeshBasicMaterial({side:T.BackSide, fog:false, map:cv(1024,512,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,"#050814"); q.addColorStop(.55,"#0c1530"); q.addColorStop(1,"#1b2444"); c.fillStyle=q; c.fillRect(0,0,w,h); for (let i=0;i<420;i++){ c.fillStyle=["#ffd89a66","#cfe0ff55","#ffb07a55"][i%3]; c.fillRect(q3()*w, h*.56+q3()*h*.05, 1.5, 1.5); } })})); sky.position.y = 52; scene.add(sky);
    // ışık direkleri
    const glow = cv(128,128,(c,w)=>{ const r=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); r.addColorStop(0,"#ffffff"); r.addColorStop(.18,"#e8f0ffcc"); r.addColorStop(1,"#a8c4ff00"); c.fillStyle=r; c.fillRect(0,0,w,w); });
    for (const x of [-46,-16,16,46]){ const s = new T.Sprite(new T.SpriteMaterial({map:glow, blending:T.AdditiveBlending, depthWrite:false, fog:false, opacity:.85})); s.position.set(x,26.5,-64); s.scale.set(15,8,1); scene.add(s); }
    // top
    const bt = cv(512,256,(c,w,h)=>{ c.fillStyle="#fbfbfb"; c.fillRect(0,0,w,h); c.fillStyle="#17181c"; for (let r=0;r<4;r++) for (let i=0;i<6;i++){ const x=(i+(r%2)*.5)*w/6+20, y=(r+.5)*h/4; c.beginPath(); for(let k=0;k<5;k++){ const a=k*1.2566-1.57; c.lineTo(x+Math.cos(a)*19, y+Math.sin(a)*17); } c.fill(); } });
    ball = new T.Mesh(new T.SphereGeometry(.15,20,14), new T.MeshStandardMaterial({map:bt, roughness:.4})); ball.castShadow = true; scene.add(ball);
  }
  function stands(){
    const col = new T.MeshStandardMaterial({color:"#232838", roughness:1}), per = [];
    const slope = (len, x, z, ry) => { const G = new T.Group(); (stands.g = stands.g||[]).push(G); G.position.set(x,0,z); G.rotation.y = ry;
      for (let r=0;r<15;r++){ const m = new T.Mesh(new T.BoxGeometry(len,.95,1.25), col); m.position.set(0, 1.2+r*.82, -r*1.2); G.add(m); for (let i=0;i<len/.78;i++) if (q3()<.9) per.push([G, (i+.5)*.78-len/2+(q3()-.5)*.2, 1.68+r*.82, -r*1.2]); }
      const wall = new T.Mesh(new T.BoxGeometry(len,1.6,.3), new T.MeshStandardMaterial({color:"#11131c"})); wall.position.set(0,.8,.9); G.add(wall);
      const roof = new T.Mesh(new T.BoxGeometry(len+4,.5,17), new T.MeshStandardMaterial({color:"#141826"})); roof.position.set(0,20.5,-12); roof.rotation.x = -.08; G.add(roof);
      const back = new T.Mesh(new T.BoxGeometry(len+4,22,.6), new T.MeshStandardMaterial({color:"#0c0f1a"})); back.position.set(0,10,-19.5); G.add(back);
      const strip = new T.Mesh(new T.BoxGeometry(len,.25,.4), new T.MeshBasicMaterial({color:"#dfe9ff", fog:false})); strip.position.set(0,20,-3.8); G.add(strip);
      scene.add(G); G.updateMatrixWorld(true); };
    slope(112, 0, -W-8, 0); slope(66, -L-9, 0, Math.PI/2); slope(66, L+9, 0, -Math.PI/2); const farN = per.length; slope(112, 0, W+8, Math.PI); stands.farN = farN;
    // seyirci: tek çizim çağrısı, golde zıplar
    const body = new T.BoxGeometry(.46,.62,.3), head = new T.IcosahedronGeometry(.16,0); head.translate(0,.48,0);
    const geo = merge([[body.toNonIndexed(), "#ffffff", 0],[head, "#d9a98a", 0]], true);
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

  // ---- oyuncu modeli: tek parça deri (skinned), 11 kemik ----
  function merge(parts, noSkin){
    const pos=[], nor=[], col=[], si=[], sw=[], c = new T.Color();
    for (const [g0,color,b] of parts){ const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; c.set(color).convertSRGBToLinear();
      for (let i=0;i<p.count;i++){ pos.push(p.getX(i),p.getY(i),p.getZ(i)); nor.push(n.getX(i),n.getY(i),n.getZ(i)); col.push(c.r,c.g,c.b); si.push(b,0,0,0); sw.push(1,0,0,0); } }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(pos,3)); G.setAttribute("normal", new T.Float32BufferAttribute(nor,3)); G.setAttribute("color", new T.Float32BufferAttribute(col,3));
    if (!noSkin){ G.setAttribute("skinIndex", new T.Uint16BufferAttribute(si,4)); G.setAttribute("skinWeight", new T.Float32BufferAttribute(sw,4)); } return G;
  }
  const BN = [[0,.95,0,-1],[0,1.03,0,0],[0,1.5,0,1],[.215,1.42,0,1],[.245,1.14,0,3],[-.215,1.42,0,1],[-.245,1.14,0,5],[.1,.9,0,0],[.1,.5,0,7],[-.1,.9,0,0],[-.1,.5,0,9]];
  // halkalardan kesintisiz uzuv: r = [x,y,z, rx,rz, renk, [kemik,ağırlık, kemik2]] ; kumaşta hafif kırışık
  function tube(rs, seg, fold){
    const pos=[], col=[], si=[], sw=[], ix=[], c = new T.Color();
    rs.forEach((r,i)=>{ kum(c.set(r[5])).convertSRGBToLinear(); const [b0,w0,b1] = r[6];
      for (let j=0;j<=seg;j++){ const a = j/seg*Math.PI*2, f = fold ? 1+fold*(Math.sin(a*3+r[1]*31)*.6+Math.sin(a*5-r[1]*47)*.4) : 1; pos.push(r[0]+Math.sin(a)*r[3]*f, r[1]+(fold?Math.sin(a*4+i)*.003:0), r[2]+Math.cos(a)*r[4]*f); col.push(c.r,c.g,c.b); si.push(b0,b1==null?0:b1,0,0); sw.push(b1==null?1:w0, b1==null?0:1-w0, 0, 0); }
      if (i) for (let j=0;j<seg;j++){ const p0=(i-1)*(seg+1)+j, p1=i*(seg+1)+j; ix.push(p0,p1,p0+1, p1,p1+1,p0+1); } });
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(pos,3)); G.setAttribute("color", new T.Float32BufferAttribute(col,3)); G.setAttribute("skinIndex", new T.Uint16BufferAttribute(si,4)); G.setAttribute("skinWeight", new T.Float32BufferAttribute(sw,4)); G.setIndex(ix); G.computeVertexNormals();
    const n = G.attributes.normal; for (let i=0;i<rs.length;i++){ const p=i*(seg+1), q=p+seg, x=n.getX(p)+n.getX(q), y=n.getY(p)+n.getY(q), z=n.getZ(p)+n.getZ(q), l=Math.hypot(x,y,z)||1; n.setXYZ(p,x/l,y/l,z/l); n.setXYZ(q,x/l,y/l,z/l); } // dikiş izi olmasın
    return G;
  }
  function joinG(list){
    const names = ["position","normal","color","skinIndex","skinWeight"], out = {}, ix = []; let off = 0; names.forEach(n=>out[n]=[]);
    for (const g of list){ for (const n of names){ const A = g.attributes[n].array; for (let i=0;i<A.length;i++) out[n].push(A[i]); } const I = g.index; if (I) for (let i=0;i<I.count;i++) ix.push(I.getX(i)+off); else for (let i=0;i<g.attributes.position.count;i++) ix.push(i+off); off += g.attributes.position.count; }
    const G = new T.BufferGeometry(); G.setAttribute("position",new T.Float32BufferAttribute(out.position,3)); G.setAttribute("normal",new T.Float32BufferAttribute(out.normal,3)); G.setAttribute("color",new T.Float32BufferAttribute(out.color,3)); G.setAttribute("skinIndex",new T.Uint16BufferAttribute(out.skinIndex,4)); G.setAttribute("skinWeight",new T.Float32BufferAttribute(out.skinWeight,4)); G.setIndex(ix); return G;
  }
  // kumaş: ekran renginden biraz daha mat, parlak sarı/kırmızı neon gibi durmasın
  const kum = c => { const g = c.r*.3+c.g*.59+c.b*.11; c.r = (c.r*.88+g*.12)*.93; c.g = (c.g*.88+g*.12)*.93; c.b = (c.b*.88+g*.12)*.93; return c; };
  const sm = (y,a,b) => { const t = clamp((y-a)/(b-a),0,1); return t*t*(3-2*t); };
  function manGeo(k){
    const t = k.t, A = [], hs = (y)=>[1, sm(y,.96,1.1), 0];
    // forma
    A.push(tube([[.925,.19,.142],[.95,.19,.142],[1.02,.178,.132],[1.1,.17,.124],[1.18,.174,.126],[1.26,.187,.134],[1.34,.201,.138],[1.4,.212,.132],[1.45,.207,.118],[1.482,.165,.1],[1.505,.1,.084]].map(([y,x,z],i)=>[0,y,i>2&&i<8?.006:0,x,z, i<1?k.b:k.a, hs(y)]), 20, .022));
    A.push(tube([[1.492,.1,.088],[1.525,.082,.078],[1.518,.068,.066]].map(([y,x,z])=>[0,y,.002,x,z,k.b,[1]]), 14));
    // boyun + kafa
    A.push(tube([[1.47,.08,.07],[1.52,.066,.066],[1.56,.062,.067],[1.6,.064,.07]].map(([y,x,z],i)=>[0,y,-.004+i*.003,x,z,t,[2,i/3,1]]), 12));
    const part = (g, color, bone) => { const G = g.index ? g : g, n = G.attributes.position.count, c = new T.Color(color).convertSRGBToLinear(), col = [], si = [], sw = []; for (let i=0;i<n;i++){ col.push(c.r,c.g,c.b); si.push(bone,0,0,0); sw.push(1,0,0,0); } G.setAttribute("color",new T.Float32BufferAttribute(col,3)); G.setAttribute("skinIndex",new T.Uint16BufferAttribute(si,4)); G.setAttribute("skinWeight",new T.Float32BufferAttribute(sw,4)); A.push(G); };
    const sp = (r,x,y,z,sx=1,sy=1,sz=1,s=12) => { const g = new T.SphereGeometry(r,s,Math.max(6,s-3)); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
    const skull = (r, f) => { const g = new T.SphereGeometry(r,18,14), q = g.attributes.position; for (let i=0;i<q.count;i++){ let x=q.getX(i)/r, y=q.getY(i)/r, z=q.getZ(i)/r; if (f) f(i,x,y,z,q,r); else { const lo = y<0 ? -y : 0; x *= .84*(1-lo*.3); z = z*(1-lo*.1)+(z>0?lo*.1:-lo*-.12); y *= 1.2; q.setXYZ(i,x*r,y*r,z*r); } } g.computeVertexNormals(); return g; };
    const hd = skull(.102); hd.translate(0,1.69,.012); part(hd,t,2);
    const dk = "#"+new T.Color(t).multiplyScalar(.82).getHexString();
    part(sp(.016,0,1.682,.114,.75,1.35,1,8),t,2); part(sp(.02,0,1.632,.098,1.5,.35,.6,8),"#9c5a4a",2);
    for (const q of [1,-1]){ part(sp(.02,q*.086,1.69,.008,.45,1.25,.8,8),dk,2); part(sp(.0125,q*.034,1.703,.099,1.25,.72,.6,8),"#f3f1ec",2); part(sp(.0075,q*.034,1.703,.107,1,1,.6,6),"#22160f",2); part(sp(.02,q*.035,1.724,.1,1,.13,.4,8),k.h,2); }
    const long = k.hs%4===1, buzz = k.hs%4===2;
    const hr = skull(buzz?.1055:.112,(i,x,y,z,q,r)=>{ const line = z>.35 ? .5 : z>.1 ? .3 : z>-.25 ? .02 : long ? -.85 : -.38, n = 1+(buzz?0:.05*Math.sin(x*23+y*17)*Math.cos(z*19)); if (y<line){ const d = .86; x*=d; z*=d; y = Math.max(y, line-.12); } q.setXYZ(i, x*.87*r*n, y*1.2*r*n+(buzz?0:.006), (z-.03)*r*1.03*n); }); hr.translate(0,1.696,.006); part(hr,k.h,2);
    if (k.hs%5===0){ const br = skull(.1035,(i,x,y,z,q,r)=>{ const on = y<-.18 && z>-.25; const lo = y<0?-y:0; x*=.84*(1-lo*.3); z=z*(1-lo*.1)+(z>0?lo*.1:0); y*=1.2; const d = on?1:.9; q.setXYZ(i,x*r*d,y*r*d,z*r*d); }); br.translate(0,1.69,.012); part(br,"#"+new T.Color(k.h).lerp(new T.Color(t),.35).getHexString(),2); }
    // şort
    A.push(tube([[1.0,.172,.126],[.95,.18,.134],[.91,.18,.132],[.87,.15,.1],[.85,.1,.07]].map(([y,x,z])=>[0,y,-.004,x,z,k.s,[0]]), 18, .012));
    for (const s of [1,-1]){ const u = s>0?3:5, th = s>0?7:9, sh = th+1, X = y => s*(.092+(.9-y)*.012);
      const wt = y => [th, sm(y,.96,.82), 0], wk = y => [sh, sm(y,.57,.43), th];
      A.push(tube([[.9,.098,.118],[.84,.104,.12],[.77,.106,.116],[.7,.108,.114],[.655,.111,.116],[.65,.104,.109],[.69,.09,.095]].map(([y,x,z],i)=>[X(y),y,0,x,z, i===4||i===5?k.b:k.s, wt(y)]), 14, .03));
      A.push(tube([[.76,.084,.09],[.68,.08,.086],[.6,.069,.074],[.545,.06,.064],[.505,.057,.063],[.47,.053,.056],[.43,.054,.056]].map(([y,x,z])=>[X(y),y,y>.56?.006:.004,x,z,t,wk(y)]), 12));
      A.push(tube([[.455,.056,.058],[.452,.061,.063],[.415,.061,.065],[.41,.059,.065],[.35,.06,.068],[.29,.055,.061],[.22,.045,.049],[.15,.038,.042],[.09,.041,.047]].map(([y,x,z],i)=>[X(y),y,-.006-(y>.2?.008:0),x,z, i<3?k.b:k.o, [sh]]), 12, .01));
      // krampon
      const bt = new T.SphereGeometry(.06,12,9), q = bt.attributes.position; for (let i=0;i<q.count;i++){ let x=q.getX(i), y=q.getY(i), z=q.getZ(i); const f = z>0?1.75:1.05; y = y<-.02 ? -.045 : y*(z>0?.72:1.1); q.setXYZ(i, x*(z>0?.8:.66), y, z*f); } bt.computeVertexNormals(); bt.translate(X(.06),.052,.028); part(bt,k.f,sh);
      // kol: forma kolu, dirsek, önkol
      const aX = y => s*(.17+(1.45-y)*.262), aw = y => y>1.3 ? [u, sm(y,1.47,1.36), 1] : [u+1, sm(y,1.19,1.09), u];
      A.push(tube([[1.478,.046,.055],[1.445,.072,.078],[1.37,.074,.08],[1.31,.071,.077],[1.25,.073,.078],[1.232,.073,.078],[1.23,.064,.068],[1.27,.05,.05]].map(([y,x,z],i)=>[aX(y),y,0,x,z, i===5||i===6?k.b:k.a, aw(y)]), 13, .03));
      A.push(tube([[1.29,.046,.05],[1.22,.044,.048],[1.16,.038,.041],[1.12,.037,.04],[1.06,.042,.045],[1.0,.038,.04],[.93,.031,.033],[.9,.029,.035]].map(([y,x,z])=>[aX(y),y,0,x,z, k.g&&y<.96?k.g:t, aw(y)]), 10));
      const hc = k.g||t, gs = k.g?1.3:1; part(sp(.036,aX(.855),.855,.004,.52*gs,1.15*gs,.95*gs,10),hc,u+1); part(sp(.03,aX(.805),.805,.012,.42*gs,1.25*gs,.95*gs,8),hc,u+1); part(sp(.013,aX(.86)-s*.006,.85,.036,.9*gs,2*gs,.9*gs,6),hc,u+1);
    }
    return joinG(A);
  }
  function man(k, no){
    const g = manGeo(k), m = new T.SkinnedMesh(g, man.mat || (man.mat = new T.MeshStandardMaterial({vertexColors:true, roughness:.8}))), bones = BN.map(()=>new T.Bone());
    /* baş 2,5 cm aşağı: boyun uzun durmasın */ BN.forEach(([x,y,z,p],i)=>{ const q = p<0 ? [0,0,0] : BN[p]; bones[i].position.set(x-q[0],y-q[1],z-q[2]); if (p>=0) bones[p].add(bones[i]); });
    m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); bones[2].position.y -= .028; m.castShadow = true; m.frustumCulled = false;
    const t = cv(64,64,(c)=>{ c.font="800 54px 'Barlow Condensed','Arial Narrow',sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillStyle=k.n; c.fillText(no,32,35); });
    const d = new T.Mesh(new T.PlaneGeometry(.24,.27), new T.MeshStandardMaterial({map:t, transparent:true, roughness:.8, polygonOffset:true, polygonOffsetFactor:-2})); d.position.set(0,.235,-.143); d.rotation.y = Math.PI; bones[1].add(d);
    const G = new T.Group(); G.add(m); scene.add(G); return {G, m, b:bones, dec:d};
  }
  function kill(p){ scene.remove(p.G); p.m.geometry.dispose(); p.dec.material.map.dispose(); p.dec.material.dispose(); p.dec.geometry.dispose(); p.m.skeleton.dispose(); }

  // ---- kadro ----
  const HAIR = ["#15100d","#2a1a10","#3b2414","#0e0d0e","#4b3018","#1d1512"], SKIN = ["#c98f6b","#bd835f","#d19a77","#b67b57"];
  const hash = s => { let h = 7; for (const c of String(s)) h = Math.imul(h,31)+c.charCodeAt(0)|0; return h>>>0; };
  function kits(o){
    const op = kitC(o.t.team); let me = S.mode==="real" ? kitC((findTeam(S.realId)||{}).team) : ["#ffb703","#1a0b2b"];
    if (renkYakin(me[0], op[0])) me = S.mode==="real" && !renkYakin(me[1], op[0]) ? [me[1], me[0]] : renkYakin("#f4f4f6", op[0]) ? ["#1a0b2b","#ffb703"] : ["#f4f4f6","#e30a17"];
    return [me, op];
  }
  function kitObj(c, n, gk, side){ const h = hash(n), lum = x => inkOn(x)==="#fff"; const a = gk ? (side ? "#2fb7c9" : "#39b54a") : c[0], b = gk ? "#101418" : c[1];
    return {a, b, s: gk ? "#101418" : c[1], o: gk ? a : c[0], n: lum(a) ? (renkYakin(a,b)||!lum(b) ? b==="#111111"?"#fff":b : "#fff") : (lum(b) ? b : "#14161c"), t:SKIN[h%SKIN.length], h:HAIR[(h>>>3)%HAIR.length], hs:(h>>>9)%60, f:["#f2f2f2","#16181d","#e8362e","#27c4d9"][(h>>>6)%4], g: gk ? "#f4f4f4" : null}; }
  function squads(M, TT, o){
    const [cm, co] = kits(o), mine = TT.xi.map((s,k)=>({p:slotPlayer(M,TT,k), l:(s.x-50)/100, d:clamp((93-s.y)/86,0,1), gk:s.pos==="GK"})).filter(x=>x.p);
    const LD = {GK:0, DF:.2, MF:.5, FW:.84}, op = oppXI(o).map(z=>({p:z.p, l:(z.x-50)/100, d:LD[z.p.pos]??.5, gk:z.p.pos==="GK"}));
    return {c:[cm,co], s:[mine, op]};
  }
  function setSquads(M, TT, o, first){
    const q = squads(M,TT,o);
    for (const side of [0,1]){
      const old = P[side]; P[side] = q.s[side].map((x,i)=>{ const key = x.p.n+"|"+q.c[side].join()+x.gk; let e = old.find(z=>z.key===key); if (e){ old.splice(old.indexOf(e),1); Object.assign(e,{l:x.l,d:x.d}); return e; }
        const no = x.gk ? 1 : i+1; return {key, n:x.p.n, side, l:x.l, d:x.d, gk:x.gk, x:side?8:-8, z:W+2, vx:0, vz:0, dir:0, ph:q3()*6, sp:0, act:null, pace:.9+q3()*.2, ...man(kitObj(q.c[side],x.p.n,x.gk,side), no)}; });
      old.forEach(kill);
    }
    if (first){ crowdColors(q.c[0], q.c[1]); for (const p of [...P[0],...P[1]]){ const b = home(p,0,0); p.x = b[0]; p.z = b[1]; p.dir = p.side ? -Math.PI/2 : Math.PI/2; } kickoff(q3()<.5?0:1); }
    else if (poss.own && ![...P[0],...P[1]].includes(poss.own)) poss.own = P[poss.side].find(p=>!p.gk) || null;
  }
  // takım bloğu topla birlikte kayar
  function home(p, bx, bz){
    const m = p.side ? -1 : 1, x = bx*m, z = bz*m; let X, Z;
    if (p.gk){ X = -L+2+clamp((x+30)*.09,0,7); Z = clamp(z*.12,-3,3); }
    else { X = -42+p.d*62+clamp(x*.42,-13,21); Z = p.l*62*(.86)+z*.22; X = Math.min(X, 47); }
    return [X*m, clamp(Z*m,-W+1.5,W-1.5)];
  }
  function kickoff(side){ hl = null; fly = null; poss = {side, own:P[side].filter(p=>!p.gk).sort((a,b)=>b.d-a.d)[0]||P[side][0], next:now()+.5}; for (const p of [...P[0],...P[1]]) p.act = null; }

  // ---- olaylar arası akan oyun ----
  function ambient(t, dt){
    const O = poss.own; if (!O) return;
    if (!fly && !hold && t > poss.next){
      const want = q3() < .5+V*.43 ? 0 : 1, lose = want!==poss.side && q3()<.55, m = poss.side ? -1 : 1, ms = P[poss.side].filter(p=>p!==O && Math.hypot(p.x-O.x,p.z-O.z)<36 && p.x*m<40 && !(p.gk && O.x*m>-25));
      let best = null, bs = -1e9; for (const p of ms){ const gap = Math.min(...P[1-poss.side].map(q=>Math.hypot(q.x-p.x,q.z-p.z))), s = (p.x-O.x)*m*(.05+(V*m)*.05)+Math.min(gap,8)*.35-Math.abs(Math.hypot(p.x-O.x,p.z-O.z)-15)*.08+q3()*3; if (s>bs){ bs = s; best = p; } }
      if (best){ let to = best; if (lose) to = P[1-poss.side].filter(p=>!p.gk).sort((a,b)=>Math.hypot(a.x-best.x,a.z-best.z)-Math.hypot(b.x-best.x,b.z-best.z))[0];
        const ds = Math.hypot(to.x-O.x,to.z-O.z); O.act = {k:"kick", t, d:.45}; fly = {a:[ball.position.x,.15,ball.position.z], to, t:t+.14, d:clamp(ds/19,.35,1.5), h: ds>24 ? 3.2 : .25}; poss.own = null; poss.pend = to; }
      else poss.next = t+.3;
    }
  }
  function moveAmbient(t, dt){
    const bx = ball.position.x, bz = ball.position.z, def = P[1-poss.side], pr = def.filter(p=>!p.gk).sort((a,b)=>Math.hypot(a.x-bx,a.z-bz)-Math.hypot(b.x-bx,b.z-bz)).slice(0,2);
    for (const p of [...P[0],...P[1]]){
      let [hx,hz] = home(p,bx,bz), v = 5.2, m = p.side ? -1 : 1;
      hx += Math.sin(t*.35+p.ph)*1.6; hz += Math.cos(t*.3+p.ph*1.7)*2;
      if (p===poss.own){ hx = clamp(p.x+m*(6+V*m*3), -44, 44); hz = p.z+Math.sin(t*.8+p.ph)*3; v = 4.6; }
      else if (fly && fly.to===p){ hx = p.x+(bx-p.x)*.25; hz = p.z+(bz-p.z)*.25; v = 6; }
      else if (p===pr[0]){ hx = bx-(-m)*0-m*1.3; hz = bz; v = 6.8; } else if (p===pr[1]){ hx = bx-m*6; hz = bz*.9; v = 6; }
      if (hold) v = 1.2; go(p, hx, hz, v*p.pace, dt);
    }
  }
  function go(p, tx, tz, vmax, dt){
    const dx = tx-p.x, dz = tz-p.z, d = Math.hypot(dx,dz), want = Math.min(vmax, d*1.6), a = 1-Math.exp(-dt*4.5);
    p.vx += ((d>.05?dx/d*want:0)-p.vx)*a; p.vz += ((d>.05?dz/d*want:0)-p.vz)*a; p.x += p.vx*dt; p.z += p.vz*dt; p.sp = Math.hypot(p.vx,p.vz);
    const face = p.sp>1.3 ? Math.atan2(p.vx,p.vz) : Math.atan2(ball.position.x-p.x, ball.position.z-p.z); turn(p, face, dt*7);
  }
  function turn(p, to, k){ let d = (to-p.dir)%(Math.PI*2); if (d>Math.PI) d -= Math.PI*2; if (d<-Math.PI) d += Math.PI*2; p.dir += d*Math.min(1,k); }

  // ---- canlandırılan anlar ----
  // f: hücum çerçevesi (kale +x'te). sonuç: goal | save | post | wide | penG/penS/penM
  function scene3(e, kind){
    const s = e.side, m = s ? -1 : 1, w = (x,z) => [x*m, z*m], A = P[s].filter(p=>!p.gk), D = P[1-s].filter(p=>!p.gk), K = P[1-s].find(p=>p.gk) || P[1-s][0];
    const by = n => A.find(p=>p.n===n), sh = by(e.p && e.p.n) || A.slice().sort((a,b)=>b.d-a.d)[0], tx = String(e.text||"").toLowerCase();
    let as = e.a && by(e.a.n); if (!as || as===sh) as = A.filter(p=>p!==sh).sort((a,b)=>b.d-a.d)[1] || sh;
    const head = /kafa|head|cabece/.test(tx), far = /uzak|distance|lejos/.test(tx) || (!head && q3()<.22), sg = q3()<.5?-1:1;
    const t0 = now(), xs = head ? 44.5 : far ? 29+q3()*3 : 39+q3()*3, zs = head ? -sg*(1+q3()*2) : sg*(far ? 3+q3()*7 : 3+q3()*6);
    const tz = (q3()<.5?-1:1), h = {e, kind, s, m, sh, as, K, t0, tp: head ? .9 : .75, ts: head ? 1.95 : far ? 1.7 : 1.85, R:new Map(), z0:tz, head, done:false};
    const dst = Math.hypot(L-xs, zs), sp = head ? 17 : far ? 27 : 24; h.te = h.ts+dst/sp;
    const ty = head ? .5+q3()*1.2 : .35+q3()*1.5;
    h.from = [xs, head ? 2.15 : .18, zs];
    h.to = kind==="goal" ? [L+.1, ty, tz*(2.3+q3()*.9)] : kind==="save" ? [L-1, clamp(ty,.4,1.7), tz*(1.5+q3()*1)] : kind==="post" ? (q3()<.6 ? [L, .5+q3()*1.4, tz*GW] : [L, GH, tz*(1+q3()*2)]) : q3()<.5 ? [L+3, GH+.7+q3()*1.2, tz*q3()*3] : [L+3, .4+q3(), tz*(GW+.9+q3()*1.6)];
    // başlangıç dizilişi
    const bx = (xs-9)*m; for (const p of [...P[0],...P[1]]){ const b = home(p, bx, zs*m); p.x = b[0]+(q3()-.5)*3; p.z = b[1]+(q3()-.5)*3; p.vx = p.vz = 0; p.act = null; p.tilt = 0; p.y = 0; if (p.side!==s && !p.gk && p.x*m<L-34+p.d*-4) p.x = (L-34+q3()*12)*m; }
    const put = (p, ax, az, bx2, bz2, t) => { const a = w(ax,az), b = w(bx2,bz2); p.x = a[0]; p.z = a[1]; h.R.set(p,{a,b,t}); };
    const za = head ? sg*27 : clamp(zs+sg*(9+q3()*6),-27,27), xa = head ? 43 : xs-7-q3()*5;
    if (as!==sh) put(as, xa-8, za-sg*2, xa, za, h.tp);
    put(sh, xs-(far?9:13), zs-sg*(head?-5:3), xs-.35, zs, h.ts);
    const near = D.slice().sort((a,b)=>Math.abs(a.x-xs*m)-Math.abs(b.x-xs*m)); if (near[0]) put(near[0], xs-4, zs+sg*5.5, xs-.4, zs+sg*1.9, h.ts+.15); if (near[1]) put(near[1], xs+5, zs-sg*6, xs+3.4, zs-sg*2.1, h.ts+.2); if (near[2] && as!==sh) put(near[2], xa-5, za+sg*-4, xa+.9, za-sg*1.8, h.tp+.1);
    put(K, L-1.2, zs*.1, L-.9, clamp(zs*.14,-1.2,1.2), h.ts);
    fly = null; poss.own = null; hl = h; h.ap = [xa,za]; camM.mode = "hl"; camM.cut = true; tag(as!==sh?as:sh); return h;
  }
  function pen3(k){
    const s = k.side, m = 1, A = P[s], K = P[1-s].find(p=>p.gk) || P[1-s][0], sh = A.find(p=>p.n===k.p.n) || A.find(p=>!p.gk), tz = q3()<.5?-1:1, same = q3()<.45;
    const kind = k.goal ? "goal" : k.save ? "save" : q3()<.45 ? "post" : "wide", h = {e:{side:s,p:k.p}, kind, pen:true, s, m, sh, as:sh, K, t0:now(), tp:0, ts:1.25, te:1.72, R:new Map(), z0:tz, kdir: kind==="save"||same ? tz : -tz};
    h.from = [L-11,.16,0]; h.to = kind==="goal" ? [L+.1,.3+q3()*1.7,tz*(2.2+q3()*1.1)] : kind==="save" ? [L-.7,.4+q3()*.9,tz*(1.7+q3()*.9)] : kind==="post" ? [L,.6+q3()*1.3,tz*GW] : [L+3,GH+.8+q3()*1.3,tz*q3()*3];
    let i = 0; for (const p of [...P[0],...P[1]]){ p.act=null; p.tilt=0; p.y=0; p.vx=p.vz=0; if (p===sh||p===K) continue; const a = i++/21*Math.PI-Math.PI/2; p.x = -2+(p.side?4:-4); p.z = -14+(i%11)*2.6; p.dir = Math.PI/2; }
    const put = (p,a,b,t)=>{ p.x=a[0]; p.z=a[1]; h.R.set(p,{a,b,t}); }; put(sh,[L-16.2,2.1],[L-11.45,.28],h.ts); put(K,[L-.25,0],[L-.25,0],h.ts);
    fly = null; poss.own = null; hl = h; camM.mode = "pen"; camM.cut = true; tag(sh); return h;
  }
  function runHL(t, dt){
    const h = hl, u = t-h.t0, w = (x,z) => [x*h.m, z*h.m], B = ball.position; h.u = u;
    for (const p of [...P[0],...P[1]]){
      const r = h.R.get(p);
      if (r && u < r.t){ const k = clamp(u/r.t,0,1), x = mix(r.a[0],r.b[0],k), z = mix(r.a[1],r.b[1],k), vx = (r.b[0]-r.a[0])/r.t, vz = (r.b[1]-r.a[1])/r.t; p.x = x; p.z = z; p.vx = vx; p.vz = vz; p.sp = Math.hypot(vx,vz); turn(p, p===h.K || p.sp<.6 ? Math.atan2(B.x-x,B.z-z) : Math.atan2(vx,vz), dt*9); }
      else if (p===h.K && u < h.te+.9) turn(p, Math.atan2(-h.m,0), dt*6), p.vx=p.vz=p.sp=0;
      else if (u > h.te+.12 && h.kind==="goal") cheer(p, h, u, dt);
      else { const b = home(p,B.x,B.z); go(p, h.pen ? p.x : b[0], h.pen ? p.z : b[1], h.pen ? 0 : 5, dt); }
    }
    // vuruş hareketleri
    if (!h.a1 && h.as!==h.sh && u>h.tp-.2){ h.a1 = 1; h.as.act = {k:"kick", t, d:.5}; } if (!h.a2 && u>h.ts-(h.head?.3:.24)){ h.a2 = 1; h.sh.act = {k:h.head?"head":"kick", t, d:h.head?.7:.55, pw:1}; tag(h.sh); }
    if (!h.a3 && u>h.ts+(h.pen?-.05:.08)){ h.a3 = 1; const z = h.kind==="save" ? h.to[2] : h.pen ? h.kdir*2 : h.kind==="goal" ? h.to[2]*.62 : h.to[2]*.5; h.K.act = {k:"dive", t, d:clamp(h.te-h.ts,.38,.62), z:z*h.m, y:h.kind==="save" ? h.to[1] : .9+Math.min(.7,h.to[1]*.3)}; h.K.z0 = h.K.z; }
    // top
    const f = h.from, g = h.to, set = (x,y,z) => { const a = w(x,z); roll(a[0],Math.max(.15,y),a[1]); };
    if (u < h.ts && !h.pen){
      if (h.as===h.sh){ const q = w(h.sh.x,h.sh.z), k = .55+.2*Math.sin(u*11); set(q[0]+k, .15, q[1]); if (u>h.ts-.12) set(mix(q[0]+k,f[0],(u-h.ts+.12)/.12),f[1],mix(q[1],f[2],(u-h.ts+.12)/.12)); }
      else if (u < h.tp){ const q = w(h.as.x,h.as.z); set(q[0]+.55+.15*Math.sin(u*11),.15,q[1]); }
      else { const k = (u-h.tp)/(h.ts-h.tp), a = h.ap; set(mix(a[0]+.5,f[0],k), h.head ? .15+(f[1]-.15)*k+Math.sin(k*Math.PI)*4.2 : .15+Math.sin(k*Math.PI)*.35, mix(a[1],f[2],k)); }
    } else if (u < h.ts) set(f[0],.15,f[2]);
    else if (u < h.te){ const k = (u-h.ts)/(h.te-h.ts); set(mix(f[0],g[0],k), mix(f[1],g[1],k)+Math.sin(k*Math.PI)*(h.head?.15:.35), mix(f[2],g[2],k)+Math.sin(k*Math.PI)*h.z0*.35); }
    else { const k = u-h.te; if (!h.hit){ h.hit = 1; if (h.kind==="goal"){ crowdU.go = 1; net(h); } else if (h.kind==="save"||h.kind==="post") crowdU.go = .35; }
      if (h.kind==="goal"){ const q = Math.min(1,k/.16); set(L+.1+q*1.75, Math.max(.15, g[1]-4.9*k*k*.9), g[2]*(1+q*.03)); }
      else if (h.kind==="save"){ const z = h.z0*(Math.abs(g[2])+k*9); set(L-1-k*1.5, Math.max(.15,g[1]+2.6*k-6*k*k), z); }
      else if (h.kind==="post"){ set(L-k*10, Math.max(.15,g[1]+1.5*k-5.5*k*k), g[2]-h.z0*k*5); }
      else set(g[0]+k*7, Math.max(.15,g[1]+1*k-4.5*k*k), g[2]*(1+k*.3)); }
  }
  function cheer(p, h, u, dt){
    const k = u-h.te;
    if (p===h.sh){ go(p, (L-7)*h.m, h.z0*h.m*-(W-7), 7.2, dt); p.act = k>.35 ? {k:"yay", t:0, d:9} : p.act; }
    else if (p.side===h.s && !p.gk){ const d = Math.hypot(p.x-h.sh.x,p.z-h.sh.z); go(p, h.sh.x-h.m*1.6, h.sh.z+(p.ph%3-1.5), d<2.4?2:6.8, dt); if (k>.5) p.act = {k:"yay", t:0, d:9}; }
    else { go(p, p.x, p.z, 0, dt); if (k>.5) p.act = {k:"sad", t:0, d:9}; }
  }
  function net(h){ const n = nets.find(x=>x.userData.s===h.m); if (!n) return; n.userData.hit = {t:now(), y:h.to[1]-GH/2, z:h.to[2]*h.m}; }
  function netStep(t){ for (const n of nets){ const H = n.userData.hit; if (!H) continue; const k = t-H.t, a = n.geometry.attributes.position, o = n.userData.o, amp = k>1.6 ? 0 : Math.exp(-k*2.6)*Math.cos(k*9)*.75+.12*Math.exp(-k);
      for (let i=0;i<a.count;i++){ const dz = -o[i*3]-H.z, dy = o[i*3+1]-H.y; a.setZ(i, o[i*3+2]+n.userData.s*amp*Math.exp(-(dz*dz+dy*dy)/1.6)); } a.needsUpdate = true; if (k>1.6) n.userData.hit = null; } }
  function roll(x,y,z){ const b = ball.position, dx = x-b.x, dz = z-b.z, d = Math.hypot(dx,dz); if (d>1e-4 && d<6){ roll.ax = roll.ax||new T.Vector3(); roll.q = roll.q||new T.Quaternion(); roll.ax.set(dz/d,0,-dx/d); roll.q.setFromAxisAngle(roll.ax, d/.15*.6); ball.quaternion.premultiply(roll.q); } b.set(x,y,z); }

  // ---- kemik duruşları ----
  function pose(p, t, dt){
    const b = p.b, v = p.sp, a = clamp(v/6.5,0,1), br = Math.sin(t*2+p.ph)*.03; p.ph += dt*(v>.3 ? 3.2+v*1.55 : 0); const s = Math.sin(p.ph), c = Math.cos(p.ph);
    let R = {sx:.04+a*.2+br, sy:-s*.16*a, sz:0, hy:0, hd:-.02-a*.1, tl:-s*.8*a-.12*a, tr:s*.8*a-.12*a, kl:a*(.25+1.25*Math.max(0,c)), kr:a*(.25+1.25*Math.max(0,-c)), al:s*.95*a+br, ar:-s*.95*a-br, fl:-.25-1.15*a, fr:-.25-1.15*a, zl:.1+.06*a, zr:-.1-.06*a, y:Math.abs(c)*.05*a, tilt:0, up:0};
    if (p.gk && !p.act){ R.tl = R.tr = -.45+R.tl*.5; R.kl = R.kr = .8; R.sx = .35; R.zl = .5; R.zr = -.5; R.fl = R.fr = -.9; R.y = -.1; }
    const A = p.act; if (A){ const k = A.t ? (t-A.t)/A.d : 0;
      if (A.k==="kick"){ if (k>=1) p.act = null; else { const pw = A.pw?1.25:.8, bk = k<.42 ? ease(k/.42) : 0, fw = k>=.42 ? ease(clamp((k-.42)/.22,0,1)) : 0, off = k>.75 ? 1-(k-.75)/.25 : 1; R.tr = k<.42 ? bk*.95*pw : mix(.95*pw,-1.35*pw,fw)*off; R.kr = k<.42 ? bk*1.5 : mix(1.5,.1,fw); R.tl = -.15; R.kl = .3; R.sx = k<.42 ? -.12 : .2*fw; R.sy = (k<.42?-.35*bk:.45*fw)*off; R.zl = .9*off; R.al = -.5*off; R.zr = -.6*off; R.ar = .6*off; } }
      else if (A.k==="head"){ if (k>=1) p.act = null; else { const j = Math.sin(clamp(k,0,1)*Math.PI); R.up = j*.75; R.sx = k<.42 ? -.35*j : .5*j; R.hd = k<.42 ? -.4 : .45*j; R.tl = R.tr = .25*j; R.kl = R.kr = .9*j; R.zl = 1.1*j; R.zr = -1.1*j; } }
      else if (A.k==="dive"){ const q = clamp(k,0,1), e = 1-(1-q)*(1-q), lx = (A.z-(p.z0||0))*-Math.sin(p.dir), land = clamp((t-A.t-A.d)/.35,0,1); R.tilt = -Math.sign(lx||1)*1.42*e; p.z = mix(p.z0||0, A.z*.62+(p.z0||0)*.38, e); R.up = Math.max(0,(A.y-.35)*Math.sin(q*1.9)*(1-land)); R.zl = mix(.5,2.85,e); R.zr = -mix(.5,2.85,e); R.al = R.ar = -.2; R.fl = R.fr = -.1; R.tl = -.5*e; R.tr = .15; R.kl = .9*e; R.kr = .3; R.sx = 0; if (t-A.t>A.d+1.5) p.act = null; }
      else if (A.k==="yay"){ const j = Math.sin(t*7+p.ph*2); R.zl = 2.55+j*.18; R.zr = -2.55+j*.18; R.al = R.ar = -.15; R.fl = R.fr = -.12; R.sx = -.06; R.hd = -.25; if (v<2){ R.up = Math.max(0,j)*.28; R.kl = R.kr = .3; } }
      else if (A.k==="sad"){ R.al = R.ar = -2.5; R.fl = R.fr = -1.9; R.zl = .35; R.zr = -.35; R.hd = .35; R.sx = .12; } }
    b[0].position.y = .95+R.y; b[1].rotation.set(R.sx,R.sy,R.sz); b[2].rotation.x = R.hd-R.sx*.6; b[3].rotation.set(R.al,0,R.zl); b[5].rotation.set(R.ar,0,R.zr); b[4].rotation.x = R.fl; b[6].rotation.x = R.fr; b[7].rotation.x = R.tl; b[9].rotation.x = R.tr; b[8].rotation.x = R.kl; b[10].rotation.x = R.kr;
    p.G.position.set(p.x, R.up+(p.y||0)+(Math.abs(R.tilt)>.1?Math.abs(R.tilt)*.1:0), p.z); p.G.rotation.set(0,p.dir,0); p.m.rotation.z = R.tilt;
  }

  // ---- kamera ----
  function camera(t, dt){
    const B = ball.position, ar = cam.aspect, tall = clamp(1.78/ar,.9,1.7); let p, l, f = 27, k = 3;
    const h = hl;
    if (camM.mode==="pen" && h){ const u = h.u||0; p = [L-11-8.2-(1-Math.min(1,u))*1.2, 2.5, 2.1]; l = [L,1.25,0]; f = 34*Math.sqrt(tall); k = 6; if (h.kind==="goal" && u>h.te+.75){ p = [h.sh.x+5.5,1.9,h.sh.z+3.5]; l = [h.sh.x,1.35,h.sh.z]; f = 30*Math.sqrt(tall); k = 5; } }
    else if (camM.mode==="hl" && h){ const u = h.u||0, m = h.m;
      if (h.kind==="goal" && u>h.te+.55){ if (!h.cc){ h.cc = 1; camM.cut = true; } p = [h.sh.x+m*5.2, 1.7, h.sh.z+(h.sh.z>0?-3.2:4.2)]; l = [h.sh.x,1.3,h.sh.z]; f = 30*Math.sqrt(tall); k = 5; }
      else { p = [m*29, 9.5, 41]; l = [mix(B.x,m*48,.5), 1.2, B.z*.55]; f = 21*Math.min(1.16,tall); k = 4; } }
    else { const x = clamp(B.x,-40,40); p = [x*.8, 21, 58]; l = [x, .5, B.z*.62-1]; f = 15.5*Math.min(1.06,tall); k = 2.4; }
    if (camM.mode==="dbg"){ p=[0,1.6,14.2]; l=[0,1.25,10]; f=34; for (const q of [...P[0],...P[1]]) if (q.fix){ q.z=10; q.dir=0; q.sp=0; } }
    const near = camM.mode==="pen" || !!(h && h.cc); if (stands.g[3].visible!==near){ stands.g[3].visible = near; stands.im.count = near ? stands.all : stands.farN; }
    const a = camM.cut ? 1 : 1-Math.exp(-dt*k); camM.cut = false;
    camM.p = camM.p ? camM.p.map((v,i)=>mix(v,p[i],a)) : p; camM.l = camM.l ? camM.l.map((v,i)=>mix(v,l[i],a)) : l; camM.fov = mix(camM.fov,f,a);
    cam.position.set(...camM.p); cam.lookAt(...camM.l); if (Math.abs(cam.fov-camM.fov)>.01){ cam.fov = camM.fov; cam.updateProjectionMatrix(); }
    sun.target.position.set(camM.l[0],0,camM.l[2]); sun.position.set(camM.l[0]+16,46,camM.l[2]+26);
  }
  function tag(p){ hud.tp = p; if (hud.tag) hud.tag.textContent = p ? short(p.n) : ""; }
  function tagStep(){
    if (!hud.tag) return; if (!hl && poss.own && hud.tp!==poss.own) tag(poss.own); const p = hud.tp; if (!p || camM.mode==="pen" || (hl && hl.u>hl.te+.3 && hl.kind!=="goal")){ hud.tag.style.opacity = 0; return; }
    const v = tagStep.v || (tagStep.v = new T.Vector3()); v.set(p.x,2.25+(p.G.position.y||0),p.z).project(cam); const w = box.clientWidth, h = box.clientHeight, x = (v.x+1)/2*w, y = (1-v.y)/2*h, hw = hud.tag.offsetWidth/2+4;
    hud.tag.style.opacity = x>-20 && x<w+20 && y>26 && v.z<1 ? 1 : 0; hud.tag.style.transform = `translate(${clamp(x,hw,w-hw).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
  }

  function frame(){
    if (!live || !box || !box.isConnected){ live = false; raf = 0; if (wake) wake(); return; } raf = requestAnimationFrame(frame); const t = now(), dt = Math.min(.06, t-last); last = t; if (!seen || document.hidden) return;
    if (hl) runHL(t,dt); else {
      if (fly){ const to = fly.to, k = clamp((t-fly.t)/fly.d,0,1); roll(mix(fly.a[0],to.x+Math.sin(to.dir)*.5,k), .15+Math.sin(k*Math.PI)*fly.h, mix(fly.a[2],to.z+Math.cos(to.dir)*.5,k)); if (k>=1){ fly = null; poss.own = to; poss.side = to.side; poss.next = t+.35+q3()*.75; } }
      else if (poss.own){ const o = poss.own, r = .5+.18*Math.sin(o.ph*2); roll(mix(ball.position.x,o.x+Math.sin(o.dir)*r,Math.min(1,dt*14)), .15, mix(ball.position.z,o.z+Math.cos(o.dir)*r,Math.min(1,dt*14))); }
      ambient(t,dt); moveAmbient(t,dt); }
    for (const p of [...P[0],...P[1]]) pose(p,t,dt);
    crowdU.value = mix(crowdU.value, crowdU.go||0, 1-Math.exp(-dt*(crowdU.go?6:1.2))); crowdU.go = (crowdU.go||0)*Math.exp(-dt*.55); if (crowdU.go<.03) crowdU.go = 0; crowdU.t.value = t%1000;
    for (const x of led.user) x.offset.x = (t*.02)%1;
    netStep(t); camera(t,dt); rd.render(scene,cam); tagStep();
    // yavaş cihaz: önce çözünürlük, sonra gölge düşer
    frames++; slow += dt>.045 ? 1 : 0; if (frames>=50){ if (slow>28 && quality>0){ quality--; size(); if (quality===0){ rd.shadowMap.enabled = false; sun.castShadow = false; } } frames = slow = 0; }
  }
  function size(){ if (!box || !rd) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; rd.setPixelRatio(Math.min(window.devicePixelRatio||1, [1,1.25,1.8][quality])); rd.setSize(w,h,false); cam.aspect = w/h; cam.updateProjectionMatrix(); camM.cut = true; }

  const HIZ = () => ({ "Yavaş":1, "Normal":.82, "Hızlı":.5 }[S.speed] || 0);
  let wake = null; // dokununca an atlanır
  const wait = s => new Promise(r => { const id = setTimeout(()=>{ wake = null; r(); }, Math.max(0,s*1000)); wake = () => { clearTimeout(id); wake = null; r(); }; });
  // ---- şampiyonluk kupası (kendi tasarımımız): dönen altın kupa + konfeti ----
  let K3 = null;
  async function kupa(el){
    if (!el || !M3_ACIK() || !webgl()) return false;
    try { await lib(); if (!el.isConnected) return false; T = window.THREE; live = false; if (!rd) build();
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
  const api = {
    kupa,
    dbg(){ hl=null; hold=true; for (const q of [...P[0],...P[1]]){ q.act=null; } const a=P[0].slice(5,9).concat(P[1].slice(6,8)); a.forEach((q,i)=>{ q.x=-2+i*.8; q.z=10; q.dir=0; q.fix=1; }); camM.mode='dbg'; camM.cut=true; },
    get on(){ return live; },
    async start(el, M, TT, o){
      live = false; if (!el || !M3_ACIK() || !HIZ() || typeof requestAnimationFrame==="undefined" || !webgl()) return false;
      try { await lib(); if (!el.isConnected) return false; seed = (hash(o.name)+Math.floor(Math.random()*1e6))%2147483646+1; if (!rd) build();
        box = el; el.hidden = false; el.innerHTML = `<div class="m3-tag" aria-hidden="true"></div><div class="m3-bug" aria-hidden="true"><span>${esc(myName())}</span><b id="m3-sc">0-0</b><span>${esc(shortName(o.name))}</span><i id="m3-ck">0'</i></div><div class="m3-alt" id="m3-alt" aria-hidden="true"></div><button type="button" class="m3-x" onclick="M3.kapat()">${esc(I3("3D kapat","3D off","Quitar 3D"))}</button>`;
        el.prepend(rd.domElement); hud = {tag:el.querySelector(".m3-tag"), tp:null}; rd.domElement.onclick = () => { if (wake) wake(); };
        camM = {mode:"tv", cut:true, p:null, l:null, fov:27}; hold = false; hl = null; V = 0; setSquads(M,TT,o,true); size(); last = now(); live = true;
        if (!raf) frame(); if (!api.ro && typeof ResizeObserver!=="undefined") api.ro = new ResizeObserver(size); if (api.ro){ api.ro.disconnect(); api.ro.observe(el); }
        if (io) io.disconnect(); if (typeof IntersectionObserver!=="undefined"){ io = new IntersectionObserver(x=>{ seen = x[0].isIntersecting; }); io.observe(el); }
        return true;
      } catch(e){ live = false; if (el){ el.hidden = true; el.innerHTML = ""; } return false; }
    },
    bar(v){ V = clamp(v||0,-1,1); },
    hud(sc, ck, txt, side){ if (!live) return; const a=$("m3-sc"), b=$("m3-ck"), c=$("m3-alt"); if (a && sc!=null) a.textContent = sc; if (b && ck!=null) b.textContent = ck; if (c && txt!=null){ c.textContent = txt; c.className = "m3-alt on "+(side?"op":"me"); } },
    pause(x){ hold = !!x; },
    squads(M,TT,o){ if (live) setSquads(M,TT,o,false); },
    // olayı oynatır; top kaleye/dışarı varınca döner. Görünmüyorsa beklemez.
    async play(e){
      const kind = {goal:"goal", save:"save", post:"post", wide:"wide", penS:"save", penM:"wide"}[e.type]; if (!live || !kind || !seen || document.hidden) return false; const hz = HIZ(); if (!hz) return false;
      const h = (e.pen || /^pen/.test(e.type)) ? pen3({side:e.side, p:e.p, goal:e.type==="goal", save:e.type==="penS"}) : scene3(e, kind); if (hz<.7){ h.t0 -= Math.min(.7, h.ts-1); }
      await wait(h.te+.12-(now()-h.t0)); if (hl===h) h.t0 = Math.min(h.t0, now()-h.te-.12); return true;
    },
    async after(e){ if (!live || !hl) return; await wait(hl.kind==="goal" ? 2.9*HIZ() : 1.1*HIZ()); if (!live) return; camM.mode = "tv"; camM.cut = true; const s = e.side, g = hl && hl.kind==="goal"; hl = null; if (g){ for (const p of [...P[0],...P[1]]){ const b = home(p,0,0); p.x = b[0]; p.z = b[1]; p.vx = p.vz = 0; } roll(0,.15,0); kickoff(1-s); } else { const K = P[1-s].find(p=>p.gk); for (const p of [...P[0],...P[1]]) p.act = null; poss = {side:1-s, own:K, next:now()+.6}; } },
    async kick(k){ if (!live || !seen || document.hidden) return false; const h = pen3(k); await wait((h.te+.15)); if (hl===h) h.t0 = Math.min(h.t0, now()-h.te-.15); return true; },
    async kickAfter(){ if (live) await wait(1.15*Math.max(.6,HIZ())); },
    end(){ hold = true; camM.mode = "tv"; if (hl){ hl = null; kickoff(0); } },
    stop(){ live = false; if (wake) wake(); if (box){ box.hidden = true; } },
    kapat(){ store.set("mac3d", false); api.stop(); const b = $("m3ac"); if (b) b.hidden = false; }
  };
  return api;
})();
