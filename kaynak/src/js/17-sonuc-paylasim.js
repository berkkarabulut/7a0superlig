function finish(){
  kayitSil();
  toTop();
  const T=S.T; T.done=true;
  if (T.R && T.i>3 || (T.R && T.res.length>3)) finishBracket();
  const champ = !T.out, [wins] = record(), seven = wins===7, perfect = seven && T.ga===0, unbeaten = champ && T.L===0;
  const title = resultTitle();
  const sub = perfect ? "7 maç, 7 galibiyet, kalende tek gol yok. Bundan ötesi yok." :
              seven ? `7 maçın 7'sini de kazandın. Bir de gol yemeden yapabilir misin?` :
              champ ? `Kupayı kaldırdın ama ${7-wins} maçı kazanamadın. 7-0 için hepsini kazanmalısın.` : "Kadroyu değiştirip bir daha dene.";
  const unlocked = checkAch({champ,perfect,unbeaten,seven});
  const newLeg = recordProfile(T, champ, perfect); bump("f");
  const stk = (S.mode==="daily" && S.counted) ? bumpStreak() : null;
  const resTxt = champ ? "Şampiyon" : T.out.replace(" elendin","").replace(/^Grupta \d\. oldun,?/,"Grup");
  const LM = (S.mode==="solo"||S.mode==="real") && slOn() ? "sl" : S.mode==="real" ? "real" : S.mode==="solo" ? "solo" : null;
  const sayilan = S.mode==="daily" && !!S.counted;
  const ozet = { w: record()[0], gf: T.gf, ga: T.ga, spent: 0, ovr: teamPower(T.me,S.style).ovr, res: resTxt };
  const takim = S.mode==="real" ? realLabel() : "Kendi 11'i", spent = S.spent, gun = todayKey();
  if (sayilan){ store.set("daily:"+todayKey(), {title:recStr()+" · "+title, spent:S.spent, ovr:ozet.ovr, perfect}); S.counted=false; }
  // sıralamaya gönderme: adı olan için hemen, adı olmayan için ad verdiği anda (bir kez)
  BEKLEYEN = (LM || sayilan) ? () => {
    if (todayKey()!==gun) return;
    const e = {name: myName(), ...ozet};
    const soloP = LM==="sl" ? submitReal({...e, team: takim}, "sl") : LM==="real" ? submitReal({...e, team: takim}) : LM==="solo" ? submitSolo(e) : null;
    const submitP = sayilan ? submitDaily({...e, spent}) : null;
    sonucSirasi(LM, soloP, submitP);
  } : null;
  const gonder = !!getTeam(), bekler = !gonder && !!BEKLEYEN;
  const hist = store.get("hist", []); hist.unshift({d:Date.now(), title:recStr()+" · "+title, mode:S.mode}); store.set("hist", hist.slice(0,50));
  if (champ && typeof M3!=="undefined" && M3.kupa && typeof setTimeout==="function") setTimeout(() => M3.kupa($("kupa3")).then(ok => { if (ok && $("kupaE")) $("kupaE").style.display = "none"; }), 0);
  const big = champ || seven, nCf = seven ? 52 : champ ? 28 : 0;
  const confetti = nCf ? `<div class="am-cf" aria-hidden="true">${[...Array(nCf)].map((_,i)=>`<i style="left:${(i*37+11)%100}%;background:${["#ffb703","#00d9b8","#ff4d6d","#b388ff","#ffffff"][i%5]};animation-delay:${((i*13)%17)/10}s;animation-duration:${2.6+((i*7)%10)/10}s"></i>`).join("")}</div>` : "";
  const tabsL = [["ozet","Özet"],["saha","Saha"],["tablo","Tablo"]];
  $("play").innerHTML = `${pathHTML()}
    <div class="card result am-result sn-kart ${big?"am-big":""} ${seven?"am-gold-win":""}">
      ${confetti}
      ${champ?`<div class="m3-kupa" id="kupa3" aria-hidden="true" hidden></div>`:""}${big?`<div id="kupaE" class="am-trophy sn-kupa am-pop" aria-hidden="true">🏆</div>`:""}
      ${champ
        ? `<div class="rec am-pop ${seven?"gold":"W"}">${recStr()}</div>
      <div class="sn-baslik am-rise W">${esc(title)}</div>
      <div class="sn-alt am-recx"><b class="sn-satir">${T.W}G ${T.D}B ${T.L}M</b>${tip("rec")}</div>`
        : `<div class="rec sn-elendi am-pop L">${esc(elendigi())}</div>
      <div class="sn-alt"><b class="sn-satir">${I3(`Kazanılan maç ${wins}/7`,`Matches won ${wins}/7`,`Partidos ganados ${wins}/7`)}</b>${/^Grupta \d/.test(T.out)?` <span class="mut">· ${esc(grupSirasi())}</span>`:""}</div>`}
      <div class="sn-paylas">
        <button class="btn gold" onclick="openShare()">📸 Paylaş</button>
        ${S.mode!=="daily"&&S.mode!=="real"&&S.seed!=null?`<button class="btn gold" onclick="shareChallenge()">⚔️ Arkadaşına meydan oku</button>`:""}
      </div><div id="chalout" style="max-width:520px;margin:8px auto 0"></div><p class="mut sn-cp" id="cp"></p>
      ${bekler?adKutusuHTML():""}
      ${progHTML(T)}
      <div class="site">⚽ SÜPER LİG 7-0 · <a href="https://${SITE}/" target="_blank">${SITE}</a></div>
      <div class="am-tabs" role="tablist" aria-label="${esc(I3("Sonuç bölümleri","Result sections","Secciones del resultado"))}" onkeydown="amTabKey(event)">${tabsL.map(([k,l],i)=>`<button type="button" role="tab" class="am-tab" id="am-t-${k}" aria-selected="${i===0}" aria-controls="am-p-${k}" tabindex="${i===0?0:-1}" onclick="amTab('${k}')">${l}</button>`).join("")}</div>
      <div class="am-panel am-ozet" role="tabpanel" id="am-p-ozet" aria-labelledby="am-t-ozet">
      <p class="mut">${T.W}G ${T.D}B ${T.L}M · Atılan ${T.gf} · Yenen ${T.ga}${S.mode==="daily"?` · Bütçe ${S.spent}/${DAILY_BUDGET} M`:""}${S.almanac?" · Almanak":""}</p>
      <p>${sub}</p>
      ${LM?`<p id="solorank" class="mut">${gonder?"Günün sıralamasına bakılıyor…":"Takımına ad verirsen sonucun tabloya girer."}</p>`:""}
      ${S.mode==="daily"?`<p id="dailyrank" class="mut">${!sayilan?"Bugünkü hakkını kullanmıştın, bu oyun sıralamaya sayılmadı.":gonder?"Sıralamaya ekleniyor…":"Takımına ad verirsen sonucun tabloya girer."}</p>`:""}
      ${challengeResultHTML()}
      ${stk?`<p>🔥 <b style="color:var(--gold)">${stk.n} gün</b> seri! Yarın da oyna, seriyi bozma.</p>`:""}
      ${newLeg>0?`<div class="am-reward"><span>📒 Albümüne <b style="color:var(--gold)">${newLeg} yeni efsane</b> eklendi.</span><button type="button" class="btn am-rw" onclick="show('profile')">Albümü gör</button></div>`:""}
      ${unlocked.length?`<div class="am-reward"><span>🏅 Yeni başarım: ${unlocked.map(a=>`<b style="color:var(--gold)">${esc(a)}</b>`).join(", ")}</span><button type="button" class="btn am-rw" onclick="show('ach')">Başarımlar</button></div>`:""}
      <div class="row" style="justify-content:center;margin-top:12px">
        <button class="btn" onclick="startTournament()">Aynı kadroyla tekrar</button>
        <button class="btn ghost" onclick="renderStart()">Yeni kadro</button>
      </div>
      </div>
      <div class="am-panel" role="tabpanel" id="am-p-saha" aria-labelledby="am-t-saha" hidden>
        <p class="mut" style="text-align:center;margin:0 0 10px">${S.form} · ${S.style}${S.almanac?" · Almanak":""}</p>
        <div class="am-sahawrap">${pitchHTML()}${benchHTML()}</div>
      </div>
      <div class="am-panel" role="tabpanel" id="am-p-tablo" aria-labelledby="am-t-tablo" hidden>
        ${tabloHTML(T)}
      </div>
    </div>`;
  if (gonder) bekleyenGonder();
}
// ad bekleyen son sonuç (sayfa yenilenirse ya da yeni oyun başlarsa düşer)
var BEKLEYEN = null;
function bekleyenGonder(){ const f = BEKLEYEN; BEKLEYEN = null; if (f) f(); }
function tabloHTML(T){
  return `<h3>Maçlarımız</h3><table class="am-tbl">${T.res.map((r,i)=>`<tr><td>${STAGES[i]}</td><td>${esc(r.opp)}</td><td class="${r.res}"><b>${r.g1}-${r.g2}</b>${r.pen?` (pen. ${r.pen[0]}-${r.pen[1]})`:""}</td></tr>`).join("")}</table>
        ${T.res.length>3?`<h3 style="margin-top:16px">Eleme ağacı</h3>${bracketHTML()}`:""}
        <div style="margin-top:14px">${tsHTML(T)}</div>`;
}
// elenilen tur: büyük yazıda sıra numarası olmadan ("Grupta elendin")
const elendigi = () => /^Grupta/.test(S.T.out) ? "Grupta elendin" : S.T.out;
const grupSirasi = () => { const m = /^Grupta (\d)/.exec(S.T.out); return m ? I3(`Grupta ${m[1]}. oldun`,`${m[1]}. in the group`.replace(/^(\d)\./,(x,n)=>ORD(+n)),`${m[1]}.º del grupo`) : ""; };
function sonucSirasi(LM, soloP, submitP){
  if (soloP){ const el=$("solorank"); if (el) el.textContent="Günün sıralamasına bakılıyor…"; }
  if (submitP){ const el=$("dailyrank"); if (el) el.textContent="Sıralamaya ekleniyor…"; }
  if (soloP) soloP.then(async r => { const el=$("solorank"); if(!el) return;
    if (!r){ el.textContent="Sıralamaya gönderilemedi (bağlantı yok)."; return; }
    try { const db=await fb(), rows=rowsOf((await db.ref(LM+"/"+todayKey()).once("value")).val()), pos=rows.findIndex(x=>x.id===r.key)+1;
      el.innerHTML = (r.better ? `🔥 Günün en iyi sonucun güncellendi! ${MODES[LM].title} tabloda <b style="color:var(--gold)">${pos}. sıradasın</b> (${rows.length} takım).`
        : `Bugünkü en iyin hâlâ <b>${r.old.w}-${7-r.old.w}</b>, tabloda <b style="color:var(--gold)">${pos}. sıradasın</b>.`) + ` <a href="#" onclick="S.rankMode='${LM}';show('rank');return false">Tabloyu gör</a>`; } catch(e){} });
  if (submitP) submitP.then(async id => { const el=$("dailyrank"); if(!el) return;
    if (!id){ el.textContent="Sıralamaya gönderilemedi (bağlantı yok)."; return; }
    try { const db=await fb(), s=await db.ref("daily/"+todayKey()).once("value"); const rows=rowsOf(s.val());
      const pos=rows.findIndex(r=>r.id===id)+1; el.innerHTML=`🏅 Meydan okuma sıralamasında <b style="color:var(--gold)">${pos}. sıradasın</b> (${rows.length} takım). <a href="#" onclick="show('rank');return false">Sıralamayı gör</a>`; } catch(e){} });
}
// adsız oyuncuya sonuç ekranında küçük, isteğe bağlı ad kutusu
function adKutusuHTML(){
  return `<div class="sn-ad" id="snad"><label for="adk_n">Takımına bir ad ver, tabloya yazılsın</label>
    <div class="sn-row"><input id="adk_n" maxlength="20" placeholder="Örn: BERKO" autocomplete="off" oninput="adKutuKontrol()" onkeydown="if(event.key==='Enter')sonucAdVer()">
    <select id="adk_s" aria-label="Takım uzantısı" onchange="adKutuKontrol()">${sufOptions("FC", true)}</select><button class="btn" id="adk_go" onclick="sonucAdVer()">Kaydet</button></div>
    <p class="mut sn-err" id="adk_err" aria-live="polite"></p></div>`;
}
function adKutuKontrol(){ const n=$("adk_n").value.trim(), k=adKontrol(n, $("adk_s").value, ""); $("adk_err").textContent=k.msg; $("adk_go").disabled=false; return k; }
async function sonucAdVer(){
  if ($("adk_go").disabled) return;
  const n=$("adk_n").value.trim().replace(/\s+/g," "), s=$("adk_s").value, k=adKontrol(n, s, "En az 4 karakter");
  if (!k.ok){ $("adk_err").textContent=k.msg; return; }
  if (!await adAyir(s?`${n} ${s}`:n, "adk_err", "adk_go")) return;
  adUygula(n, s);
  const box=$("snad"); if (box){ box.classList.add("ok"); box.innerHTML = `<b>✓ ${esc(I3("Takım adın kaydedildi:","Team name saved:","Nombre guardado:"))}</b> <span>${esc(myName())}</span>`; }
  const t=$("am-p-tablo"); if (t && S.T) t.innerHTML = tabloHTML(S.T);
}
// 7 kutucuk: hedefe (7 galibiyet) ne kadar yaklaştın. Oynanmayan maç boş kalır.
function progHTML(T){
  const w = T.res.filter(r=>r.res==="W").length;
  return `<div class="am-prog am-rise2" role="img" aria-label="${esc(I3(`Kazanılan maç: ${w} / 7`,`Matches won: ${w} of 7`,`Partidos ganados: ${w} de 7`))}">${[0,1,2,3,4,5,6].map(i=>{ const r=T.res[i], c=r?r.res:""; return `<span class="am-pb ${c}" aria-hidden="true"><b>${r?(c==="W"?"✓":c==="D"?"=":"✗"):"·"}</b>${SHORTST[i]}</span>`; }).join("")}</div>
    <p class="mut am-progcap am-rise2">${T.out ? I3("Hedef 7/7","Goal 7/7","Objetivo 7/7") : I3(`Kazanılan maç: ${w}/7 · hedef 7/7`,`Matches won: ${w}/7 · goal 7/7`,`Partidos ganados: ${w}/7 · objetivo 7/7`)}</p>`;
}
function amTab(k, focus){
  for (const t of ["ozet","saha","tablo"]){
    const b = $("am-t-"+t), p = $("am-p-"+t); if (!b || !p) continue;
    const on = t===k; b.setAttribute("aria-selected", on?"true":"false"); b.tabIndex = on?0:-1; if (on) p.removeAttribute("hidden"); else p.setAttribute("hidden","");
    if (on && focus) b.focus();
  }
}
function amTabKey(e){
  const ks = ["ozet","saha","tablo"], cur = ks.findIndex(t=>{ const b=$("am-t-"+t); return b && b.getAttribute("aria-selected")==="true"; });
  let n = -1;
  if (e.key==="ArrowRight") n = (cur+1)%3; else if (e.key==="ArrowLeft") n = (cur+2)%3; else if (e.key==="Home") n = 0; else if (e.key==="End") n = 2;
  if (n>=0){ e.preventDefault(); amTab(ks[n], true); }
}
const SHORTST = ["G1","G2","G3","S16","ÇF","YF","F"];
function record(){ const w=S.T.res.filter(r=>r.res==="W").length; return [w,7-w]; }
const recStr = () => record().join("-");
function resultTitle(){ const T=S.T, champ=!T.out, [w]=record();
  return w===7&&T.ga===0 ? "Efsane! Kalesini gole kapatarak 7-0" : w===7 ? "Efsane! 7'de 7" : champ&&T.L===0 ? "Yenilmez şampiyon" : champ ? "Şampiyon" : T.out; }
function shareText(){ return Lines(shareTextTr()); }
function shareTextTr(){
  const T=S.T, line = T.res.map(r=>r.res==="W"?"🟩":r.res==="D"?"🟨":"🟥").join("") + "⬛".repeat(7-T.res.length);
  const w = record()[0], bas = !T.out ? `⚽ Süper Lig 7-0 · ${myName()}: ${recStr()}` : `⚽ Süper Lig 7-0 · ${myName()}`;
  const tur = !T.out ? resultTitle() : `${L(elendigi())} · ${I3(`Kazanılan maç ${w}/7`,`Matches won ${w}/7`,`Partidos ganados ${w}/7`)}`;
  return `${bas}\n${S.mode==="real"?"🏟️ "+realLabel()+" ile\n":""}${tur}\n${line}\n${T.W}G ${T.D}B ${T.L}M · Atılan ${T.gf} · Yenen ${T.ga}\n${S.form} · ${S.style}${S.almanac?" · Almanak":""}${S.mode==="daily"?` · Günün meydan okuması (${todayKey()})`:""}\n11'im: ${S.slots.map(s=>short(s.p.n)).join(", ")}\n${SITE}`;
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function fitText(c,txt,max){ let s=txt; while(c.measureText(s).width>max && s.length>3) s=s.slice(0,-2); return s===txt?s:s+"…"; }
// paylaşım görseli oyuncu kartları: yerleşim tek yerde hesaplanır (test de bunu kullanır). Kutu = kart + halka + mevki etiketi, kartın merkezi sahadaki konumda.
const SHARE_CW = 104;
const nmFs = sn => sn.length<=6 ? 2.7 : sn.length<=8 ? 2.25 : sn.length<=10 ? 1.95 : 1.75; // mini kartla aynı soyad boyu kuralı (7b: nmLen)
function shareLayout(slots, px, py, pw, ph){
  const cw = SHARE_CW, th = Math.round(cw*.4), nh = Math.round(cw*.44), lh = Math.round(cw*.16), H = th+nh+3+lh, ring = Math.round(cw*.04);
  return slots.map(s => { const cx = px+pw*s.x/100, cy = py+ph*s.y/100, x = Math.round(cx-cw/2), y = Math.round(cy-H/2);
    return { s, x, y, w:cw, h:H, th, nh, lh, ring, box:{ l:x-ring, t:y-ring, r:x+cw+ring, b:y+H } }; });
}
// story: 1080x1920. Aynı çizim 225 px aşağı kayar; üstte ~250 ve altta ~340 px'e yazı gelmez.
const STORY_DY = 225;
function makeShareCanvas(story){
  const T=S.T, W=1080, H=1350, cv=document.createElement("canvas"); cv.width=W; cv.height=story?1920:H; const c=cv.getContext("2d");
  const F = "'Barlow Condensed','Arial Narrow',system-ui,sans-serif";
  c.fillStyle=TH("#14061f"); c.fillRect(0,0,W,cv.height);
  // başlık
  c.fillStyle=TH("#e30a17"); c.fillRect(0,0,W,10);
  if (story) c.translate(0,STORY_DY);
  c.textAlign="left"; c.fillStyle=TH("#ffffff"); c.font=`800 58px ${F}`; c.fillText("SÜPER LİG",60,100);
  const w1=c.measureText("SÜPER LİG ").width; c.fillStyle=TH("#e30a17"); c.fillRect(60+w1-4,52,c.measureText("7-0").width+16,62); c.fillStyle="#fff"; c.fillText("7-0",60+w1+4,100);
  c.textAlign="right"; c.fillStyle=TH("#c9a3e0"); c.font=`600 28px ${F}`;
  c.fillText(S.mode==="daily"?`Günün meydan okuması · ${todayKey()}`:new Date().toLocaleDateString("tr-TR"),W-60,96);
  // sonuç
  const champ=!T.out, [wins]=record(), seven=wins===7;
  c.textAlign="center"; c.fillStyle= seven?TH("#ffb703"): champ?TH("#00d9b8"):TH("#ff4d6d"); c.font=`900 120px ${F}`;
  if (champ){
    c.fillText(recStr(),W/2,215);
    c.font=`800 36px ${F}`; c.fillText(fitText(c,"🏆 "+myName()+" · "+resultTitle(),W-120),W/2,262);
  } else {
    const yazi = L(elendigi()).toLocaleUpperCase(LANG); let f=104; c.font=`900 ${f}px ${F}`; while (c.measureText(yazi).width>W-100 && f>48){ f-=4; c.font=`900 ${f}px ${F}`; }
    c.fillText(yazi,W/2,208);
    c.fillStyle=TH("#ffffff"); c.font=`800 36px ${F}`; c.fillText(fitText(c,myName()+" · "+I3(`Kazanılan maç ${wins}/7`,`Matches won ${wins}/7`,`Partidos ganados ${wins}/7`),W-120),W/2,262);
  }
  c.fillStyle=TH("#c9a3e0"); c.font=`600 26px ${F}`;
  c.fillText(`Atılan ${T.gf}  ·  Yenen ${T.ga}`,W/2,296);
  // maç kutuları
  const bw=132, gap=12, bx=(W-(7*bw+6*gap))/2;
  for(let i=0;i<7;i++){ const r=T.res[i], x=bx+i*(bw+gap), y=310;
    c.fillStyle = !r?TH("#2a0f45"): r.res==="W"?TH("#00a88f"): r.res==="D"?TH("#d99a00"):TH("#c40812"); rr(c,x,y,bw,110,16); c.fill();
    c.fillStyle= r?TH("#ffffff"):TH("#6b4f86"); c.font=`700 22px ${F}`; c.fillText(SHORTST[i],x+bw/2,y+36);
    c.font=`900 40px ${F}`; c.fillText(r?`${r.g1}-${r.g2}`:"–",x+bw/2,y+86);
    if(r&&r.pen){ c.font=`600 17px ${F}`; c.fillText(`pen ${r.pen[0]}-${r.pen[1]}`,x+bw/2,y+106); } }
  // saha
  const px=60, py=455, pw=W-120, ph=760;
  const g=c.createLinearGradient(0,py,0,py+ph); g.addColorStop(0,TH("#1f6b3a")); g.addColorStop(1,TH("#1b5f33")); c.fillStyle=g; rr(c,px,py,pw,ph,28); c.fill();
  c.save(); rr(c,px,py,pw,ph,28); c.clip();
  for(let i=0;i<10;i+=2){ c.fillStyle="rgba(255,255,255,.035)"; c.fillRect(px,py+i*ph/10,pw,ph/10); }
  c.restore();
  c.strokeStyle="rgba(255,255,255,.28)"; c.lineWidth=3; rr(c,px,py,pw,ph,28); c.stroke();
  c.beginPath(); c.moveTo(px+40,py+ph/2); c.lineTo(px+pw-40,py+ph/2); c.stroke();
  c.beginPath(); c.arc(W/2,py+ph/2,90,0,Math.PI*2); c.stroke();
  c.strokeRect(W/2-170,py+ph-120,340,120); c.strokeRect(W/2-170,py,340,120);
  // oyuncular: sahadaki mini kartla aynı dil (üstte forma rengi + reyting, altta koyu zeminde soyad, altında mevki)
  const ringC = r => S.almanac ? "rgba(255,255,255,.35)" : r>=92?TH("#ffb703"):r>=88?TH("#b388ff"):r>=84?TH("#00c2a8"):"rgba(255,255,255,.35)";
  const dup = dupSur(S.slots.map(s=>s.p));
  for(const g of shareLayout(S.slots,px,py,pw,ph)){ const p=g.s.p, cw=g.w, X=g.x, Y=g.y, th=g.th, nh=g.nh, k=cw/10, kc=kitC(p.team), ink=inkOn(kc[0]);
    c.save(); rr(c,X,Y,cw,th+nh,k*.9); c.shadowColor="rgba(0,0,0,.55)"; c.shadowBlur=14; c.shadowOffsetY=5; c.fillStyle=TH("#0d0216"); c.fill(); c.restore();
    c.save(); rr(c,X,Y,cw,th+nh,k*.9); c.clip();
    c.fillStyle=kc[0]; c.fillRect(X,Y,cw,th); c.fillStyle=kc[1]; c.fillRect(X,Y+th-Math.round(th*.13),cw,Math.round(th*.13));
    c.fillStyle=TH("#0d0216"); c.fillRect(X,Y+th,cw,nh); c.restore();
    c.lineWidth=g.ring; c.strokeStyle=ringC(p.r); rr(c,X,Y,cw,th+nh,k*.9); c.stroke();
    c.textAlign="center"; c.fillStyle=ink; c.font=`800 ${Math.round(k*3.2)}px ${F}`; c.fillText(S.almanac?"?":p.r,X+cw/2,Y+th*.5+k*1.1);
    if (p.off){ c.fillStyle="#f08a24"; c.beginPath(); c.arc(X+cw-k*1.6,Y+k*1.6,k*1.1,0,Math.PI*2); c.fill(); c.fillStyle="#fff"; c.font=`800 ${Math.round(k*1.5)}px ${F}`; c.fillText("!",X+cw-k*1.6,Y+k*2.1); }
    // ad üstte (küçük, soluk), soyad altta (kalın): sahadaki mini kartla aynı. Her satır karta sığana kadar küçülür; son çare üç nokta.
    const [ad, sn] = adSoyad(p.n), mw = cw-k*.6;
    const fit = (txt, f0, fmin, wt) => { let f=f0; c.font=`${wt} ${f}px ${F}`; while (c.measureText(txt).width>mw && f>fmin){ f--; c.font=`${wt} ${f}px ${F}`; }
      let x=txt; while (c.measureText(x).width>mw && x.length>2){ x=x.slice(0,-1); if (c.measureText(x+"…").width<=mw){ x+="…"; break; } } return [x,f]; };
    const [sx, nf] = fit(sn, Math.round(k*Math.min(2.05, nmFs(sn))), Math.round(k*1.1), 800);
    if (ad){ const [ax, af] = fit(ad, Math.max(Math.round(k*1.0), Math.min(Math.round(k*1.7), Math.round(nf*.84))), Math.round(k*1.0), 600);
      // iki satır bloğu isim alanında dikey ortalanır, satırlar birbirine değmez (büyük harf ~0,72 em, alt uzantı ~0,22 em)
      const top = Y+th+Math.max(2,(nh-(af*.95+nf*.95))/2), b1 = top+af*.74, b2 = b1+af*.22+nf*.78;
      c.fillStyle="rgba(255,255,255,.75)"; c.font=`600 ${af}px ${F}`; c.fillText(ax,X+cw/2,b1);
      c.fillStyle="#fff"; c.font=`800 ${nf}px ${F}`; c.fillText(sx,X+cw/2,b2); }
    else { c.fillStyle="#fff"; c.font=`800 ${nf}px ${F}`; c.fillText(sx,X+cw/2,Y+th+nh*.5+nf*.34); }
    c.fillStyle="rgba(255,255,255,.9)"; c.shadowColor="rgba(0,0,0,.7)"; c.shadowBlur=4; c.font=`700 ${Math.round(k*1.6)}px ${F}`; c.fillText(LABEL[g.s.pos],X+cw/2,Y+th+nh+3+g.lh*.8); c.shadowBlur=0; }
  // alt bilgi
  const pw2=teamPower(T.me,S.style);
  c.textAlign="left"; c.fillStyle=TH("#ffffff"); c.font=`800 32px ${F}`;
  c.fillText(`${S.form} · ${S.style}${S.almanac?" · Almanak":""}`,60,1275);
  c.textAlign="right"; c.fillText(S.almanac?"Genel ?":`Genel ${pw2.ovr}`,W-60,1275);
  c.textAlign="center"; c.fillStyle=TH("#ffb703"); c.font=`700 26px ${F}`; c.fillText(`Sen de 11'ini kur · ${SITE}`,W/2,1322);
  return cv;
}
const sharePhone = () => { try { return matchMedia("(max-width:700px), (pointer:coarse) and (max-height:540px)").matches; } catch(e){ return false; } };
function shareBoyut(story){
  S.shareStory = story; S.shareUrl = makeShareCanvas(story).toDataURL("image/png");
  const img=$("shareimg"); if (img){ img.src=S.shareUrl; img.className = story?"sn-story":""; }
  for (const [id,on] of [["sz_story",story],["sz_post",!story]]){ const e=$(id); if (e){ e.classList.toggle("on",on); e.setAttribute("aria-pressed",on?"true":"false"); } }
}
async function openShare(){
  try { await document.fonts?.load?.("800 40px 'Barlow Condensed'"); } catch(e){}
  const story = sharePhone();
  const m = document.createElement("div"); m.id="sharebox"; m.className="modal";
  m.innerHTML = `<div class="mbox"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Sonucunu paylaş</h3><button class="chip" onclick="closeShare()">✕</button></div>
    <div class="row sn-boyut"><button class="chip" id="sz_story" onclick="shareBoyut(true)">Hikâye (9:16)</button><button class="chip" id="sz_post" onclick="shareBoyut(false)">Gönderi (4:5)</button></div>
    <img id="shareimg" alt="Sonuç görseli" style="border-radius:12px">
    <div class="row">
      <button class="btn gold" onclick="downloadShare()">⬇️ Görseli indir</button>
      <button class="btn" onclick="nativeShare()">📤 Paylaş</button>
      <button class="btn ghost" onclick="copyResult()">📋 Metni kopyala</button>
    </div>
    <p class="mut" id="sharecp" style="font-size:13px;margin:10px 0 0">İndirme açılmazsa görsele basılı tut (bilgisayarda sağ tık) ve "Resmi kaydet" de.</p>
    <textarea id="sharetxt" readonly style="width:100%;margin-top:8px;background:#0f1813;color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit;font-size:13px" rows="5">${esc(shareText())}</textarea></div>`;
  m.addEventListener("click", e=>{ if(e.target===m) closeShare(); });
  document.body.appendChild(m);
  shareBoyut(story);
}
const shareMsg = t => { const e = $("sharecp") || $("cp"); if (e) e.textContent = t; };
function closeShare(){ document.getElementById("sharebox")?.remove(); }
async function downloadShare(){
  const fname=`superlig-7-0-${Date.now()}.png`;
  try {
    if (window.claude && window.claude.use) {
      const dl = await window.claude.use("downloads");
      if (dl) {
        const blob = await (await fetch(S.shareUrl)).blob();
        try { await dl.save({filename:fname, data:blob}); }
        catch(e1){ await dl.save({filename:fname, data:new Uint8Array(await blob.arrayBuffer())}); }
        shareMsg("Görsel kaydedildi ✓"); return;
      }
    }
  } catch(e){ if (e && /declin|cancel|abort/i.test(String(e.code||e.name||e.message))) { shareMsg("İndirme iptal edildi."); return; } }
  try { const a=document.createElement("a"); a.href=S.shareUrl; a.download=fname; document.body.appendChild(a); a.click(); a.remove();
    shareMsg("İndiriliyor… İnmezse görsele basılı tut ya da sağ tıkla, 'Resmi kaydet' de."); } catch(e){ shareMsg("İndirme açılmadı. Görsele basılı tut ya da sağ tıkla, 'Resmi kaydet' de."); }
}
async function nativeShare(){
  const txt=shareText();
  try {
    const blob = await (await fetch(S.shareUrl)).blob(); const file = new File([blob],"superlig-7-0.png",{type:"image/png"});
    if (navigator.canShare && navigator.canShare({files:[file]})) { await navigator.share({files:[file], text:txt}); return; }
    if (navigator.share) { await navigator.share({text:txt}); return; }
    throw 0;
  } catch(e){ if (e && e.name==="AbortError") return; shareMsg("Bu tarayıcı direkt paylaşımı desteklemiyor. Görseli indirip ya da metni kopyalayıp paylaşabilirsin."); }
}
function copyResult(){
  const txt=shareText(), ta=$("sharetxt");
  const ok=()=>shareMsg("Metin kopyalandı ✓"), fail=()=>{ if(ta){ ta.focus(); ta.select(); } shareMsg("Otomatik kopyalanamadı. Kutudaki metin seçili, kopyala de."); };
  try { navigator.clipboard.writeText(txt).then(ok, ()=>{ try{ ta.select(); document.execCommand("copy")?ok():fail(); }catch(e){fail()} }); } catch(e){ fail(); }
}

