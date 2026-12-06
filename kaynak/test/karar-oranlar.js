// B5: karar anlarının sonuç oranlarına etkisi. POLICY=yok (ANINDA, karar anı yok) | devam (karar anı çıkar, hep "devam et") | akilli (tarz karşı-tarz, zayıf oyuncuyu yedekle değiştir)
// "devam" ile "yok" aynı olmalı (istatistiksel olarak; birebir kanıt karar-ani.js'te). "akilli" oranı değiştirebilir, raporlanır.
const h=require('fs').readFileSync((process.env.HTML||require('path').join(__dirname,'../../index.html')),'utf8');let s=h.split('<script>')[1].split('</script>')[0];
const els={};const mk=()=>({innerHTML:'',textContent:'',style:{},classList:{toggle(){},add(){},remove(){}},insertAdjacentHTML(){},scrollIntoView(){}});
global.document={getElementById:id=>els[id]||(els[id]=mk()),querySelectorAll:()=>[]};global.localStorage={_:{},getItem(k){return this._[k]||null},setItem(k,v){this._[k]=v}};global.window={innerWidth:1200,scrollTo(){}};
global.setTimeout=(f,ms)=>setImmediate(f);
const POLICY=process.env.POLICY||"yok", N=+process.env.N||500, PAIRED=process.env.PAIRED!=="0";
// PAIRED=1 (varsayılan): her turnuva için Math.random aynı tohumdan akar; böylece politikalar AYNI kadro, AYNI rakip ve AYNI zarlarla karşılaştırılır (gürültü yok).
const RNG0=Math.random; const mb=a=>()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
eval(s+`;choosePens=async a=>kickOrder(a).slice(0,5).map(p=>p.n);
let DEC=0, SUBS=0, TAC=0;
halfTime=async(M,a,b,st0)=>{ const st=st0||S.T.style; M.setTactic(st, MENTS["Aynen devam"]); return {style:st,ment:"Aynen devam"}; };
kararAni=async(M,T,o,k)=>{ DEC++; if(POLICY!=="akilli") return {style:k.style,how:"devam"};
  const os=o.pw.style; let style=k.style;
  if(ctrOf(os,style)>0 || (k.kind==="geri" && ctrOf(style,os)<=0)){ const best=Object.keys(STYLES).find(x=>ctrOf(x,os)>0); if(best && best!==style){ style=best; TAC++; } }
  // en zayıf saha oyuncusunu (kaleci hariç) aynı mevkideki en iyi yedekle değiştir
  if(M.subsLeft()>0){ let worst=null; T.xi.forEach((sl,i)=>{ const p=slotPlayer(M,T,i); if(!p||sl.pos==="GK") return; if(!worst||p.r<worst.p.r) worst={p,i,pos:sl.pos}; });
    const used=new Set(M.pl[0].map(p=>p.n)); const c=T.bench.filter(b=>!isOut(T,b.n)&&!used.has(b.n)&&LINE(worst?worst.pos:"CM")===LINE(b.p[0]==="GK"?"GK":worst.pos)).sort((a,b)=>effR(T,b,worst.pos)-effR(T,a,worst.pos))[0];
    if(worst&&c&&effR(T,c,worst.pos)>=worst.p.r+2){ const inP={...c,r:Math.round(effR(T,c,worst.pos)),pos:LINE(worst.pos),role:worst.pos}; if(M.sub(worst.p,inP,k.m)) SUBS++; } }
  return {style,how:"devam"}; };
(async()=>{let ms=0,goals=0,tot7=0,grp=0,champ=0,seven=0,champW=0; const t0=Date.now();
for(let g=0;g<N;g++){ if(PAIRED) Math.random=mb(g*7919+13); S.style=Object.keys(STYLES)[g%7];S.form=Object.keys(FORMATIONS)[g%9]; startDraft();let k=0;
 while(S.phase==="xi"&&k++<80){let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos)));if(i<0){roll();continue}pick(i);place(curSlots().findIndex(z=>!z.p&&natural(S.cur.players[i],z.pos)))}
 k=0; while(S.phase==="bench"&&k++<80){ let i=S.cur.players.findIndex(p=>canPick(p)&&openSlots().some(z=>natural(p,z.pos))); if(i<0){ if(S.rerolls>0){reroll();continue} skipBench(); break;} pick(i); }
 if(S.phase==="bench"&&S.bench.some(z=>!z.p)) skipBench(); S.speed=POLICY==="yok"?"Anında":"Hızlı"; startTournament(); preMatch(); if(mustFix(S.T)) autoFixMiss();
 while(!S.T.out&&S.T.i<7){ await runMatch(); const r=S.T.res.at(-1); ms++; goals+=r.g1+r.g2; if(S.T.out||S.T.i>=7) break; if(S.T.i===3&&!S.T.R) setupR16(); preMatch(); if(mustFix(S.T)) autoFixMiss(); }
 const T=S.T; if(!/Grupta/.test(T.out||"")) grp++; if(!T.out) champ++; if(T.res.filter(r=>r.res==="W").length===7) seven++; }
console.log("POLICY="+POLICY,"N="+N,"| gol/maç",(goals/ms).toFixed(2),"| gruptan çıkma %"+(grp/N*100).toFixed(1),"| şampiyon %"+(champ/N*100).toFixed(1),"| 7-0 %"+(seven/N*100).toFixed(1),"| karar anı/turnuva",(DEC/N).toFixed(2),"| değişiklik/turnuva",(SUBS/N).toFixed(2),"tarz değişikliği/turnuva",(TAC/N).toFixed(2),"|",((Date.now()-t0)/1000).toFixed(0)+" sn");})();`);
