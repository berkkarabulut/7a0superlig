// Karar anı testi (node, sahte DOM): geriye düşme ve kırmızı kart tohumla tetiklenir ve yakalanır; "devam" ile maç sonucu BİREBİR aynı;
// ANINDA'da karar anı yok; en fazla 2; sayaç bitince devam; dokununca sayaç durur; tarz/oyuncu değişikliği çalışır; yayın modunda yok.
const h=require('fs').readFileSync((process.env.HTML||require('path').join(__dirname,'../../index.html')),'utf8');let s=h.split('<script>')[1].split('</script>')[0];
const els={};const mk=()=>({innerHTML:'',textContent:'',style:{},classList:{toggle(){},add(){},remove(){}},insertAdjacentHTML(){},scrollIntoView(){}});
global.document={getElementById:id=>els[id]||(els[id]=mk()),querySelectorAll:()=>[]};global.localStorage={_:{},getItem(k){return this._[k]||null},setItem(k,v){this._[k]=v}};global.window={innerWidth:1200,scrollTo(){}};
const realST=global.setTimeout; global.setTimeout=(f,ms)=>{ if(ms>=100 && ms<=100) return realST(f,1); return setImmediate(f); };   // sleep() anında, 100 ms'lik sayaç adımı 1 ms
eval(s+`;choosePens=async a=>kickOrder(a).slice(0,5).map(p=>p.n);
const FAIL=[]; const ok=(c,m)=>{ if(!c){ FAIL.push(m); console.log("HATA ✗",m); } };
const draftOne=(g)=>{ S.style=Object.keys(STYLES)[g%7];S.form=Object.keys(FORMATIONS)[g%9]; startDraft();let k=0;
 while(S.phase==="xi"&&k++<80){let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos)));if(i<0){roll();continue}pick(i);place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos)))}
 k=0; while(S.phase==="bench"&&k++<80){ let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} skipBench(); break;} pick(i); }
 if(S.phase==="bench"&&S.bench.some(z=>!z.p)) skipBench(); };
const SNAP={}; const fresh=(g,speed,re)=>{ if(re&&SNAP[g]){ const z=SNAP[g]; S.style=z.style;S.form=z.form;S.slots=z.slots;S.bench=z.bench;S.seed=z.seed;S.mode='solo'; } else { draftOne(g); SNAP[g]={style:S.style,form:S.form,slots:S.slots,bench:S.bench,seed:S.seed}; } S.speed=speed; startTournament(); preMatch(); if(mustFix(S.T)) autoFixMiss(); };
// motoru yakala: zarliMac'ı sar, son M ve fabrikayı sakla
const _z=zarliMac; let LAST=null; zarliMac=(T,f)=>{ const M=_z(T,f); const R=_z(T,f); R.run(1,45); R.setTactic(T.style, MENTS["Aynen devam"]); R.run(46,90); LAST={M,f,T,R}; return M; };   // R: karar anı olmayan eski usul referans (aynı tohum, maçtan ÖNCE aynı T durumuyla)
// not: olay METİNLERİ ve şut türü (kurtarış/direk/auta, hepsi 'şut'; rnd() ile seçilir) tohumsuz Math.random'dan gelir, zar dizisinden bağımsızdır (eski davranış); bu yüzden imzada tek tür sayılır
const sig=M=>JSON.stringify(M.ev.map(e=>[e.m,e.side,/^(save|post|wide)$/.test(e.type)?"shot":e.type,e.p&&e.p.n,e.pen||0,e.a&&e.a.n]));
// halfTime sahte: tıklanmadan geç ("aynen devam"), motorda motorun beklediği çağrıyı yap
let HT_CALLS=0; halfTime=async(M,a,b,st0)=>{ HT_CALLS++; const st=st0||S.T.style; M.setTactic(st, MENTS["Aynen devam"]); return {style:st,ment:"Aynen devam"}; };
const CALLS=[]; const BOT={mode:"devam"};
kararAni=async(M,T,o,k)=>{ CALLS.push({kind:k.kind,m:k.m,a:k.a,b:k.b,left:k.left}); return {style:k.style,how:"devam"}; };
(async()=>{
 // 1) devam => birebir aynı + tohumla yeniden tetiklenme
 let N=260, trig={geri:0,red:0}, both=0, cap=0, sameN=0, seeds={geri:[],red:[]}, mxPer=0;
 for(let g=0;g<N;g++){
   fresh(g,"Hızlı"); const T=S.T, SEED=1000+g*7919; T.mseed=SEED; CALLS.length=0; HT_CALLS=0;
   await runMatch(); const M=LAST.M, r=T.res.at(-1);
   // referans: aynı tohum, aynı fabrika, karar anı olmadan eski usul (motor toplu çalışır)
   const R=LAST.R;
   const same = sig(M)===sig(R) && M.g[0]===R.g[0] && M.g[1]===R.g[1] && r.g1===R.g[0] && r.g2===R.g[1];
   ok(same,"devam sonucu referanstan farklı (seed "+SEED+"): "+M.g+" vs "+R.g);
   if(same) sameN++;
   mxPer=Math.max(mxPer,CALLS.length); if(CALLS.length>=2) cap++;
   ok(CALLS.length<=2,"bir maçta "+CALLS.length+" karar anı");
   for(const c of CALLS){ trig[c.kind]++; if(seeds[c.kind].length<6) seeds[c.kind].push({seed:SEED,g,c}); }
   // kararlar geçerli mi: geriye düşme anında gerçekten gerideyiz, kırmızıda 10 kişi ya da daha az
   for(const c of CALLS){ ok(c.m>=1&&c.m<=85 && !(c.m>42&&c.m<46),"karar dakikası uygunsuz "+c.m); if(c.kind==="geri") ok(c.a<c.b,"geriye düşme kararında skor "+c.a+"-"+c.b); if(c.kind==="red") ok(c.left<=10,"kırmızı kararında kişi sayısı "+c.left); }
 }
 console.log("devam=referans:",sameN+"/"+N,"| geriye düşme kararı:",trig.geri,"kırmızı kart kararı:",trig.red,"| 2 karar alan maç:",cap,"en çok:",mxPer);
 ok(trig.geri>=10 && trig.red>=3,"yeterli karar anı tetiklenmedi (geri "+trig.geri+", kırmızı "+trig.red+")");
 // tohumla tekrar: aynı tohum aynı karar anını aynı dakikada verir
 let rep=0, repOk=0;
 for(const kind of ["geri","red"]) for(const x of seeds[kind].slice(0,4)){ fresh(x.g,"Hızlı",true); S.T.mseed=x.seed; CALLS.length=0; await runMatch(); rep++;
   if(CALLS.some(c=>c.kind===x.c.kind&&c.m===x.c.m)) repOk++; else console.log("HATA ✗ tohum tekrar:",kind,x.seed,JSON.stringify(x.c),JSON.stringify(CALLS)); }
 ok(rep===repOk,"tohumla yeniden tetikleme "+repOk+"/"+rep); console.log("tohumla yeniden tetikleme:",repOk+"/"+rep);
 // 2) ANINDA: karar anı yok, sonuç referansla aynı
 let aninda=0; for(let g=0;g<40;g++){ fresh(g,"Anında"); CALLS.length=0; S.T.mseed=555+g; await runMatch(); aninda+=CALLS.length;
   const R=LAST.R; ok(sig(LAST.M)===sig(R),"ANINDA sonucu referanstan farklı"); }
 ok(aninda===0,"ANINDA'da karar anı çıktı: "+aninda); console.log("ANINDA karar anı:",aninda);
 // 3) yayın modu (stIsOn) açıkken yok
 { global.location={search:'?yayin',pathname:'/'}; let c=0; for(let g=0;g<25;g++){ fresh(g,"Hızlı"); CALLS.length=0; S.T.mseed=900+g; await runMatch(); c+=CALLS.length; } delete global.location; ok(c===0,"yayın modunda karar anı çıktı"); console.log("yayın modunda karar anı:",c); }
 // 4) gerçek kararAni: sayaç bitince devam, dokununca durur, tarz/değişiklik çalışır
 { const real=eval("("+KARAR_ORIG+")"); }
 // 4) GERÇEK kararAni (arayüz kodu): sayaç bitince devam; sonuç yine referansla birebir aynı
 { const real=KARAR_REAL; KARAR_SN=0.15; let got=0, sure=0, same=0;
   kararAni=async(M,T,o,k)=>{ CALLS.push({kind:k.kind,m:k.m}); const r=await real(M,T,o,k); got++; if(r.how==="sure") sure++; return r; };
   for(let g=0;g<120 && got<12;g++){ fresh(g,"Hızlı",true); S.T.mseed=1000+g*7919; CALLS.length=0; await runMatch(); const R=LAST.R; if(CALLS.length){ ok(sig(LAST.M)===sig(R),"gerçek kararAni + süre dolması referanstan farklı"); same++; } }
   ok(got>=8 && sure===got,"sayaç bitince otomatik devam: "+sure+"/"+got); console.log("gerçek kararAni, sayaç bitince devam:",sure+"/"+got,"referansla aynı:",same);
   ok(!window.__kr,"karar bitince window.__kr temizlenmedi");
   // dokununca sayaç durur, devam et'e basılana kadar beklenir
   KARAR_SN=0.2; let stopOk=false, resolvedEarly=false;
   kararAni=async(M,T,o,k)=>{ const p=real(M,T,o,k); let fin=false; p.then(()=>fin=true); window.__kr.t(); await new Promise(r=>realST(r,500)); resolvedEarly=fin; const r0=window.__kr?"var":"yok"; window.__kr.go(); const r=await p; stopOk=!resolvedEarly && r.how==="devam"; return r; };
   for(let g=0;g<120 && !stopOk;g++){ fresh(g,"Hızlı",true); S.T.mseed=1000+g*7919; await runMatch(); }
   ok(stopOk,"dokununca sayaç durmadı"); console.log("dokununca sayaç durur, Devam et ile geçer:",stopOk);
   // oyuncu değiştir (kalan hak azalır, sahada oyuncu değişir) + tarz değiştir (motora gider, etiket güncellenir)
   let subOk=false, tacOk=false, left0=0, left1=0;
   KARAR_SN=5;
   kararAni=async(M,T,o,k)=>{ const p=real(M,T,o,k);
     const bi=T.bench.findIndex(b=>!isOut(T,b.n) && !M.pl[0].some(q=>q.n===b.n)); const sk=T.xi.findIndex((s,i)=>slotPlayer(M,T,i));
     left0=M.subsLeft(); window.__kr.p("out"); window.__kr.o(sk); window.__kr.i(bi); left1=M.subsLeft(); subOk = bi>=0 && left1===left0-1 && M.subs.length>=1;
     const st=Object.keys(STYLES).find(x=>x!==k.style); window.__kr.p("tac"); window.__kr.s(st); window.__kr.go(); const r=await p; tacOk = r.style===st && r.how==="devam"; return r; };
   let tries=0; for(let g=0;g<120 && !(subOk&&tacOk);g++){ fresh(g,"Hızlı",true); S.T.mseed=1000+g*7919; await runMatch(); tries++; }
   ok(subOk,"oyuncu değişikliği karar anında çalışmadı ("+left0+"->"+left1+")"); ok(tacOk,"tarz değişikliği karar anında çalışmadı");
   console.log("karar anında oyuncu değişikliği:",subOk,"(hak "+left0+"->"+left1+") tarz değişikliği:",tacOk);
   ok(S.T.res.length>=1,"maç tamamlandı"); }
 console.log(FAIL.length?"❌ HATA: "+FAIL.length+" başarısız":"✓ karar anı testleri geçti");
})();`.replace('{ const real=eval("("+KARAR_ORIG+")"); }','').replace("const CALLS=[];","const KARAR_REAL=kararAni; const CALLS=[];"));
