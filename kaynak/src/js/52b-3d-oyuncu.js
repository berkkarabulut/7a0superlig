// ---------- 3D maç: topçu tipleri (boy, yapı, ten, saç, sakal), forma desenleri, kemikler ve hareketler ----------
// Tip kodu: ten (a açık … f koyu) + saç rengi (k siyah, h kahve, c açık kahve, s sarı, r kızıl, g kır, p platin) + saç biçimi
// (B kel, Z sıfıra vurulmuş, K kısa, R yana taralı, D dağınık, U uzun, T topuz, A afro, V kıvırcık, M tepesi dik, O tepesi açık, L örgülü) + sakal (0 yok,1 kirli,2 kısa,3 gür,4 bıyık,5 keçi) + boy
// Listede olmayanın tipi isminden üretilir: aynı oyuncu her maçta aynı görünür. Dönem oyuncularına (80'ler) gür saç ve bıyık daha sık gelir.
const M3_TIP = (() => { const o = {}; `Günay Güvenç bkK2 187|Wilfried Singo fkZ1 190|Ismail Jakobs ekK1 184|Lesley Ugochukwu fkZ1 190|Rafael Leão ekL1 188|Roland Sallai bhK2 183|Nathan Aké ekZ1 180|Archie Brown ekL1 183|N'Golo Kanté fkB1 169|Mattéo Guendouzi chV1 185|Mert Hakan Yandaş bkK2 181|Oğuz Aydın bkK1 178|Mason Greenwood dkK1 181|Romelu Lukaku fkZ2 191|Vedat Muriqi bkK3 194|Alexander Nübel acK2 193|Emmanuel Agbadou fkZ1 192|Tiago Djaló ekZ1 190|Emirhan Topçu bkK2 185|Amir Murillo ekZ1 184|Rıdvan Yılmaz bhK1 173|Wilfred Ndidi fkZ1 183|Salih Özcan bkK2 183|Orkun Kökçü bkK2 175|Fabio Miretti bhK0 179|Leandro Trossard bhK2 172|Václav Černý acR1 182|Ernest Poku ekL0 180|Dušan Vlahović bhK1 190|Oh Hyeon-gyu bkK0 186|Semih Kılıçsoy bhK1 178|Stefan Savić bhK2 187|Ruslan Malinovskyi bhK2 181|Okay Yokuşlu bkK2 190|Batista Mendy fkZ1 191|Mohamed Salah ckV3 175|Umut Nayir bkK2 188|Muhammed Şengezer bhK2 190|Jerome Opoku ekZ1 195|Ousseynou Ba fkZ1 192|Michał Karbownik asK1 177|Ömer Ali Şahiner bkK2 177|Olivier Kemen ekZ1 185|Andreas Skov Olsen asK1 187|Eldor Shomurodov bkK1 190|Davie Selke bhK2 195|Umut Bozok bhK1 176|Kerem Demirbay bkK2 183|Massadio Haïdara fkZ1 179|Ridle Baku ekL1 176|Alexandru Maxim bhK1 178|Florent Hadërgjonaj bkK2 182|Gaïus Makouta fkZ1 188|Ianis Hagi bkK0 182|Meschack Elia fkZ1 173|Tanguy Coulibaly fkZ1 184|Emre Kılınç bkK1 177|Tino Anjorin ekL1 186|Chidozie Awaziem fkZ1 189|Enis Bardhi bkK1 172|Jackson Muleka fkZ1 177|Alban Lafont ekK1 193|Gift Orban fkZ1 178|Youssoufa Moukoko fkZ1 179|Franck Ribéry bkZ1 170|Juan Mata bhK3 170|John Obi Mikel fkZ1 188|Loris Karius asT2 190|Allan Saint-Maximin ekL1 173|Nicolas Pépé fkL1 183|Nicolò Zaniolo bcK1 190|Joshua King dkZ1 180|Dele Alli dkZ1 188|Papiss Cissé fkB1 183|Sidny Lopes Cabral ekZ1 180|Benjamin Bouchouari ckK1 178|Rayan Raveloson dkK1 182|Ylber Ramadani bkK2 185|Tetê dkK1 176|Bruma fkL1 173|Issiar Dia fkZ0 174|Kevin N'Koudou fkZ1 176|Cédric Bakambu fkZ1 182|Shabani Nonda fkZ0 182|Lucas Neill bcK0 185|Carlos Kameni fkZ0 186|Kazım Çolak bkK0 180|Colin Kazim-Richards dkZ1 185|Rafael da Silva ckK1 172|Halil Altıntop bkK0 185|Gökhan İnler bkK1 183|Ozan Kabak bkK1 186|Merih Demiral bkK2 190|Tanju Çolak bkV4 178|Gheorghe Hagi bkK0 174|Alex de Souza ckK0 176|Hakan Şükür bkR0 191|Victor Osimhen fsZ1 186|Fatih Tekke bkK1 180|Mario Jardel ckK0 188|Burak Yılmaz bkM2 188|Mauro Icardi bkK3 181|Selçuk Yula bhD4 180|Aykut Kocaman bkR0 173|Sergen Yalçın bkD0 178|Shota Arveladze bkK0 181|Mario Gómez bkR1 189|Feyyaz Uçar bkV0 178|Rıdvan Dilmen bkV0 170|Hami Mandıralı bhD0 176|Bafétimbi Gomis fkB3 184|Şenol Güneş bhD4 183|Rıza Çalımbay bhD0 172|Metin Tekin asD0 178|Harald Schumacher asV0 186|Jay-Jay Okocha fkZ0 173|Cláudio Taffarel acR0 182|Pascal Nouma ekB0 186|İlhan Mansız bkU0 184|Alexander Sørloth asU0 194|Anthony Nwakaeme fkZ2 186|Oğuz Çetin bkD0 178|Rüştü Reçber bkT1 186|Elvir Bolić bhK0 180|Elvir Baljić bhK0 181|Pierre van Hooijdonk dkZ0 193|Selçuk İnan bkR1 180|Fernando Muslera bhK1 190|Enner Valencia ekZ1 177|Mehmet Özdilek bkV0 176|Bülent Korkmaz bkK1 184|Tugay Kerimoğlu bhU1 174|Arif Erdem bhD0 177|Okan Buruk bkK0 169|Ümit Davala ckM1 182|Gheorghe Popescu bkR0 189|Haim Revivo ckB0 171|Ümit Karan bkK1 184|Gökdeniz Karadeniz bhK0 168|Arda Turan bkK3 178|Caner Erkin bhK2 181|Wesley Sneijder bcK1 170|Anderson Talisca ekL1 191|Vincent Aboubakar fkZ1 184|Edin Višća bhK1 173|Dries Mertens acM3 169|Dušan Tadić bkR3 181|Paul Onuachu fkZ1 201|Fatih Terim bkV0 178|Falko Götz asD0 184|Ergün Penbe bhK0 182|Emre Belözoğlu bkK1 171|Ike Shorunmu fkZ0 183|Ahmet Dursun bkK0 182|Milan Rapaić bhU1 185|Faryd Mondragón bkT3 191|Antônio Carlos Zago ckB1 184|Ahmed Hassan ckK0 178|Tuncay Şanlı bhK1 181|Saša Ilić bhK0 177|Matías Delgado bhU0 182|Mamadou Niang fkB1 179|Felipe Melo ckB3 183|Dirk Kuyt asD0 184|Bruno Alves bkK2 189|Atiba Hutchinson ekZ2 187|José Sosa bkU3 180|Demba Ba ekZ2 189|Ricardo Quaresma ckM5 175|Josef de Souza ckK2 186|Giuliano ckK1 172|Uğurcan Çakır bkK3 191|Rachid Ghezzal ckK2 182|Cyle Larin ekZ1 188|Andreas Cornelius asK2 195|Kim Min-jae bkK0 190|Sacha Boey fkL1 178|Lucas Torreira bhK1 168|Barış Alper Yılmaz bhK1 186|Edin Džeko bhK2 193|Jean-Marie Pfaff acV0 180|Uche Okechukwu fkZ0 190|Alpay Özalan bkK1 188|Dalian Atkinson ekZ0 185|Daniel Amokachi fkZ0 178|Óscar Córdoba dkK0 185|Fábio Luciano ckB0 191|Mehmet Aurélio dkK0 177|Volkan Demirel bkK2 191|Ibrahima Yattara fkL0 175|Stephen Appiah fkZ1 178|Diego Lugano bcD1 188|Tomáš Sivok bhK1 185|Egemen Korkmaz bkK2 187|Mert Günok bhK2 196|Joseph Yobo fkZ1 188|Jaja Coelho ekK1 186|Tomáš Ujfaluši bhU1 185|Johan Elmander acU2 188|Moussa Sow fkZ1 180|Cenk Tosun bkR2 183|Nani ekK1 177|Robin van Persie bcK1 186|Fernando Reges dkK1 183|Henry Onyekuru fkZ1 175|Kerem Aktürkoğlu bhK1 173|Ferdi Kadıoğlu bkD2 174|Dominik Livaković bkK2 188|Sebastian Szymański asK1 174|Youssef En-Nesyri dkV1 189|Cüneyt Tanman bhD0 180|Gökhan Keskin bkD0 178|Cevad Prekazi bhD0 183|Les Ferdinand fkZ0 180|Abdullah Ercan bkD0 175|Suat Kaya bhD0 172|Kubilay Türkyılmaz bkD0 183|Jes Høgh asD0 187|Hasan Şaş bkZ0 176|Nihat Kahveci bkK0 175|Christopher Ohenhen fkZ0 178|Viorel Moldovan bhK0 178|Kennet Andersson asK0 193|Ümit Özat bkB1 180|Tümer Metin bkU1 183|Mert Nobre ckB0 181|Nicolas Anelka fkB1 185|Rigobert Song fkL2 183|Bobô ekZ0 185|Shabani Nonda fkZ0 183|Gökhan Gönül bkK2 176|Umut Bulut bhK0 183|Volkan Şen bkK2 178|Milan Baroš bkU1 184|Emmanuel Eboué fkZ0 178|Didier Drogba fkU5 189|Oğuzhan Özyakup bkK1 180|Hugo Almeida bkU2 191|Emmanuel Emenike fkZ0 183|Aurélien Chedjou fkZ1 184|Diego Ribas bkK2 173|Marcelo Guedes ckK1 191|Simon Kjær asT2 191|Emmanuel Adebayor fkL1 191|Cengiz Ünder bkM0 173|İrfan Can Kahveci bhR2 176|Martin Škrtel acB3 191|Sofiane Feghouli ckK3 178|Attila Szalai bhK1 192|Anastasios Bakasetas bkK3 180|Yunus Akgün bkK1 173|Michy Batshuayi fkZ2 185|Davinson Sánchez fkZ1 187|Alexander Djiku ekK2 182|Fred ekK1 169|Gabriel Sara bhK2 177|Ederson ccK2 188|Marco Asensio bhK2 182|Stefan Kuntz bhD4 180|Jacek Cyzio asD0 182|John Moshoeu ekL0 181|Roberto Carlos dkB0 168|Lincoln ckK0 178|Mateja Kežman bkZ1 175|Ricardinho dkK0 176|Kléberson dkK0 175|Filip Hološko asK0 183|Hervé Tum fkZ0 183|Gustavo Colman bkU1 177|André Santos ckK1 180|Cristian Baroni ckB1 180|Elano ckK0 174|Onur Kıvrak bhK1 187|Reto Ziegler acK1 183|Didier Zokora fkZ0 180|Hamit Altıntop bkR1 183|Raul Meireles bkM3 179|Manuel Fernandes ekK2 176|Gökhan Töre bkM2 176|Ozan Tufan bkK2 179|Fernandão ckK1 192|Volkan Babacan bkK2 192|Roman Neustädter acK1 190|Maicon ekB2 191|Younès Belhanda ckK3 177|Garry Rodrigues ekL1 173|Mathieu Valbuena bkK1 167|Gaël Clichy ekZ1 176|Mbaye Diagne fkZ1 191|Domagoj Vida asT1 184|Valentin Rosier ekL1 175|Gedson Fernandes ekL1 184|Altay Bayındır bkK2 198|Marek Hamšík bkM2 183|Bright Osayi-Samuel fkZ1 178|Abdülkerim Bardakcı bkK2 185|Victor Nelsson asK1 185|Trézéguet ckK2 179|Milan Škriniar bhK3 188|Sofyan Amrabat ckB3 185|Leroy Sané eKA1 183|Dorgeles Nene fkL1 174|André Onana fkZ1 190|Raimond Aumann bhV4 182|Jean Ronny Johnsen asK0 189|Adrian Ilie bkR0 180|Emil Kostadinov bkD0 180|Capone dkK0 180|Samuel Johnson fkZ0 176|Servet Çetin bkK0 191|Semih Şentürk bkK1 183|Hakan Balta bkK2 183|Tony Sylva fkZ0 185|Dani Güiza bkU1 182|Abdul Kader Keïta fkZ0 184|Miroslav Stoch acK0 168|Kenny Miller bcK0 178|Semih Kaya bhK1 185|Pierre Webó fkZ0 181|Alex Telles bkK2 181|Adriano ckB1 172|Badou Ndiaye fkZ1 179|Roberto Soldado bkK3 179|Robinho ekZ0 173|Mostafa Mohamed ckK3 185|Radamel Falcao bkU2 177|Djaniny fkZ1 184|Arda Güler bhR0 175|Willian Arão dkK2 188|Nathan Redmond ekL1 173|Mert Müldür bhK1 184|Eren Elmalı bkK2 181|Filip Kostić acK2 184|Ernest Muçi bhK1 179|Hakan Ünsal bkD0 178|Norman Mapeza fkZ0 183|Sabri Sarıoğlu bkK1 172|Deivid dkB0 179|Édouard Cissé ekZ0 184|Alanzinho dkK0 170|Harry Kewell bcU1 180|Serdar Aziz bkK2 183|Olcan Adın bkK2 176|Ryan Babel ekM2 185|Jeremain Lens ekZ2 178|Jason Denayer ekZ1 184|Christian Luyindama fkZ1 191|Mohamed Elneny ckV1 180|Luiz Gustavo ckK2 187|Mesut Özil bkR1 180|Sérgio Oliveira bkR2 181|İsmail Yüksek bkK1 184|Romain Saïss ckK3 188|Arthur Masuaku ekL2 179|Wout Weghorst asK0 197|Kaan Ayhan bkK2 184|Hakim Ziyech ckK2 181|Wilfried Zaha fkL2 180|Çağlar Söyüncü bkU3 187|Jayden Oosterwolde ekL1 187|Olivier Ntcham fkZ1 180|Marius Mouandilmadji fkZ1 184|İlkay Gündoğan bkR3 180|Mario Lemina fkK2 184|Edson Álvarez ckK3 187|Yuto Nagatomo bkK0 170|Ryan Donk ekB2 192|Gary Medel ckM2 171|Eljero Elia ekL1 176|Nélson Semedo ekL1 177|Jhon Durán ekL1 185|Thomas Meunier bhK2 191|Milot Rashica bkK2 178|Omar Colley fkZ1 191|Bernard Mensah fkZ1 176|Mustafa Denizli bhD4 175|Savaş Koç bkD0 174|Gökhan Zan bkK0 188|Rodrigo Tello ckK0 170|Emre Çolak bkK1 170|Hasan Ali Kaldırım bkK1 178`.split("|").forEach(x=>{ const m = x.match(/^(.*) (\S+) (\d+)$/); o[m[1]] = [m[2],+m[3]]; }); return o; })();
// Forma deseni: 1 çubuklu, 2 parçalı, 3 enine, 4 göğüs bandı, 5 çapraz, 6 ince çizgili
const M3_DESEN = {"Galatasaray":2,"Fenerbahçe":1,"Beşiktaş":1,"Trabzonspor":1,"Samsunspor":4,"Bursaspor":6,"Konyaspor":6,"Malatyaspor":1,"Gaziantepspor":1,"Gençlerbirliği":2,"Sivasspor":1,"Rizespor":1,"Kocaelispor":1,"Gaziantep FK":1,"Göztepe":1,"Eyüpspor":5,"Amedspor":1,"Çorum FK":1,"Kasımpaşa":4};
const M3_OYUNCU = (T, scene, cv) => {
  const clamp = (x,a,b) => Math.max(a, Math.min(b, x)), mix = (a,b,t) => a+(b-a)*t, ease = t => t*t*(3-2*t), sm = (y,a,b) => ease(clamp((y-a)/(b-a),0,1));
  const hash = s => { let h = 7; for (const c of String(s)) h = Math.imul(h,31)+c.charCodeAt(0)|0; return h>>>0; };
  const SKIN = {a:"#dfae90", b:"#cb946f", c:"#b47a53", d:"#94603f", e:"#6f452d", f:"#49301f"}, HAIR = {k:"#14100e", h:"#2e1c11", c:"#5a3b20", s:"#b08a4c", r:"#7a3517", g:"#7d7a76", p:"#d9cfae"};
  // kemikler: kalça, gövde, baş, sol kol/önkol, sağ kol/önkol, sol uyluk/baldır, sağ uyluk/baldır, ayaklar
  const BN = [[0,.95,0,-1],[0,1.03,0,0],[0,1.5,0,1],[.215,1.42,0,1],[.245,1.14,0,3],[-.215,1.42,0,1],[-.245,1.14,0,5],[.1,.9,0,0],[.1,.5,0,7],[-.1,.9,0,0],[-.1,.5,0,9],[.1,.1,0,8],[-.1,.1,0,10]], NB = BN.length, SW = [0,1,2,5,6,3,4,9,10,7,8,12,11];

  // ---- tip ----
  function tip(n, no, gk, eski){
    const t = M3_TIP[n], h = hash(n), r = k => ((h>>>k)%97)/97; let k, boy;
    if (t){ k = t[0]; boy = t[1]; if (!HAIR[k[1]]) k = k[0]+"k"+k.slice(2); }
    else {
      const ten = "aabbbbbbbccc"[h%12], sac = eski ? "kkkhhhhccs"[(h>>>4)%10] : "kkkkkhhhcs"[(h>>>4)%10], bic = eski ? "DDDVVRRKUO"[(h>>>8)%10] : "KKKKRRZMDVBU"[(h>>>8)%12], sk = eski ? "0000144403"[(h>>>12)%10] : "0011122235"[(h>>>12)%10];
      k = ten+sac+bic+sk; boy = Math.round(172+r(5)*14+(gk?9:no>=3&&no<=5?5:0));
    }
    boy = M3_BOY[n] || boy;
    return {ten:SKIN[k[0]]||SKIN.b, koyu:"ef".includes(k[0]), sac:HAIR[k[1]], bic:k[2], sakal:+k[3]||0, boy, en: .95+r(7)*.13+(boy>186?.02:0), uzun: gk || (h>>>15)%5===0, bant: "UTL".includes(k[2]) && (h>>>6)%2===0, sol: (h>>>9)%4===0, bilek: (h>>>11)%3===0,
      kr: ["#f4f4f4","#15171c","#f0463a","#21c7d8","#f6d21c","#ff4fa0","#3fe07a","#2b5bff"][(h>>>6)%8]};
  }
  // ---- örgü ----
  const kum = c => { const g = c.r*.3+c.g*.59+c.b*.11; c.r = (c.r*.88+g*.12)*.93; c.g = (c.g*.88+g*.12)*.93; c.b = (c.b*.88+g*.12)*.93; return c; };
  function geo(pos,col,si,sw,ix,c2,pt){ const G = new T.BufferGeometry(), F = (a,n)=>new T.Float32BufferAttribute(a,n), m = pos.length/3; G.setAttribute("position",F(pos,3)); G.setAttribute("color",F(col,3)); G.setAttribute("skinIndex",new T.Uint16BufferAttribute(si,4)); G.setAttribute("skinWeight",F(sw,4)); G.setAttribute("c2",F(c2||new Array(m*3).fill(0),3)); G.setAttribute("pt",F(pt||new Array(m).fill(0),1)); if (ix) G.setIndex(ix); return G; }
  // halkalardan kesintisiz uzuv: [x,y,z, rx,rz, renk, [kemik,ağırlık,kemik2]]
  function tube(rs, seg, fold, des){
    const pos=[], col=[], si=[], sw=[], ix=[], c2=[], pt=[], c = new T.Color(), d = new T.Color(), yk = rs[rs.length>>1][1]>rs[0][1]; if (des) kum(d.set(des[1])).convertSRGBToLinear();
    rs.forEach((r,i)=>{ kum(c.set(r[5])).convertSRGBToLinear(); const [b0,w0,b1] = r[6];
      for (let j=0;j<=seg;j++){ const a = j/seg*Math.PI*2, f = fold ? 1+fold*(Math.sin(a*3+r[1]*31)*.6+Math.sin(a*5-r[1]*47)*.4) : 1; pos.push(r[0]+Math.sin(a)*r[3]*f, r[1]+(fold?Math.sin(a*4+i)*.003:0), r[2]+Math.cos(a)*r[4]*f); col.push(c.r,c.g,c.b); si.push(b0,b1==null?0:b1,0,0); sw.push(b1==null?1:w0, b1==null?0:1-w0, 0, 0); c2.push(d.r,d.g,d.b); pt.push(des&&!r[7]?des[0]:0); }
      if (i) for (let j=0;j<seg;j++){ const p0=(i-1)*(seg+1)+j, p1=i*(seg+1)+j; yk ? ix.push(p0,p0+1,p1, p1,p0+1,p1+1) : ix.push(p0,p1,p0+1, p1,p1+1,p0+1); } });
    const G = geo(pos,col,si,sw,ix,c2,pt); G.computeVertexNormals();
    const n = G.attributes.normal; for (let i=0;i<rs.length;i++){ const p=i*(seg+1), q=p+seg, x=n.getX(p)+n.getX(q), y=n.getY(p)+n.getY(q), z=n.getZ(p)+n.getZ(q), l=Math.hypot(x,y,z)||1; n.setXYZ(p,x/l,y/l,z/l); n.setXYZ(q,x/l,y/l,z/l); }
    return G;
  }
  function joinG(list){
    const names = {position:3,normal:3,color:3,skinIndex:4,skinWeight:4,c2:3,pt:1}, out = {}, ix = []; let off = 0; for (const n in names) out[n]=[];
    for (const g of list){ for (const n in names){ const A = g.attributes[n].array; for (let i=0;i<A.length;i++) out[n].push(A[i]); } const I = g.index; if (I) for (let i=0;i<I.count;i++) ix.push(I.getX(i)+off); else for (let i=0;i<g.attributes.position.count;i++) ix.push(i+off); off += g.attributes.position.count; g.dispose(); }
    const G = new T.BufferGeometry(); for (const n in names) G.setAttribute(n, n==="skinIndex" ? new T.Uint16BufferAttribute(out[n],4) : new T.Float32BufferAttribute(out[n],names[n])); G.setIndex(ix); return G;
  }
  const lin = h => new T.Color(h).convertSRGBToLinear();
  function part(A, G, color, bone, fn){ const P = G.attributes.position, n = P.count, c = lin(color), q = new T.Color(), col = [], si = [], sw = []; for (let i=0;i<n;i++){ q.copy(c); if (fn) fn(q,i,P); col.push(q.r,q.g,q.b); const b = typeof bone==="function" ? bone(P.getY(i)) : [bone,1,0]; si.push(b[0],b[2]||0,0,0); sw.push(b[1],1-b[1],0,0); } G.setAttribute("color",new T.Float32BufferAttribute(col,3)); G.setAttribute("skinIndex",new T.Uint16BufferAttribute(si,4)); G.setAttribute("skinWeight",new T.Float32BufferAttribute(sw,4)); G.setAttribute("c2",new T.Float32BufferAttribute(new Array(n*3).fill(0),3)); G.setAttribute("pt",new T.Float32BufferAttribute(new Array(n).fill(0),1)); A.push(G); }
  const sp = (r,x,y,z,sx=1,sy=1,sz=1,s=12) => { const g = new T.SphereGeometry(r,s,Math.max(5,s-3)); g.scale(sx,sy,sz); g.translate(x,y,z); return g; };
  // yüz: çene, elmacık, kaş çıkıntısı, burun, dudak tek parçada; sakal rengi yüzeye işlenir
  const TEL = Math.min(innerWidth, innerHeight)<700; // telefonda daha az üçgen
  const KR = .104, KY = 1.69, KZ = .012;
  function yuzN(x,y,z){ // birim küre → kafa
    const lo = Math.max(0,-y), up = Math.max(0,y), fr = Math.max(0,z); let X = x*.83*(1-lo*.1-lo*lo*.3)*(1+.07*Math.exp(-((y+.55)**2)/.03)), Z = z*(1-lo*.06)+(z>0?lo*.13:lo*.1), Y = y*(y<0?1.18:1.2);
    X *= 1+.05*Math.exp(-((y+.12)**2)/.03)*fr;                          // elmacık
    Z += .05*Math.exp(-((y-.22)**2)/.006)*Math.exp(-(x*x)/.16)*(z>.5);   // kaş kemeri
    Z -= .07*Math.exp(-((y-.08)**2)/.006)*Math.exp(-((Math.abs(x)-.36)**2)/.02)*(z>.4); // göz çukuru
    Z += .24*Math.exp(-(x*x)/.014)*(y>-.14?Math.exp(-((y+.14)**2)/.05):Math.exp(-((y+.14)**2)/.006))*(z>.5);    // burun
    Z += .06*Math.exp(-(x*x)/.05)*Math.exp(-((y+.43)**2)/.006)*(z>.4);   // dudak
    Z += .06*Math.exp(-(x*x)/.05)*Math.exp(-((y+.76)**2)/.012)*(z>.2);   // çene ucu
    return [X,Y-up*.02,Z];
  }
  function kafa(A, k){
    const t = k.t, g = new T.SphereGeometry(1,TEL?28:36,TEL?22:28), q = g.attributes.position, U = []; for (let i=0;i<q.count;i++){ const x=q.getX(i), y=q.getY(i), z=q.getZ(i), v = yuzN(x,y,z); U.push([x,y,z]); q.setXYZ(i,v[0]*KR,KY+v[1]*KR,KZ+v[2]*KR); } g.computeVertexNormals();
    const sk = k.tip.sakal, hc = lin(k.h), dud = lin(t).lerp(lin("#7a2a28"),.62), gol = lin(t).multiplyScalar(.72), yanak = lin(t).lerp(lin("#b4523c"),.14);
    part(A, g, t, 2, (c,i) => { const [x,y,z] = U[i]; if (z>.3) c.lerp(yanak, Math.exp(-((y+.15)**2)/.03)*.8);
      c.lerp(gol, .55*Math.exp(-((y-.1)**2)/.008)*Math.exp(-((Math.abs(x)-.36)**2)/.03)*(z>.3)); c.lerp(gol, .5*Math.max(0,-y-.55)*(z<.6));
      const agiz = Math.exp(-((y+.43)**2)/.0045)*Math.exp(-(x*x)/.04)*(z>.5); let s = 0;
      if (sk===1||sk===2||sk===3){ s = sm(-y,.12,.3)*sm(z,-.35,-.05)*(1-.0*x); if (y>-.3 && Math.abs(x)<.62 && z>.3) s *= .12; if (Math.abs(x)<.34 && y>-.5 && y<-.25) s = Math.max(s, .8*sm(-y,.26,.32)); s *= [0,.3,.72,.95][sk]; }
      if (sk===4) s = .95*Math.exp(-((y+.31)**2)/.004)*(Math.abs(x)<.36)*(z>.4); if (sk===5) s = Math.max(.8*Math.exp(-((y+.3)**2)/.003), sm(-y,.5,.62)*.9)*(Math.abs(x)<.3)*(z>.3);
      c.lerp(hc, s*(1-agiz)); c.lerp(dud, agiz); });
    if (sk===3 || sk===4){ const b = new T.SphereGeometry(1,24,18), p = b.attributes.position; for (let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), v = yuzN(x,y,z), on = sk===4 ? Math.abs(x)<.34 && y<-.2 && y>-.4 && z>.4 : y<-.3 && z>-.2 && !(Math.abs(x)<.3 && y>-.55), d = on?1.055:.9; p.setXYZ(i,v[0]*KR*d,KY+v[1]*KR*d,KZ+v[2]*KR*d); } b.computeVertexNormals(); part(A,b,k.h,2); }
    for (const s of [1,-1]){
      part(A, sp(.02,s*.088,KY-.002,.004,.42,1.3,.85,8), t, 2, c=>c.multiplyScalar(.85));
      part(A, sp(.0135,s*.0345,KY+.012,.1,1.3,.68,.55,10), "#efece6", 2); part(A, sp(.0068,s*.0345,KY+.012,.1075,1,1.05,.5,8), k.koyu?"#1a0f0a":["#2a1a10","#3b2a18","#4a5b50","#3c5a78"][hash(k.ad)%4], 2); // göz
      const ks = sp(.022,s*.036,KY+.033,.1,1.05,.16,.42,8); ks.rotateZ(0); part(A, ks, k.h, 2, c=>c.multiplyScalar(.8)); // kaş
    }
    sac(A, k);
  }
  function sac(A, k){
    const b = k.tip.bic; if (b==="B") return;
    const uz = b==="U"||b==="L", kalin = {Z:.04,K:.075,R:.1,D:.17,U:.12,T:.07,A:.42,V:.2,M:.07,O:.07,L:.1}[b]||.08, sifir = b==="Z", hs = hash(k.ad)%100;
    const g = new T.SphereGeometry(1,TEL?24:30,24), p = g.attributes.position, ic = []; for (let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), ax = Math.abs(x);
      // saç çizgisi: alın, şakak, favori, kulak arkası, ense
      let cz = z>.3 ? .5+(ax>.45?-.12:0)+(k.tip.bic==="R"?.04*Math.sign(x):0) : z>.02 ? .16 : z>-.18 ? .1 : uz ? -1 : -.52; if (b==="O" && y>.55 && z>-.45) cz = 2; if (b==="D"&&z>.3) cz -= .1;
      const v = yuzN(x,y*.96,z*.96), on = sm(y,cz-.05,cz+.07); let d = 1+kalin;
      if (b==="V") d += .06*Math.sin(x*19+1)*Math.sin(y*17)*Math.sin(z*18+2); if (b==="A") d += .03*Math.sin(x*31)*Math.sin(y*29)*Math.sin(z*27); if (b==="D"||b==="K") d += .03*Math.sin(x*26+hs)*Math.cos(z*21+y*9);
      if (b==="M") d += .3*Math.exp(-(x*x)/.05)*sm(y,.3,.7); if (b==="R") d += .09*sm(y,.4,.8)*(x*(hs%2?1:-1)>-.3?1:.3); if (b==="L") d += .035*Math.sign(Math.sin(x*34)); if ("KRM".includes(b) && y<.35) d -= kalin*.72;
      d = Math.max(d, sifir?1.035:1.045); const e = mix(.9, d, on); let Y = v[1]*e, X = v[0]*e, Z = v[2]*e;
      if (uz && z<.05 && y<.1 && on>.5){ const dr = clamp(.1-y,0,1); Y -= dr*.75; X *= 1+dr*.35; Z = Z*.9-.1*dr; }
      ic.push(on); p.setXYZ(i, X*KR, KY+.002+Y*KR, KZ+Z*KR); }
    g.computeVertexNormals(); const tn = lin(k.t);
    part(A, g, k.h, 2, (c,i) => { const x=p.getX(i)*240, z=p.getZ(i)*240; c.multiplyScalar(.82+.3*Math.abs(Math.sin(x+Math.sin(z)))); if (sifir) c.lerp(tn,.22); });
    if (b==="T"){ part(A, sp(.034,0,KY+.07,-.105,1,1,1,10), k.h, 2); }
    if (k.tip.bant){ const t = new T.TorusGeometry(.098,.0075,6,26); t.rotateX(Math.PI/2+.12); t.scale(.88,1,1.03); t.translate(0,KY+.055,.004); part(A,t,"#f2f2f2",2); }
  }
  function govde(k){
    const t = k.t, A = [], e = k.tip.en, hs = y => [1, sm(y,.96,1.1), 0], D = k.desen ? [k.desen,k.b] : null;
    A.push(tube([[.9,.196,.146],[.925,.194,.146],[1.02,.18,.134],[1.1,.172,.126],[1.18,.176,.128],[1.26,.19,.137],[1.34,.204,.141],[1.4,.214,.134],[1.45,.207,.118],[1.482,.16,.1],[1.505,.1,.084]].map(([y,x,z],i)=>[0,y,i>2&&i<8?.006:0,x*e,z*e, k.a, hs(y)]), 26, .026, D));
    A.push(tube([[1.49,.101,.089],[1.528,.083,.079],[1.52,.068,.066]].map(([y,x,z])=>[0,y,.002,x,z,k.yaka,[1]]), 16));
    A.push(tube([[1.44,.085,.07],[1.5,.07,.069],[1.55,.064,.067],[1.6,.066,.072],[1.64,.06,.07]].map(([y,x,z],i)=>[0,y,-.006+i*.002,x*(.9+e*.1),z,t,[2,i/4,1]]), 14));
    kafa(A, k);
    // şort
    A.push(tube([[1.0,.172,.126],[.95,.184,.138],[.91,.185,.137],[.87,.15,.1],[.85,.1,.07]].map(([y,x,z])=>[0,y,-.004,x*e,z*e,k.s,[0]]), 20, .014));
    for (const s of [1,-1]){ const u = s>0?3:5, th = s>0?7:9, sh = th+1, ft = s>0?11:12, X = y => s*(.092+(.9-y)*.012), kisa = k.eski ? .05 : 0;
      const wt = y => [th, sm(y,.96,.82), 0], wk = y => [sh, sm(y,.57,.43), th];
      A.push(tube([[.9,.1,.12],[.84,.107,.123],[.77,.11,.12],[.7,.113,.119],[.645+kisa,.117,.122],[.638+kisa,.108,.113],[.69+kisa,.09,.095]].map(([y,x,z],i)=>[X(y),y,0,x*e,z*e, i===4||i===5?k.ss:k.s, wt(y)]), 16, .034));
      A.push(tube([[.76,.086,.092],[.68,.083,.089],[.6,.071,.077],[.56,.061,.067],[.53,.058,.068],[.5,.0575,.067],[.47,.052,.055],[.43,.054,.056]].map(([y,x,z],i)=>[X(y),y,y>.56?.008:i>2&&i<6?.008:.002,x*e,z*e,t,wk(y)]), 14));
      // çorap + tekmelik kabarıklığı
      A.push(tube([[.455,.056,.058],[.452,.0615,.063],[.43,.062,.064],[.415,.061,.065],[.41,.059,.066],[.35,.06,.07],[.29,.055,.063],[.22,.045,.05],[.15,.038,.043],[.1,.041,.047]].map(([y,x,z],i)=>[X(y),y,-.006-(y>.2&&y<.4?.01:0),x*e,z*e, i<2||(k.cb&&i===3)?k.ob:k.o, [sh,sm(y,.08,.16),ft]]), 14, .01));
      // krampon: taban, burun, dil, bağcık
      const bt = new T.SphereGeometry(.06,16,12), q = bt.attributes.position; for (let i=0;i<q.count;i++){ let x=q.getX(i), y=q.getY(i), z=q.getZ(i); const f = z>0?1.9:1.1, br = z>0 ? .8+.12*Math.sin(Math.min(1,z/.06)*2.4) : .66; y = y<-.02 ? -.046 : y*(z>0?.95-z*7:1.15); q.setXYZ(i, x*br, y, z*f); } bt.computeVertexNormals(); bt.translate(X(.06),.055,.03);
      const kr = lin(k.tip.kr), tb = lin(k.tip.kr==="#15171c"?"#d8d8d8":"#1a1b20"); part(A, bt, k.tip.kr, ft, (c,i,P)=>{ const y = P.getY(i), z = P.getZ(i); c.copy(y<.022?tb:kr); if (y>.07 && z>.03 && z<.09 && Math.sin(z*320)>.1) c.lerp(tb,.6); });
      // kol
      const aX = y => s*(.17+(1.45-y)*.262), aw = y => y>1.3 ? [u, sm(y,1.47,1.36), 1] : [u+1, sm(y,1.19,1.09), u], kol = k.desen===2 && s<0 ? k.b : k.kol;
      A.push(tube([[1.472,.03,.045],[1.452,.056,.07],[1.41,.07,.078],[1.36,.074,.08],[1.3,.073,.079],[1.25,.077,.082],[1.222,.077,.082],[1.22,.066,.07],[1.27,.05,.05]].map(([y,x,z],i)=>[aX(y),y,0,x*e,z*e, i===6||i===7?k.yaka:kol, aw(y)]), 15, .034));
      const ic = k.tip.uzun ? kol : t; A.push(tube([[1.29,.047,.051],[1.22,.046,.05],[1.16,.04,.043],[1.12,.038,.041],[1.06,.043,.046],[1.0,.038,.04],[.93,.031,.033],[.895,.028,.034]].map(([y,x,z])=>[aX(y),y,0,x*e,z*e,k.g&&y<.96?k.g:ic, aw(y)]), 12, k.tip.uzun?.02:0));
      if (k.tip.bilek && !k.g && s>0) A.push(tube([[.95,.037,.039],[.915,.036,.039]].map(([y,x,z])=>[aX(y),y,0,x,z,"#f2f2f2",[u+1]]), 10));
      if (k.kaptan && s>0) A.push(tube([[1.34,.08,.086],[1.29,.079,.085]].map(([y,x,z])=>[aX(y),y,0,x*e,z*e,"#ffd400",aw(y)]), 14));
      // el: avuç, parmaklar, başparmak
      const hc = k.g||t, gs = k.g?1.3:1, hx = aX(.855); part(A, sp(.036,hx,.855,.004,.5*gs,1.1*gs,.95*gs,10),hc,u+1); for (let f=0;f<(k.g?1:4);f++) part(A, sp(.0095,aX(.805),.8-(f===1||f===2?.007:0),(k.g?0:-.021+f*.0145),(k.g?2.6:1)*gs,3.1*gs,(k.g?3:1)*gs,6),hc,u+1); part(A, sp(.0115,hx-s*.006,.845,.038,1*gs,2.3*gs,1*gs,6),hc,u+1);
    }
    return joinG(A);
  }
  // tek malzeme: forma deseni ve kumaş dokusu çizimde hesaplanır
  function malzeme(){
    if (man.mat) return man.mat; const m = man.mat = new T.MeshStandardMaterial({vertexColors:true, roughness:.78});
    m.onBeforeCompile = s => { s.vertexShader = "attribute vec3 c2;attribute float pt;varying vec3 vC2;varying float vPt;varying vec3 vRp;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvC2=c2;vPt=pt;vRp=position;");
      s.fragmentShader = "varying vec3 vC2;varying float vPt;varying vec3 vRp;\n"+s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        if (vPt>.5){ float k=0., a=fwidth(vRp.x)*1.2+.001, b=fwidth(vRp.y)*1.2+.001;
          if (vPt<1.5){ float q=abs(fract(vRp.x/.118)-.5)*.118; k=1.-smoothstep(.0295-a,.0295+a,q); }
          else if (vPt<2.5) k=1.-smoothstep(-a,a,vRp.x);
          else if (vPt<3.5){ float q=abs(fract(vRp.y/.13)-.5)*.13; k=smoothstep(.0325-b,.0325+b,q); }
          else if (vPt<4.5) k=smoothstep(1.25-b,1.25+b,vRp.y)*(1.-smoothstep(1.345-b,1.345+b,vRp.y));
          else if (vPt<5.5){ float q=abs(vRp.x*.85+vRp.y-1.24); k=1.-smoothstep(.05-b,.05+b,q); }
          else { float q=abs(fract(vRp.x/.062)-.5)*.062; k=smoothstep(.0262-a,.0262+a,q)*.85; }
          diffuseColor.rgb=mix(diffuseColor.rgb,vC2,k); }`); };
    return m;
  }
  function man(k, no, ad){
    const g = govde(k), m = new T.SkinnedMesh(g, malzeme()), bones = BN.map(()=>new T.Bone());
    BN.forEach(([x,y,z,p],i)=>{ const q = p<0 ? [0,0,0] : BN[p]; bones[i].position.set(x-q[0],y-q[1],z-q[2]); if (p>=0) bones[p].add(bones[i]); });
    m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); bones[2].position.y -= .024; m.castShadow = true; m.frustumCulled = false;
    const yz = (w,h,f) => cv(w,h,(c)=>{ c.textAlign="center"; c.textBaseline="middle"; c.fillStyle=k.n; f(c); }), FN = "'Barlow Condensed','Arial Narrow',sans-serif", dec = [];
    const yapis = (t,w,h,y,z,ry,b) => { const d = new T.Mesh(new T.PlaneGeometry(w,h,4,1), new T.MeshStandardMaterial({map:t, transparent:true, roughness:.8, polygonOffset:true, polygonOffsetFactor:-2})), q = d.geometry.attributes.position; for (let i=0;i<q.count;i++) q.setZ(i, -Math.pow(q.getX(i)/.2,2)*.05); d.geometry.computeVertexNormals(); d.position.set(0,y,z); d.rotation.y = ry; bones[b].add(d); dec.push(d); };
    if (no!=null){
      const u = String(ad||"").toLocaleUpperCase("tr"); yapis(yz(256,256,c=>{ if (k.nz){ c.fillStyle = k.nz; c.globalAlpha = .96; c.beginPath(); c.roundRect ? c.roundRect(18,2,220,250,14) : c.rect(18,2,220,250); c.fill(); c.globalAlpha = 1; c.fillStyle = k.n; } c.font=`800 ${u.length>9?40:50}px ${FN}`; c.fillText(u,128,34,206); c.font=`800 186px ${FN}`; c.fillText(no,128,162,200); }), .3,.3,.235,-.143*k.tip.en-.006,Math.PI,1);
      yapis(yz(128,64,c=>{ if (k.nz){ c.fillStyle=k.nz; c.globalAlpha=.9; c.fillRect(14,8,100,50); c.globalAlpha=1; c.fillStyle=k.n; } c.font=`800 52px ${FN}`; c.fillText("7-0",64,35); }), .17,.085,.27,.147*k.tip.en+.004,0,1);
    }
    const G = new T.Group(), b = k.tip.boy/182; G.scale.set(b,b,b); G.add(m); scene.add(G);
    return {G, m, b:bones, dec, boy:b, tip:k.tip, cq:yeniQ(), sq:yeniQ(), tq:yeniQ(), ry:.93, sy:.93, ky:.93, key:"", bt:1};
  }
  function kill(p){ scene.remove(p.G); p.G.traverse(m=>{ if (m.isMesh && m!==p.m && !p.dec.includes(m)){ m.geometry.dispose(); m.material.dispose(); } }); p.m.geometry.dispose(); for (const d of p.dec){ d.material.map.dispose(); d.material.dispose(); d.geometry.dispose(); } p.m.skeleton.dispose(); }

  // ---- kayıtlı hareketler ----
  const H = {}; { const un = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i=0;i<b.length;i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
    for (const n in M3_HAR){ const c = M3_HAR[n], a = un(c.q), r = un(c.r), q = new Float32Array(c.n*NB*4); for (let i=0;i<c.n*NB;i++){ const x=a[i*3]/32767, y=a[i*3+1]/32767, z=a[i*3+2]/32767; q[i*4]=x; q[i*4+1]=y; q[i*4+2]=z; q[i*4+3]=Math.sqrt(Math.max(0,1-x*x-y*y-z*z)); } H[n] = {n:c.n, c:c.c, f:c.f, s:c.s, q, r:Float32Array.from(r,x=>x/1000)}; } }
  Object.assign(H.kafa, {f:[0,2.07,.2]}); Object.assign(H.kafa2, {f:[0,1.93,.24]});
  function yeniQ(){ const q = new Float32Array(NB*4); for (let i=0;i<NB;i++) q[i*4+3] = 1; return q; }
  // iki dönüş kümesi arası (kısa yoldan)
  function karis(a, b, w, o){ for (let i=0;i<NB*4;i+=4){ const d = a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3], s = d<0?-w:w, v = 1-w; let x=a[i]*v+b[i]*s, y=a[i+1]*v+b[i+1]*s, z=a[i+2]*v+b[i+2]*s, q=a[i+3]*v+b[i+3]*s; const l = 1/(Math.hypot(x,y,z,q)||1); o[i]=x*l; o[i+1]=y*l; o[i+2]=z*l; o[i+3]=q*l; } }
  const t1 = yeniQ(), t2 = yeniQ(), t3 = yeniQ(), rr = [0,0,0];
  // hareketin f karesini oku (mir: sol ayaklı/ayna)
  function oku(c, f, don, mir, o){
    const i0 = Math.floor(f), a = don ? ((i0%c.n)+c.n)%c.n : clamp(i0,0,c.n-1), b = don ? (a+1)%c.n : Math.min(a+1,c.n-1), w = clamp(f-i0,0,1), q = c.q;
    for (let k=0;k<NB;k++){ const A = (a*NB+k)*4, B = (b*NB+k)*4, O = (mir?SW[k]:k)*4, d = q[A]*q[B]+q[A+1]*q[B+1]+q[A+2]*q[B+2]+q[A+3]*q[B+3], s = d<0?-w:w, v = 1-w; let x=q[A]*v+q[B]*s, y=q[A+1]*v+q[B+1]*s, z=q[A+2]*v+q[B+2]*s, W=q[A+3]*v+q[B+3]*s; const l = 1/(Math.hypot(x,y,z,W)||1); if (mir){ y=-y; z=-z; } o[O]=x*l; o[O+1]=y*l; o[O+2]=z*l; o[O+3]=W*l; }
    for (let j=0;j<3;j++) rr[j] = mix(c.r[a*3+j],c.r[b*3+j],w); if (mir) rr[0] = -rr[0]; return rr;
  }
  const E = new T.Euler(), Q = new T.Quaternion(), R0 = new T.Quaternion();
  const ek = (o,k,x,y,z) => { Q.set(o[k*4],o[k*4+1],o[k*4+2],o[k*4+3]).multiply(R0.setFromEuler(E.set(x,y,z))); o[k*4]=Q.x; o[k*4+1]=Q.y; o[k*4+2]=Q.z; o[k*4+3]=Q.w; }; // üstüne ekle
  const ko = (o,k,x,y,z,w=1) => { Q.set(o[k*4],o[k*4+1],o[k*4+2],o[k*4+3]).slerp(R0.setFromEuler(E.set(x,y,z)),w); o[k*4]=Q.x; o[k*4+1]=Q.y; o[k*4+2]=Q.z; o[k*4+3]=Q.w; }; // o duruşa getir
  // ---- koşu: yürüme, tırıs, koşu, depar arasında hıza göre geçiş; adım sayısı hıza bağlı, ayak kaymaz ----
  const KADEME = [[0,"dur",1],[1.25,"yuru",1.43],[3.1,"tirisl",2.31],[4.7,"kos",3.0],[7.6,"depar",4.05]];
  function kos(p, dt, o){
    const v = p.sp; let i = 0; while (i<KADEME.length-2 && v>KADEME[i+1][0]) i++; const a = KADEME[i], b = KADEME[i+1], w = clamp((v-a[0])/(b[0]-a[0]),0,1), ad = (i===0 ? b[2]*Math.max(.3,w) : mix(a[2],b[2],w))*p.boy, yerinde = p.adim ? 1 : 0; // yavaş yürüyüşte adım küçülür
    // gövde topa, bacaklar gidilen yöne
    let fark = v>.4 ? Math.atan2(p.vx,p.vz)-p.dir : 0; fark = Math.atan2(Math.sin(fark),Math.cos(fark)); let geri = 1; if (Math.abs(fark)>1.9){ geri = -1; fark = fark>0 ? fark-Math.PI : fark+Math.PI; }
    p.yan = mix(p.yan||0, clamp(fark,-1.15,1.15)*clamp(v/1.5,0,1), Math.min(1,dt*9)); p.ad2 = mix(p.ad2||0, yerinde, Math.min(1,dt*8)); p.faz = (p.faz||0)+geri*dt*v/ad+(v<.35?p.ad2*dt*1.15:0); const f = (p.faz-Math.floor(p.faz))*24;
    const ya = i===0 ? oku(H.dur, 5+4.5*Math.sin(p.faz0=(p.faz0||p.ph)+dt*1.1), 0, 0, t1)[1] : oku(H[a[1]], f, 1, 0, t1)[1], yb = oku(H[b[1]], f, 1, 0, t2)[1]; karis(t1, t2, Math.max(w, i===0?p.ad2*.3:0), o);
    if (v>5.5){ const g = clamp((v-5.5)/2.5,0,1)*.22; ek(o,7,-g*.5,0,0); ek(o,9,-g*.5,0,0); ek(o,1,g*.5,0,0); }
    if (Math.abs(p.yan)>.02){ ek(o,0,0,p.yan,0); ek(o,1,0,-p.yan*.85,0); }
    if (p.egim){ ek(o,0,0,0,p.egim); }
    return mix(ya,yb,w);
  }
  // ---- hedef duruş + yumuşak geçiş ----
  const KLIP = {vur1:1,vur2:1,vur3:1,pas:1,vole:1,kafa:1,kafa2:1,feyk:1,dus:1,kalk:1};
  function poz(p, t, dt, top){
    const o = p.tq, A = p.act; let y, up = 0, tilt = 0, egik = 0, key = A ? A.k+A.t : "kos", hizli = .13, bak = 1;
    if (A && KLIP[A.k]){ const c = H[A.k], f = (t-A.t)*30*(A.h||1); y = oku(c, f, 0, A.mir, o)[1]; if (A.k==="vole"){ y -= .22*Math.exp(-((f-c.c)**2)/60); }
      if (A.k==="kafa"||A.k==="kafa2"){ const k = (f-c.c)/5, n = Math.exp(-k*k); ek(o,2,(k<-.4?-.55:.55)*Math.exp(-((Math.abs(k)-.8)**2)*1.5),0,0); ek(o,1,.25*n,0,0); ko(o,3,-.5,0,1.0,.5*n); ko(o,5,-.5,0,-1.0,.5*n); }
      if (A.k==="dus" && y<.4) y += .11*clamp((.4-y)/.15,0,1);
      if (A.yum){ const w = A.yum*(1-.2*Math.abs(f-c.c)/10); ko(o,9,-.35,0,-.1,clamp(w,0,1)*.45); }
      if (A.tut!=null && f>A.tut){ y = oku(c, A.tut, 0, A.mir, o)[1]; ek(o,2,.15*Math.sin(t*3),0,0); } else if (f>=c.n-1){ p.act = null; } bak = 0; }
    else { y = kos(p, dt, o);
      if (p.gk && !A){ const h = clamp(1-p.sp/3,0,1); ko(o,3,-.35,0,.55,h*.8); ko(o,5,-.35,0,-.55,h*.8); ko(o,4,-1.1,0,0,h*.8); ko(o,6,-1.1,0,0,h*.8); ek(o,7,-.42*h,0,.08*h); ek(o,9,-.42*h,0,-.08*h); ek(o,8,.8*h,0,0); ek(o,10,.8*h,0,0); ek(o,11,-.38*h,0,0); ek(o,12,-.38*h,0,0); ek(o,1,.3*h,0,0); y -= .075*h; }
      if (A){ const s = t-A.t, k = A.d ? s/A.d : 0;
        if (A.k==="ucus"){ // kaleci: çök, yan adım, uzan, yere in
          const q = clamp(k,0,1), g = ease(clamp(q/.3,0,1)), e = 1-Math.pow(1-clamp((q-.16)/.84,0,1),2), in_ = ease(clamp((s-A.d)/.32,0,1)), yon = A.yon; bak = 0; hizli = .09;
          tilt = yon*mix(0,A.al?1.05:1.5,e); up = Math.max(0,(A.y-.55)*Math.sin(clamp(q,0,1)*1.75))*(1-in_)+.09*e; y -= .2*Math.sin(clamp(q/.45,0,1)*Math.PI)*(1-e)+(.55)*0;
          const ust = A.y>1.25?2.95:2.5; ko(o,3,-.45,0,mix(.5,yon>0?ust-.25:ust,e)); ko(o,5,-.45,0,-mix(.5,yon>0?ust:ust-.25,e)); ko(o,4,-.25,0,0); ko(o,6,-.25,0,0); ko(o,1,-.05,0,yon*.12*e); ko(o,2,-.15,0,yon*.15*e); ko(o,0,0,0,0,g);
          const ic = yon>0?7:9, di = yon>0?9:7; ko(o,ic,-.25*e,0,0,g); ko(o,ic+1,.35*e,0,0,g); ko(o,di,-1.1*Math.sin(e*2.4),0,0,g); ko(o,di+1,1.35*Math.sin(e*2.4)+.25*in_,0,0,g); ko(o,11,.5*e,0,0); ko(o,12,.5*e,0,0);
          if (s>A.d+1.25){ p.act = {k:"kalk2", t, d:.9, yon}; } }
        else if (A.k==="kalk2"){ const q = ease(clamp(k,0,1)); tilt = A.yon*1.5*(1-q); up = .09*(1-q); y -= .32*Math.sin(q*Math.PI); ek(o,7,-1.1*Math.sin(q*Math.PI),0,0); ek(o,8,1.5*Math.sin(q*Math.PI),0,0); ek(o,10,.7*Math.sin(q*Math.PI),0,0); ek(o,1,.5*Math.sin(q*Math.PI),0,0); if (k>=1) p.act = null; bak = 0; }
        else if (A.k==="ayak"){ const e = Math.sin(clamp(k,0,1)*Math.PI), L = A.yon>0; y -= .28*e; ko(o,L?7:9,-.5*e,0,(L?1:-1)*1.0*e,e); ko(o,L?8:10,.1,0,0,e); ek(o,L?9:7,-.6*e,0,0); ek(o,L?10:8,1.3*e,0,0); ko(o,3,-.3,0,1.3,e); ko(o,5,-.3,0,-1.3,e); if (k>=1) p.act = null; }
        else if (A.k==="tut"){ const e = Math.min(1,s/.16); ko(o,3,-1.25,0,-.12,e); ko(o,5,-1.25,0,.12,e); ko(o,4,-.9,0,-.2,e); ko(o,6,-.9,0,.2,e); ek(o,1,.25*e*(A.y<.7?2.6:1),0,0); if (A.y<.7){ ek(o,7,-.9*e,0,0); ek(o,9,-.9*e,0,0); ek(o,8,1.3*e,0,0); ek(o,10,1.3*e,0,0); y -= .26*e; } if (k>=1) p.act = null; }
        else if (A.k==="elle"){ const e = Math.sin(clamp(k,0,1)*Math.PI); ko(o,3,-.3,0,2.8,e); ko(o,5,-.3,0,-2.8,e); up = .35*e; if (k>=1) p.act = null; }
        else if (A.k==="acil"){ const e = Math.min(1,s/.25); y -= .2*e; ko(o,3,-.2,0,1.35,e); ko(o,5,-.2,0,-1.35,e); ek(o,7,-.5*e,0,.15*e); ek(o,9,-.5*e,0,-.15*e); ek(o,8,.9*e,0,0); ek(o,10,.9*e,0,0); if (k>=1) p.act = null; }
        else if (A.k==="kay"){ // kayarak müdahale
          const e = ease(clamp(k/.28,0,1)), b = ease(clamp((k-.72)/.28,0,1)), w = e*(1-b); egik = -1.02*w; y = mix(y,.36,w); ko(o,9,-.72,0,-.1,w); ko(o,10,.1,0,0,w); ko(o,7,-.35,0,.35,w); ko(o,8,1.75,0,0,w); ko(o,1,.55,0,0,w); ko(o,3,.7,0,.9,w); ko(o,5,-.3,0,-1.2,w); ko(o,4,-.2,0,0,w); ko(o,6,-.5,0,0,w); ko(o,12,-.25,0,0,w); bak = 1-w; if (k>=1) p.act = null; }
        else if (A.k==="stop"){ const e = Math.sin(clamp(k,0,1)*Math.PI); if (A.y>.8){ ek(o,1,-.4*e,0,0); ko(o,3,.25,0,1.15,e); ko(o,5,.25,0,-1.15,e); ek(o,7,-.2*e,0,0); ek(o,8,.45*e,0,0); ek(o,10,.35*e,0,0); } else { ko(o,9,-.62,0,-.05,e*.85); ko(o,10,.5,0,0,e*.8); ko(o,12,-.25,.5,0,e); ek(o,8,.2*e,0,0); ko(o,3,-.1,0,.6,e*.5); ko(o,5,.2,0,-.7,e*.5); } if (k>=1) p.act = null; }
        else if (A.k==="tac"){ const q = clamp(k/.55,0,1), at = ease(clamp((k-.4)/.18,0,1)); ko(o,3,mix(-3.3,-1.5,at),0,.15,q<.2?q*5:1); ko(o,5,mix(-3.3,-1.5,at),0,-.15,q<.2?q*5:1); ko(o,4,mix(-1.4,-.2,at),0,0); ko(o,6,mix(-1.4,-.2,at),0,0); ek(o,1,mix(-.3,.35,at),0,0); if (k>=1) p.act = null; }
        else if (A.k==="baraj"){ ko(o,3,-.55,0,-.35); ko(o,5,-.55,0,.35); ko(o,4,-.5,0,-.3); ko(o,6,-.5,0,.3); if (A.zip!=null){ const z = t-A.zip; if (z>0&&z<.6){ up = .42*Math.sin(z/.6*Math.PI); ek(o,8,.7*Math.sin(z/.6*Math.PI),0,0); ek(o,10,.7*Math.sin(z/.6*Math.PI),0,0); } } }
        else if (A.k==="kart"){ const e = ease(clamp(s/.35,0,1)); ko(o,5,-2.9,0,-.12,e); ko(o,6,-.12,0,0,e); bak = .4; }
        else if (A.k==="duduk"){ const e = Math.min(1,s/.2); ko(o,5,-1.5,0,.25,e); ko(o,6,-1.9,0,0,e); ko(o,3,A.ok?-1.45:.1,0,A.ok?.35:.15,e); if (k>=1) p.act = null; }
        else if (A.k==="bayrak"){ const e = Math.min(1,s/.25); ko(o,5,-2.95,0,-.1,e); ko(o,6,0,0,0,e); }
        else if (A.k==="isyan"){ const e = Math.min(1,s/.25), j = Math.sin(t*6+p.ph)*.12; ko(o,3,-.75+j,0,.75,e); ko(o,5,-.75-j,0,-.75,e); ko(o,4,-.55,0,0,e); ko(o,6,-.55,0,0,e); }
        else if (A.k==="uzgun"){ const e = Math.min(1,s/.4), v = p.ph%3; if (v<1){ ko(o,3,-2.75,0,.45,e); ko(o,5,-2.75,0,-.45,e); ko(o,4,-2.0,0,-.3,e); ko(o,6,-2.0,0,.3,e); ek(o,2,.25*e,0,0); } else if (v<2){ ko(o,3,-.1,-.6,.55,e); ko(o,5,-.1,.6,-.55,e); ko(o,4,-1.35,0,-.9,e); ko(o,6,-1.35,0,.9,e); ek(o,2,.45*e,0,0); ek(o,1,.15*e,0,0); } else { ek(o,2,.5*e,0,0); ek(o,1,.55*e,0,0); ek(o,7,-.45*e,0,0); ek(o,9,-.45*e,0,0); ek(o,8,.5*e,0,0); ek(o,10,.5*e,0,0); ko(o,3,-.75,0,.1,e); ko(o,5,-.75,0,-.1,e); ko(o,4,-.3,0,0,e); ko(o,6,-.3,0,0,e); } bak = .2; }
        else if (A.k==="sevinc"){ const v = A.v, j = Math.sin(t*7+p.ph*2), e = Math.min(1,s/.3); bak = 0;
          if (v===0){ ko(o,3,-.2,0,2.6+j*.12,e); ko(o,5,-.2,0,-2.6+j*.12,e); ko(o,4,-.2,0,0,e); ko(o,6,-.2,0,0,e); ek(o,2,-.25*e,0,0); if (p.sp<2){ up = Math.max(0,j)*.3; ek(o,8,.35,0,0); ek(o,10,.35,0,0); } }
          else if (v===1){ ko(o,3,0,0,1.5+j*.08,e); ko(o,5,0,0,-1.5+j*.08,e); ko(o,4,0,0,0,e); ko(o,6,0,0,0,e); egik = 0; ek(o,1,.1,0,Math.sin(t*2.2)*.22); } // uçak
          else if (v===2){ const w = ease(clamp((s-.55)/.25,0,1)); if (s<.55){ ko(o,3,-.2,0,1.9,e); ko(o,5,-.2,0,-1.9,e); } y = mix(y,.42,w); egik = -.3*w; ko(o,7,-.15,0,.16,w); ko(o,9,-.15,0,-.16,w); ko(o,8,1.95,0,0,w); ko(o,10,1.95,0,0,w); ko(o,11,1.1,0,0,w); ko(o,12,1.1,0,0,w); ko(o,1,-.15,0,0,w); ko(o,3,-.3,0,2.1+j*.08,w); ko(o,5,-.3,0,-2.1-j*.08,w); ko(o,4,-.35,0,0,w); ko(o,6,-.35,0,0,w); ek(o,2,-.35*w,0,0); } // dizüstü kayma
          else if (v===3){ const z = (s*1.15)%1, h = Math.sin(z*Math.PI); up = p.sp<4?h*.5:h*.2; ko(o,5,-2.7-h*.3,0,-.15,e); ko(o,6,mix(-1.5,-.2,h),0,0,e); ko(o,3,-.3,0,.35,e); ko(o,4,-1.5,0,0,e); ek(o,8,.9*h,0,0); ek(o,10,.5*h,0,0); } // yumruk
          else { ko(o,5,-1.35,0,.62,e); ko(o,6,-1.95,0,.1,e); ko(o,3,0,0,1.25,e); ko(o,4,-.15,0,0,e); ek(o,2,-.1,0,0); } } // arma öpme
        else if (A.k==="sarıl"){ const e = Math.min(1,s/.3); ko(o,3,-1.35,0,.25,e); ko(o,5,-1.35,0,-.25,e); ko(o,4,-.9,0,-.5,e); ko(o,6,-.9,0,.5,e); up = Math.max(0,Math.sin(t*6+p.ph))*.12; }
      }
    }
    // baş topa döner
    if (bak && top){ let a = Math.atan2(top.x-p.x, top.z-p.z)-p.dir; a = Math.atan2(Math.sin(a),Math.cos(a)); p.bk = mix(p.bk||0, Math.abs(a)>2.2?0:clamp(a,-1.05,1.05)*bak, Math.min(1,dt*6)); ek(o,2,clamp((1.4-top.y)*.9/Math.max(1,Math.hypot(top.x-p.x,top.z-p.z)),-.35,.38)*bak,p.bk*.8,0); } else p.bk = (p.bk||0)*.9;
    // duruş değişince eskisinden yumuşak geç
    if (key!==p.key){ p.key = key; p.sq.set(p.cq); p.sy = p.ry; p.su = p.uu||0; p.sE = p.eg||0; p.sT = p.tl||0; p.bt = 0; p.bs = hizli; if (A && A.sert) p.bt = 1; }
    if (p.bt<1){ p.bt = Math.min(1,p.bt+dt/p.bs); const w = ease(p.bt); karis(p.sq, o, w, p.cq); p.ry = mix(p.sy,y,w); p.uu = mix(p.su,up,w); p.eg = mix(p.sE,egik,w); p.tl = mix(p.sT,tilt,w); } else { p.cq.set(o); p.ry = y; p.uu = up; p.eg = egik; p.tl = tilt; }
    uygula(p); ayakKilit(p, dt, hizli);
  }
  // ---- ayak kilidi: yere basan ayak yerinden oynamaz, diz ve kalça ona göre açılır ----
  const qa = new T.Quaternion(), qg = new T.Quaternion(), qu = new T.Quaternion(), qs = new T.Quaternion(), qf = new T.Quaternion(), qr = new T.Quaternion(), qk = new T.Quaternion(), vH = new T.Vector3(), vK = new T.Vector3(), vA = new T.Vector3(), vT = new T.Vector3(), vB = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), vn = new T.Vector3(), YUK = new T.Vector3(0,1,0);
  const kq = (q, c, k) => q.set(c[k*4],c[k*4+1],c[k*4+2],c[k*4+3]), yz = (c, k, q) => { c[k*4]=q.x; c[k*4+1]=q.y; c[k*4+2]=q.z; c[k*4+3]=q.w; };
  function ayakKilit(p, dt){
    const F = p.ay || (p.ay = [{dx:0,dz:0},{dx:0,dz:0}]), c = p.cq, s = p.boy, A = p.act, yok = Math.abs(p.tl)>.04 || Math.abs(p.eg)>.04 || p.uu>.03 || (A && (A.k==="dus"||A.k==="kay"||A.k==="ucus"||A.k==="kalk2"));
    if (yok){ F[0].tx = F[1].tx = F[0].bx = F[1].bx = null; F[0].b = F[1].b = null; F[0].dx = F[0].dz = F[1].dx = F[1].dz = 0; return; }
    qa.setFromAxisAngle(YUK, p.dir); qg.copy(qa).multiply(kq(qr,c,0));
    for (let i=0;i<2;i++){ const f = F[i], th = i?9:7, sh = th+1, ft = i?12:11, yn = i?-1:1;
      vH.set(yn*.1,-.05,0).applyQuaternion(qg); vH.y += p.ry; vH.multiplyScalar(s); vH.x += p.x; vH.z += p.z;
      qu.copy(qg).multiply(kq(qr,c,th)); vK.set(0,-.4*s,0).applyQuaternion(qu).add(vH); qs.copy(qu).multiply(kq(qr,c,sh)); vA.set(0,-.4*s,0).applyQuaternion(qs).add(vK); qf.copy(qs).multiply(kq(qr,c,ft));
      vT.set(0,-.07*s,.13*s).applyQuaternion(qf).add(vA); vB.set(0,-.085*s,-.05*s).applyQuaternion(qf).add(vA);
      // basan nokta: önce topuk, sonra burun
      const ty = vT.y, hy = vB.y, es = .034*s, nk = hy<ty-.02 && hy<es ? 2 : ty<es ? 1 : hy<es ? 2 : 0, N = nk===2 ? vB : vT, hT = f.tx==null ? 0 : Math.hypot(vT.x-f.tx,vT.z-f.tz)/dt, hB = f.bx==null ? 0 : Math.hypot(vB.x-f.bx,vB.z-f.bz)/dt, hz = nk===2 ? hB : hT, sal = hz > (f.b?1.05:.6)*(p.sp||0)+(f.b?.5:.3); f.tx = vT.x; f.tz = vT.z; f.bx = vB.x; f.bz = vB.z; // sal: ayak havada öne gidiyor
      if (nk && !sal){ if (!f.b){ f.b = [N.x+f.dx,N.z+f.dz]; f.n = nk; } else if (f.n!==nk){ f.b = [N.x+f.dx,N.z+f.dz]; f.n = nk; }
        let dx = f.b[0]-N.x, dz = f.b[1]-N.z; const d = Math.hypot(dx,dz), mx = (.2+Math.min(.14,(p.sp||0)*.02))*s; if (d>mx){ const g = mx/d; f.b[0] = N.x+dx*g; f.b[1] = N.z+dz*g; dx *= g; dz *= g; if (d>.5) f.b = null; } f.dx = dx; f.dz = dz; }
      else { f.b = null; const g = Math.exp(-dt*13); f.dx *= g; f.dz *= g; }
      if (Math.abs(f.dx)+Math.abs(f.dz)<.002) continue;
      // iki kemikli çözüm
      const l = .4*s; v1.subVectors(vA,vH); v2.copy(v1); v2.x += f.dx; v2.z += f.dz; const L0 = v1.length(), L1 = Math.min(v2.length(), l*2*.9995), a0 = Math.acos(clamp(L0/(2*l),0,1)), a1 = Math.acos(clamp(L1/(2*l),0,1));
      vn.subVectors(vK,vH).cross(v1); if (vn.lengthSq()<1e-7) vn.set(-1,0,0).applyQuaternion(qg); vn.normalize(); // vn: diz bükülme ekseni
      qk.setFromUnitVectors(v1.normalize(), v2.normalize()); qr.setFromAxisAngle(vn, a0-a1); qu.premultiply(qr).premultiply(qk); qr.setFromAxisAngle(vn, a1-a0); qs.premultiply(qr).premultiply(qk);
      qr.copy(qg).invert().multiply(qu); yz(c,th,qr); p.b[th].quaternion.copy(qr); qr.copy(qu).invert().multiply(qs); yz(c,sh,qr); p.b[sh].quaternion.copy(qr); qr.copy(qs).invert().multiply(qf); yz(c,ft,qr); p.b[ft].quaternion.copy(qr); }
  }
  function uygula(p){ const q = p.cq, b = p.b; for (let i=0;i<NB;i++) b[i].quaternion.set(q[i*4],q[i*4+1],q[i*4+2],q[i*4+3]); b[0].position.y = p.ry; p.G.position.set(p.x, (p.uu+Math.abs(Math.sin(p.tl))*.02)*p.boy, p.z); p.G.rotation.set(0,p.dir,0); p.m.rotation.set(0,0,0);
    // yana yatış ayak bileğinden, geriye yatış kalçadan
    p.m.position.set(0,0,0); if (p.tl) p.m.rotation.z = -p.tl; if (p.eg){ p.m.rotation.x = p.eg; p.m.position.y = p.ry*(1-Math.cos(p.eg)); p.m.position.z = -p.ry*Math.sin(p.eg); } }
  // vuruş karesinde ayağın/kafanın kök noktaya göre yeri (boya göre)
  const temas = (k, mir, boy) => { const f = H[k].f; return [f[0]*(mir?-1:1)*boy, f[1]*boy, f[2]*boy]; };
  const yol = (k, f, mir) => { oku(H[k], f, 0, mir, t3); return [rr[0],rr[2]]; };
  return {man, kill, poz, uygula, tip, hash, H, temas, yol, NB, desen: t => M3_DESEN[t]||0};
};
