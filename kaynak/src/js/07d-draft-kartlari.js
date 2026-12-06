// ---------- draft: takım çekilince kartlar kapalı gelir, sırayla kendiliğinden açılır ----------
// Seçim mantığı aynı: pick / place / canPick / fits / natural / penaltyFor. Burası sadece görünüm + açılma durumu.
let DK_T = [];
const dkKeyNow = () => S.cur ? S.cur.id+"|"+S.rolls+"|"+(S.phase==="bench"?"b":"x") : "";
function dkStop(){ DK_T.forEach(clearTimeout); DK_T = []; }
const dkReduced = () => { try { return typeof matchMedia==="function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(e){ return false; } };
function dkFresh(){
  const k = dkKeyNow();
  if (S.dkKey === k && Array.isArray(S.dkOpen)) return false;
  S.dkKey = k; S.dkOpen = []; S.dkAnim = true; return true;
}
// kayıttan devam: kartlar açık gelsin, animasyon tekrar etmesin
function dkResume(){ if (!S.cur) return; S.dkKey = dkKeyNow(); S.dkOpen = S.cur.players.map((_,i)=>i); S.dkAnim = false; }
// oyuncunun boş yerlerdeki en küçük gerçek mevki cezası (zorunlu yerleştirmede FORCED, yakın mevkide OFFPOS); metinler sabit yazmaz
function offPen(p){ const a = openSlots().filter(s=>fits(p,s.pos)).map(s=>penaltyFor(p,s.pos)); return a.length ? Math.min(...a) : (S.forced?FORCED:OFFPOS); }
function dkFit(p){
  if (inSquad(p.n)) return ["in", "Kadronda"];
  if (S.used.has(keyOf(p))) return ["in", "Alındı"];
  if (canPick(p)){ const nat = openSlots().some(s=>natural(p,s.pos)); return nat ? ["nat","Yerine uyar"] : ["near", `Mevki dışı −${offPen(p)}`]; }
  if (S.mode==="daily" && S.phase!=="bench" && openSlots().some(s=>fits(p,s.pos))) return ["no","Bütçe yetmez"];
  return ["no","Yerin yok"];
}
function dkCardHTML(p, i, dup){
  const open = S.dkOpen.includes(i), [fc, ft] = dkFit(p), c = kitC(S.cur.team), nm = dup ? short(p.n) : sur(p.n);
  const lab = roles(p).slice(0,2).map(r=>LABEL[r]).join("/");
  return `<button type="button" class="dk ${open?"open":""} ${S.sel===i?"sel":""} fit-${fc} t-${tier(p.r)}" data-i="${i}" onclick="dkTap(${i})" aria-label="${esc(open ? p.n+", "+showR(p.r)+", "+lab+", "+L(ft) : L("Kapalı kart, aç"))}">
    <span class="dk-in"><span class="dk-f dk-back"><i>7-0</i></span>
    <span class="dk-f dk-front" style="--c1:${c[0]};--c2:${c[1]};--ink:${inkOn(c[0])}">
      <span class="dk-top"><span class="dk-r">${showR(p.r)}</span><span class="dk-p">${esc(lab)}</span></span>
      <span class="dk-n" title="${esc(p.n)}">${esc(nm)}${p.r>=LEGEND&&!S.almanac?'<span class="seal">★</span>':""}</span>
      <span class="dk-t"><b>${esc(ft)}</b>${S.mode==="daily"?`<em>${price(p.r)} M</em>`:""}</span>
    </span></span></button>`;
}
function dkGridHTML(){
  dkFresh();
  const pl = S.cur.players, cnt = {}; pl.forEach(p=>{ const k=sur(p.n); cnt[k]=(cnt[k]||0)+1; });
  const all = S.dkOpen.length >= pl.length;
  return `<div class="dk-bar"><b>Kartları aç, birini seç</b><span class="dk-btns"><button class="chip dk-pb" onclick="dkToPitch()">⚽ Sahaya git</button><button class="chip dk-all" id="dkall" onclick="dkOpenAll()" ${all?"hidden":""}>Hepsini aç</button></span></div>
    <div class="dk-grid" id="dkgrid">${pl.map((p,i)=>dkCardHTML(p,i,cnt[sur(p.n)]>1)).join("")}</div>`;
}
function dkReveal(i){
  if (!S.cur || !Array.isArray(S.dkOpen)) return;
  if (!S.dkOpen.includes(i)) S.dkOpen.push(i);
  if (typeof document==="undefined" || typeof document.querySelector!=="function") return;
  const el = document.querySelector(`#dkgrid .dk[data-i="${i}"]`);
  if (el && el.classList && !el.classList.contains("open")){
    el.classList.add("open");
    const p = S.cur.players[i], lab = roles(p).slice(0,2).map(r=>LABEL[r]).join("/");
    el.setAttribute("aria-label", p.n+", "+showR(p.r)+", "+lab+", "+L(dkFit(p)[1]));
  }
  if (S.dkOpen.length >= S.cur.players.length){ const b = document.getElementById("dkall"); if (b) b.hidden = true; }
}
function dkToPitch(){ try { document.querySelector(".side .pitch").scrollIntoView({block:"center",behavior:"smooth"}); } catch(e){} }
function dkOpenAll(){ dkStop(); if (!S.cur) return; S.cur.players.forEach((_,i)=>dkReveal(i)); }
function dkTap(i){
  if (!S.cur) return;
  if (!S.dkOpen.includes(i)){ dkStop(); dkReveal(i); return; }   // kapalı kart: dokununca anında açılır
  pick(i);                                                       // açık kart: bugünkü seçim mantığı
}
// çizimden sonra: yeni çekilişse kartları sırayla (toplam en fazla ~0,8 sn) aç
function dkAfter(){
  dkStop();
  if (!S.dkAnim) return;
  S.dkAnim = false;
  if (typeof document==="undefined" || typeof document.querySelector!=="function" || !S.cur) return;
  const n = S.cur.players.length, key = S.dkKey;
  if (dkReduced()){ dkOpenAll(); return; }
  const step = Math.max(12, Math.min(60, Math.floor(450 / Math.max(1,n))));
  S.cur.players.forEach((_,i)=>{ DK_T.push(setTimeout(()=>{ if (S.dkKey===key) dkReveal(i); }, 80 + i*step)); });
}
