// ---------- kura ----------
function startDraft(){
  toTop();
  if (S.mode==="daily"){ const k=todayKey(); RNG = seeded([...k].reduce((a,c)=>a*31+c.charCodeAt(0),7)); S.deck = shuffle(POOL).slice(0,40); S.deckI = 0; }
  else { if (S.challenge){ S.form = S.challenge.form; S.seed = S.challenge.seed; } else S.seed = Math.floor(Math.random()*2e9);
    RNG = seeded(S.seed); S.deck = shuffle(S.sl ? CUR : POOL); S.deckI = 0; }
  bump("g"); BEKLEYEN = null;
  S.slots = FORMATIONS[S.form].map(([pos,x,y])=>({pos,x,y,p:null}));
  S.phase = "xi"; S.bench = []; S.benchAsk = false; S.benchAuto = false;
  S.rolls = 0; S.rerolls = REROLLS; S.used = new Set(); S.drawn = new Set(); S.spent = 0; S.counted = S.mode==="daily" && !store.get("daily:"+todayKey(), null);
  roll();
}
function askRestart(){
  const n = S.slots.filter(s=>s.p).length;
  if (!n) { renderStart(); return; }
  $("restartbox").innerHTML = `<div class="card hint" style="border-color:#e30a17;background:#2a1012">
    <b>Baştan başlamak istiyor musun?</b> Kadrona aldığın ${n} oyuncu silinecek, diziliş ve tarz seçimine döneceksin.${S.mode==="daily"?" Günün meydan okumasında yine aynı takım sırası gelir.":""}
    <div class="row" style="margin-top:10px"><button class="btn" onclick="renderStart()">Evet, baştan başla</button><button class="btn ghost" onclick="$('restartbox').innerHTML=''">Vazgeç</button></div></div>`;
  try { $("restartbox").scrollIntoView({block:"center",behavior:"smooth"}); } catch(e){}
}
function reroll(){
  if (S.rerolls<=0) return;
  S.rerolls--; roll();
}
function updateForced(){ S.forced=false; if (S.rerolls<=0 && !S.cur.players.some(canPick)) S.forced=true; }
function roll(){
  let t;
  if (S.deck){ let k=0; do { t = S.deck[S.deckI % S.deck.length]; S.deckI++; k++; } while (k<S.deck.length && !t.players.some(p=>!inSquad(p.n) && (S.phase!=="bench" || benchOk(p)) && openSlots().some(s=>natural(p,s.pos)))); }
  else {
    const useful = x => x.players.some(p => !inSquad(p.n) && openSlots().some(s=>natural(p,s.pos)));
    const PL = S.sl ? CUR : POOL;
    let c = PL.filter(x=>!S.drawn.has(x.id) && useful(x));
    if(!c.length){ S.drawn.clear(); c = PL.filter(useful); }
    if(!c.length) c = PL;
    t = rnd(c);
  }
  S.drawn.add(t.id); S.cur = t; S.rolls++; S.sel = null;
  updateForced();
  renderDraft();
  try { if (window.innerWidth<=700) window.scrollTo({top:0,behavior:"smooth"}); } catch(e){}
}
const curSlots = () => S.phase==="bench" ? S.bench : S.slots;
const openSlots = () => curSlots().filter(s=>!s.p);
const openPos = () => new Set(openSlots().map(s=>NAME[s.pos]));
const keyOf = p => S.cur.id+"|"+p.n;
// Günlükte yedek en fazla 1 M'lik olur: 11'deki herkes en az 1 M olduğu için yedekle takas yapınca bütçe aşılamaz.
const benchOk = p => S.mode!=="daily" || price(p.r)<=1;
const inSquad = n => S.slots.some(s=>s.p && s.p.n===n) || (S.bench||[]).some(s=>s.p && s.p.n===n);
function canPick(p){
  if (S.used.has(keyOf(p)) || inSquad(p.n)) return false;
  if (!openSlots().some(s=>fits(p,s.pos))) return false;
  if (S.phase==="bench" && !benchOk(p)) return false;
  if (S.mode==="daily" && S.phase!=="bench" && S.spent + price(p.r) > DAILY_BUDGET - minRest(1)) return false;
  return true;
}
function minRest(extra){ return Math.max(0, S.slots.filter(s=>!s.p).length - extra); } // her boş yer için en az 1 M kalsın
function pick(i){
  const p = S.cur.players[i]; if(!canPick(p)) return;
  if (S.phase==="bench"){ S.benchAsk = false; let si = S.bench.findIndex(s=>!s.p && natural(p,s.pos)); if (si<0) si = S.bench.findIndex(s=>!s.p && fits(p,s.pos)); if (si<0) return;
    S.sel = i; S.lastBench = p.n; return place(si); }
  S.sel = (S.sel===i) ? null : i; renderDraft();
}
function place(si){
  if (S.sel==null) return;
  const arr = curSlots(), p = S.cur.players[S.sel], slot = arr[si];
  if (!slot || slot.p || !fits(p, slot.pos)) return;
  S.sel = null;
  const pen = penaltyFor(p, slot.pos), off = pen>0;
  S.forced = false;
  const meta = {team:S.cur.team, season:S.cur.season, key:S.cur.id};
  if (S.phase==="bench") slot.p = {...p, base:p.r, ...meta};
  else slot.p = {...p, r: p.r-pen, base:p.r, off, forced: pen===FORCED, ...meta};
  S.used.add(keyOf(p)); if (S.phase!=="bench") S.spent += S.mode==="daily" ? price(p.r) : 0;
  if (S.phase!=="bench" && S.slots.every(s=>s.p)) return startBench();
  if (S.phase==="bench" && S.bench.every(s=>s.p)) return renderReady();
  roll();
}
function startBench(){ S.lastBench=null; S.phase="bench"; S.bench = BENCH_SLOTS.map(pos=>({pos,p:null})); S.rerolls = REROLLS; S.forced=false; S.benchAsk=true; roll(); }
function skipBench(){ S.benchAsk=false; S.bench = S.bench.filter(s=>s.p); renderReady(); }
// 11 tamamlanınca: yedekleri elle seç ya da otomatik doldur (ikisi de net seçenek, yedeksiz geçmek ikincil)
function benchChoose(){ S.benchAsk=false; renderDraft(); }
const hash31 = s => [...String(s)].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0, 7);
// Otomatik yedek: aynı tohum + aynı ilk 11 = her zaman aynı yedekler (günlükte tohum günün anahtarı, diğer modlarda kura tohumu / meydan okuma tohumu).
// Mevcut kura mekanizması gibi takım sırası tohumlu karıştırılır; her takımdan boş yedek yerlerine (asıl mevkisinde) uyan en yüksek reytingli tek oyuncu alınır.
// Yedekler bütçeye girmez (elle seçimle aynı kural), mevki dışı yedek yok.
function benchAutoPick(){
  const slots = BENCH_SLOTS.map(pos=>({pos,p:null}));
  const used = new Set(S.slots.filter(s=>s.p).map(s=>s.p.n));
  const base = S.mode==="daily" ? hash31(todayKey()) : S.seed!=null ? S.seed : hash31(S.slots.map(s=>s.p&&s.p.n).join("|"));
  let rg = seeded((base ^ 0x9e3779b9)>>>0);
  const deck = [...(S.sl ? CUR : POOL)];
  for (let i=deck.length-1;i>0;i--){ const j=Math.floor(rg()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]; }
  for (let pass=0; pass<2 && slots.some(z=>!z.p); pass++)
    for (const t of deck){
      if (!slots.some(z=>!z.p)) break;
      let best = null;
      slots.forEach((z,si)=>{ if (z.p) return; t.players.forEach(p=>{ if (used.has(p.n) || !benchOk(p)) return;
        const ok = pass===0 ? natural(p,z.pos) : natural(p,z.pos) || nearFit(p,z.pos);
        if (ok && (!best || p.r>best.p.r)) best = {p, si}; }); });
      if (best){ slots[best.si].p = {...best.p, base:best.p.r, team:t.team, season:t.season, key:t.id}; used.add(best.p.n); }
    }
  return slots;
}
function benchAuto(){
  const b = benchAutoPick();
  S.bench = b.filter(z=>z.p); S.benchAsk = false; S.benchAuto = true;
  for (const z of S.bench) S.used.add(z.p.key+"|"+z.p.n);
  renderReady();
  if (typeof amReadyNote==="function") amReadyNote(S.bench.length<BENCH_SLOTS.length
    ? I3(`Yedekler otomatik dolduruldu (${S.bench.length}/7). İstediğini aşağıdan değiştirebilirsin.`, `Subs filled automatically (${S.bench.length}/7). You can change any of them below.`, `Suplentes rellenados automáticamente (${S.bench.length}/7). Puedes cambiar los que quieras abajo.`)
    : I3("Yedekler otomatik dolduruldu. İstediğini aşağıdan değiştirebilirsin.","Subs filled automatically. You can change any of them below.","Suplentes rellenados automáticamente. Puedes cambiar los que quieras abajo."));
}
function renderBenchAsk(){
  $("play").innerHTML = `<div class="pathbar">${exitBtn("Kurduğun kadro silinecek.")}</div>
  <div class="grid">
    <div>
      <div class="card benchintro am-bench">
        <h2 class="am-bh">11'in tamam! 🎉</h2>
        <p class="am-bt">Yedek kulübesi kırmızı kart ya da sakatlıkta oyuna girer. İstersen kendin seç, istersen biz dolduralım.</p>
        <div class="am-bbtns">
          <button class="btn am-bb" onclick="benchChoose()"><b>Yedekleri seç (7 oyuncu)</b><span>1 kaleci, 2 defans, 2 orta saha, 2 forvet</span></button>
          <button class="btn gold am-bb" onclick="benchAuto()"><b>Yedekleri otomatik doldur</b><span>Her mevkiye en iyi uygun oyuncu gelir</span></button>
        </div>${S.mode==="daily"?`<p class="mut am-bnote">${I3("Günün meydan okumasında yedekler en fazla 1 M'lik olur (81 reyting ve altı).","In the daily challenge subs can cost at most 1 M (rated 81 or below).","En el reto del día los suplentes cuestan como máximo 1 M (valoración 81 o menos).")}</p>`:""}
        <button class="btn ghost am-bskip" onclick="skipBench()">Yedeksiz devam et</button>
        <p class="mut am-bnote">Yedeksiz oynarsan kırmızı kart ya da sakatlıkta 10 kişi kalırsın.</p>
      </div>
      <div id="restartbox"></div>
      <div class="row drawbtns"><button class="btn ghost restart" onclick="askRestart()">↺ Baştan başla</button></div>
    </div>
    <div class="side">${pitchHTML()}${benchHTML()}${statsHTML()}</div>
  </div>`;
}
const anyPickable = () => S.cur.players.some(canPick);
const showR = r => S.almanac ? "?" : r;

function pitchHTML(){
  const selP = (S.sel!=null && S.cur && S.phase!=="bench") ? S.cur.players[S.sel] : null;
  const rs = S.phase==="ready" ? S.rsel : null, rp = rs ? (rs.k==="x" ? S.slots[rs.i].p : S.bench[rs.i].p) : null;
  const dup = dupSur(S.slots.map(s=>s.p));
  return `<div class="pitch ${S.phase==="ready"?"rd-edit":""}">${S.slots.map((s,si)=>{ const ok = selP && !s.p && fits(selP,s.pos);
    const rsel = rs && rs.k==="x" && rs.i===si, rok = rp && !rsel && readyCanSwap({k:"x",i:si});
    // dokunma: hazır ekranında takas seçimi, draftta boş yere koy, dolu oyuncuda kartı aç
    const tap = S.phase==="ready" ? `onclick="readyTap('x',${si})"` : ok ? `onclick="place(${si})"` : s.p ? `onclick="kartSlot(${si})"` : "";
    const lbl = s.p ? `aria-label="${esc(s.p.n)}, ${showR(s.p.r)}, ${LABEL[s.pos]}"` : "";
    return `
    <div class="slot ${rsel?"rsel":""} ${rok?"rok":""} ${s.p?"full":""} ${s.pos==="GK"?"gk":""} ${s.p&&s.p.r>=LEGEND?"leg":""} ${ok?(natural(selP,s.pos)?"ok":"ok near"):""} ${selP&&!ok&&!s.p?"no":""} ${s.p&&s.p.off?"offp":""}" style="--x:${s.x};--y:${s.y}" ${tap} ${s.p&&tap?`role="button" ${lbl}`:""}>
      ${s.p ? miniKart(s.p, {r:s.p.r, dup}) + mkPos(LABEL[s.pos]) : `<div class="dot">${LABEL[s.pos]}</div>${ok&&!natural(selP,s.pos)?`<div class="mk-hint" title="${NAME[s.pos]}">−${penaltyFor(selP,s.pos)}</div>`:""}`}
    </div>`;}).join("")}</div>`;
}
function benchHTML(){
  if (!S.bench || !S.bench.length) return "";
  const selP = (S.sel!=null && S.cur && S.phase==="bench") ? S.cur.players[S.sel] : null;
  return `<div class="bench"><div class="bh2">YEDEK KULÜBESİ</div><div class="brow">${S.bench.map((s,si)=>{ const ok = selP && !s.p && fits(selP,s.pos);
    const rs = S.phase==="ready" ? S.rsel : null, rsel = rs && rs.k==="b" && rs.i===si, rok = rs && !rsel && s.p && readyCanSwap({k:"b",i:si});
    return `<div class="bslot ${rsel?"rsel":""} ${rok?"rok":""} ${s.p?"full":""} ${ok?"ok":""}" ${S.phase==="ready"&&s.p?`onclick="readyTap('b',${si})"`:ok?`onclick="place(${si})"`:s.p?`onclick="kartBench(${si})"`:""}>${s.p?`<span class="rv ${tier(s.p.base)}">${showR(s.p.base)}</span><span class="bn" title="${esc(s.p.n)}">${esc(sur(s.p.n))}</span>`:`<span class="bl">${LABEL[s.pos]}</span>`}</div>`; }).join("")}</div></div>`;
}
function renderDraft(){
  kayitAl("draft");
  if (S.phase==="bench" && S.benchAsk) return renderBenchAsk();
  const bp = S.phase==="bench", filled = curSlots().filter(s=>s.p).length, t = S.cur, free = !anyPickable(), tc = kitC(t.team);
  const natOK = p => canPick(p) && openSlots().some(s=>natural(p,s.pos));
  const natList = t.players.filter(natOK);
  const noNatural = natList.length===0;
  $("play").innerHTML = `<div class="pathbar">${exitBtn(S.slots.some(s=>s.p)?"Kurduğun kadro silinecek.":"")}</div>
  <div class="grid draft">
    <div>
      <div class="draw" style="border-left:6px solid ${tc[0]};box-shadow:inset 6px 0 0 ${tc[1]}33;padding-left:12px">
        <div><span class="badge">${bp?`Yedek ${filled+1}/7`:`${filled+1}. oyuncu`} · ${S.mode==="daily"?"Günün meydan okuması":S.sl?GUNCEL.sezon+" Süper Lig":"Efsaneler Draft'ı"}${S.almanac?" · Almanak":""}</span>
          <h2 style="margin:8px 0 0">${kit(t.team)}${esc(t.season)} ${esc(t.team)}</h2>
          <div class="mut" style="font-size:13px">${esc(t.note||"")}${coachOf(t)?` · TD: ${esc(coachOf(t))}`:""}</div></div>
        <div class="row drawbtns">
        <button class="btn ghost restart" onclick="askRestart()">↺ Baştan başla</button>${bp?`<button class="btn ghost" onclick="skipBench()">Yedekleri bitir</button>`:""}
        <button class="btn ${(free||noNatural)&&S.rerolls>0?"blink":"ghost"}" onclick="reroll()" ${S.rerolls<=0?"disabled":""}>${S.rerolls>0?`🎲 Yeniden çek (${S.rerolls} hak)`:"Yeniden çekme hakkın bitti"}</button></div>
      </div>
      ${S.mode==="daily"?`<p>Bütçe: <span class="budget ${S.spent>DAILY_BUDGET?"over":""}">${S.spent} / ${DAILY_BUDGET} M</span> <span class="mut">· kalan ${DAILY_BUDGET-S.spent} M</span> ${tip("butce")}</p>`:""}
      ${bp&&S.lastBench?`<div class="tacnote good" style="margin-bottom:8px">✓ ${esc(S.lastBench)} yedek kulübesine eklendi</div>`:""}
      <div id="restartbox"></div>
      ${S.forced?`<div class="card hint"><b>Bu takımdan hiçbir oyuncu boş yerlerine uymuyor ve yeniden çekme hakkın bitti.</b> İstediğin oyuncuyu istediğin boş yere zorunlu koyabilirsin: oyuncu −${FORCED} olur, takım gücü −${TEAM_OFF} düşer.</div>`:""}
      ${free&&S.rerolls>0?`<div class="card hint">Bu takımda boş yerlerine konabilecek oyuncu yok. <b>Yeniden çek (${S.rerolls} hak).</b></div>`:""}
      ${noNatural&&!free&&!S.forced?`<div class="card hint">Bu takımda boş yerlerine <b>asıl mevkisinde</b> oynayacak oyuncu yok. Mevki dışı koyarsan −${OFFPOS} reyting kaybedersin. ${S.rerolls>0?`<b>Yeniden çekmeni öneririz (${S.rerolls} hakkın var).</b>`:`<b>Yeniden çekme hakkın bitti</b>, birini mevki dışı koymak zorundasın. Takımın zorlanacak.`}</div>`:""}
      ${S.sel!=null?`<div class="card" id="selcard" style="margin-bottom:10px;border-color:var(--gold)"><b>${esc(t.players[S.sel].n)}</b> · nereye koyalım? <span class="mut">Sahada yanan yerlerden birine dokun.</span>
        <div class="row" style="margin-top:8px">${S.slots.map((s,si)=>(!s.p&&fits(t.players[S.sel],s.pos))?`<button class="chip ${natural(t.players[S.sel],s.pos)?"on":"nearc"}" onclick="place(${si})">${NAME[s.pos]}${natural(t.players[S.sel],s.pos)?"":nearFit(t.players[S.sel],s.pos)?` (mevki dışı −${OFFPOS})`:` (zorunlu −${FORCED})`}</button>`:"").join("")}<button class="chip" onclick="openKart({p:S.cur.players[S.sel],tid:S.cur.id})">Kartı aç</button><button class="chip" onclick="S.sel=null;renderDraft()">Vazgeç</button></div>
        ${natOK(t.players[S.sel])?"":`<div class="hint" style="margin-top:10px">${esc(short(t.players[S.sel].n))}'nın asıl mevkisi (${roles(t.players[S.sel]).map(r=>NAME[r]).join(", ")}) kadronda dolu. Mevki dışı koyarsan −${offPen(t.players[S.sel])} olur.
          ${natList.length?` Bu takımdan asıl mevkisine uyanlar: <b>${natList.map(p=>esc(short(p.n))).join(", ")}</b>.`:""}
          <br><b>Dikkat:</b> mevki dışı her oyuncu takımının hücum ve savunmasını ${TEAM_OFF} puan düşürür, kazanmak çok zorlaşır.
          ${S.rerolls>0?`<div class="row" style="margin-top:8px"><button class="btn blink" onclick="reroll()">🎲 Yeniden çek (${S.rerolls} hak)</button></div>`:`<div style="margin-top:6px"><b>Yeniden çekme hakkın kalmadı.</b></div>`}</div>`}
      </div>`:""}
      ${dkGridHTML()}
      <div class="row" style="margin:8px 0"><button class="chip" onclick="openMultiReport('${esc(t.season)}','${esc(t.team).replace(/'/g,"\\'")}')">🚩 Bu kadroda hata bildir</button></div>
      <p class="mut" style="font-size:13px">Boş yerler: ${[...openPos()].join(", ")} · ${bp?"Yedek seçerken oyuncuya dokunman yeter, kulübede uygun yere kendisi geçer.":"Oyuncuya dokun, sahada nereye koyacağını seç."} Sarı: asıl mevkisi. Turuncu: mevki dışı (oyuncu −${OFFPOS}, takım gücü −${TEAM_OFF}). Kadro başına ${REROLLS} yeniden çekme hakkın var.</p>
      ${S.almanac?"":`<div class="legend"><span class="rv r90">92+ efsane</span><span class="rv r87">88-91</span><span class="rv r84">84-87</span><span class="rv r70">83 altı</span>${tip("renk")}</div>`}
    </div>
    <div class="side">${pitchHTML()}${bp?benchHTML():""}${statsHTML()}</div>
  </div>`;
  dkAfter();
  if (S.sel!=null) document.getElementById("selcard")?.scrollIntoView?.({block:"center",behavior:"smooth"});
}


// ---------- hazır ekranında kadro değişikliği (dokun-değiştir) ----------
const strictFit = (p, pos) => natural(p,pos) || nearFit(p,pos);
function readyPlayer(r){ return r.k==="x" ? (S.slots[r.i]||{}).p : ((S.bench||[])[r.i]||{}).p; }
function readyCanSwap(t){
  const a = S.rsel; if (!a) return false; const pa = readyPlayer(a), pb = readyPlayer(t); if (!pa || !pb) return false;
  if (a.k==="b" && t.k==="b") return false;
  const okA = t.k!=="x" || strictFit(pa, S.slots[t.i].pos), okB = a.k!=="x" || strictFit(pb, S.slots[a.i].pos);
  return okA && okB;
}
function readySet(r, p){
  if (r.k==="x"){ const pos=S.slots[r.i].pos, pen=penaltyFor(p,pos); S.slots[r.i].p = {...p, r:p.base-pen, off:pen>0, forced:false}; }
  else S.bench[r.i].p = {...p, r:p.base, off:false, forced:false};
}
function readyStripHTML(){
  const r = S.rsel; if (!r) return ""; const p = readyPlayer(r); if (!p) return "";
  return kartSeritHTML(p, r.k==="x" ? S.slots[r.i].pos : null, r.k==="x" ? p.r : p.base, `readyTap('${r.k}',${r.i})`);
}
function readyTap(k, i){
  const t = {k, i};
  if (!S.rsel){ if (readyPlayer(t)) S.rsel = t; return renderReady(); }
  if (S.rsel.k===k && S.rsel.i===i){ S.rsel = null; return renderReady(); }
  if (!readyCanSwap(t)){ S.rsel = readyPlayer(t) ? t : null; return renderReady(); }
  const pa = readyPlayer(S.rsel), pb = readyPlayer(t); readySet(S.rsel, pb); readySet(t, pa); S.rsel = null; renderReady();
}
