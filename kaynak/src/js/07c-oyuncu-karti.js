// ---------- oyuncu kartı: alttan şerit (kadro değişiminde) + büyük dönen kart katmanı ----------
let KL = null, KS = null, MPL = null;
const kartDoc = () => typeof document!=="undefined" && document.body && typeof document.body.insertAdjacentHTML==="function";
// oyuncunun oyundaki tüm sezonları (POOL + CUR), eskiden yeniye
function kartKariyer(n){
  const out = [];
  for (const t of [...POOL, ...CUR]){ const q = t.players.find(x=>x.n===n); if (q) out.push({season:t.season, team:t.team, r:q.r, id:t.id}); }
  return out.sort((a,b)=>a.season<b.season?-1:a.season>b.season?1:0);
}
const kartSquad = () => S.T ? S.T.xi.map(s=>s.p).filter(Boolean) : (S.slots||[]).map(s=>s.p).filter(Boolean);
const kartTier = r => S.almanac ? "rq" : tierAlways(r);
const kartPosNames = p => roles(p).map(x=>NAME[x]).join(" / ");
function kartInfo(c){
  const p = c.p, tm = c.tid ? findTeam(c.tid) : (p.key ? findTeam(p.key) : null);
  return { p, tm, team: p.team || (tm&&tm.team) || "", season: p.season || (tm&&tm.season) || "", r: c.r!=null ? c.r : p.r };
}
// c: {p, r (gösterilen reyting), pos (sahadaki mevki, yoksa null), tid (takım kimliği, p.key yoksa)}
function openKart(c){
  if (!c || !c.p || !kartDoc()) return;
  closeKart(true);
  const {p, tm, team, season, r} = kartInfo(c), col = kitC(team), ink = inkOn(col[0]), base = p.base!=null ? p.base : r;
  const tc = kartTier(r), role = c.pos || roles(p)[0], A = S.almanac;
  const career = kartKariyer(p.n), pen = c.pos ? penaltyFor(p, c.pos) : 0;
  const chems = c.pos ? chemOf(p.n, kartSquad()) : [];
  const chips = [];
  if (tm) chips.push(tm.cur ? "Güncel kadro" : RANKTXT(tm.rank));
  if (pen) chips.push(`Mevki dışı −${pen}`);
  const bars = career.map(k => { const h = A ? 50 : Math.max(10, Math.min(100, (k.r-60)/40*100)), cur = k.season===season && k.team===team;
    return `<div class="kl-bar ${cur?"cur":""}" title="${esc(k.season+" "+k.team)}"><b style="color:${A?"#fff":kartTier(k.r)==="r90"?"var(--gold)":kartTier(k.r)==="r87"?"var(--purp)":kartTier(k.r)==="r84"?"var(--teal)":"var(--mut)"}">${showR(k.r)}</b><i style="height:${h}%;background:${col_(k)}"></i><small>${esc(career.length>8 ? k.season.slice(2,4) : k.season.slice(2))}</small></div>`; }).join("");
  function col_(k){ return A ? "#ffffff55" : kartTier(k.r)==="r90" ? "var(--gold)" : kartTier(k.r)==="r87" ? "var(--purp)" : kartTier(k.r)==="r84" ? "var(--teal)" : "#ffffff66"; }
  const chemRows = chems.map(x => x.kind==="key" ? `<div class="kl-row"><span><span>Aynı takım</span>: ${esc(x.key.replace("|"," "))} <span>(${x.n} oyuncu)</span></span><b>+${x.v}</b></div>`
    : x.kind==="club" ? `<div class="kl-row"><span><span>Kulüp bağı</span>: ${esc(x.team)} <span>(${x.n} oyuncu)</span></span><b>+${x.v}</b></div>`
    : `<div class="kl-row"><span><span>Efsane ikili</span>: ${esc(short(x.a))} &amp; ${esc(short(x.b))}</span><b>+${x.v}</b></div>`).join("");
  const mevki = c.pos ? `<div class="kl-row"><span><span>Mevki</span>: ${esc(NAME[c.pos])}</span><b class="${pen?"bad":""}">${pen?`−${pen}`:"✓"}</b></div>${pen?`<div class="kl-row"><span>Mevki dışı: oyuncu ve takım gücü düşer</span><b class="bad">−${TEAM_OFF}</b></div>`:`<div class="kl-row"><span>Asıl mevkisinde oynuyor</span><b>✓</b></div>`}`
    : `<div class="kl-row"><span><span>Oynadığı mevkiler</span>: ${esc(kartPosNames(p))}</span></div>`;
  const d = document.createElement("div");
  d.id = "kartkat"; d.className = "kl-bg"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label", L("Oyuncu kartı")+": "+p.n);
  d.innerHTML = `<div class="kl-wrap">
    <div class="kl-top"><span class="kl-hint">Dokun, kart dönsün</span><button class="kl-x" id="klx" onclick="closeKart()" aria-label="${esc(L("Kapat"))}" title="Kapat">✕</button></div>
    <div class="kl-card" id="klcard" role="button" tabindex="0" aria-label="${esc(L("Kartı çevir"))}" onclick="kartFlip()">
      <div class="kl-in" id="klin">
        <div class="kl-face kl-front ${tc}" style="--c1:${col[0]};--c2:${col[1]};--ink:${ink}">
          <div class="kl-shine" aria-hidden="true"></div><div class="kl-stripe"></div>
          <div class="kl-r"><b>${showR(r)}</b><span>${esc(LABEL[role]||"")}</span></div>
          ${!A && base>=92 ? `<div class="kl-leg">EFSANE</div>` : ""}
          <svg class="kl-shirt" aria-hidden="true" viewBox="0 0 40 38"><path d="M13 3 Q20 8 27 3 L37 8 L40 17 L33 19 L32 37 L8 37 L7 19 L0 17 L3 8 Z" fill="${col[0]}" stroke="${col[1]}" stroke-width="1.2"/><path d="M18.3 7.4 L21.7 7.4 L21.7 37 L18.3 37 Z" fill="${col[1]}" opacity=".6"/></svg>
          <div class="kl-nmb"><div class="kl-sn kl-s${sur(p.n).length>16?6:sur(p.n).length>12?5:nmLen(sur(p.n))}">${esc(sur(p.n))}</div><div class="kl-fn" title="${esc(p.n+" · "+season+" "+team)}">${esc(p.n)}<br>${esc(season)} ${esc(team)}</div>
            ${chips.length ? `<div class="kl-chips">${chips.map(x=>`<span>${esc(x)}</span>`).join("")}</div>` : ""}</div>
        </div>
        <div class="kl-face kl-back ${tc}">
          <div class="kl-h1 ${p.n.length>15?"kl-h1s":""}">${esc(p.n)}</div><div class="kl-sub">${esc(kartPosNames(p))} · <span>oyunda ${career.length||1} sezonu var</span></div>
          <div class="kl-h2">Kariyer çizgisi</div><div class="kl-bars ${career.length>8?"kl-many":""}">${bars}</div>
          ${chemRows ? `<div class="kl-h2">Kimya bağları</div>${chemRows}` : ""}
          <div class="kl-h2">Mevki uyumu</div>${mevki}
        </div>
      </div></div>
    <div class="kl-btns"><button class="btn ghost" id="klflip" onclick="kartFlip()">Arkasını çevir</button><button class="btn" onclick="closeKart()">Kapat</button></div></div>`;
  d.addEventListener("click", e => { if (e.target===d || e.target.classList.contains("kl-wrap")) closeKart(); });
  KL = { el:d, prev:(typeof document!=="undefined" ? document.activeElement : null), key:e => { if (e.key==="Escape"){ e.preventDefault(); closeKart(); } else if ((e.key==="Enter"||e.key===" ") && e.target && e.target.id==="klcard"){ e.preventDefault(); kartFlip(); } } };
  document.body.appendChild(d); document.body.classList.add("kl-lock"); kartEgim($("klcard"));
  document.addEventListener("keydown", KL.key);
  try { $("klx").focus(); } catch(e){}
  try { if (typeof translateNode==="function" && LANG!=="tr") translateNode(d); } catch(e){}
}
function kartFlip(){
  const i = $("klin"); if (!i) return; const b = i.classList.toggle("kl-b");
  const f = $("klflip"); if (f) f.textContent = L(b ? "Önünü göster" : "Arkasını çevir");
}
function closeKart(quiet){
  if (!KL) return;
  document.removeEventListener("keydown", KL.key);
  KL.el.remove(); document.body.classList.remove("kl-lock");
  const pv = KL.prev; KL = null;
  if (!quiet) try { pv && pv.focus && pv.focus(); } catch(e){}
}
// dokunma kısayolları
function kartSlot(si){ const s = S.slots[si]; if (s && s.p) openKart({p:s.p, r:s.p.r, pos:s.pos}); }
function kartBench(si){ const s = (S.bench||[])[si]; if (s && s.p) openKart({p:s.p, r:s.p.base!=null?s.p.base:s.p.r}); }
function kartOpp(oi){ const p = MPL && MPL.oppP[oi]; if (p) openKart({p, r:p.r, tid:MPL.o && MPL.o.t && MPL.o.t.id}); }
function kartMine(k){ const p = MPL && MPL.meP[k]; if (p) openKart({p, r:p.r, pos:MPL.T.xi[k].pos}); }
function kartSquadsRow(sel, ti, pi){ const t = sel==="cur" ? [...CUR].sort((a,b)=>curPow(b)-curPow(a))[ti] : DATA[sel] && DATA[sel][ti]; const p = t && t.players[pi]; if (p) openKart({p, r:p.r, tid:t.id}); }
// alttan şerit: seçilen oyuncunun küçük kartı, tam ad, sezon-takım, mevki, "Kartı aç"
function kartSeritHTML(p, pos, r, closeJs){
  if (!p) return "";
  const {team, season} = kartInfo({p, r});
  KS = {p, pos, r};
  return `<div class="ks" id="kserit" role="region" aria-label="${esc(L("Seçilen oyuncu"))}"><div class="ks-mk">${miniKart(p,{r})}</div>
    <div class="ks-i"><div class="ks-n">${esc(p.n)}</div><div class="ks-s">${esc(season)} ${esc(team)} · ${esc(pos ? NAME[pos] : kartPosNames(p))}</div>
    <div class="ks-b"><button class="btn gold" onclick="openKart(KS)">Kartı aç</button><button class="chip" onclick="${closeJs}">Seçimi bırak</button></div></div></div>`;
}

// kart parmağı/fareyi takip ederek hafifçe eğilir, parlaklık kayar (3D his)
function kartEgim(c){
  if (!c || !c.addEventListener || (typeof matchMedia!=="undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches)) return;
  const set = (x,y) => { c.style.transform = `perspective(900px) rotateX(${(-y*14).toFixed(1)}deg) rotateY(${(x*18).toFixed(1)}deg)`; c.style.setProperty("--px", (50+x*70).toFixed(0)+"%"); c.style.setProperty("--py", (50+y*70).toFixed(0)+"%"); };
  c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); set(Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5)), Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5))); });
  for (const k of ["pointerleave","pointerup","pointercancel"]) c.addEventListener(k, () => { c.style.transform = ""; });
}
