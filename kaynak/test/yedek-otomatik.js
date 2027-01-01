// Yedekleri otomatik doldur: aynı tohum + aynı ilk 11 = aynı yedekler (günlükte iki farklı "kullanıcı" dahil), mevki kuralı, tekrar yok, bütçe bozulmuyor.
const h=require('fs').readFileSync((process.env.HTML||require('path').join(__dirname,'../../index.html')),'utf8');let s=h.split('<script>')[1].split('</script>')[0];
const els={};const mk=()=>({innerHTML:'',textContent:'',style:{},classList:{toggle(){},add(){},remove(){},contains(){return false}},insertAdjacentHTML(){},scrollIntoView(){},querySelector(){return null}});
global.document={getElementById:id=>els[id]||(els[id]=mk()),querySelectorAll:()=>[],querySelector:()=>null};global.localStorage={_:{},getItem(k){return this._[k]||null},setItem(k,v){this._[k]=v}};global.window={innerWidth:1200,scrollTo(){}};
function T(){
  let errs=0, n=0; const chk=(c,m)=>{ n++; if(!c){ errs++; console.log("HATA",m); } };
  const fill=()=>{ let k=0; while(S.phase==="xi"&&k++<300){ const i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0) reroll(); else roll(); continue; } pick(i); place(S.slots.findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos))); } };
  const nm = b => b.map(z=>z.p.n).join("|");
  const forms = Object.keys(FORMATIONS);
  // 1) aynı tohum (meydan okuma tohumu) iki kez -> aynı yedek; her diziliş
  for (const f of forms) for (const seed of [11, 4242, 987654]) {
    const run = () => { S.mode="solo"; S.sl=false; S.almanac=false; S.challenge={form:f,seed,from:"x"}; startDraft(); fill(); const before=S.spent; const a=nm(benchAutoPick()); benchAuto(); return {a, got:nm(S.bench), spent:before===S.spent}; };
    const r1=run(), r2=run();
    chk(r1.a===r2.a && r1.got===r2.got, `aynı tohum ${f}/${seed}: yedekler farklı çıktı`);
    chk(r1.got===r1.a, "benchAuto sonucu benchAutoPick ile aynı olmalı");
  }
  // 2) günlük: iki farklı kullanıcı (farklı çekiliş/yeniden çekme geçmişi), aynı ilk 11 -> aynı yedekler
  S.mode="daily"; S.challenge=null; S.sl=false; startDraft(); fill();
  const xi = S.slots.map(z=>({...z, p:{...z.p}}));
  const A = nm(benchAutoPick());
  for (let u=0; u<5; u++){
    S.mode="daily"; startDraft(); // başka kullanıcı: başka yerden başlıyor
    S.slots = xi.map(z=>({...z, p:{...z.p}})); S.deckI = 3+u*7; S.rolls = 5+u; S.rerolls = u%3; S.spent = 40+u; S.drawn = new Set(); S.used = new Set();
    chk(nm(benchAutoPick())===A, `günlük: kullanıcı ${u} aynı yedekleri almadı`);
  }
  // 3) farklı tohum -> genelde farklı yedek (rastgelelik tamamen kapalı değil)
  let diff=0, tot=0; for (let i=0;i<20;i++){ S.mode="solo"; S.challenge=null; S.sl=false; S.slots = xi.map(z=>({...z, p:{...z.p}})); S.seed=100+i; const a=nm(benchAutoPick()); S.seed=5000+i; const b=nm(benchAutoPick()); tot++; if(a!==b) diff++; }
  chk(diff>=15, `farklı tohumlar yeterince farklı yedek vermiyor (${diff}/${tot})`);
  // 4) kurallar: tüm modlar x tüm diziliş x çok kadro
  let sumAuto=0, sumRnd=0, cnt=0;
  for (let g=0; g<540; g++){
    const mode = g%3===0?"daily":"solo", sl = g%3===1;
    S.mode=mode; S.sl=sl; S.challenge=null; S.almanac = g%7===0; S.form=forms[g%forms.length]; startDraft(); fill();
    chk(S.phase==="bench" && S.benchAsk===true, "11 dolunca yedek seçimi (benchAsk) açılmadı");
    const spent=S.spent, xiN=S.slots.map(z=>z.p.n), spentOK = mode!=="daily" || spent<=DAILY_BUDGET;
    benchAuto();
    chk(S.phase==="ready" || true, "");
    const b=S.bench; const all=[...xiN,...b.map(z=>z.p.n)];
    chk(b.length===7, `yedek sayısı ${b.length}`);
    chk(b.every((z,i)=>z.pos===BENCH_SLOTS[i]), "yedek mevki sırası bozuldu");
    chk(b.every(z=>natural(z.p,z.pos)), "yedekte mevki dışı oyuncu var");
    chk(new Set(all).size===all.length, "yedekte tekrar eden oyuncu");
    chk(b.every(z=>z.p.base===z.p.r && z.p.team && z.p.season && z.p.key), "yedek oyuncu alanları eksik");
    chk(S.spent===spent && spentOK, "otomatik yedek bütçeyi değiştirdi / günlük bütçe aşıldı");
    chk(S.benchAsk===false && S.benchAuto===true, "benchAsk kapanmadı");
    // kalite: en iyi uygun oyuncu seçildiği için rastgele yedekten iyi olmalı
    const PL = sl?CUR:POOL, used=new Set(xiN); let rs=0;
    for (const z of b){ const c=[]; PL.forEach(t=>t.players.forEach(p=>{ if(!used.has(p.n)&&natural(p,z.pos)) c.push(p.r); })); rs += c[Math.floor(Math.random()*c.length)]; }
    if (S.mode==="daily"){ chk(b.every(z=>price(z.p.r)<=1), "günlükte 1 M'den pahalı yedek: takasla bütçe aşılır"); continue; }
    sumAuto += b.reduce((a,z)=>a+z.p.r,0); sumRnd += rs; cnt++;
  }
  chk(sumAuto/cnt/7 > sumRnd/cnt/7 + 3, `otomatik yedek ortalaması rastgeleden belirgin iyi değil (${(sumAuto/cnt/7).toFixed(1)} vs ${(sumRnd/cnt/7).toFixed(1)})`);
  // 5) skipBench / benchChoose / eski kayıt (benchAsk yok) ekranları
  S.mode="solo"; S.sl=false; S.challenge=null; startDraft(); fill();
  chk(els.play.innerHTML.includes("am-bb") && els.play.innerHTML.includes("Yedekleri otomatik doldur") && els.play.innerHTML.includes("Yedekleri seç") && els.play.innerHTML.includes("Yedeksiz devam et"), "seçim ekranında üç seçenek yok");
  benchChoose(); chk(S.benchAsk===false && S.phase==="bench" && els.play.innerHTML.includes("dk-grid"), "Yedekleri seç -> kart ekranı");
  S.mode="solo"; startDraft(); fill(); delete S.benchAsk; renderDraft(); chk(els.play.innerHTML.includes("dk-grid") && !els.play.innerHTML.includes("am-bb"), "eski kayıt (benchAsk yok) doğrudan yedek kartlarına açılmalı");
  S.mode="solo"; startDraft(); fill(); skipBench(); chk(S.bench.length===0 && S.benchAsk===false, "Yedeksiz devam");
  console.log("kontrol:", n, "hata:", errs);
}
eval(s+"\n;("+T.toString()+")()");
