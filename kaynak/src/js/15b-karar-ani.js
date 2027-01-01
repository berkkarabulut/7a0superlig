// ---------- maçta karar anları ----------
// Maç iki durumda kısa duraklar: bizim takım GERİYE DÜŞÜNCE (berabere ya da öndeyken yedik, şimdi gerideyiz) ve bizim takıma KIRMIZI KART çıkınca.
// Oyuncu 3 şey yapabilir: tarz değiştir, oyuncu değiştir (kalan hak, devre arasıyla aynı mantık), devam et. Dokunmazsa KARAR_SN saniye sonra kendiliğinden devam edilir.
// Kurallar: maç başına en fazla KARAR_MAX karar anı; ANINDA hızında ve TikTok yayın modunda karar anı yok; ilk yarıda 42', ikinci yarıda 85' sonrası yok (uzatmada yok).
// RASTGELELİK: bu dosya hiç rastgele sayı çekmez ve motorun (zarliMac) zarına dokunmaz. Karar anı sadece M.run(m0,m1) çağrılarının dakika dakika bölünmesini sağlar,
// bu da run(1,45) ile birebir aynı diziyi üretir. "Devam et" seçilirse maç karar anı olmasaydı nasıl gidecekse aynen öyle gider (test/karar-ani.js bunu kanıtlar).
let KARAR_SN = 9, KARAR_MAX = 2;
// yeni olaylardan karar sebebi: "red" (bizim takıma kırmızı) | "geri" (geriye düştük) | null. a0,b0: o dakikadan önceki skor.
function kararSebep(evs, a0, b0){
  let a = a0, b = b0, geri = false, red = null;
  for (const e of evs){
    if (e.type==="goal"){ if (e.side===0) a++; else { const was = a>=b; b++; if (was && a<b) geri = true; } }
    else if (e.type==="red" && e.side===0 && !red) red = e.p;
  }
  return red ? {kind:"red", who:red} : geri ? {kind:"geri"} : null;
}
// o dakikada karar anına izin var mı? half: 1 ya da 2
const kararUygunDk = (half, m) => half===1 ? m<=42 : (m>=46 && m<=85);
const kararAcik = () => !(typeof stIsOn==="function" && stIsOn());

// k: {m, kind, who, a, b, style}. Dönüş: {style, how:"devam"|"sure"|"iptal"}; tarz değişikliği burada uygulanır, oyuncu değişikliği anında yapılır.
function kararAni(M, T, o, k){
  return new Promise(res => {
    const rid = S.runId, cur = i => slotPlayer(M,T,i), os = o.pw.style;
    let style = k.style, panel = "ana", outK = null, msg = null, touched = false, done = false, t0 = Date.now();
    const benchAv = () => { const used = new Set(M.pl[0].map(p=>p.n)); return T.bench.map((p,i)=>({p,i})).filter(x=>!isOut(T,x.p.n) && !used.has(x.p.n)); };
    const finish = how => { if (done) return; done = true; delete window.__kr;
      if (how!=="iptal" && style!==k.style) M.setTactic(style);
      res({style, how}); };
    const doSub = bi => { const outP = cur(outK), bp = T.bench[bi], pos = T.xi[outK].pos; outK = null; panel = "ana"; if (!outP || !bp) return;
      if (M.subsLeft()<=0){ msg = ["bad","Değişiklik hakkın bitti"]; return; }
      const inP = {...bp, r:Math.round(effR(T,bp,pos)), pos:LINE(pos), role:pos}, pen = penOf(bp,pos);
      if (M.sub(outP, inP, k.m)) msg = [pen?"bad":"good", `🔁 ${esc(short(outP.n))} çıktı, ${esc(short(bp.n))} girdi${pen?` (mevki dışı, −${pen})`:""}`]; };
    const cd = () => { const el = $("krcd"); if (!el) return; if (touched){ el.innerHTML = `<span>⏸️</span> <span>Süre durdu</span>`; const br = $("krbar"); if (br && br.parentElement) br.parentElement.style.visibility = "hidden"; return; }
      const left = Math.max(0, KARAR_SN*1000 - (Date.now()-t0)); const s = $("krsec"), bar = $("krbar");
      if (s) s.textContent = Math.ceil(left/1000); if (bar) bar.style.width = (left/(KARAR_SN*1000)*100)+"%"; };
    const draw = () => {
      const el = $("after"); if (!el) return;
      const left = M.subsLeft(), bl = benchAv(), canSub = left>0 && bl.length>0;
      const title = k.kind==="red"
        ? `<span>🟥</span> <span>${k.m}'</span> <span>·</span> <span>Kırmızı kart</span>`
        : `<span>⏸️</span> <span>${k.m}'</span> <span>·</span> <span>Geriye düştün</span> <span>(${k.a}-${k.b})</span>`;
      const sub = k.kind==="red" ? `<span>${esc(short(k.who.n))}</span> <span>oyundan atıldı</span> <span>·</span> <span>${k.left} kişi kaldın</span>` : `<span>Ne yapalım?</span>`;
      let body = "";
      if (panel==="ana"){
        body = `<div class="kr-btns"><button class="btn ghost kr-b" onclick="window.__kr.p('tac')">📋 Taktik değiştir</button>
          <button class="btn ghost kr-b" onclick="window.__kr.p('out')" ${canSub?"":"disabled"}>🔁 Oyuncu değiştir</button>
          <button class="btn gold kr-go" onclick="window.__kr.go()">▶ Devam et</button></div>
          ${left<=0?`<div class="mut kr-n">Değişiklik hakkın bitti</div>`:!bl.length?`<div class="mut kr-n">Kulübede girebilecek oyuncu kalmadı.</div>`:`<div class="mut kr-n"><span>${left} hakkın kaldı</span></div>`}`;
      } else if (panel==="tac"){
        body = `<div class="ph">Oyun tarzı</div><div class="row kr-chips">${Object.keys(STYLES).map(s=>`<button class="chip ${s===style?"on":""}" onclick="window.__kr.s('${s}')">${STYLES[s].e} ${s}${ctrOf(s,os)>0?" ✓":ctrOf(os,s)>0?" ⚠":""}</button>`).join("")}</div>
          <p class="mut kr-n">${STYLES[style].e} <b style="color:var(--txt)">${esc(style)}:</b> ${esc(STYLES[style].d)}. ${ctrOf(style,os)>0?`<span style="color:var(--win)">✓ Rakibe karşı avantajlı.</span>`:ctrOf(os,style)>0?`<span style="color:var(--loss)">⚠ Rakibin tarzı buna karşı avantajlı.</span>`:""}</p>
          <div class="kr-btns"><button class="btn ghost kr-b" onclick="window.__kr.p('ana')">← Geri</button><button class="btn gold kr-go" onclick="window.__kr.go()">▶ Devam et</button></div>`;
      } else if (panel==="out"){
        body = `<div class="ph">Kimi çıkaralım?</div><div class="kr-list">${T.xi.map((s,i)=>{ const p = cur(i); if (!p) return ""; const pen = penOf(p,s.pos);
          return `<button class="chip kr-p" onclick="window.__kr.o(${i})"><span class="pos ${LINE(s.pos)}">${LABEL[s.pos]}</span><span class="kr-pn">${esc(p.n)}</span><span class="rv ${tier(p.r)} ${pen?"drop":""}">${showR(p.r)}</span></button>`; }).join("")}</div>
          <div class="kr-btns"><button class="btn ghost kr-b" onclick="window.__kr.p('ana')">← Geri</button></div>`;
      } else {
        const pos = T.xi[outK].pos, op = cur(outK);
        body = `<div class="ph">Kim girsin? <span class="mut" style="text-transform:none">· ${esc(short(op.n))} <span>çıkıyor</span></span></div><div class="kr-list">${bl.map(({p,i})=>{ const pen = penOf(p,pos), r = Math.round(effR(T,p,pos));
          return `<button class="chip kr-p" onclick="window.__kr.i(${i})"><span class="pos ${p.p[0]}">${roles(p).map(x=>LABEL[x]).join("/")}</span><span class="kr-pn">${esc(p.n)}</span><span class="rv ${tier(r)} ${pen?"drop":""}">${showR(r)}</span>${pen?`<small class="neg">−${pen}</small>`:""}</button>`; }).join("")}</div>
          <div class="kr-btns"><button class="btn ghost kr-b" onclick="window.__kr.p('out')">← Geri</button></div>`;
      }
      el.innerHTML = `<div class="card kr kr-${k.kind}" id="krbox" role="group" aria-live="polite" onpointerdown="window.__kr&&window.__kr.t()" onkeydown="window.__kr&&window.__kr.t()">
        <div class="kr-h"><b class="kr-t">${title}</b><span class="kr-cd" id="krcd"><span id="krsec">${KARAR_SN}</span> <span>sn</span></span></div>
        <div class="kr-bar"><i id="krbar"></i></div>
        <p class="kr-s">${sub}</p>
        ${msg?`<div class="tacnote ${msg[0]}" style="margin:6px 0">${msg[1]}</div>`:""}
        ${body}</div>`;
      msg = null; cd();
    };
    window.__kr = {
      t: () => { if (!touched){ touched = true; cd(); } },
      p: x => { touched = true; panel = x; outK = x==="ana" ? null : outK; draw(); },
      s: x => { touched = true; style = x; draw(); },
      o: i => { touched = true; outK = i; panel = "in"; draw(); },
      i: bi => { touched = true; doSub(bi); draw(); const op=$("mpitch"); if (op) op.innerHTML = matchPitchHTML(M,T,o); },
      go: () => finish("devam")
    };
    const tick = () => { if (done) return; if (S.runId!==rid) return finish("iptal");
      if (!touched){ if (Date.now()-t0 >= KARAR_SN*1000) return finish("sure"); cd(); }
      setTimeout(tick, 100); };
    try { document.querySelectorAll(".ga").forEach(x=>x.remove()); } catch(e){}   // gol kartı karar kutusunun üstünde kalmasın
    draw(); setTimeout(tick, 100);
    try { sfx("start"); $("krbox").scrollIntoView({block:"nearest",behavior:"smooth"}); } catch(e){}
  });
}
