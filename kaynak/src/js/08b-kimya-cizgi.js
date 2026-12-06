// ---------- kimya çizgileri: sahada kimya bağı olan oyuncular arasında ince çizgi ----------
// SADECE gösterir: chemistry() ve chemOf() hesabına dokunmaz, onlarla aynı kurallara (aynı takım-sezon, aynı kulüp 3+, efsane ikili) bakar.
// Karmaşa olmasın diye: aynı takım-sezon grubunda ve aynı kulüp grubunda tüm çiftler değil, en yakın komşuları bağlayan en kısa ağaç (n oyuncu -> n-1 çizgi) çizilir.
// Aynı kulüp ağacı, zaten aynı takım-sezon çizgisiyle bağlı oyuncuları ikinci kez bağlamaz. Efsane ikili çizgisi her zaman çizilir.
// items: [{p, x, y}] x ve y sahadaki slot yüzdeleridir (FORMATIONS ile aynı); saha 3:4 olduğundan uzaklık 3x, 4y ile ölçülür.
function kcLinks(items){
  const out = [], pl = (items||[]).filter(it=>it && it.p);
  if (pl.length<2 || !pl[0].p.key) return out;   // teamPower ile aynı: anahtarsız modlarda kimya yok
  const d = (a,b) => Math.hypot((a.x-b.x)*3, (a.y-b.y)*4);
  const par = pl.map((_,i)=>i), find = i => par[i]===i ? i : (par[i]=find(par[i]));
  const link = (i,j,kind) => { const a=find(i), b=find(j); if (a===b) return false; par[a]=b; out.push({a:pl[i],b:pl[j],kind}); return true; };
  const tree = (idx, kind) => { const ed=[]; for (let u=0;u<idx.length;u++) for (let v=u+1;v<idx.length;v++) ed.push([d(pl[idx[u]],pl[idx[v]]), idx[u], idx[v]]);
    ed.sort((p,q)=>p[0]-q[0] || p[1]-q[1] || p[2]-q[2]); for (const e of ed) link(e[1], e[2], kind); };
  const group = f => { const g = {}; pl.forEach((it,i)=>{ const k=f(it.p); if (k!=null) (g[k]=g[k]||[]).push(i); }); return Object.values(g); };
  group(p=>p.key).filter(g=>g.length>1).forEach(g=>tree(g,"key"));
  group(p=>p.team).filter(g=>g.length>=3).forEach(g=>tree(g,"club"));
  const at = {}; pl.forEach(it=>{ at[it.p.n] = it; });
  for (const [a,b] of DUOS) if (at[a] && at[b]) out.push({a:at[a],b:at[b],kind:"duo"});
  return out;
}
const KC_STYLE = { key:{c:"#fff",w:2.6,d:""}, club:{c:"#7fd4ff",w:2.2,d:"5 4"}, duo:{c:"#ffd23f",w:3,d:""} };
// saha yüzdesi -> SVG koordinatı (slot CSS'i: left = 8% + x*.84%, top = y%)
const kcX = x => 8 + x*.84;
function kcTotal(items){ const pl=(items||[]).filter(it=>it&&it.p).map(it=>it.p); return pl.length && pl[0].key ? chemistry(pl).total : 0; }
// sahanın İÇİNE konan katman: çizgiler (kartların altında, tıklamayı engellemez) + toplam kimya rozeti
function kcLayer(items){
  const pl = (items||[]).filter(it=>it&&it.p); if (!pl.length || !pl[0].p.key) return "";
  const ln = kcLinks(pl), t = kcTotal(pl), tt = (t%1 ? t.toFixed(1) : String(t));
  const seg = l => `x1="${kcX(l.a.x).toFixed(2)}" y1="${l.a.y}" x2="${kcX(l.b.x).toFixed(2)}" y2="${l.b.y}"`;
  const svg = ln.length ? `<svg class="kc-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    ${ln.map(l=>`<line ${seg(l)} class="kc-sh" stroke="#000" stroke-opacity=".38" stroke-width="${KC_STYLE[l.kind].w+2.4}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join("")}
    ${ln.map(l=>`<line ${seg(l)} class="kc-l kc-${l.kind}" stroke="${KC_STYLE[l.kind].c}" stroke-width="${KC_STYLE[l.kind].w}" ${KC_STYLE[l.kind].d?`stroke-dasharray="${KC_STYLE[l.kind].d}"`:""} stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join("")}</svg>` : "";
  return `${svg}<div class="kc-pill ${t>=5?"kc-max":""}" aria-hidden="true">⚗️ +${tt}<span>/5</span></div>`;
}
// sahanın ALTINA konan küçük açıklama: sadece sahada gerçekten çizilen bağ türleri
function kcLegend(items){
  const ln = kcLinks(items), has = k => ln.some(l=>l.kind===k); if (!ln.length) return "";
  const sw = k => `<i class="kc-sw kc-sw-${k}"></i>`;
  return `<div class="kc-leg">${has("key")?`<span>${sw("key")}Aynı takım-sezon</span>`:""}${has("club")?`<span>${sw("club")}Aynı kulüp</span>`:""}${has("duo")?`<span>${sw("duo")}Efsane ikili</span>`:""}</div>`;
}
// draft sahası ve hazır ekranı: pitchHTML (07-kadro-kurma.js) çıktısına katman eklenir
const kcSlots = () => (S.slots||[]).filter(s=>s.p).map(s=>({p:{...s.p}, x:s.x, y:s.y}));
if (typeof pitchHTML === "function" && !pitchHTML.kc){
  const kcOrig = pitchHTML;
  pitchHTML = function(){
    const h = kcOrig.apply(this, arguments), it = kcSlots(), i = h.indexOf(">");
    if (i<0 || !it.length) return h;
    return h.slice(0,i+1) + kcLayer(it) + h.slice(i+1) + kcLegend(it);
  };
  pitchHTML.kc = true;
}
